import React, { useState } from 'react';
import { BookOpen, MapPin, Search, Users, Wrench, X } from 'lucide-react';
import { LEVEL_CONFIGS } from '../game/levels';
import { InvestigationTarget, LevelId } from '../game/types';
import { sound } from '../game/sound';

interface ClueNotebookModalProps {
  activeLevelId: LevelId;
  discoveredClues: Record<LevelId, Record<string, InvestigationTarget>>;
  onClose: () => void;
}

const LEVEL_TABS: LevelId[] = [1, 2, 3, 4];

function isResidentTarget(target: InvestigationTarget): boolean {
  return target.category === 'resident' || target.id === 'driver';
}

export const ClueNotebookModal: React.FC<ClueNotebookModalProps> = ({
  activeLevelId,
  discoveredClues,
  onClose,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<LevelId>(activeLevelId);

  const levelConfig = LEVEL_CONFIGS[selectedLevel];
  const entries = Object.values(discoveredClues[selectedLevel] ?? {});
  const residentClues = entries.filter(isResidentTarget);
  const objectClues = entries.filter((entry) => !isResidentTarget(entry));

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#142330]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notebook-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FFFBF4] rounded-3xl shadow-2xl border border-[#E5D7C3] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-6 py-4 bg-[#F7EFE2] border-b border-[#E2D4C0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-[#1D2D3E] text-[#FFE082] shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="notebook-title"
                className="font-display text-2xl font-bold text-[#1D2D3E] leading-tight"
              >
                Investigation Clue Notebook
              </h2>
              <p className="text-xs text-[#52657A] truncate">
                Compare resident motives and mechanism links—draw your own conclusions before broadcasting
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-white hover:bg-[#EAE0CF] text-[#52657A] hover:text-[#1D2D3E] border border-[#DFD2C0] transition-colors cursor-pointer shrink-0"
            aria-label="Close Clue Notebook"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Level Tabs */}
        <div className="shrink-0 px-6 py-3 bg-[#FFFBF4] border-b border-[#EAE0CF] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {LEVEL_TABS.map((id) => {
              const cfg = LEVEL_CONFIGS[id];
              const count = Object.keys(discoveredClues[id] ?? {}).length;
              const isSelected = selectedLevel === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedLevel(id);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D2D3E] border-[#1D2D3E] text-white'
                      : 'bg-[#F8F1E5] hover:bg-[#EFE4D2] border-[#DFD2C0] text-[#36495C]'
                  }`}
                >
                  <span>Level {id}: {cfg.title}</span>
                  <span
                    className={`font-mono-nums px-1.5 py-0.5 rounded-md text-[10px] ${
                      isSelected
                        ? 'bg-white/20 text-[#FFE082]'
                        : 'bg-white text-[#52657A]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52657A]">
            <MapPin className="w-3.5 h-3.5 text-[#E06D53]" />
            <span>{levelConfig.location}</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
          {entries.length === 0 ? (
            <div className="rounded-2xl bg-[#F7EFE2]/70 border border-[#E2D4C0] p-8 text-center">
              <Search className="w-8 h-8 text-[#C85A44] mx-auto mb-2.5" />
              <h3 className="font-display text-lg font-bold text-[#1D2D3E] mb-1">
                No Clues Recorded for Level {selectedLevel} Yet
              </h3>
              <p className="text-sm text-[#52657A] max-w-md mx-auto leading-relaxed">
                Click residents and <strong className="text-[#1D2D3E]">?</strong> markers around{' '}
                {levelConfig.location} to log their dialogue, status, and mechanical connections here.
              </p>
            </div>
          ) : (
            <>
              {/* Residents */}
              {residentClues.length > 0 && (
                <section aria-label="Resident Clues">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4 text-[#E06D53]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#52657A]">
                      Residents &amp; Personal Priorities ({residentClues.length})
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {residentClues.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl bg-[#F8F1E5] border border-[#E2D4C0] p-4 flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div>
                              <h4 className="font-display text-base font-bold text-[#1D2D3E]">
                                {item.name}
                              </h4>
                              <div className="text-[11px] font-semibold text-[#2A9D8F]">
                                {item.role}
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-[#DFD2C0] text-[#46586B] shrink-0">
                              {item.statusLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#36495C] leading-relaxed mt-2">
                            {item.clue}
                          </p>
                        </div>
                        <div className="text-[11px] font-semibold text-[#B84128] pt-2 border-t border-[#E5D7C3]">
                          Observation: {item.hintNote}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {/* Town Mechanisms & Objects */}
              {objectClues.length > 0 && (
                <section aria-label="Mechanism Clues">
                  <div className="flex items-center gap-2 mb-3">
                    <Wrench className="w-4 h-4 text-[#2E6F95]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#52657A]">
                      Town Mechanisms &amp; Landmarks ({objectClues.length})
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {objectClues.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl bg-[#F3F8FA] border border-[#D4E3EB] p-4 flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <div>
                              <h4 className="font-display text-base font-bold text-[#1D2D3E]">
                                {item.name}
                              </h4>
                              <div className="text-[11px] font-semibold text-[#2E6F95]">
                                {item.role}
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-[#C6DAE4] text-[#36495C] shrink-0">
                              {item.statusLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#36495C] leading-relaxed mt-2">
                            {item.clue}
                          </p>
                        </div>
                        <div className="text-[11px] font-semibold text-[#225E80] pt-2 border-t border-[#D4E3EB]">
                          Link: {item.hintNote}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-3.5 bg-[#F7EFE2] border-t border-[#E2D4C0] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#52657A]">
            Tip: Compare who blocks whom and which objects link together before choosing a forecast.
          </p>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D2D3E] hover:bg-[#2C4157] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>Close Notebook</span>
            <span className="font-mono-nums opacity-80">[Esc / N]</span>
          </button>
        </div>
      </div>
    </div>
  );
};
