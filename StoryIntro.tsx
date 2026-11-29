import React, { useState } from 'react';
import { ArrowRight, SkipForward, Radio } from 'lucide-react';
import { sound } from '../game/sound';

interface StoryIntroProps {
  onComplete: () => void;
}

interface StoryPanel {
  title: string;
  text: string;
  closingLine?: string;
}

const STORY_PANELS: StoryPanel[] = [
  {
    title: 'Bellwether Bay',
    text: 'Welcome to Bellwether Bay—a tight-knit harbour town perched where coastal mist meets stubborn routines.',
  },
  {
    title: 'The Town That Believes',
    text: 'Every morning, bakers, gardeners, lighthouse keepers, and botanists tune in to the hill-top weather radio before lifting a finger.',
  },
  {
    title: 'The Broadcast Booth',
    text: 'Today you step up to the console. You cannot command a single cloud in the real sky—only the forecast townsfolk hear.',
  },
  {
    title: 'Linked Consequences',
    text: 'Each resident reacts differently to what they expect, pulling ropes, valves, bells, and shutters that cascade into other systems across town.',
  },
  {
    title: 'Before Midnight Strikes',
    text: 'From blocked market lanes to a rare nocturnal bloom, investigate the townspeople carefully before you touch the dial.',
    closingLine: 'OBSERVE THE TOWN. PREDICT THEIR REACTIONS. BROADCAST WITH PURPOSE.',
  },
];

const PanelIllustration: React.FC<{ index: number }> = ({ index }) => {
  if (index === 0) {
    // Panel 1: Panoramic Bellwether Bay
    return (
      <svg viewBox="0 0 560 260" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="p1sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9AD4F5" />
            <stop offset="100%" stopColor="#E6F4FA" />
          </linearGradient>
        </defs>
        <rect width="560" height="260" fill="url(#p1sky)" rx="16" />
        <circle cx="95" cy="60" r="24" fill="#FFE07D" />
        <ellipse cx="195" cy="54" rx="34" ry="15" fill="#FFFFFF" opacity="0.85" />
        <ellipse cx="410" cy="70" rx="42" ry="16" fill="#FFFFFF" opacity="0.85" />
        {/* Distant hills */}
        <path d="M0 175 Q140 120 290 165 T560 155 L560 260 L0 260 Z" fill="#A9D6A4" />
        {/* Sea */}
        <rect y="185" width="560" height="75" fill="#4FAEC4" />
        <path d="M40 212 Q70 206 100 212 T160 212" stroke="#FFFFFF" strokeWidth="2.5" fill="none" opacity="0.5" />
        <path d="M310 228 Q345 222 380 228 T450 228" stroke="#FFFFFF" strokeWidth="2.5" fill="none" opacity="0.5" />
        {/* Town cottages */}
        <rect x="210" y="138" width="46" height="36" fill="#FFF3E2" stroke="#3B4859" strokeWidth="2" />
        <polygon points="205,138 233,115 261,138" fill="#E07A5F" stroke="#3B4859" strokeWidth="2" />
        <rect x="226" y="149" width="14" height="12" fill="#FFE066" stroke="#3B4859" strokeWidth="1.5" />
        <rect x="275" y="132" width="54" height="42" fill="#FFE4D6" stroke="#3B4859" strokeWidth="2" />
        <polygon points="270,132 302,108 334,132" fill="#D96B52" stroke="#3B4859" strokeWidth="2" />
        <rect x="295" y="146" width="14" height="14" fill="#FFE066" stroke="#3B4859" strokeWidth="1.5" />
        {/* Lighthouse */}
        <polygon points="105,186 135,186 128,100 112,100" fill="#FFF6EA" stroke="#3B4859" strokeWidth="2" />
        <polygon points="108,158 132,158 130,135 110,135" fill="#E46A58" />
        <rect x="112" y="86" width="16" height="14" fill="#FFE875" stroke="#3B4859" strokeWidth="2" />
        <path d="M110 86 A10 10 0 0 1 130 86 Z" fill="#D95D48" stroke="#3B4859" strokeWidth="2" />
        {/* Sailboat */}
        <polygon points="390,202 440,202 430,214 400,214" fill="#FFF6EA" stroke="#3B4859" strokeWidth="2" />
        <polygon points="415,164 436,196 415,196" fill="#FF8A75" stroke="#3B4859" strokeWidth="1.5" />
      </svg>
    );
  }

  if (index === 1) {
    // Panel 2: Residents listening to radio broadcast
    return (
      <svg viewBox="0 0 560 260" className="w-full h-full" aria-hidden="true">
        <rect width="560" height="260" fill="#FBF2E3" rx="16" />
        <rect x="0" y="195" width="560" height="65" fill="#E6D5BE" />
        {/* Vintage Coastal Radio */}
        <rect x="210" y="102" width="140" height="96" rx="16" fill="#D96B52" stroke="#2B3A4A" strokeWidth="2.5" />
        <rect x="225" y="118" width="68" height="58" rx="8" fill="#FFF4DC" stroke="#2B3A4A" strokeWidth="2" />
        <line x1="236" y1="134" x2="282" y2="134" stroke="#2B3A4A" strokeWidth="2" />
        <line x1="236" y1="147" x2="282" y2="147" stroke="#2B3A4A" strokeWidth="2" />
        <line x1="236" y1="160" x2="282" y2="160" stroke="#2B3A4A" strokeWidth="2" />
        <circle cx="321" cy="134" r="11" fill="#F4D58D" stroke="#2B3A4A" strokeWidth="2" />
        <circle cx="321" cy="166" r="11" fill="#F4D58D" stroke="#2B3A4A" strokeWidth="2" />
        {/* Radio waves */}
        <path d="M188 128 A28 28 0 0 0 188 172" stroke="#2A9D8F" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M172 114 A44 44 0 0 0 172 186" stroke="#2A9D8F" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
        <path d="M372 128 A28 28 0 0 1 372 172" stroke="#2A9D8F" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M388 114 A44 44 0 0 1 388 186" stroke="#2A9D8F" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
        {/* Townspeople listening */}
        <circle cx="115" cy="134" r="16" fill="#FFE0C8" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="97" y="152" width="36" height="44" rx="10" fill="#38A3A5" stroke="#2B3A4A" strokeWidth="2" />
        <circle cx="445" cy="134" r="16" fill="#FFE0C8" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="427" y="152" width="36" height="44" rx="10" fill="#B5838D" stroke="#2B3A4A" strokeWidth="2" />
      </svg>
    );
  }

  if (index === 2) {
    // Panel 3: Player at the broadcast station
    return (
      <svg viewBox="0 0 560 260" className="w-full h-full" aria-hidden="true">
        <rect width="560" height="260" fill="#E3F2F8" rx="16" />
        {/* Studio window looking out at bay */}
        <rect x="330" y="34" width="180" height="122" rx="10" fill="#9AD4F5" stroke="#3B4859" strokeWidth="2.5" />
        <rect x="330" y="114" width="180" height="42" fill="#4FAEC4" />
        <circle cx="375" cy="68" r="14" fill="#FFE07D" />
        {/* Broadcast console desk */}
        <rect x="45" y="168" width="470" height="92" rx="12" fill="#D5A373" stroke="#3B4859" strokeWidth="2.5" />
        {/* Microphone */}
        <line x1="160" y1="168" x2="160" y2="112" stroke="#3B4859" strokeWidth="4" />
        <rect x="144" y="80" width="32" height="42" rx="14" fill="#46586B" stroke="#2B3A4A" strokeWidth="2" />
        {/* 4 forecast switches on desk */}
        <rect x="215" y="188" width="54" height="36" rx="8" fill="#FFD166" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="280" y="188" width="54" height="36" rx="8" fill="#8ECAE6" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="345" y="188" width="54" height="36" rx="8" fill="#68B684" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="410" y="188" width="54" height="36" rx="8" fill="#D8DCE3" stroke="#2B3A4A" strokeWidth="2" />
        {/* Assistant silhouette/character */}
        <circle cx="105" cy="112" r="20" fill="#FFE0C8" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="78" y="134" width="54" height="50" rx="14" fill="#E07A5F" stroke="#2B3A4A" strokeWidth="2" />
      </svg>
    );
  }

  if (index === 3) {
    // Panel 4: Sunny sky while resident reacts to rain forecast
    return (
      <svg viewBox="0 0 560 260" className="w-full h-full" aria-hidden="true">
        <rect width="560" height="260" fill="#BEE3F8" rx="16" />
        {/* Bright beaming Sun */}
        <circle cx="110" cy="64" r="30" fill="#FFD166" stroke="#D97706" strokeWidth="2.5" />
        <rect y="185" width="560" height="75" fill="#A9D6A4" />
        {/* Speech bubble announcing RAIN */}
        <rect x="65" y="114" width="145" height="42" rx="12" fill="#FFFDF9" stroke="#2B3A4A" strokeWidth="2" />
        <text x="137" y="140" textAnchor="middle" fill="#2E6F95" fontSize="14" fontWeight="700">
          “RAIN TODAY!”
        </text>
        {/* Resident opening an umbrella under bright sun */}
        <circle cx="350" cy="150" r="16" fill="#FFE0C8" stroke="#2B3A4A" strokeWidth="2" />
        <rect x="334" y="168" width="32" height="44" rx="10" fill="#38A3A5" stroke="#2B3A4A" strokeWidth="2" />
        <path d="M295 126 A58 58 0 0 1 405 126 Z" fill="#FF7F6B" stroke="#2B3A4A" strokeWidth="2" />
        <line x1="350" y1="126" x2="350" y2="178" stroke="#2B3A4A" strokeWidth="2.5" />
      </svg>
    );
  }

  // Panel 5: Town & Festival Decorations
  return (
    <svg viewBox="0 0 560 260" className="w-full h-full" aria-hidden="true">
      <rect width="560" height="260" fill="#2D4263" rx="16" />
      <rect y="180" width="560" height="80" fill="#487A8E" />
      <rect x="60" y="155" width="440" height="35" fill="#F1E5D3" rx="4" />
      {/* String lights */}
      <path d="M50 55 Q280 110 510 55" stroke="#FFFDF9" strokeWidth="2" fill="none" />
      {[110, 175, 240, 310, 375, 440].map((lx, i) => (
        <g key={lx}>
          <circle
            cx={lx}
            cy={74 + (i === 2 || i === 3 ? 10 : 0)}
            r="14"
            fill="#FFE066"
            opacity="0.3"
          />
          <circle
            cx={lx}
            cy={74 + (i === 2 || i === 3 ? 10 : 0)}
            r="7"
            fill={i % 2 === 0 ? '#FF8A75' : '#FFD166'}
          />
        </g>
      ))}
      <rect x="130" y="115" width="66" height="48" fill="#FFF3E2" stroke="#1D2D3E" strokeWidth="2" />
      <polygon points="124,115 163,90 202,115" fill="#E07A5F" stroke="#1D2D3E" strokeWidth="2" />
      <rect x="350" y="115" width="66" height="48" fill="#FFE4D6" stroke="#1D2D3E" strokeWidth="2" />
      <polygon points="344,115 383,90 422,115" fill="#57A7B3" stroke="#1D2D3E" strokeWidth="2" />
    </svg>
  );
};

export const StoryIntro: React.FC<StoryIntroProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const panel = STORY_PANELS[step];
  const isLast = step === STORY_PANELS.length - 1;

  const handleNext = () => {
    sound.playClick();
    if (isLast) {
      onComplete();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#EDF5F8] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#FFFBF4] rounded-3xl shadow-2xl border border-[#E5D7C3] overflow-hidden">
        {/* Header bar */}
        <div className="flex items-center justify-between gap-3 px-6 sm:px-7 py-3.5 sm:py-4 border-b border-[#E5D7C3] bg-[#F7EFE2]">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1D2D3E]">
            <Radio className="w-4 h-4 text-[#E06D53] shrink-0" />
            <span>Bellwether Bay Dispatch</span>
            <span className="text-[#7A8A99] font-normal font-mono-nums">
              · {step + 1}/{STORY_PANELS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onComplete();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#52657A] hover:text-[#1D2D3E] hover:bg-[#EAE0CF] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1D2D3E]"
          >
            <span>Skip Intro</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Illustrated Panel */}
        <div className="p-6 sm:p-8">
          <div className="w-full aspect-[16/7.5] max-h-[38vh] rounded-2xl overflow-hidden border border-[#E2D6C5] shadow-inner mb-5 bg-[#DCEAF0]">
            <PanelIllustration index={step} />
          </div>

          <div className="min-h-[96px] flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1D2D3E] mb-2">
                {panel.title}
              </h2>
              <p className="text-base md:text-lg text-[#36495C] leading-relaxed">
                {panel.text}
              </p>
              {panel.closingLine && (
                <p className="mt-4 text-sm md:text-base font-bold tracking-wide text-[#C85A44]">
                  {panel.closingLine}
                </p>
              )}
            </div>
          </div>

          {/* Progress Dots & Continue */}
          <div className="mt-6 pt-5 border-t border-[#EAE0CF] flex items-center justify-between">
            <div className="flex items-center gap-2">
              {STORY_PANELS.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === step
                      ? 'w-7 bg-[#E06D53]'
                      : idx < step
                      ? 'w-2.5 bg-[#2A9D8F]'
                      : 'w-2.5 bg-[#D5C9B8]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white font-semibold text-sm shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span>{isLast ? 'Start Level 1' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
