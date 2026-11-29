import React from 'react';
import {
  Play,
  RotateCcw,
  BookOpen,
  Home,
  Volume2,
  VolumeX,
  Compass,
  Music,
} from 'lucide-react';
import { sound } from '../game/sound';

interface PauseModalProps {
  muted: boolean;
  ambienceVolume: number;
  sfxVolume: number;
  onResume: () => void;
  onRestart: () => void;
  onHowToPlay: () => void;
  onReplayTutorial: () => void;
  onMainMenu: () => void;
  onToggleMute: () => void;
  onChangeAmbienceVolume: (v: number) => void;
  onChangeSfxVolume: (v: number) => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  muted,
  ambienceVolume,
  sfxVolume,
  onResume,
  onRestart,
  onHowToPlay,
  onReplayTutorial,
  onMainMenu,
  onToggleMute,
  onChangeAmbienceVolume,
  onChangeSfxVolume,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#142330]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-sm max-h-[90vh] overflow-y-auto bg-[#FFFBF4] rounded-3xl p-6 sm:p-7 shadow-2xl border border-[#E5D7C3]">
        <h2
          id="pause-title"
          className="font-display text-3xl font-bold text-[#1D2D3E] text-center mb-1"
        >
          Station Paused
        </h2>
        <p className="text-xs text-[#52657A] text-center mb-5">
          Bellwether Bay awaits your next broadcast
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onResume();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white font-semibold text-sm shadow-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] font-semibold text-sm border border-[#C6DAE4] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Level</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onHowToPlay();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] font-semibold text-sm border border-[#C6DAE4] cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#2A9D8F]" />
            <span>How to Play</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onReplayTutorial();
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] font-semibold text-sm border border-[#C6DAE4] cursor-pointer"
          >
            <Compass className="w-4 h-4 text-[#D97706]" />
            <span>Replay Tutorial</span>
          </button>

          {/* Audio Mixing Panel */}
          <div className="rounded-2xl bg-[#F8F1E5] border border-[#E5D7C3] p-3.5 space-y-2.5 mt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1D2D3E] uppercase tracking-wider">
                Audio Settings
              </span>
              <button
                type="button"
                onClick={onToggleMute}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-[#EDF5F8] text-[#1D2D3E] text-xs font-semibold border border-[#DFD2C0] cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-[#E06955]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#2A9D8F]" />
                )}
                <span>{muted ? 'Muted' : 'Active'}</span>
              </button>
            </div>

            <label className="block">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#46586B] mb-1">
                <span className="inline-flex items-center gap-1">
                  <Music className="w-3 h-3 text-[#2E6F95]" />
                  <span>Ambience &amp; Waves</span>
                </span>
                <span className="font-mono-nums">{Math.round(ambienceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(ambienceVolume * 100)}
                onChange={(e) => onChangeAmbienceVolume(Number(e.target.value) / 100)}
                className="w-full accent-[#2A9D8F] cursor-pointer"
                aria-label="Ambience volume"
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#46586B] mb-1">
                <span className="inline-flex items-center gap-1">
                  <Volume2 className="w-3 h-3 text-[#E06D53]" />
                  <span>Sound Effects</span>
                </span>
                <span className="font-mono-nums">{Math.round(sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(sfxVolume * 100)}
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                className="w-full accent-[#E06D53] cursor-pointer"
                aria-label="Sound effects volume"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onMainMenu();
            }}
            className="mt-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-[#F5EFE6] text-[#52657A] hover:text-[#1D2D3E] font-semibold text-sm border border-[#DFD2C0] cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
