import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MainMenu } from './components/MainMenu';
import { StoryIntro } from './components/StoryIntro';
import { HowToPlay } from './components/HowToPlay';
import { TownCanvas } from './components/TownCanvas';
import { GameHUD } from './components/GameHUD';
import { PauseModal } from './components/PauseModal';
import { LevelIntroModal, LevelResultModal } from './components/LevelModal';
import { FestivalEnding } from './components/FestivalEnding';
import { WeatherParticles } from './components/WeatherParticles';
import { ClueNotebookModal } from './components/ClueNotebookModal';
import { TutorialOverlay, TOTAL_TUTORIAL_STEPS } from './components/TutorialOverlay';
import { LEVEL_CONFIGS, resolveBroadcast } from './game/levels';
import { sound } from './game/sound';
import {
  DominoChain,
  InvestigationTarget,
  LevelId,
  RunLevelRecord,
  ScreenState,
  WeatherType,
  WorldState,
} from './game/types';

function emptyClueRecord(): Record<LevelId, Record<string, InvestigationTarget>> {
  return { 1: {}, 2: {}, 3: {}, 4: {} };
}

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('MAIN_MENU');
  const [howToPlayReturn, setHowToPlayReturn] = useState<'MAIN_MENU' | 'PAUSED'>('MAIN_MENU');
  const [muted, setMuted] = useState<boolean>(false);
  const [ambienceVolume, setAmbienceVolume] = useState<number>(() => sound.getAmbienceVolume());
  const [sfxVolume, setSfxVolume] = useState<number>(() => sound.getSfxVolume());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Active level state
  const [levelId, setLevelId] = useState<LevelId>(1);
  const [worldState, setWorldState] = useState<WorldState>(() =>
    LEVEL_CONFIGS[1].initialWorldState()
  );
  const [selectedForecast, setSelectedForecast] = useState<WeatherType | null>(null);
  const [broadcastsRemaining, setBroadcastsRemaining] = useState<number>(
    LEVEL_CONFIGS[1].maxBroadcasts
  );
  const [levelBroadcastHistory, setLevelBroadcastHistory] = useState<WeatherType[]>([]);
  const [runRecords, setRunRecords] = useState<RunLevelRecord[]>([]);
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);
  const [showLevelIntro, setShowLevelIntro] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [resultModal, setResultModal] = useState<'success' | 'failure' | null>(null);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [investigatedIds, setInvestigatedIds] = useState<Set<string>>(() => new Set());
  const [discoveredClues, setDiscoveredClues] =
    useState<Record<LevelId, Record<string, InvestigationTarget>>>(emptyClueRecord);
  const [isNotebookOpen, setIsNotebookOpen] = useState<boolean>(false);
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);
  const [tutorialStartedOnce, setTutorialStartedOnce] = useState<boolean>(false);
  const [tutorialNpcDone, setTutorialNpcDone] = useState<boolean>(false);
  const [tutorialObjectDone, setTutorialObjectDone] = useState<boolean>(false);
  const [tutorialNotebookDone, setTutorialNotebookDone] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    title: string;
    detail: string;
    progressMade: boolean;
    setback?: boolean;
  } | null>(null);
  const [dominoLog, setDominoLog] = useState<{
    chain: DominoChain;
    activeStepIndex: number;
    isAnimating: boolean;
  } | null>(null);

  const worldStateRef = useRef<WorldState>(worldState);
  worldStateRef.current = worldState;
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  // Sync Web Audio ambience & festival music with active screen weather and pause state
  useEffect(() => {
    const activeWeather: WeatherType =
      screen === 'PLAYING'
        ? LEVEL_CONFIGS[levelId].actualWeather
        : screen === 'FESTIVAL_ENDING'
        ? 'FOG'
        : 'SUNNY';
    sound.setActualWeather(activeWeather);
    sound.setPaused(screen === 'PLAYING' && isPaused);

    if (screen === 'FESTIVAL_ENDING') {
      sound.startFestivalMusic();
    } else {
      sound.stopFestivalMusic();
    }
    return () => {
      if (screen === 'FESTIVAL_ENDING') {
        sound.stopFestivalMusic();
      }
    };
  }, [screen, levelId, isPaused]);

  // Track Fullscreen API state safely
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Gracefully ignore if browser/sandbox forbids fullscreen
    }
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const resetRunProgress = useCallback(() => {
    setDiscoveredClues(emptyClueRecord());
    setRunRecords([]);
    setTutorialStartedOnce(false);
    setTutorialStep(null);
    setTutorialNpcDone(false);
    setTutorialObjectDone(false);
    setTutorialNotebookDone(false);
  }, []);

  const loadLevel = useCallback(
    (id: LevelId, showIntro = true) => {
      clearAllTimers();
      const cfg = LEVEL_CONFIGS[id];
      const initial = cfg.initialWorldState();
      worldStateRef.current = initial;
      setLevelId(id);
      setWorldState(initial);
      setSelectedForecast(null);
      setBroadcastsRemaining(cfg.maxBroadcasts);
      setLevelBroadcastHistory([]);
      setIsBroadcasting(false);
      setShowLevelIntro(showIntro);
      setIsPaused(false);
      setResultModal(null);
      setSelectedTargetId(null);
      setInvestigatedIds(new Set());
      setIsNotebookOpen(false);
      setFeedback(null);
      setDominoLog(null);
    },
    [clearAllTimers]
  );

  const recordLevelCompletion = useCallback(
    (completedLevelId: LevelId, latestState: WorldState, broadcastsSnapshot: WeatherType[]) => {
      const cfg = LEVEL_CONFIGS[completedLevelId];
      const cluesFound = Object.keys(discoveredClues[completedLevelId] ?? {}).length;
      const record: RunLevelRecord = {
        levelId: completedLevelId,
        title: cfg.title,
        broadcastsUsed: broadcastsSnapshot.length,
        maxBroadcasts: cfg.maxBroadcasts,
        broadcasts: broadcastsSnapshot,
        dominoChains: [...latestState.triggeredDominoIds],
        cluesDiscovered: cluesFound,
      };
      setRunRecords((prev) => {
        const filtered = prev.filter((r) => r.levelId !== completedLevelId);
        return [...filtered, record].sort((a, b) => a.levelId - b.levelId);
      });
    },
    [discoveredClues]
  );

  const handleToggleMute = useCallback(() => {
    const nextMuted = sound.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleChangeAmbienceVolume = useCallback((vol: number) => {
    setAmbienceVolume(vol);
    sound.setAmbienceVolume(vol);
  }, []);

  const handleChangeSfxVolume = useCallback((vol: number) => {
    setSfxVolume(vol);
    sound.setSfxVolume(vol);
  }, []);

  const handleOpenNotebook = useCallback(() => {
    sound.playNotebook();
    setIsNotebookOpen(true);
    setTutorialNotebookDone(true);
  }, []);

  const handleSelectTarget = useCallback(
    (targetId: string | null) => {
      if (!targetId) {
        setSelectedTargetId(null);
        return;
      }
      setSelectedTargetId(targetId);
      setInvestigatedIds((prev) => {
        const next = new Set(prev);
        next.add(targetId);
        return next;
      });

      const target = LEVEL_CONFIGS[levelId].getInvestigationTarget(
        targetId,
        worldStateRef.current
      );
      if (target) {
        setDiscoveredClues((prev) => ({
          ...prev,
          [levelId]: {
            ...prev[levelId],
            [target.id]: target,
          },
        }));

        if (target.category === 'resident' || target.id === 'driver') {
          sound.playInspectNpc();
          setTutorialNpcDone(true);
        } else {
          sound.playInspectObject();
          setTutorialObjectDone(true);
        }
      } else {
        sound.playClick();
      }
    },
    [levelId]
  );

  const handleBroadcast = useCallback(() => {
    if (
      screen !== 'PLAYING' ||
      !selectedForecast ||
      isBroadcasting ||
      showLevelIntro ||
      isPaused ||
      isNotebookOpen ||
      resultModal !== null ||
      broadcastsRemaining <= 0
    ) {
      return;
    }

    const cfg = LEVEL_CONFIGS[levelId];
    setIsBroadcasting(true);
    sound.unlock();
    sound.playBroadcast();

    const nowMs = performance.now();
    const outcome = resolveBroadcast(levelId, selectedForecast, worldStateRef.current, nowMs);
    const nextRemaining = Math.max(0, broadcastsRemaining - 1);
    const nextHistory = [...levelBroadcastHistory, selectedForecast];

    worldStateRef.current = outcome.nextState;
    setWorldState(outcome.nextState);
    setBroadcastsRemaining(nextRemaining);
    setLevelBroadcastHistory(nextHistory);
    setFeedback({
      title: outcome.feedbackTitle,
      detail: outcome.feedbackDetail,
      progressMade: outcome.progressMade,
      setback: outcome.setback,
    });

    const chain = outcome.dominoChain;
    if (chain) {
      setDominoLog({ chain, activeStepIndex: 0, isAnimating: true });
      const stepInterval = 820;
      const startDelay = 200;

      chain.steps.forEach((step, idx) => {
        scheduleTimer(() => {
          setDominoLog({ chain, activeStepIndex: idx, isAnimating: true });

          setWorldState((prev) => {
            const patch = step.statePatch;
            const stepNow = performance.now();
            const activeBubbles = prev.speechBubbles.filter((b) => stepNow < b.expiresAt);
            const nextBubbles = step.speech
              ? [
                  ...activeBubbles.filter((b) => b.npcId !== step.speech!.npcId),
                  { npcId: step.speech.npcId, text: step.speech.text, expiresAt: stepNow + 4600 },
                ]
              : activeBubbles;

            const nextSparkles = prev.sparkleBursts.filter((s) => stepNow - s.createdAt < 1800);
            if (step.sparkleAt) {
              nextSparkles.push({ ...step.sparkleAt, createdAt: stepNow });
            }

            const isFinalStep = idx === chain.steps.length - 1;
            const nextTriggered =
              isFinalStep && !prev.triggeredDominoIds.includes(chain.id)
                ? [...prev.triggeredDominoIds, chain.id]
                : prev.triggeredDominoIds;

            const updated: WorldState = {
              ...prev,
              ...patch,
              npcStates: patch.npcStates
                ? { ...prev.npcStates, ...patch.npcStates }
                : prev.npcStates,
              npcOverrides: patch.npcOverrides
                ? { ...prev.npcOverrides, ...patch.npcOverrides }
                : prev.npcOverrides,
              speechBubbles: nextBubbles,
              sparkleBursts: nextSparkles,
              triggeredDominoIds: nextTriggered,
            };
            worldStateRef.current = updated;
            return updated;
          });

          if (idx === chain.steps.length - 1) {
            sound.playObjectiveDone();
          } else {
            sound.playDominoStep(idx);
          }
        }, startDelay + idx * stepInterval);
      });

      const finishDelay = startDelay + chain.steps.length * stepInterval + 500;
      scheduleTimer(() => {
        setDominoLog((prev) =>
          prev && prev.chain.id === chain.id ? { ...prev, isAnimating: false } : prev
        );
        setIsBroadcasting(false);

        const latest = worldStateRef.current;
        const isWinningInMotion =
          (levelId === 1 && latest.cartState === 'moving') ||
          (levelId === 2 && latest.boatState === 'sailing');

        if ((levelId === 3 || levelId === 4) && cfg.isComplete(latest)) {
          setWorldState((prev) => ({ ...prev, festivalLightsOn: true }));
          recordLevelCompletion(levelId, latest, nextHistory);
          sound.playLevelWin();
          scheduleTimer(() => {
            setResultModal('success');
          }, 550);
        } else if (nextRemaining === 0 && !isWinningInMotion && !cfg.isComplete(latest)) {
          sound.playLevelFail();
          setResultModal('failure');
        }
      }, finishDelay);
      return;
    }

    if (outcome.progressMade) {
      scheduleTimer(() => sound.playObjectiveDone(), 350);
    } else {
      scheduleTimer(() => sound.playReaction(), 300);
    }

    scheduleTimer(() => {
      setIsBroadcasting(false);

      const latest = worldStateRef.current;
      const isWinningInMotion =
        (levelId === 1 && latest.cartState === 'moving') ||
        (levelId === 2 && latest.boatState === 'sailing');

      if ((levelId === 3 || levelId === 4) && cfg.isComplete(latest)) {
        setWorldState((prev) => ({ ...prev, festivalLightsOn: true }));
        recordLevelCompletion(levelId, latest, nextHistory);
        sound.playLevelWin();
        scheduleTimer(() => {
          setResultModal('success');
        }, 550);
      } else if (nextRemaining === 0 && !isWinningInMotion && !cfg.isComplete(latest)) {
        sound.playLevelFail();
        setResultModal('failure');
      }
    }, 1350);
  }, [
    screen,
    selectedForecast,
    isBroadcasting,
    showLevelIntro,
    isPaused,
    isNotebookOpen,
    resultModal,
    levelId,
    broadcastsRemaining,
    levelBroadcastHistory,
    scheduleTimer,
    recordLevelCompletion,
  ]);

  const handleCartDelivered = useCallback(() => {
    if (levelId !== 1) return;
    setWorldState((prev) => {
      if (prev.cartState === 'delivered') return prev;
      const next = { ...prev, cartState: 'delivered' as const };
      worldStateRef.current = next;
      return next;
    });
    recordLevelCompletion(1, worldStateRef.current, levelBroadcastHistory);
    sound.playLevelWin();
    scheduleTimer(() => {
      setIsBroadcasting(false);
      setResultModal('success');
    }, 500);
  }, [levelId, levelBroadcastHistory, recordLevelCompletion, scheduleTimer]);

  const handleBoatDocked = useCallback(() => {
    if (levelId !== 2) return;
    setWorldState((prev) => {
      if (prev.boatState === 'docked') return prev;
      const next = { ...prev, boatState: 'docked' as const };
      worldStateRef.current = next;
      return next;
    });
    recordLevelCompletion(2, worldStateRef.current, levelBroadcastHistory);
    sound.playLevelWin();
    scheduleTimer(() => {
      setIsBroadcasting(false);
      setResultModal('success');
    }, 500);
  }, [levelId, levelBroadcastHistory, recordLevelCompletion, scheduleTimer]);

  const handleContinueAfterWin = useCallback(() => {
    if (levelId === 1) {
      loadLevel(2, true);
    } else if (levelId === 2) {
      loadLevel(3, true);
    } else if (levelId === 3) {
      loadLevel(4, true);
    } else if (levelId === 4) {
      clearAllTimers();
      sound.playFestivalFanfare();
      setScreen('FESTIVAL_ENDING');
    }
  }, [levelId, loadLevel, clearAllTimers]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'HOW_TO_PLAY' && e.key === 'Escape') {
        e.preventDefault();
        if (howToPlayReturn === 'PAUSED') {
          setScreen('PLAYING');
          setIsPaused(true);
        } else {
          setScreen('MAIN_MENU');
        }
        return;
      }

      if (screen !== 'PLAYING') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (isNotebookOpen) {
          setIsNotebookOpen(false);
        } else if (selectedTargetId && !isPaused) {
          setSelectedTargetId(null);
        } else if (resultModal === null && !showLevelIntro) {
          setIsPaused((p) => !p);
        }
        return;
      }

      if (isPaused || showLevelIntro || resultModal !== null) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        sound.playNotebook();
        setIsNotebookOpen((open) => {
          const next = !open;
          if (next) setTutorialNotebookDone(true);
          return next;
        });
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        sound.playClick();
        handleToggleFullscreen();
        return;
      }

      if (isNotebookOpen) return;

      if (e.key === '1') {
        if (!isBroadcasting) {
          sound.playSelectForecast();
          setSelectedForecast('SUNNY');
        }
      } else if (e.key === '2') {
        if (!isBroadcasting) {
          sound.playSelectForecast();
          setSelectedForecast('RAIN');
        }
      } else if (e.key === '3') {
        if (!isBroadcasting) {
          sound.playSelectForecast();
          setSelectedForecast('WIND');
        }
      } else if (e.key === '4') {
        if (!isBroadcasting) {
          sound.playSelectForecast();
          setSelectedForecast('FOG');
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleBroadcast();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        sound.playClick();
        loadLevel(levelId, false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    howToPlayReturn,
    isNotebookOpen,
    selectedTargetId,
    isPaused,
    showLevelIntro,
    resultModal,
    isBroadcasting,
    levelId,
    handleBroadcast,
    handleToggleFullscreen,
    loadLevel,
  ]);

  const currentLevel = LEVEL_CONFIGS[levelId];
  const relevantTargetIds = useMemo(() => currentLevel.getRelevantTargetIds(), [currentLevel]);

  if (screen === 'MAIN_MENU') {
    return (
      <MainMenu
        muted={muted}
        onToggleMute={handleToggleMute}
        onPlay={() => {
          sound.unlock();
          setScreen('STORY_INTRO');
        }}
        onHowToPlay={() => {
          sound.unlock();
          setHowToPlayReturn('MAIN_MENU');
          setScreen('HOW_TO_PLAY');
        }}
      />
    );
  }

  if (screen === 'STORY_INTRO') {
    return (
      <StoryIntro
        onComplete={() => {
          sound.unlock();
          resetRunProgress();
          loadLevel(1, true);
          setScreen('PLAYING');
        }}
      />
    );
  }

  if (screen === 'HOW_TO_PLAY') {
    return (
      <HowToPlay
        backLabel={howToPlayReturn === 'PAUSED' ? 'Back to Pause Menu' : 'Back to Menu'}
        onBack={() => {
          if (howToPlayReturn === 'PAUSED') {
            setScreen('PLAYING');
            setIsPaused(true);
          } else {
            setScreen('MAIN_MENU');
          }
        }}
      />
    );
  }

  if (screen === 'FESTIVAL_ENDING') {
    return (
      <FestivalEnding
        runRecords={runRecords}
        muted={muted}
        onToggleMute={handleToggleMute}
        onPlayAgain={() => {
          sound.stopFestivalMusic();
          resetRunProgress();
          loadLevel(1, true);
          setScreen('PLAYING');
        }}
        onMainMenu={() => {
          sound.stopFestivalMusic();
          setScreen('MAIN_MENU');
        }}
      />
    );
  }

  const currentObjectives = currentLevel.getObjectives(worldState);
  const inspectedTarget = selectedTargetId
    ? currentLevel.getInvestigationTarget(selectedTargetId, worldState)
    : null;
  const investigatedCount = relevantTargetIds.filter((id) => investigatedIds.has(id)).length;
  const notebookCount = Object.keys(discoveredClues[levelId] ?? {}).length;

  return (
    <>
      <GameHUD
        level={currentLevel}
        objectives={currentObjectives}
        actualWeather={currentLevel.actualWeather}
        selectedForecast={selectedForecast}
        lastBroadcastWeather={worldState.lastBroadcastWeather}
        broadcastsRemaining={broadcastsRemaining}
        isBroadcasting={isBroadcasting}
        inspectedTarget={inspectedTarget}
        investigatedCount={investigatedCount}
        totalCluesCount={relevantTargetIds.length}
        notebookCount={notebookCount}
        feedback={feedback}
        activeDominoLog={dominoLog}
        muted={muted}
        isFullscreen={isFullscreen}
        tutorialOverlay={
          tutorialStep !== null && !showLevelIntro && !isPaused && resultModal === null ? (
            <TutorialOverlay
              stepIndex={tutorialStep}
              npcInspected={tutorialNpcDone}
              objectInspected={tutorialObjectDone}
              notebookOpened={tutorialNotebookDone}
              onPrev={() => setTutorialStep((s) => (s !== null ? Math.max(0, s - 1) : null))}
              onNext={() =>
                setTutorialStep((s) =>
                  s === null ? null : s + 1 >= TOTAL_TUTORIAL_STEPS ? null : s + 1
                )
              }
              onSkip={() => setTutorialStep(null)}
            />
          ) : undefined
        }
        onSelectForecast={setSelectedForecast}
        onBroadcast={handleBroadcast}
        onCloseInspection={() => setSelectedTargetId(null)}
        onOpenNotebook={handleOpenNotebook}
        onPause={() => setIsPaused(true)}
        onRestart={() => loadLevel(levelId, false)}
        onToggleMute={handleToggleMute}
        onToggleFullscreen={handleToggleFullscreen}
      >
        <TownCanvas
          actualWeather={currentLevel.actualWeather}
          worldState={worldState}
          levelId={levelId}
          paused={isPaused || isNotebookOpen}
          selectedTargetId={selectedTargetId}
          relevantTargetIds={relevantTargetIds}
          investigatedIds={investigatedIds}
          activeDomino={
            dominoLog && dominoLog.isAnimating
              ? { chain: dominoLog.chain, activeStepIndex: dominoLog.activeStepIndex }
              : null
          }
          onSelectTarget={handleSelectTarget}
          onCartDelivered={handleCartDelivered}
          onBoatDocked={handleBoatDocked}
        />
        <WeatherParticles
          actualWeather={currentLevel.actualWeather}
          paused={isPaused || isNotebookOpen}
          className="z-10"
        />
      </GameHUD>

      {/* Level Intro Briefing */}
      {showLevelIntro && (
        <LevelIntroModal
          level={currentLevel}
          onStart={() => {
            sound.unlock();
            setShowLevelIntro(false);
            if (levelId === 1 && !tutorialStartedOnce) {
              setTutorialStartedOnce(true);
              setTutorialStep(0);
            }
          }}
        />
      )}

      {/* Clue Notebook Modal */}
      {isNotebookOpen && (
        <ClueNotebookModal
          activeLevelId={levelId}
          discoveredClues={discoveredClues}
          onClose={() => setIsNotebookOpen(false)}
        />
      )}

      {/* Pause Menu */}
      {isPaused && (
        <PauseModal
          muted={muted}
          ambienceVolume={ambienceVolume}
          sfxVolume={sfxVolume}
          onResume={() => setIsPaused(false)}
          onRestart={() => loadLevel(levelId, false)}
          onHowToPlay={() => {
            setHowToPlayReturn('PAUSED');
            setScreen('HOW_TO_PLAY');
          }}
          onReplayTutorial={() => {
            setIsPaused(false);
            setTutorialStartedOnce(true);
            setTutorialNpcDone(false);
            setTutorialObjectDone(false);
            setTutorialNotebookDone(false);
            setTutorialStep(0);
          }}
          onMainMenu={() => {
            clearAllTimers();
            setIsPaused(false);
            setIsNotebookOpen(false);
            setTutorialStep(null);
            setScreen('MAIN_MENU');
          }}
          onToggleMute={handleToggleMute}
          onChangeAmbienceVolume={handleChangeAmbienceVolume}
          onChangeSfxVolume={handleChangeSfxVolume}
        />
      )}

      {/* Level Success / Failure Modal */}
      {resultModal && (
        <LevelResultModal
          mode={resultModal}
          level={currentLevel}
          worldState={worldState}
          broadcastsUsed={currentLevel.maxBroadcasts - broadcastsRemaining}
          onContinue={resultModal === 'success' ? handleContinueAfterWin : undefined}
          onRestart={() => loadLevel(levelId, false)}
        />
      )}
    </>
  );
}
