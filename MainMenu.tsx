import React, { useMemo, useState } from 'react';
import { Volume2, VolumeX, Play, BookOpen, Info, Radio, X } from 'lucide-react';
import { TownCanvas } from './TownCanvas';
import { WeatherParticles } from './WeatherParticles';
import { LEVEL_CONFIGS } from '../game/levels';
import { sound } from '../game/sound';

interface MainMenuProps {
  muted: boolean;
  onToggleMute: () => void;
  onPlay: () => void;
  onHowToPlay: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  muted,
  onToggleMute,
  onPlay,
  onHowToPlay,
}) => {
  const [showCredits, setShowCredits] = useState(false);

  const previewWorld = useMemo(() => {
    const base = LEVEL_CONFIGS[1].initialWorldState();
    return {
      ...base,
      merchandiseState: 'sheltered' as const,
      bannersState: 'secured' as const,
      ropeState: 'pulled_pulley' as const,
      pulleyState: 'engaged' as const,
      passageState: 'open' as const,
      cartState: 'delivered' as const,
      marketAwningSecured: true,
      harbourSlipClear: true,
      beaconActive: true,
      boatState: 'docked' as const,
      plantsState: 'in_greenhouse' as const,
      drainageState: 'drained' as const,
      seatingState: 'arranged' as const,
    };
  }, []);

  return (
    <div className="relative w-full min-h-screen overflow-x-hidden overflow-y-auto flex flex-col justify-between bg-[#BEE3F8]">
      {/* Animated Bellwether Bay live background */}
      <div className="absolute inset-0 pointer-events-none">
        <TownCanvas
          actualWeather="SUNNY"
          worldState={previewWorld}
          levelId={null}
        />
        <WeatherParticles actualWeather="SUNNY" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#172A3A]/75 via-[#172A3A]/35 to-transparent pointer-events-none" />
      </div>

      {/* Top utility bar */}
      <div className="relative z-10 flex items-center justify-between gap-4 px-6 sm:px-8 pt-5 sm:pt-6">
        <div className="flex items-center gap-2.5 text-[#FFFDF7]/90 text-xs sm:text-sm font-medium tracking-wide">
          <Radio className="w-4 h-4 text-[#FF8A75] shrink-0" />
          <span>Bellwether Bay Community Weather Station</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFFDF7]/90 hover:bg-[#FFFDF7] text-[#1D2D3E] text-sm font-semibold shadow-sm border border-[#1D2D3E]/10 transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDF7]"
          aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
        >
          {muted ? <VolumeX className="w-4 h-4 text-[#E06955]" /> : <Volume2 className="w-4 h-4 text-[#2A9D8F]" />}
          <span>{muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </div>

      {/* Main Title Card */}
      <div className="relative z-10 flex-1 flex items-center px-6 sm:px-8 md:px-16 py-6">
        <div className="w-full max-w-lg bg-[#FFFBF4]/95 backdrop-blur-sm rounded-3xl p-7 md:p-9 shadow-2xl border border-[#E5D7C3]">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#2A9D8F] uppercase mb-3">
            <Radio className="w-3.5 h-3.5" />
            <span>Bellwether Bay · The Town That Believes</span>
          </div>

          <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight text-[#1D2D3E] leading-none mb-3">
            FALSECAST
          </h1>

          <p className="text-lg font-medium text-[#C85A44] mb-5">
            The Forecast Is Fake. The Consequences Are Real.
          </p>

          <p className="text-sm md:text-base text-[#46586B] leading-relaxed mb-8">
            Operate Bellwether Bay’s trusted weather radio. Investigate residents, uncover hidden town connections, and broadcast strategic forecasts—because the sky ignores you, yet the town reshapes around what it believes.
          </p>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onPlay();
              }}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white font-semibold text-base shadow-md transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>PLAY</span>
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onHowToPlay();
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] font-semibold text-sm border border-[#C6DAE4] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-[#2A9D8F]" />
                <span>HOW TO PLAY</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowCredits(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] font-semibold text-sm border border-[#C6DAE4] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Info className="w-4 h-4 text-[#7C6CA6]" />
                <span>CREDITS</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle footer note */}
      <div className="relative z-10 px-8 pb-5 text-xs text-[#FFFDF7]/85 font-medium">
        Single-player strategy puzzle · Keyboard & Mouse supported
      </div>

      {/* Credits Modal */}
      {showCredits && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#142330]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credits-heading"
        >
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#FFFBF4] rounded-2xl p-6 sm:p-7 shadow-2xl border border-[#E5D7C3]">
            <div className="flex items-center justify-between mb-4">
              <h2 id="credits-heading" className="font-display text-2xl font-bold text-[#1D2D3E]">
                Credits
              </h2>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowCredits(false);
                }}
                className="p-2 rounded-lg hover:bg-[#EDE3D5] text-[#46586B] cursor-pointer"
                aria-label="Close credits"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-[#46586B]">
              <div>
                <div className="font-semibold text-[#1D2D3E]">FALSECAST</div>
                <div>A 12-Hour Indie Web Game Hackathon Entry</div>
              </div>
              <div className="border-t border-[#E5D7C3] pt-3 space-y-1.5">
                <p>
                  <span className="font-semibold text-[#1D2D3E]">Setting:</span> Bellwether Bay
                </p>
                <p>
                  <span className="font-semibold text-[#1D2D3E]">Visual Engine:</span> Original HTML5 2D Isometric Canvas & Custom Vector Illustrations
                </p>
                <p>
                  <span className="font-semibold text-[#1D2D3E]">Audio:</span> Synthesized Web Audio API Coastal Chimes
                </p>
                <p>
                  <span className="font-semibold text-[#1D2D3E]">Core Premise:</span> You control what the town expects, not what the sky actually does.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowCredits(false);
              }}
              className="mt-6 w-full py-2.5 px-4 rounded-xl bg-[#1D2D3E] hover:bg-[#2C4157] text-white font-semibold text-sm cursor-pointer"
            >
              Back to Title
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
