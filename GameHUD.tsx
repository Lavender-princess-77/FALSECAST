import React from 'react';
import {
  Pause,
  RotateCcw,
  Radio,
  CheckCircle2,
  Circle,
  Volume2,
  VolumeX,
  Search,
  X,
  AlertTriangle,
  Zap,
  CloudSun,
  BookOpen,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
  DominoChain,
  InvestigationTarget,
  LevelConfig,
  ObjectiveItem,
  WeatherType,
} from '../game/types';
import { WeatherIcon } from './WeatherIcon';
import { sound } from '../game/sound';

interface GameHUDProps {
  level: LevelConfig;
  objectives: ObjectiveItem[];
  actualWeather: WeatherType;
  selectedForecast: WeatherType | null;
  lastBroadcastWeather: WeatherType | null;
  broadcastsRemaining: number;
  isBroadcasting: boolean;
  inspectedTarget: InvestigationTarget | null;
  investigatedCount: number;
  totalCluesCount: number;
  feedback: {
    title: string;
    detail: string;
    progressMade: boolean;
    setback?: boolean;
  } | null;
  activeDominoLog: {
    chain: DominoChain;
    activeStepIndex: number;
    isAnimating: boolean;
  } | null;
  muted: boolean;
  isFullscreen: boolean;
  notebookCount: number;
  tutorialOverlay?: React.ReactNode;
  onSelectForecast: (w: WeatherType) => void;
  onBroadcast: () => void;
  onCloseInspection: () => void;
  onOpenNotebook: () => void;
  onPause: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  children: React.ReactNode;
}

const FORECAST_OPTIONS: Array<{
  type: WeatherType;
  label: string;
  shortcut: string;
  hint: string;
  activeBg: string;
  activeBorder: string;
}> = [
  {
    type: 'SUNNY',
    label: 'SUNNY',
    shortcut: '1',
    hint: 'Clear skies',
    activeBg: 'bg-[#FFF5D6]',
    activeBorder: 'border-[#E59819]',
  },
  {
    type: 'RAIN',
    label: 'RAIN',
    shortcut: '2',
    hint: 'Heavy showers',
    activeBg: 'bg-[#E1F1FA]',
    activeBorder: 'border-[#2E6F95]',
  },
  {
    type: 'WIND',
    label: 'WIND',
    shortcut: '3',
    hint: 'Coastal gusts',
    activeBg: 'bg-[#E0F5F0]',
    activeBorder: 'border-[#2A9D8F]',
  },
  {
    type: 'FOG',
    label: 'FOG',
    shortcut: '4',
    hint: 'Low visibility',
    activeBg: 'bg-[#EDF1F5]',
    activeBorder: 'border-[#5E7082]',
  },
];

const ATMOSPHERIC_LABELS: Record<WeatherType, string> = {
  SUNNY: 'Clear coastal air',
  RAIN: 'Steady coastal rain',
  WIND: 'Brisk bay gusts',
  FOG: 'Dense sea mist',
};

const DOMINO_PHASE_LABELS: Record<string, string> = {
  NPC_REACTION: '1. NPC Reaction',
  ENV_CHANGE: '2. World Change',
  SECONDARY_SYSTEM: '3. Linked System',
  GAMEPLAY_CONSEQUENCE: '4. Gameplay Impact',
};

export const GameHUD: React.FC<GameHUDProps> = ({
  level,
  objectives,
  actualWeather,
  selectedForecast,
  lastBroadcastWeather,
  broadcastsRemaining,
  isBroadcasting,
  inspectedTarget,
  investigatedCount,
  totalCluesCount,
  feedback,
  activeDominoLog,
  muted,
  isFullscreen,
  notebookCount,
  tutorialOverlay,
  onSelectForecast,
  onBroadcast,
  onCloseInspection,
  onOpenNotebook,
  onPause,
  onRestart,
  onToggleMute,
  onToggleFullscreen,
  children,
}) => {
  const completedCount = objectives.filter((o) => o.completed).length;

  const broadcastStatusText = isBroadcasting
    ? 'Transmitting...'
    : broadcastsRemaining <= 0
    ? 'No broadcasts left'
    : selectedForecast
    ? `Ready · ${selectedForecast}`
    : lastBroadcastWeather
    ? `Last sent: ${lastBroadcastWeather}`
    : 'Select forecast';

  return (
    <div className="w-full min-h-screen lg:h-screen flex flex-col overflow-y-auto lg:overflow-hidden bg-[#BEE3F8] select-none">
      {/* TOP BAR: Level Info, Professional Weather Panel & System Controls */}
      <header className="relative z-20 shrink-0 bg-[#FFFBF4]/95 backdrop-blur-sm border-b border-[#DFD2C0] px-4 lg:px-5 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5 shadow-xs">
        {/* Zone 1: Level & Location */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="font-mono-nums text-xs font-bold tracking-wider px-2.5 py-1 rounded-lg bg-[#1D2D3E] text-[#FFFDF7] whitespace-nowrap shrink-0">
            {level.numberLabel}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold text-[#1D2D3E] leading-tight truncate">
              {level.title}
            </h1>
            <p className="text-xs text-[#52657A] truncate">
              {level.location} · {level.difficulty}
            </p>
          </div>
        </div>

        {/* Zone 2: Weather Information Panel (Actual Sky vs Player Broadcast) */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {/* ACTUAL WEATHER + ATMOSPHERIC CONDITION */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#E3F2FA] border border-[#8EBED9] shrink-0"
            title="Real sky over Bellwether Bay — radio broadcasts never alter the actual weather."
          >
            <WeatherIcon weather={actualWeather} size={22} className="shrink-0" />
            <div className="leading-tight">
              <div className="flex items-center gap-1 text-[10px] font-bold tracking-wider text-[#225E80] uppercase whitespace-nowrap">
                <CloudSun className="w-3 h-3 shrink-0" />
                <span>Actual Sky</span>
              </div>
              <div className="text-xs font-bold text-[#1D2D3E] flex items-center gap-1.5 whitespace-nowrap">
                <span>{actualWeather}</span>
                <span className="hidden xl:inline text-[11px] font-medium text-[#3E647A]">
                  · {ATMOSPHERIC_LABELS[actualWeather]}
                </span>
              </div>
            </div>
          </div>

          {/* PLAYER BROADCAST SELECTION & STATUS */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FDF2EC] border border-[#E6B8A6] shrink-0"
            title="Current radio broadcast selection and transmission status"
          >
            <Radio
              className={`w-4 h-4 shrink-0 ${
                isBroadcasting ? 'text-[#E06D53] animate-pulse' : 'text-[#C85A44]'
              }`}
            />
            <div className="leading-tight">
              <div className="text-[10px] font-bold tracking-wider text-[#B84128] uppercase whitespace-nowrap">
                Broadcast Status
              </div>
              <div className="text-xs font-bold text-[#1D2D3E] whitespace-nowrap">
                {broadcastStatusText}
              </div>
            </div>
          </div>

          {/* DOMINO PROTOCOL INDICATOR */}
          <div
            className={`hidden 2xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-bold tracking-wider uppercase whitespace-nowrap transition-colors ${
              activeDominoLog?.isAnimating
                ? 'bg-[#1D2D3E] border-[#E06D53] text-[#FFE082]'
                : activeDominoLog
                ? 'bg-[#E0F5F0] border-[#2A9D8F] text-[#1F7A6E]'
                : 'bg-[#F7EFE2] border-[#DFD2C0] text-[#52657A]'
            }`}
            title="Path A: The Domino Protocol — One broadcast triggers linked multi-step town consequences"
          >
            <Zap
              className={`w-3.5 h-3.5 shrink-0 ${
                activeDominoLog?.isAnimating ? 'text-[#FF8A75]' : ''
              }`}
            />
            <span>Domino Protocol</span>
          </div>

          {/* REMAINING BROADCASTS */}
          <div
            key={broadcastsRemaining}
            className={`px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap font-mono-nums ${
              broadcastsRemaining <= 1
                ? 'bg-[#FDEAE6] border-[#E06D53] text-[#B84128]'
                : 'bg-[#FFF5D6] border-[#E5B84B] text-[#7D5508]'
            }`}
            title="Remaining broadcasts for this level"
          >
            Left: {broadcastsRemaining}/{level.maxBroadcasts}
          </div>
        </div>

        {/* Zone 3: Audio, Fullscreen, Restart & Pause Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] border border-[#C6DAE4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2D3E]"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Sound Off' : 'Sound On'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#E06955]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#2A9D8F]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onToggleFullscreen();
            }}
            className="p-2 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] border border-[#C6DAE4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2D3E]"
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit Fullscreen (F)' : 'Fullscreen (F)'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-[#2E6F95]" />
            ) : (
              <Maximize2 className="w-4 h-4 text-[#2E6F95]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] text-xs font-semibold border border-[#C6DAE4] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2D3E]"
            title="Restart level (R)"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Restart</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPause();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1D2D3E] hover:bg-[#2C4157] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2D3E]"
            title="Pause game (Esc)"
          >
            <Pause className="w-3.5 h-3.5 shrink-0" />
            <span>Pause</span>
          </button>
        </div>
      </header>

      {/* MIDDLE WORKSPACE: Unobstructed Isometric Town + Dedicated Side Panel */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* MAIN AREA: Isometric Town Viewport */}
        <main className="relative flex-1 min-w-0 min-h-[340px] lg:min-h-0 overflow-hidden">
          {children}
          {activeDominoLog && activeDominoLog.isAnimating && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute top-3 inset-x-3 z-20 flex justify-center"
            >
              <div className="max-w-xl w-full sm:w-auto bg-[#1D2D3E]/94 backdrop-blur-md text-[#FFFBF4] border-2 border-[#E59819] rounded-2xl px-4 py-2.5 shadow-2xl flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-[#E06D53] text-white shrink-0">
                  <Zap className="w-4 h-4 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#FFE082]">
                    <span>
                      Domino Chain · Step {activeDominoLog.activeStepIndex + 1}/
                      {activeDominoLog.chain.steps.length}
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-[#2C4157] text-[#8CE0D3]">
                      {DOMINO_PHASE_LABELS[
                        activeDominoLog.chain.steps[activeDominoLog.activeStepIndex]?.phase ?? ''
                      ] ?? 'Consequence'}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {activeDominoLog.chain.steps[activeDominoLog.activeStepIndex]?.label}
                  </div>
                </div>
              </div>
            </div>
          )}
          {tutorialOverlay}
        </main>

        {/* SIDE PANEL: Objectives, Clue Inspector & Domino Event Log */}
        <aside className="w-full lg:w-[330px] xl:w-[376px] shrink-0 bg-[#FFFBF4] border-t lg:border-t-0 lg:border-l border-[#DFD2C0] flex flex-col min-h-0 lg:overflow-y-auto divide-y divide-[#EAE0CF]">
          {/* Section 1: Mission Objectives */}
          <section className="p-3.5 lg:p-4" aria-label="Mission Objectives">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#52657A]">
                Mission Objectives
              </h2>
              <span className="font-mono-nums text-xs font-bold text-[#1F7A6E]">
                {completedCount}/{objectives.length} Done
              </span>
            </div>
            <ul className="space-y-1.5">
              {objectives.map((obj) => (
                <li
                  key={obj.id}
                  className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                    obj.completed
                      ? 'bg-[#E8F7F4] text-[#1F7A6E] line-through'
                      : obj.isNew
                      ? 'bg-[#FFF5F2] border border-[#E06D53]/40 text-[#9B331C] font-semibold'
                      : 'bg-[#F7EFE2]/70 text-[#2B3E50] font-medium'
                  }`}
                >
                  {obj.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2A9D8F] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-[#9AA8B6] shrink-0 mt-0.5" />
                  )}
                  <span className="leading-snug flex-1">
                    {obj.isNew && !obj.completed && (
                      <span className="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-[#E06D53] text-white text-[10px] font-bold tracking-wide uppercase align-middle">
                        NEW
                      </span>
                    )}
                    {obj.label}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Section 2: Observation & Clue Inspector */}
          <section className="p-3.5 lg:p-4" aria-label="Town Investigation">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#52657A]">
                <Search className="w-3.5 h-3.5 text-[#E06D53] shrink-0" />
                <span>Town Inspection</span>
                <span className="font-mono-nums text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#F7EFE2] text-[#52657A]">
                  {investigatedCount}/{totalCluesCount}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playNotebook();
                  onOpenNotebook();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] text-[11px] font-bold border border-[#C6DAE4] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#1D2D3E]"
                title="Open Clue Notebook (N)"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#2A9D8F] shrink-0" />
                <span>Clue Notebook</span>
                <span className="font-mono-nums px-1.5 py-0.2 rounded bg-white text-[#225E80] border border-[#C6DAE4] text-[10px]">
                  {notebookCount}
                </span>
              </button>
            </div>

            {inspectedTarget ? (
              <div className="rounded-xl bg-[#F7EFE2] border border-[#E2D4C0] p-3 text-[#1D2D3E]">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#2A9D8F]">
                      {inspectedTarget.role} · {inspectedTarget.statusLabel}
                    </div>
                    <h3 className="font-display text-base font-bold leading-tight text-[#1D2D3E]">
                      {inspectedTarget.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onCloseInspection();
                    }}
                    className="p-1 rounded-lg hover:bg-[#EAE0CF] text-[#52657A] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#1D2D3E]"
                    aria-label="Close inspection panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#36495C] leading-relaxed mb-2">
                  {inspectedTarget.clue}
                </p>
                <div className="text-[11px] font-semibold text-[#B84128] pt-1.5 border-t border-[#E2D4C0]">
                  Note: {inspectedTarget.hintNote}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#52657A] leading-relaxed bg-[#F7EFE2]/60 border border-[#EAE0CF] rounded-xl px-3 py-2.5">
                Click any resident or <strong className="text-[#1D2D3E]">?</strong> marker in town to inspect reactions and mechanical links before broadcasting.
              </p>
            )}
          </section>

          {/* Section 3: Broadcast Outcome & Domino Event Log */}
          <section className="p-3.5 lg:p-4 flex-1 flex flex-col gap-2.5" aria-label="Broadcast and Domino Log">
            {feedback && (
              <div
                className={`rounded-xl p-3 border flex items-start gap-2.5 ${
                  feedback.setback
                    ? 'bg-[#FFF5F3] border-[#E06D53]'
                    : feedback.progressMade
                    ? 'bg-[#EEF9F6] border-[#2A9D8F]'
                    : 'bg-[#F7EFE2] border-[#DFD2C0]'
                }`}
              >
                <div
                  className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                    feedback.setback
                      ? 'bg-[#FDEAE6] text-[#B84128]'
                      : feedback.progressMade
                      ? 'bg-[#D6F1EA] text-[#1F7A6E]'
                      : 'bg-[#EAE0CF] text-[#C85A44]'
                  }`}
                >
                  {feedback.setback ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <Radio className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#52657A]">
                    Player Broadcast Result
                  </div>
                  <div className="text-xs font-bold text-[#1D2D3E] leading-snug">
                    {feedback.title}
                  </div>
                  <p className="text-xs text-[#46586B] leading-snug mt-0.5">
                    {feedback.detail}
                  </p>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C85A44]">
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {activeDominoLog ? 'DOMINO EFFECT ACTIVATED!' : 'Domino Event Log'}
                  </span>
                </div>
                {activeDominoLog && (
                  <span className="font-mono-nums text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1D2D3E] text-[#FFE082]">
                    {activeDominoLog.chain.triggerForecast}
                  </span>
                )}
              </div>

              <div className="text-[10px] font-bold uppercase tracking-wider text-[#2A9D8F] mb-2">
                ONE BROADCAST. MULTIPLE CONSEQUENCES.
              </div>

              {activeDominoLog ? (
                <div>
                  <div className="text-[11px] font-semibold text-[#46586B] bg-[#F7EFE2] border border-[#E2D4C0] rounded-lg px-2.5 py-1.5 mb-2">
                    {activeDominoLog.chain.title} · {activeDominoLog.chain.situationLabel}
                  </div>

                  <ol className="space-y-1.5">
                    {activeDominoLog.chain.steps.map((step, idx) => {
                      const isVisible = idx <= activeDominoLog.activeStepIndex;
                      const isCurrent =
                        activeDominoLog.isAnimating && idx === activeDominoLog.activeStepIndex;
                      const isDone =
                        idx < activeDominoLog.activeStepIndex ||
                        (!activeDominoLog.isAnimating && idx <= activeDominoLog.activeStepIndex);

                      return (
                        <li
                          key={step.stepNumber}
                          className={`flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-all duration-200 ${
                            !isVisible
                              ? 'opacity-30 bg-transparent'
                              : isCurrent
                              ? 'bg-[#FFF5D6] border border-[#E59819] text-[#1D2D3E] font-semibold'
                              : 'bg-[#EDF5F8] border border-[#D4E3EB] text-[#2B3E50]'
                          }`}
                        >
                          <span
                            className={`font-mono-nums text-[10px] font-bold w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                              isCurrent
                                ? 'bg-[#E06D53] text-white'
                                : isDone
                                ? 'bg-[#2A9D8F] text-white'
                                : 'bg-[#DCE4EA] text-[#52657A]'
                            }`}
                          >
                            {step.stepNumber}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[9px] font-bold uppercase tracking-wider text-[#2A9D8F]">
                              {DOMINO_PHASE_LABELS[step.phase] ?? step.phase}
                            </div>
                            <span className="leading-snug block">{step.label}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  {!activeDominoLog.isAnimating && (
                    <div className="mt-2 text-[11px] text-[#1F7A6E] bg-[#E8F7F4] border border-[#BEE6DD] rounded-lg px-2.5 py-1.5 leading-snug font-medium">
                      {activeDominoLog.chain.finalFeedbackDetail}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[#52657A] leading-relaxed bg-[#F7EFE2]/60 border border-[#EAE0CF] rounded-xl px-3 py-2.5">
                  Broadcast a forecast below to watch state-dependent causal chains unfold step by step.
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>

      {/* BOTTOM CONTROL PANEL: Player Broadcast Choices (Distinct from Actual Weather) */}
      <footer className="relative z-20 shrink-0 bg-[#FFFBF4]/95 backdrop-blur-sm border-t border-[#DFD2C0] px-4 lg:px-6 py-2.5 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="hidden xl:flex flex-col shrink-0 pr-3 border-r border-[#E2D4C0]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#C85A44]">
              <Radio className="w-3.5 h-3.5 shrink-0" />
              <span>Player Broadcast</span>
            </div>
            <div className="text-xs font-medium text-[#52657A] whitespace-nowrap">
              {selectedForecast ? `Selected: ${selectedForecast}` : 'Pick forecast townsfolk hear'}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1">
            {FORECAST_OPTIONS.map((opt) => {
              const isSelected = selectedForecast === opt.type;
              return (
                <button
                  key={opt.type}
                  type="button"
                  disabled={isBroadcasting}
                  aria-pressed={isSelected}
                  onClick={() => {
                    sound.playSelectForecast();
                    onSelectForecast(opt.type);
                  }}
                  className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 text-left transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2D3E] ${
                    isSelected
                      ? `${opt.activeBg} ${opt.activeBorder} shadow-sm -translate-y-0.5`
                      : 'bg-white hover:bg-[#F7F9FA] border-[#DCE4EA] hover:border-[#AEC2D1]'
                  }`}
                >
                  <div className="shrink-0">
                    <WeatherIcon weather={opt.type} size={28} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-display text-sm font-bold text-[#1D2D3E] truncate">
                        {opt.label}
                      </span>
                      <span className="hidden sm:inline-block font-mono-nums text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EDF2F5] text-[#52657A] shrink-0">
                        {opt.shortcut}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#52657A] truncate">
                      {opt.hint}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={!selectedForecast || isBroadcasting || broadcastsRemaining <= 0}
            onClick={onBroadcast}
            className={`w-full md:w-48 lg:w-52 shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-display font-bold text-sm sm:text-base tracking-wide shadow-sm transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D2D3E] ${
              !selectedForecast || isBroadcasting || broadcastsRemaining <= 0
                ? 'bg-[#C9D3DC] text-[#6B7D8D] cursor-not-allowed'
                : 'bg-[#E06D53] hover:bg-[#CC5B42] text-white active:scale-[0.98] cursor-pointer'
            }`}
          >
            <Radio className={`w-4 h-4 shrink-0 ${isBroadcasting ? 'animate-pulse' : ''}`} />
            <span>{isBroadcasting ? 'BROADCASTING...' : 'BROADCAST'}</span>
            <span className="hidden md:inline font-mono-nums text-xs opacity-85 font-sans">
              [Space]
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};
