import React from 'react';
import { ArrowRight, RotateCcw, CheckCircle2, AlertTriangle, Radio } from 'lucide-react';
import { LevelConfig, WorldState } from '../game/types';
import { WeatherIcon } from './WeatherIcon';
import { sound } from '../game/sound';

interface LevelIntroModalProps {
  level: LevelConfig;
  onStart: () => void;
}

export const LevelIntroModal: React.FC<LevelIntroModalProps> = ({ level, onStart }) => {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#142330]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-intro-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFBF4] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E5D7C3]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="font-mono-nums text-xs font-bold tracking-wider px-2.5 py-1 rounded-lg bg-[#1D2D3E] text-white">
            {level.numberLabel} · {level.difficulty}
          </span>
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#E3F2FA] border border-[#8EBED9] text-xs font-semibold text-[#225E80]">
            <WeatherIcon weather={level.actualWeather} size={18} />
            <span>Actual Weather: {level.actualWeather}</span>
          </div>
        </div>

        <h2
          id="level-intro-title"
          className="font-display text-3xl font-bold text-[#1D2D3E] mb-2"
        >
          {level.title}
        </h2>
        <p className="text-xs font-semibold text-[#2A9D8F] uppercase tracking-wider mb-4">
          {level.location}
        </p>

        <p className="text-sm md:text-base text-[#36495C] leading-relaxed mb-5">
          {level.introStory}
        </p>

        <div className="rounded-2xl bg-[#F3F8FA] border border-[#D4E3EB] p-4 mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[#2E6F95] mb-1">
            Mission Objective
          </div>
          <div className="text-sm font-semibold text-[#1D2D3E]">
            {level.objectiveSummary}
          </div>
          <div className="mt-2 text-xs font-bold text-[#C85A44]">
            Broadcast Budget: {level.maxBroadcasts} broadcasts · Click residents first to uncover clues!
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onStart();
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white font-semibold text-base shadow-md cursor-pointer"
        >
          <Radio className="w-4 h-4" />
          <span>Enter Bellwether Bay</span>
        </button>
      </div>
    </div>
  );
};

interface LevelResultModalProps {
  mode: 'success' | 'failure';
  level: LevelConfig;
  worldState: WorldState;
  broadcastsUsed: number;
  onContinue?: () => void;
  onRestart: () => void;
}

export const LevelResultModal: React.FC<LevelResultModalProps> = ({
  mode,
  level,
  worldState,
  broadcastsUsed,
  onContinue,
  onRestart,
}) => {
  const isSuccess = mode === 'success';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#142330]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FFFBF4] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E5D7C3]">
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`p-3 rounded-2xl ${
              isSuccess
                ? 'bg-[#E0F5F0] text-[#1F7A6E]'
                : 'bg-[#FDEAE6] text-[#C85A44]'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <AlertTriangle className="w-7 h-7" />
            )}
          </div>
          <div>
            <div className="text-xs font-bold tracking-wider uppercase text-[#52657A]">
              {level.numberLabel} · {isSuccess ? 'Mission Completed' : 'Broadcasts Exhausted'}
            </div>
            <h2
              id="result-title"
              className="font-display text-2xl md:text-3xl font-bold text-[#1D2D3E]"
            >
              {isSuccess ? level.successHeadline : level.failureHeadline}
            </h2>
          </div>
        </div>

        <p className="text-sm md:text-base text-[#36495C] leading-relaxed mb-5">
          {isSuccess ? level.successExplanation : level.failureExplanation(worldState)}
        </p>

        <div className="rounded-2xl bg-[#F7EFE2] border border-[#E2D4C0] px-4 py-3 flex items-center justify-between gap-3 mb-6 text-xs text-[#46586B]">
          <div className="flex items-center gap-2.5">
            <WeatherIcon weather={level.actualWeather} size={22} className="shrink-0" />
            <span>
              Actual sky: <strong className="text-[#1D2D3E]">{level.actualWeather}</strong> (unchanged)
            </span>
          </div>
          <span className="font-mono-nums font-bold text-[#1D2D3E]">
            Used {broadcastsUsed}/{level.maxBroadcasts}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm cursor-pointer ${
              isSuccess
                ? 'bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] border border-[#C6DAE4]'
                : 'flex-1 bg-[#E06D53] hover:bg-[#CC5B42] text-white shadow-md'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Level</span>
          </button>

          {isSuccess && onContinue && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onContinue();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white font-semibold text-sm shadow-md cursor-pointer"
            >
              <span>{level.id === 4 ? 'Start Harbour Lights Festival' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
