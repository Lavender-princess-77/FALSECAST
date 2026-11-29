import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CloudSun,
  Compass,
  Radio,
  Search,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { sound } from '../game/sound';

interface TutorialOverlayProps {
  stepIndex: number;
  npcInspected: boolean;
  objectInspected: boolean;
  notebookOpened: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
}

export const TOTAL_TUTORIAL_STEPS = 6;

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  stepIndex,
  npcInspected,
  objectInspected,
  notebookOpened,
  onPrev,
  onNext,
  onSkip,
}) => {
  const isLast = stepIndex === TOTAL_TUTORIAL_STEPS - 1;

  const steps = [
    {
      badge: 'ACTUAL SKY VS. BROADCAST',
      title: 'Two Separate Weather Realities',
      icon: CloudSun,
      body: 'Look at the Actual Weather badge in the top bar—that is the real sky over Bellwether Bay. Your Player Broadcast dock at the bottom only changes what townsfolk believe, never the real sky.',
      prompt: null,
    },
    {
      badge: 'INVESTIGATE RESIDENTS',
      title: 'Click a Resident in Town',
      icon: Users,
      body: 'Click directly on any resident in the marketplace—such as Barnaby, Pip, Milo, or Camille—to hear their concerns and learn what triggers them to act.',
      prompt: {
        done: npcInspected,
        doneText: 'Nice! Resident inspected and saved to your Clue Notebook.',
        todoText: 'Try it now: click any resident character on the map.',
      },
    },
    {
      badge: 'INVESTIGATE MECHANISMS',
      title: 'Click an Environmental Object',
      icon: Search,
      body: 'Objects marked with ? (like pulleys, flowerpots & grates, or the Broadcast Tower) reveal physical connections across Bellwether Bay. Click any object on the map to inspect it.',
      prompt: {
        done: objectInspected,
        doneText: 'Great! Mechanism link logged in your Clue Notebook.',
        todoText: 'Try it now: click any town object or ? marker on the map.',
      },
    },
    {
      badge: 'CLUE NOTEBOOK',
      title: 'Review Clues Anytime',
      icon: BookOpen,
      body: 'Every clue you uncover stays organized in your Clue Notebook. Open it from the Town Inspection panel on the right—or press N—to trace who relies on what.',
      prompt: {
        done: notebookOpened,
        doneText: 'Notebook checked! You can revisit clues for every level anytime.',
        todoText: 'Try it now: click Clue Notebook in the right panel (or press N).',
      },
    },
    {
      badge: 'STRATEGIC BROADCASTING',
      title: 'Choose & Transmit a Forecast',
      icon: Radio,
      body: 'Select SUNNY, RAIN, WIND, or FOG below (keys 1–4) and click BROADCAST (Space). For example, in another village, warning of frost might make a baker close his oven vents—causing a nearby glasshouse to cool down! Compare your clues before choosing here.',
      prompt: null,
    },
    {
      badge: 'DOMINO PROTOCOL & BUDGET',
      title: 'Follow Chain Reactions',
      icon: Zap,
      body: 'Each broadcast can trigger multi-step Domino reactions in the right-hand log, and you have limited broadcasts per level. Investigate first, plan carefully, and replay this tutorial anytime via Pause.',
      prompt: null,
    },
  ];

  const current = steps[stepIndex] ?? steps[0];
  const Icon = current.icon;

  return (
    <div
      className="absolute inset-x-3 bottom-3 z-20 flex justify-center pointer-events-none"
      role="region"
      aria-label="Interactive Tutorial"
    >
      <div className="pointer-events-auto w-full max-w-xl bg-[#FFFBF4]/95 backdrop-blur-sm border-2 border-[#2A9D8F] rounded-2xl shadow-xl p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono-nums text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#1D2D3E] text-[#FFE082] shrink-0">
              {stepIndex + 1}/{TOTAL_TUTORIAL_STEPS}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1F7A6E] truncate">
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{current.badge}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onSkip();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#52657A] hover:text-[#1D2D3E] px-2 py-1 rounded-lg hover:bg-[#EAE0CF]/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Skip Tutorial</span>
          </button>
        </div>

        <h3 className="font-display text-lg font-bold text-[#1D2D3E] leading-snug mb-1">
          {current.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#36495C] leading-relaxed">
          {current.body}
        </p>

        {current.prompt && (
          <div
            className={`mt-2.5 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold border ${
              current.prompt.done
                ? 'bg-[#E0F5F0] border-[#2A9D8F] text-[#1F7A6E]'
                : 'bg-[#FFF5D6] border-[#E5B84B] text-[#7D5508]'
            }`}
          >
            {current.prompt.done ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2A9D8F]" />
            ) : (
              <Compass className="w-4 h-4 shrink-0 text-[#D97706]" />
            )}
            <span>{current.prompt.done ? current.prompt.doneText : current.prompt.todoText}</span>
          </div>
        )}

        <div className="mt-3 pt-2.5 border-t border-[#EAE0CF] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: TOTAL_TUTORIAL_STEPS }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stepIndex
                    ? 'w-5 bg-[#E06D53]'
                    : idx < stepIndex
                    ? 'w-2.5 bg-[#2A9D8F]'
                    : 'w-2 bg-[#D7CFC2]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onPrev();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] text-xs font-semibold border border-[#C6DAE4] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onNext();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              {isLast ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Start Investigating</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
