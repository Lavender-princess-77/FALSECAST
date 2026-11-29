import React from 'react';
import {
  ArrowLeft,
  Eye,
  Radio,
  Search,
  CheckCircle2,
  Mouse,
  Keyboard,
  CloudSun,
  Zap,
  BookOpen,
  Compass,
} from 'lucide-react';
import { WeatherIcon } from './WeatherIcon';
import { sound } from '../game/sound';

interface HowToPlayProps {
  onBack: () => void;
  backLabel?: string;
}

const RULES = [
  {
    num: '01',
    title: 'Explore & Observe',
    desc: 'Explore the town and inspect characters and objects across Bellwether Bay.',
    icon: Eye,
    accent: 'text-[#2E6F95]',
  },
  {
    num: '02',
    title: 'Talk to Residents',
    desc: 'Click residents to discover their concerns, personalities, and motivations.',
    icon: Search,
    accent: 'text-[#D97706]',
  },
  {
    num: '03',
    title: 'Use Clue Notebook',
    desc: 'Collect clues automatically in the investigation notebook and review links.',
    icon: BookOpen,
    accent: 'text-[#2A9D8F]',
  },
  {
    num: '04',
    title: 'Separate Weather Realities',
    desc: 'Distinguish actual weather over the sky from the forecast you announce.',
    icon: CloudSun,
    accent: 'text-[#225E80]',
  },
  {
    num: '05',
    title: 'Pick a Forecast',
    desc: 'Select SUNNY, RAIN, WIND, or FOG from your broadcast console.',
    icon: Compass,
    accent: 'text-[#6D597A]',
  },
  {
    num: '06',
    title: 'Broadcast to the Town',
    desc: 'Broadcast a forecast to influence how residents prepare and act.',
    icon: Radio,
    accent: 'text-[#E06D53]',
  },
  {
    num: '07',
    title: 'Watch Domino Chains',
    desc: 'Observe connected NPC reactions and environmental changes unfold step by step.',
    icon: Zap,
    accent: 'text-[#C85A44]',
  },
  {
    num: '08',
    title: 'Plan Within Limits',
    desc: 'Complete all level objectives strategically before your broadcasts run out.',
    icon: CheckCircle2,
    accent: 'text-[#1F7A6E]',
  },
];

const FORECASTS: Array<{ weather: 'SUNNY' | 'RAIN' | 'WIND' | 'FOG'; desc: string }> = [
  {
    weather: 'SUNNY',
    desc: 'Signals calm, bright skies—residents may open patios, go boating, or shade light-sensitive beds.',
  },
  {
    weather: 'RAIN',
    desc: 'Signals heavy downpours—residents may shelter delicate goods, divert runoff, or shut storm blinds.',
  },
  {
    weather: 'WIND',
    desc: 'Signals strong coastal gusts—residents may lash loose rigging, latch glass vents, or batten stalls.',
  },
  {
    weather: 'FOG',
    desc: 'Signals thick sea mist—residents may ignite coastal safety lights or warm chill interiors.',
  },
];

export const HowToPlay: React.FC<HowToPlayProps> = ({
  onBack,
  backLabel = 'Back to Menu',
}) => {
  return (
    <div className="w-full min-h-screen bg-[#EDF5F8] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-5xl bg-[#FFFBF4] rounded-3xl shadow-2xl border border-[#E5D7C3] p-6 md:p-8">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EAE0CF]">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#1D2D3E]">
              How to Play FALSECAST
            </h1>
            <p className="text-sm text-[#52657A] mt-0.5">
              Observe · Investigate · Deduce · Broadcast · Experience Consequences
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBack();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] text-sm font-semibold border border-[#C6DAE4] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>
        </div>

        {/* Core Premise */}
        <div className="my-5 rounded-2xl bg-[#1D2D3E] text-[#FFFDF7] px-6 py-4 text-center shadow-sm">
          <p className="font-display text-lg md:text-xl font-semibold tracking-wide text-[#FFE082]">
            YOU CONTROL WHAT RESIDENTS BELIEVE, NOT WHAT THE SKY ACTUALLY DOES.
          </p>
        </div>

        {/* 8 Clear Rules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {RULES.map((rule) => {
            const Icon = rule.icon;
            return (
              <div
                key={rule.num}
                className="rounded-2xl bg-[#F8F1E5] border border-[#E5D7C3] p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono-nums text-xs font-semibold text-[#7A8A99]">
                      RULE {rule.num}
                    </span>
                    <Icon className={`w-4 h-4 ${rule.accent}`} />
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#1D2D3E] mb-1">
                    {rule.title}
                  </h3>
                  <p className="text-xs text-[#46586B] leading-relaxed">{rule.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Forecast Guide + Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#F3F8FA] border border-[#D4E3EB] p-5">
            <h3 className="font-display text-lg font-bold text-[#1D2D3E] mb-1">
              Weather Broadcast Signals
            </h3>
            <p className="text-xs text-[#52657A] mb-3">
              Residents react according to their personal priorities and the current state of the town around them.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {FORECASTS.map((f) => (
                <div
                  key={f.weather}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-[#E2ECEF]"
                >
                  <WeatherIcon weather={f.weather} size={24} className="shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#1D2D3E]">{f.weather}</div>
                    <div className="text-[#52657A] leading-snug">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8F1E5] border border-[#E5D7C3] p-5 flex flex-col justify-between gap-4">
            <div className="flex items-start gap-2.5 rounded-xl bg-white/80 border border-[#E5D7C3] p-3 text-xs text-[#36495C]">
              <BookOpen className="w-4 h-4 text-[#2A9D8F] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Every character or mechanism you click is logged in your{' '}
                <strong className="text-[#1D2D3E]">Clue Notebook</strong>. Review discoveries anytime to trace cause-and-effect order without guessing blindly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs text-[#36495C]">
              <div>
                <div className="flex items-center gap-1.5 font-bold text-[#1D2D3E] mb-2">
                  <Mouse className="w-4 h-4 text-[#E06D53]" />
                  <span>Mouse</span>
                </div>
                <ul className="space-y-1.5">
                  <li>Click residents &amp; ? markers to inspect</li>
                  <li>Open Clue Notebook to review notes</li>
                  <li>Choose a forecast &amp; click BROADCAST</li>
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-1.5 font-bold text-[#1D2D3E] mb-2">
                  <Keyboard className="w-4 h-4 text-[#2A9D8F]" />
                  <span>Keyboard</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-nums text-[#52657A] whitespace-nowrap">1 – 4</span>
                    <span className="font-semibold text-[#1D2D3E] whitespace-nowrap">Select Forecast</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-nums text-[#52657A] whitespace-nowrap">Space</span>
                    <span className="font-semibold text-[#1D2D3E] whitespace-nowrap">Broadcast</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-nums text-[#52657A] whitespace-nowrap">N / F</span>
                    <span className="font-semibold text-[#1D2D3E] whitespace-nowrap">Notebook / Fullscreen</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-nums text-[#52657A] whitespace-nowrap">R / Esc</span>
                    <span className="font-semibold text-[#1D2D3E] whitespace-nowrap">Restart / Pause</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
