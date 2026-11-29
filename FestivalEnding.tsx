import React, { useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  Home,
  Sparkles,
  Radio,
  Zap,
  Search,
  BookOpen,
  Volume2,
  VolumeX,
  MessageCircle,
  X,
} from 'lucide-react';
import { TownCanvas } from './TownCanvas';
import { WeatherParticles } from './WeatherParticles';
import { LEVEL_CONFIGS } from '../game/levels';
import { RunLevelRecord, WorldState } from '../game/types';
import { sound } from '../game/sound';

interface FestivalEndingProps {
  runRecords: RunLevelRecord[];
  muted: boolean;
  onToggleMute: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

interface FestivalNote {
  id: string;
  name: string;
  role: string;
  quote: string;
  bubble: string;
  memoryTag: string;
}

function buildFestivalNotes(runRecords: RunLevelRecord[]): {
  commendation: string;
  pipSheltered: boolean;
  notes: Record<string, FestivalNote>;
  chatterOrder: string[];
} {
  const byLevel = new Map<number, RunLevelRecord>();
  runRecords.forEach((r) => byLevel.set(r.levelId, r));

  const l1 = byLevel.get(1);
  const l2 = byLevel.get(2);
  const l3 = byLevel.get(3);
  const l4 = byLevel.get(4);

  const l1UsedRain = Boolean(l1?.dominoChains.includes('L1_RAIN_DRAINAGE_CHAIN'));
  const l2HadSunny = Boolean(l2?.broadcasts.includes('SUNNY'));
  const l2HadRain = Boolean(l2?.broadcasts.includes('RAIN'));
  const l4HadSunny = Boolean(l4?.broadcasts.includes('SUNNY'));
  const totalUsed = runRecords.reduce((s, r) => s + r.broadcastsUsed, 0);
  const totalClues = runRecords.reduce((s, r) => s + r.cluesDiscovered, 0);

  const pipSheltered = l1UsedRain || Boolean(l3?.dominoChains.includes('L3_RAIN_DRAINAGE_CHAIN'));

  let commendation = 'Keeper of the Bellwether Dial';
  if (totalUsed > 0 && totalUsed <= 10 && totalClues >= 16) {
    commendation = 'Master Investigative Forecaster';
  } else if (totalClues >= 18) {
    commendation = 'Chronicler of Every Clue';
  }

  const notes: Record<string, FestivalNote> = {
    vendor: {
      id: 'vendor',
      name: 'Barnaby',
      role: 'Market & Harbour Rigger',
      quote: l2HadSunny
        ? '“Ha! Remember when your sunny call made me untie my skiff right back into the slip? Good thing that Signal Bell set me straight in time for tonight!”'
        : '“From lashing the market pulley in the morning to ringing the Harbour Signal Bell, every rope in Bellwether Bay pulled together tonight!”',
      bubble: l2HadSunny
        ? 'Almost tangled the slip, then the bell saved us!'
        : 'Every banner and bell line held true tonight!',
      memoryTag: l2HadSunny ? 'Harbour Skiff Detour' : 'Clean Signal Bell Run',
    },
    driver: {
      id: 'driver',
      name: 'Milo',
      role: 'Bakery Courier',
      quote: l1UsedRain
        ? '“Once the cobbles drained dry and Barnaby hoisted the archway gate, my warm festival loaves rolled straight into town without a single splash!”'
        : '“That overhead pulley lifted just in time! Fresh cinnamon loaves are stacked high at the café for everyone tonight.”',
      bubble: 'Fresh festival loaves for the whole harbour!',
      memoryTag: l1UsedRain ? 'Dry Lane Delivery' : 'Direct Pulley Passage',
    },
    keeper: {
      id: 'keeper',
      name: 'Captain Mara',
      role: 'Lighthouse Keeper',
      quote: l2HadRain
        ? '“I slammed the storm blinds shut when rain came over the radio—but once fog rolled across the dial, my beam brought the supply ship right home.”'
        : '“Look at that golden beam sweeping across the bay! The supply boat glided through the mist straight to a clear pier.”',
      bubble: 'Beacon’s shining bright across the cove!',
      memoryTag: l2HadRain ? 'Storm Shutters & Fog Beacon' : 'Unbroken Harbour Beam',
    },
    gardener: {
      id: 'gardener',
      name: 'Pip',
      role: 'Town Gardener',
      quote: pipSheltered
        ? '“Moving those flowerpots uncovered the old bronze drain just in time—and tonight my extra blossoms frame Festival Square itself!”'
        : '“The whole plaza smells of coastal lavender and cedar tonight. Even the greenhouse glass gleams from here!”',
      bubble: pipSheltered
        ? 'My courtyard blooms made it to the square!'
        : 'What a warm night for Bellwether’s gardens!',
      memoryTag: pipSheltered ? 'Courtyard Planters Added' : 'Greenhouse Tended',
    },
    camille: {
      id: 'camille',
      name: 'Chef Camille',
      role: 'Harbour Café Owner',
      quote:
        '“Dry cobbles, raised lanterns, a waiting festival boat, and clear evening tables—every domino fell in order so the whole town could dine by lantern-light!”',
      bubble: 'Every café table is glowing tonight!',
      memoryTag: l3 ? `Shift 3: ${l3.broadcasts.join(' → ')}` : 'Festival Patio Open',
    },
    elena: {
      id: 'elena',
      name: 'Elena',
      role: 'Glasshouse Caretaker',
      quote:
        '“Latching the glass roof louvers first kept cold drafts out and let rainwater feed the cistern cleanly. Now the pier lanterns mirror the dome!”',
      bubble: 'The glasshouse and harbour shine as one!',
      memoryTag: 'Roof Sealed Before Runoff',
    },
    linnea: {
      id: 'linnea',
      name: 'Dr. Linnea',
      role: 'Glasshouse Botanist',
      quote: l4HadSunny
        ? '“I nearly panicked and drew every shade curtain tight when sunshine hit the radio—thank goodness warm twilight mist coaxed the Moonflower open!”'
        : '“Not a single wasted step inside the dome! Under rolled-open shades and warm boiler mist, the rare Moonflower opened right on cue.”',
      bubble: l4HadSunny
        ? 'Shades closed, then open—and look at it bloom!'
        : 'Rare Moonflower petals glowing at midnight!',
      memoryTag: l4HadSunny ? 'Midnight Shade Recovery' : 'Flawless Botanical Sequence',
    },
    tomas: {
      id: 'tomas',
      name: 'Tomas',
      role: 'Maintenance Worker',
      quote:
        '“A primed copper boiler and chill mist on the radio—that’s all it took to send warm steam singing through every pipe into the festival night.”',
      bubble: 'Copper boiler humming smooth and warm!',
      memoryTag: l4 ? `Shift 4: ${l4.broadcasts.join(' → ')}` : 'Boiler Primed & Lit',
    },
    lighthouse: {
      id: 'lighthouse',
      name: 'Bellwether Lighthouse',
      role: 'Harbour Landmark',
      quote:
        'Its sweeping golden lantern reflects across the dark cove, guiding late festival skiffs safely past the red channel buoy.',
      bubble: 'Beacon sweeping the night cove.',
      memoryTag: 'Shift 2 Guiding Light',
    },
    boat: {
      id: 'boat',
      name: 'Harbour Festival Boat',
      role: 'Pier Vessel',
      quote:
        'Moored securely in the cleared berth with bow lanterns lit and pennants fluttering above the shimmering harbour water.',
      bubble: 'Ready for the midnight parade!',
      memoryTag: 'Cleared Berth & Signal Bell',
    },
    banners: {
      id: 'banners',
      name: 'Festival Square Lanterns',
      role: 'Town Plaza',
      quote:
        'Strung high above dry cobblestones, strings of warm paper bulbs cast golden light across Camille’s café tables and Pip’s planters.',
      bubble: 'Festival Square is alive with light!',
      memoryTag: 'Shift 3 Square Finale',
    },
    plant_beds: {
      id: 'plant_beds',
      name: 'Moonflower Plant Beds',
      role: 'Botanical Glasshouse',
      quote:
        'Rare silver-white nocturnal Moonflowers glow beside the steaming water channels, visible all the way from the harbour promenade.',
      bubble: 'Luminous nocturnal petals.',
      memoryTag: 'Shift 4 Glasshouse Mystery',
    },
    awning: {
      id: 'awning',
      name: 'Market Stall & Pulley',
      role: 'Marketplace',
      quote:
        'Decorated with glowing market garlands tonight, standing beside the hoisted archway that opened Milo’s bakery route.',
      bubble: 'Market garlands glowing warmly.',
      memoryTag: 'Shift 1 Origin Point',
    },
    station: {
      id: 'station',
      name: 'Bellwether Broadcast Tower',
      role: 'Your Radio Console',
      quote:
        'Your broadcast antenna sits quiet at last above the glowing town—having shaped four shifts through belief rather than weather.',
      bubble: 'Sign-off complete.',
      memoryTag: `${totalUsed || 10} Broadcasts Sent`,
    },
  };

  return {
    commendation,
    pipSheltered,
    notes,
    chatterOrder: ['camille', 'vendor', 'keeper', 'linnea', 'driver', 'elena', 'gardener', 'tomas'],
  };
}

export const FestivalEnding: React.FC<FestivalEndingProps> = ({
  runRecords,
  muted,
  onToggleMute,
  onPlayAgain,
  onMainMenu,
}) => {
  const [showIntroCurtain, setShowIntroCurtain] = useState(true);
  const [showChronicle, setShowChronicle] = useState(true);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [chatterStep, setChatterStep] = useState(0);

  const { commendation, pipSheltered, notes, chatterOrder } = useMemo(
    () => buildFestivalNotes(runRecords),
    [runRecords]
  );

  // Fade out cinematic twilight entrance automatically
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowIntroCurtain(false);
    }, 1750);
    return () => window.clearTimeout(timer);
  }, []);

  // Rotate celebratory resident speech bubbles over the live night harbour
  useEffect(() => {
    const interval = window.setInterval(() => {
      setChatterStep((s) => s + 1);
    }, 4200);
    return () => window.clearInterval(interval);
  }, []);

  const festivalWorld: WorldState = useMemo(() => {
    const base = LEVEL_CONFIGS[4].initialWorldState();
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    const npcA = chatterOrder[chatterStep % chatterOrder.length];
    const npcB = chatterOrder[(chatterStep + 3) % chatterOrder.length];

    const bubbles =
      now > 0
        ? [
            {
              npcId: npcA,
              text: notes[npcA]?.bubble ?? 'Happy Harbour Lights Festival!',
              expiresAt: now + 3900,
            },
            {
              npcId: npcB,
              text: notes[npcB]?.bubble ?? 'Look at the harbour reflections!',
              expiresAt: now + 3900,
            },
          ]
        : [];

    return {
      ...base,
      plantsState: pipSheltered ? ('in_greenhouse' as const) : ('blocking_route' as const),
      drainageState: 'drained' as const,
      bannersState: 'secured' as const,
      ropeState: 'bell_rung' as const,
      signalBellRung: true,
      harbourSlipClear: true,
      harbourDepartureAvailable: true,
      seatingState: 'arranged' as const,
      cafeUmbrellasOpen: true,
      marketAwningSecured: true,
      beaconActive: true,
      boatState: 'harbour_ready_depart' as const,
      roofLouversState: 'closed' as const,
      waterChannelState: 'filled' as const,
      heaterState: 'warming' as const,
      ventShadeState: 'open' as const,
      bloomState: 'blooming' as const,
      festivalLightsOn: true,
      speechBubbles: bubbles,
    };
  }, [chatterOrder, chatterStep, notes, pipSheltered]);

  const totalBroadcastsUsed = runRecords.reduce((sum, r) => sum + r.broadcastsUsed, 0);
  const totalBudget = runRecords.reduce((sum, r) => sum + r.maxBroadcasts, 0) || 12;
  const totalChains = runRecords.reduce((sum, r) => sum + r.dominoChains.length, 0);
  const totalClues = runRecords.reduce((sum, r) => sum + r.cluesDiscovered, 0);
  const activeNote = selectedTargetId ? notes[selectedTargetId] ?? null : null;

  const handleSelectFestivalTarget = (targetId: string | null) => {
    setSelectedTargetId(targetId);
    if (!targetId) return;
    if (
      ['vendor', 'driver', 'keeper', 'gardener', 'camille', 'elena', 'linnea', 'tomas'].includes(
        targetId
      )
    ) {
      sound.playInspectNpc();
    } else {
      sound.playInspectObject();
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0E192E]">
      {/* MAIN VIEW: Fullscreen Live Animated Night Harbour Lights Festival */}
      <div className="absolute inset-0">
        <TownCanvas
          actualWeather="FOG"
          worldState={festivalWorld}
          levelId={4}
          isFestivalEnding={true}
          selectedTargetId={selectedTargetId}
          onSelectTarget={handleSelectFestivalTarget}
        />
        <WeatherParticles actualWeather="FOG" isFestivalEnding={true} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091324]/45 via-transparent to-[#0B172B]/35 pointer-events-none" />
      </div>

      {/* Top Bar: Festival Banner + Reopen Chronicle + Mute */}
      <div className="relative z-20 pt-3 sm:pt-4 px-4 sm:px-6 flex items-start justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-xl bg-[#13223B]/85 backdrop-blur-md border border-[#F5D39D]/40 px-3.5 py-2 text-[#FFF8EA] shadow-lg">
          <Sparkles className="w-4 h-4 text-[#FFD166] shrink-0" />
          <div>
            <div className="font-display text-xs sm:text-sm font-bold tracking-wide leading-tight">
              BELLWETHER BAY · HARBOUR LIGHTS FESTIVAL
            </div>
            <div className="text-[11px] text-[#D7E4F2]">
              Click any resident or lantern landmark in the harbour to talk
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {!showChronicle && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowChronicle(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFBF4]/95 hover:bg-white text-[#1D2D3E] text-xs font-semibold shadow-lg border border-[#E5D7C3] cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#E06D53]" />
              <span>Chronicle</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute festival audio' : 'Mute festival audio'}
            className="p-2 rounded-xl bg-[#13223B]/85 hover:bg-[#1C3254] text-[#FFF8EA] border border-[#F5D39D]/35 shadow-lg cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* COMPACT SIDE CHRONICLE DRAWER (Pinned right, small, dismissible with X) */}
      {showChronicle && (
        <aside
          aria-label="Town Chronicle"
          className="fixed top-16 right-4 z-30 w-72 sm:w-80 max-h-[calc(100vh-8.5rem)] flex flex-col bg-[#FFFBF4]/92 backdrop-blur-md rounded-2xl shadow-2xl border border-[#F5D39D] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2 px-4 pt-3.5 pb-2.5 border-b border-[#EADBC7] bg-[#FDF5E8]/85">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest uppercase text-[#C85A44]">
                <Sparkles className="w-3 h-3 text-[#E59819] shrink-0" />
                <span className="truncate">{commendation}</span>
              </div>
              <h2 className="font-display text-sm font-bold text-[#1D2D3E] leading-snug mt-0.5">
                Bellwether Bay Chronicle
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setShowChronicle(false);
              }}
              aria-label="Close chronicle panel"
              title="Close Chronicle"
              className="p-1 rounded-lg text-[#52657A] hover:text-[#1D2D3E] hover:bg-[#EFE2CE] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto px-3.5 py-3 space-y-2.5">
            {/* Compact 3-Metric Summary */}
            <div className="grid grid-cols-3 gap-1.5 text-center">
              <div className="rounded-lg bg-[#F8F1E5] border border-[#E2D4C0] px-1.5 py-1.5">
                <div className="inline-flex items-center justify-center gap-0.5 text-[9px] font-bold uppercase text-[#52657A]">
                  <Radio className="w-2.5 h-2.5 text-[#E06D53]" />
                  <span>Sent</span>
                </div>
                <div className="font-mono-nums text-xs font-bold text-[#1D2D3E]">
                  {totalBroadcastsUsed}/{totalBudget}
                </div>
              </div>
              <div className="rounded-lg bg-[#F3F8FA] border border-[#D4E3EB] px-1.5 py-1.5">
                <div className="inline-flex items-center justify-center gap-0.5 text-[9px] font-bold uppercase text-[#52657A]">
                  <Zap className="w-2.5 h-2.5 text-[#2A9D8F]" />
                  <span>Chains</span>
                </div>
                <div className="font-mono-nums text-xs font-bold text-[#1D2D3E]">
                  {totalChains}
                </div>
              </div>
              <div className="rounded-lg bg-[#F8F1E5] border border-[#E2D4C0] px-1.5 py-1.5">
                <div className="inline-flex items-center justify-center gap-0.5 text-[9px] font-bold uppercase text-[#52657A]">
                  <Search className="w-2.5 h-2.5 text-[#2E6F95]" />
                  <span>Clues</span>
                </div>
                <div className="font-mono-nums text-xs font-bold text-[#1D2D3E]">
                  {totalClues}
                </div>
              </div>
            </div>

            {/* Compact Shift Log */}
            {runRecords.length > 0 && (
              <div className="space-y-1.5">
                {runRecords.map((rec) => (
                  <div
                    key={rec.levelId}
                    className="rounded-xl bg-white/85 border border-[#E2D4C0] px-2.5 py-2 text-[11px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-[#1D2D3E] truncate">
                        {rec.levelId}. {rec.title}
                      </span>
                      <span className="font-mono-nums text-[10px] font-bold text-[#2A9D8F] shrink-0">
                        {rec.broadcastsUsed}/{rec.maxBroadcasts}
                      </span>
                    </div>
                    <div className="text-[#46586B] mt-0.5 truncate">
                      {rec.broadcasts.length > 0 ? rec.broadcasts.join(' → ') : '—'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Resident Shortcuts */}
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#52657A] mb-1">
                Festival Guests
              </div>
              <div className="flex flex-wrap gap-1">
                {chatterOrder.map((npcId) => {
                  const n = notes[npcId];
                  const active = selectedTargetId === npcId;
                  return (
                    <button
                      key={npcId}
                      type="button"
                      onClick={() => handleSelectFestivalTarget(active ? null : npcId)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition cursor-pointer ${
                        active
                          ? 'bg-[#1D2D3E] text-[#FFFBF4] border-[#1D2D3E]'
                          : 'bg-[#F8F1E5] hover:bg-[#EFE2CE] text-[#2F4154] border-[#E2D4C0]'
                      }`}
                    >
                      {n.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Bottom Bar: Active Resident Quote + Play Again / Main Menu */}
      <div className="fixed bottom-4 inset-x-4 z-20 flex flex-col items-center gap-2.5 pointer-events-none">
        {activeNote && (
          <div className="pointer-events-auto max-w-lg w-full bg-[#13223B]/94 backdrop-blur-md text-[#FFFBF4] rounded-2xl px-4 py-3 shadow-2xl border border-[#F5D39D]/55 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <MessageCircle className="w-4 h-4 text-[#FFD166] shrink-0 mt-1" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="font-display font-bold text-sm text-[#FFE4A3]">
                    {activeNote.name}
                  </span>
                  <span className="text-[11px] text-[#B8CDE0]">{activeNote.role}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#23395D] text-[#FFD166]">
                    {activeNote.memoryTag}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-[#EEF4FA] leading-relaxed">
                  {activeNote.quote}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedTargetId(null)}
              aria-label="Close resident message"
              className="p-1 rounded-lg text-[#B8CDE0] hover:text-white hover:bg-[#23395D] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="pointer-events-auto bg-[#FFFBF4]/92 backdrop-blur-sm rounded-2xl p-2 shadow-xl border border-[#E5D7C3] flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPlayAgain();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E06D53] hover:bg-[#CC5B42] text-white font-semibold text-xs sm:text-sm shadow-sm cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>PLAY AGAIN</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onMainMenu();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EDF5F8] hover:bg-[#DCEAF0] text-[#1D2D3E] font-semibold text-xs sm:text-sm border border-[#C6DAE4] cursor-pointer whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5" />
            <span>MAIN MENU</span>
          </button>
        </div>
      </div>

      {/* Earned Cinematic Twilight Entrance Veil */}
      {showIntroCurtain && (
        <div
          onClick={() => setShowIntroCurtain(false)}
          className="absolute inset-0 z-40 bg-[#0C1629]/92 flex flex-col items-center justify-center text-center px-6 cursor-pointer transition-opacity duration-700"
        >
          <Sparkles className="w-8 h-8 text-[#FFD166] mb-3 animate-pulse" />
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#E9C48B] mb-2">
            Dusk Settles Over Bellwether Bay
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FFFBF4] mb-2">
            The Harbour Lights Festival Begins
          </h2>
          <p className="text-sm text-[#C7D7E8] max-w-md">
            Every lantern is lit and every resident gathers by the cove…
          </p>
        </div>
      )}
    </div>
  );
};
