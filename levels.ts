import { evaluateDominoChain } from './domino';
import {
  BroadcastOutcome,
  InvestigationTarget,
  LevelConfig,
  LevelId,
  ObjectiveItem,
  WeatherType,
  WorldState,
} from './types';

function createBaseWorldState(): WorldState {
  return {
    npcStates: {
      vendor: 'idle',
      driver: 'idle',
      keeper: 'idle',
      gardener: 'idle',
      camille: 'idle',
      elena: 'idle',
      linnea: 'idle',
      tomas: 'idle',
    },
    merchandiseState: 'sheltered',
    bannersState: 'secured',
    ropeState: 'slack',
    pulleyState: 'idle',
    passageState: 'open',
    cartState: 'delivered',
    beaconActive: true,
    signalBellRung: false,
    harbourSlipClear: true,
    harbourDepartureAvailable: false,
    boatState: 'docked',
    plantsState: 'in_greenhouse',
    drainageState: 'drained',
    seatingState: 'arranged',
    roofLouversState: 'closed',
    waterChannelState: 'filled',
    heaterState: 'cold',
    ventShadeState: 'open',
    bloomState: 'dormant',
    cafeUmbrellasOpen: false,
    marketAwningSecured: true,
    festivalLightsOn: false,
    broadcastPulseAt: 0,
    broadcastCount: 0,
    lastBroadcastWeather: null,
    triggeredDominoIds: [],
    speechBubbles: [],
    sparkleBursts: [],
    npcOverrides: {},
  };
}

export const LEVEL_CONFIGS: Record<LevelId, LevelConfig> = {
  1: {
    id: 1,
    numberLabel: 'LEVEL 1/4',
    title: 'The Blocked Lane',
    difficulty: 'EASY',
    location: 'Bellwether Bay Marketplace',
    actualWeather: 'SUNNY',
    introStory:
      'Milo’s bakery cart is trapped behind a lowered passage gate, and loose market ropes drape across the stalls. Inspect the townsfolk and market mechanisms to uncover what connects them before making a broadcast.',
    objectiveSummary:
      'The delivery route remains blocked. Investigate the marketplace to discover how to open the passage for Milo’s cart.',
    maxBroadcasts: 3,
    initialWorldState: () => ({
      ...createBaseWorldState(),
      merchandiseState: 'blocking_lane',
      bannersState: 'loose_blocking',
      ropeState: 'slack',
      pulleyState: 'idle',
      passageState: 'blocked',
      cartState: 'waiting',
      marketAwningSecured: false,
      beaconActive: false,
      signalBellRung: false,
      harbourSlipClear: true,
      boatState: 'docked',
      plantsState: 'blocking_route',
      drainageState: 'covered',
      seatingState: 'stowed',
      cafeUmbrellasOpen: false,
    }),
    getObjectives: (state) => [
      {
        id: 'drain_pit',
        label: 'Uncover the plaza drain and empty the flooded counterweight pit',
        completed: state.plantsState === 'in_greenhouse' && state.drainageState === 'drained',
      },
      {
        id: 'open_passage',
        label: 'Engage the market rigging to hoist the delivery gate',
        completed: state.bannersState === 'secured' && state.passageState === 'open',
      },
      {
        id: 'deliver_cart',
        label: 'Allow Milo’s delivery cart to reach the bakery',
        completed: state.cartState === 'delivered',
      },
    ],
    isComplete: (state) =>
      state.drainageState === 'drained' &&
      state.passageState === 'open' &&
      state.cartState === 'delivered',
    getRelevantTargetIds: () => ['vendor', 'pulley', 'driver', 'gardener', 'drainage'],
    getInvestigationTarget: (targetId, state): InvestigationTarget | null => {
      if (targetId === 'vendor') {
        return {
          id: 'vendor',
          name: 'Barnaby',
          role: 'Market Vendor',
          category: 'resident',
          statusLabel:
            state.bannersState === 'secured'
              ? 'Banners lashed taut'
              : state.merchandiseState === 'tarp_tangled'
              ? 'Tarp tangled over wet crates'
              : state.drainageState === 'drained'
              ? 'Lane dry · Watching banners'
              : 'Waiting on flooded cobbles',
          clue:
            state.bannersState === 'secured'
              ? '“Once the cobbles dried out, pulling the banners tight freed the archway pulley!”'
              : state.drainageState !== 'drained'
              ? '“My crates sit in standing water and Pip’s clay pots cover the square drain! Even if rough gusts threaten to tear these banners, hauling wet rope now will only tangle a tarp over the lane. Clear that water first!”'
              : '“Finally, dry cobbles! Still, I won’t waste effort hauling these loose banner ropes taut unless brisk coastal gusts threaten to rip them.”',
          hintNote:
            'Barnaby needs dry ground first, and only lashes the overhead banners against strong gusts.',
        };
      }
      if (targetId === 'pulley' || targetId === 'awning') {
        return {
          id: 'pulley',
          name: 'Overhead Pulley & Passage Gate',
          role: 'Market Rigging Mechanism',
          category: 'landmark',
          statusLabel:
            state.passageState === 'open'
              ? 'Gate raised · Lane open'
              : state.drainageState === 'drained'
              ? 'Pit drained · Ready for rigging'
              : 'Counterweight pit flooded',
          clue:
            state.passageState === 'open'
              ? 'The brass pulley wheel locked into place, hoisting the striped timber barrier well above the delivery lane.'
              : state.drainageState === 'drained'
              ? 'The archway counterweight pit is now bone dry! Its overhead wheel connects directly to Barnaby’s slack banner rope.'
              : 'A heavy wooden barrier blocks the bakery lane. Its slack counterweight rope runs across to Barnaby’s stall—but standing floodwater seeps into the pulley pit, jamming the mechanism.',
          hintNote:
            'The pulley links Barnaby’s banner rope to the gate, yet stays jammed while the pit is flooded.',
        };
      }
      if (targetId === 'driver') {
        return {
          id: 'driver',
          name: 'Milo & Delivery Cart',
          role: 'Bakery Courier',
          category: 'obstacle',
          statusLabel:
            state.cartState === 'delivered' ? 'Delivered to bakery' : 'Stalled behind gate',
          clue:
            state.merchandiseState === 'tarp_tangled'
              ? '“Barnaby panicked and tangled a tarp over his wet crates! Until someone gets Pip’s drain open, that archway counterweight won’t budge.”'
              : '“I can’t roll through until the archway gate lifts—and the gate’s counterweight pit is flooded from the square. Check what Pip and the drain grate have to do with it!”',
          hintNote:
            'Two steps are connected: dry the pit first, then get Barnaby to work the rigging.',
        };
      }
      if (targetId === 'gardener') {
        return {
          id: 'gardener',
          name: 'Pip',
          role: 'Town Gardener',
          category: 'resident',
          statusLabel:
            state.plantsState === 'in_greenhouse'
              ? 'Pots sheltered indoors'
              : 'Tending outdoor flowerpots',
          clue:
            state.plantsState === 'in_greenhouse'
              ? '“My prize blossoms are snug inside the glasshouse, and moving them uncovered the bronze drain wheel!”'
              : '“My flowerpots are heavy enough without soaking them! I’m leaving them right here on the grate unless a heavy downpour threatens to waterlog the roots.”',
          hintNote:
            'Pip only hauls his flowerpots indoors when soaking precipitation is expected.',
        };
      }
      if (targetId === 'drainage') {
        return {
          id: 'drainage',
          name: 'Pots & Brass Drainage Control',
          role: 'Water Channel Mechanism',
          category: 'landmark',
          statusLabel:
            state.drainageState === 'drained'
              ? 'Sluice open · Pit drained'
              : state.drainageState === 'revealed'
              ? 'Valve uncovered'
              : 'Covered by flowerpots',
          clue:
            state.drainageState === 'drained'
              ? 'With Pip’s pots cleared away, the bronze sluice drained the flooded cobbles and emptied the archway counterweight pit.'
              : 'Pip’s flowerpots sit directly atop a bronze sluice wheel. Inspecting the stone channel reveals it drains both the square and the archway’s counterweight pit.',
          hintNote:
            'Moving Pip’s pots is required before the archway pulley pit can drain.',
        };
      }
      if (targetId === 'camille') {
        return {
          id: 'camille',
          name: 'Chef Camille',
          role: 'Harbour Café Owner',
          category: 'resident',
          statusLabel: state.cafeUmbrellasOpen ? 'Patio parasols open' : 'Watching the plaza',
          clue: '“I only unfurl my patio parasols when fair, cloudless skies are announced—otherwise I leave the terrace tucked away. Still, outdoor tables won’t drain a pit or raise a market gate!”',
          hintNote:
            'Camille’s terrace reacts to fair-weather announcements independently of the market.',
        };
      }
      if (targetId === 'station') {
        return {
          id: 'station',
          name: 'Broadcast Tower',
          role: 'Bellwether Weather Radio',
          category: 'landmark',
          statusLabel: 'On Air · Real sky is SUNNY',
          clue: 'Townsfolk act on whatever forecast you announce from this booth—even while the real sky remains unchanged. Compare resident and object clues to find the right order.',
          hintNote:
            'Observe every clue before spending your limited broadcasts.',
        };
      }
      return null;
    },
    successHeadline: 'Delivery Passage Opened!',
    successExplanation:
      'Well deduced! The real sky stayed sunny, yet your first broadcast prompted Pip to clear the drain and empty the counterweight pit—letting Barnaby lash the banners, engage the pulley, and send Milo’s cart to the bakery.',
    failureHeadline: 'Delivery Route Still Blocked',
    failureExplanation: (state) => {
      if (state.drainageState !== 'drained') {
        return 'Your broadcasts ran out while Pip’s pots still covered the drain and kept the archway counterweight pit flooded. Check Pip’s and the Drainage Control clues in your Clue Notebook.';
      }
      return 'The counterweight pit drained dry, yet the archway gate stayed lowered. Review Barnaby’s and the Overhead Pulley clues in your Clue Notebook to see what makes him haul the banner line.';
    },
  },
  2: {
    id: 2,
    numberLabel: 'LEVEL 2/4',
    title: 'The Silent Lighthouse',
    difficulty: 'MEDIUM',
    location: 'Bellwether Bay Harbour',
    actualWeather: 'SUNNY',
    introStory:
      'The bakery passage is open today, and the market rigging has been rerouted toward the pier. Out on the water, an unmoored skiff blocks the supply berth while the lighthouse sits dark. Investigate everyone’s conflicting habits carefully.',
    objectiveSummary:
      'The supply boat cannot safely complete its journey. Investigate the lighthouse, signal bell, and harbour berth to discover what is missing.',
    maxBroadcasts: 3,
    initialWorldState: () => ({
      ...createBaseWorldState(),
      merchandiseState: 'sheltered',
      bannersState: 'loose_blocking',
      ropeState: 'slack',
      pulleyState: 'engaged',
      passageState: 'open',
      cartState: 'delivered',
      beaconActive: false,
      signalBellRung: false,
      harbourSlipClear: false,
      harbourDepartureAvailable: false,
      boatState: 'offshore',
      plantsState: 'in_greenhouse',
      drainageState: 'drained',
      seatingState: 'stowed',
    }),
    getObjectives: (state) => [
      {
        id: 'signal_bell_chain',
        label: 'Alert the harbour crew and clear the drifting skiff from the pier',
        completed: state.signalBellRung && state.harbourSlipClear,
      },
      {
        id: 'light_beacon',
        label: 'Restore visibility with the lighthouse beacon',
        completed: state.beaconActive,
      },
      {
        id: 'dock_boat',
        label: state.harbourDepartureAvailable
          ? 'Berth cleared — guide the supply boat into harbour'
          : 'Guide the supply boat safely to the pier',
        completed: state.boatState === 'docked',
        isNew: state.harbourDepartureAvailable,
      },
    ],
    isComplete: (state) =>
      state.beaconActive && state.harbourSlipClear && state.boatState === 'docked',
    getRelevantTargetIds: () => ['keeper', 'lighthouse', 'vendor', 'signal_bell', 'skiff', 'boat'],
    getInvestigationTarget: (targetId, state): InvestigationTarget | null => {
      if (targetId === 'keeper') {
        return {
          id: 'keeper',
          name: 'Captain Mara',
          role: 'Lighthouse Keeper',
          category: 'resident',
          statusLabel: state.beaconActive ? 'Beacon lit & sweeping' : 'Conserving lamp fuel',
          clue:
            state.beaconActive
              ? '“With mist rolling in on the report, I’ve got the Fresnel lamp spinning at full brightness!”'
              : '“Lamp oil is precious! I won’t waste a drop when visibility looks clear, and if heavy downpours threaten, I slam the iron storm blinds shut to shield the glass. Only low coastal haze forces me to ignite the beam.”',
          hintNote:
            'Mara reacts to two distinct hazards—one makes her light the lamp, another makes her shutter it.',
        };
      }
      if (targetId === 'lighthouse') {
        return {
          id: 'lighthouse',
          name: 'Lighthouse Lantern & Shutters',
          role: 'Beacon Mechanism',
          category: 'landmark',
          statusLabel: state.beaconActive ? 'Lantern shining' : 'Lantern dark · Shutters ready',
          clue:
            state.beaconActive
              ? 'The rotating brass beacon sweeps steadily across the harbour channel.'
              : 'A precision glass Fresnel lens sits inside iron storm shutters. Captain Mara controls both from the lantern gallery depending on whether she expects blinding mist or driving downpours.',
          hintNote:
            'Protecting the lens from rain takes priority for Mara over keeping the light on.',
        };
      }
      if (targetId === 'vendor') {
        return {
          id: 'vendor',
          name: 'Barnaby',
          role: 'Market & Pier Hand',
          category: 'resident',
          statusLabel: state.harbourSlipClear ? 'Skiff lashed clear' : 'Eyeing banners & skiff',
          clue:
            state.harbourSlipClear
              ? '“I hauled my banners taut, heard the pier bell ring, and lashed that drifting skiff safely out of the slip!”'
              : '“That little rowboat is mine! Whenever calm, bright skies are announced, I untie it in the slip for afternoon rowing. Mind you, my loose market ropes are still hooked to the Harbour Signal Bell—if rough gusts threaten to tear them, I’ll yank the line tight.”',
          hintNote:
            'Barnaby has conflicting habits: fair skies make him untie the skiff, while gusts make him pull the bell line.',
        };
      }
      if (targetId === 'signal_bell') {
        return {
          id: 'signal_bell',
          name: 'Harbour Signal Bell',
          role: 'Pier Alert Mechanism',
          category: 'landmark',
          statusLabel: state.signalBellRung ? 'Bell rung · Crew alerted' : 'Silent · Cable connected',
          clue:
            state.signalBellRung
              ? 'The brass clapper rang loud across the docks, summoning the harbour hands to clear the slip!'
              : 'Because the bakery passage gate is already locked open today, Barnaby’s market banner cable leads straight down to this brass bell post—signaling the pier berth whenever pulled taut.',
          hintNote:
            'Different world state, different consequence: an open passage redirects Barnaby’s rope to this bell.',
        };
      }
      if (targetId === 'skiff') {
        return {
          id: 'skiff',
          name: 'Pier Berth & Drifting Skiff',
          role: 'Harbour Obstacle',
          category: 'obstacle',
          statusLabel: state.harbourSlipClear ? 'Berth clear for docking' : 'Skiff blocking berth',
          clue:
            state.harbourSlipClear
              ? 'The skiff is moored cleanly aside, leaving the supply berth wide open.'
              : 'An unmoored wooden skiff floats right across the supply pier with trailing nets. Dock hands only haul it aside when the Harbour Signal Bell rings—and calm sunny forecasts tempt Barnaby to set it drifting again.',
          hintNote:
            'Beware announcements that tempt Barnaby back out into his rowboat.',
        };
      }
      if (targetId === 'boat') {
        return {
          id: 'boat',
          name: 'Harbour Supply Boat',
          role: 'Approaching Vessel',
          category: 'landmark',
          statusLabel:
            state.boatState === 'docked'
              ? 'Safely moored at pier'
              : state.boatState === 'waiting_channel'
              ? 'Waiting in outer channel'
              : 'Holding offshore',
          clue: '“We won’t steer through the rocks without the lighthouse beam, and we can’t pull alongside the timber pier while that stray skiff blocks the berth.”',
          hintNote:
            'Requires both an active lighthouse beacon and a cleared pier slip.',
        };
      }
      if (targetId === 'pulley') {
        return {
          id: 'pulley',
          name: 'Overhead Pulley (Locked Open)',
          role: 'Market Mechanism',
          category: 'landmark',
          statusLabel: 'Delivery passage already OPEN',
          clue: 'With the bakery gate already raised today, the banner rigging was disconnected from this pulley and linked to the Harbour Signal Bell instead.',
          hintNote:
            'An open passage changes the Domino outcome when Barnaby secures his banners.',
        };
      }
      if (targetId === 'camille') {
        return {
          id: 'camille',
          name: 'Chef Camille',
          role: 'Harbour Café Owner',
          category: 'resident',
          statusLabel: state.cafeUmbrellasOpen ? 'Parasols open' : 'Prepping pastries',
          clue: '“Don’t mind me—when bright skies are forecast I set out parasols, though Barnaby usually takes that same moment to untie his rowboat across the supply berth!”',
          hintNote:
            'A forecast that pleases Camille creates trouble down at the pier.',
        };
      }
      if (targetId === 'station') {
        return {
          id: 'station',
          name: 'Broadcast Tower',
          role: 'Bellwether Weather Radio',
          category: 'landmark',
          statusLabel: 'On Air · Real sky is SUNNY',
          clue: 'Two independent systems govern the harbour today: Mara’s lighthouse lantern and the Signal Bell linked to the pier.',
          hintNote:
            'Watch out for conflicting reactions across residents.',
        };
      }
      return null;
    },
    successHeadline: 'Harbour Navigation Complete!',
    successExplanation:
      'Sharp investigation! Because the delivery passage was already open, securing the banners rang the Harbour Signal Bell to clear the pier, while Mara lit the lighthouse beacon—guiding the supply boat safely home.',
    failureHeadline: 'Harbour Approach Still Unsafe',
    failureExplanation: (state) => {
      if (!state.beaconActive && !state.harbourSlipClear) {
        return 'Your broadcasts ran out with both the lighthouse dark and the skiff blocking the berth. Review Captain Mara’s and the Signal Bell clues in your Clue Notebook.';
      }
      if (!state.beaconActive) {
        return 'The pier slip was cleared, yet the lighthouse lamp stayed dark or shuttered. Check Mara’s lantern clues in your Clue Notebook.';
      }
      return 'The lighthouse shone over the bay, yet the drifting skiff still blocked the berth. Review Barnaby’s and the Signal Bell clues in your Clue Notebook.';
    },
  },
  3: {
    id: 3,
    numberLabel: 'LEVEL 3/4',
    title: 'The Festival Problem',
    difficulty: 'HARD',
    location: 'Bellwether Bay Festival Square',
    actualWeather: 'FOG',
    introStory:
      'Thick mist blankets the harbour just before the Festival! Potted plants cover a drainage wheel over flooded cobbles, low bunting sags across the square, and the café terrace remains closed. Combine your Clue Notebook notes to plan the exact sequence.',
    objectiveSummary:
      'Bellwether Bay is not ready for the festival. Investigate the square, drainage grate, rigging, harbour, and café to coordinate every step in order.',
    maxBroadcasts: 4,
    initialWorldState: () => ({
      ...createBaseWorldState(),
      merchandiseState: 'sheltered',
      bannersState: 'loose_blocking',
      ropeState: 'slack',
      pulleyState: 'engaged',
      passageState: 'open',
      cartState: 'delivered',
      beaconActive: true,
      signalBellRung: false,
      harbourSlipClear: false,
      harbourDepartureAvailable: false,
      boatState: 'docked',
      plantsState: 'blocking_route',
      drainageState: 'covered',
      seatingState: 'stowed',
      cafeUmbrellasOpen: false,
      marketAwningSecured: true,
      festivalLightsOn: false,
    }),
    getObjectives: (state) => {
      const base: ObjectiveItem[] = [
        {
          id: 'move_plants',
          label: 'Clear exposed plants and drain the flooded square',
          completed: state.plantsState === 'in_greenhouse' && state.drainageState === 'drained',
        },
        {
          id: 'secure_banners',
          label: 'Secure sagging festival banners and ring the harbour bell',
          completed: state.bannersState === 'secured' && state.signalBellRung,
        },
        {
          id: 'arrange_seating',
          label: 'Open the café terrace and illuminate festival lights',
          completed: state.seatingState === 'arranged',
        },
      ];
      if (state.harbourDepartureAvailable) {
        base.splice(2, 0, {
          id: 'harbour_departure',
          label: 'Harbour boat alerted and trimmed for festival departure',
          completed: state.boatState === 'harbour_ready_depart',
          isNew: true,
        });
      }
      return base;
    },
    isComplete: (state) =>
      state.plantsState === 'in_greenhouse' &&
      state.drainageState === 'drained' &&
      state.bannersState === 'secured' &&
      state.signalBellRung &&
      state.harbourDepartureAvailable &&
      state.seatingState === 'arranged',
    getRelevantTargetIds: () => [
      'gardener',
      'drainage',
      'banners',
      'signal_bell',
      'camille',
      'boat',
    ],
    getInvestigationTarget: (targetId, state): InvestigationTarget | null => {
      if (targetId === 'gardener') {
        return {
          id: 'gardener',
          name: 'Pip',
          role: 'Town Gardener',
          category: 'resident',
          statusLabel:
            state.plantsState === 'in_greenhouse'
              ? 'Plants safe in glasshouse'
              : 'Guarding pots on the square',
          clue:
            state.plantsState === 'in_greenhouse'
              ? '“Everything is tucked safely inside the glasshouse, and the drainage wheel underneath did the rest!”'
              : '“I set my tender flowerpots right in the middle of the square. Unless a heavy downpour threatens to soak the petals, I refuse to haul all these heavy clay pots back into the greenhouse.”',
          hintNote:
            'Pip only moves his pots when precipitation threatens his plants.',
        };
      }
      if (targetId === 'drainage') {
        return {
          id: 'drainage',
          name: 'Drainage Valve & Floodwater',
          role: 'Square Water Channel',
          category: 'landmark',
          statusLabel:
            state.drainageState === 'drained'
              ? 'Square dry · Valve open'
              : 'Flooded · Valve covered by pots',
          clue:
            state.drainageState === 'drained'
              ? 'With the pots moved away, the bronze drainage wheel lowered the standing water and dried the ground around the banner poles.'
              : 'Deep puddles pool around the festival banner poles. Right beneath Pip’s central flowerpots lies the bronze drainage wheel that empties the plaza.',
          hintNote:
            'The square cannot drain while Pip’s pots sit atop the valve.',
        };
      }
      if (targetId === 'banners' || targetId === 'vendor') {
        return {
          id: targetId,
          name: 'Barnaby & Festival Banners',
          role: 'Rigging & Conflicting Priorities',
          category: 'obstacle',
          statusLabel:
            state.bannersState === 'secured'
              ? 'Banners taut · Bell cable pulled'
              : state.drainageState !== 'drained'
              ? 'Blocked by puddles & pots'
              : 'Dry ground · Banners sagging',
          clue:
            state.bannersState === 'secured'
              ? '“Banners are tied high and tight, and pulling the cable rang the Harbour Signal Bell down by the pier!”'
              : state.drainageState !== 'drained'
              ? '“I’m not wading into ankle-deep puddles or knocking over Pip’s prize flowerpots! Once the square drains dry, I’ll haul these banners taut if gusts threaten to snap them.”'
              : '“The cobbles under the poles are finally dry! Now if rough coastal air threatens to tear these sagging banners, I’ll climb right up and pull the line taut—ringing the Harbour Signal Bell too.”',
          hintNote:
            'Order matters: Pip’s pots and floodwater prevent Barnaby from reaching the poles first.',
        };
      }
      if (targetId === 'signal_bell') {
        return {
          id: 'signal_bell',
          name: 'Harbour Signal Bell',
          role: 'Pier Alert Mechanism',
          category: 'landmark',
          statusLabel: state.signalBellRung ? 'Bell rung · Boat ready' : 'Silent · Connected to banners',
          clue:
            state.signalBellRung
              ? 'The bell summoned the harbour crew, who trimmed the festival boat for evening departure!'
              : 'The festival square’s banner cable feeds straight into this harbour bell. Pulling the banners taut rings the bell and alerts the dock crew to ready the festival boat.',
          hintNote:
            'Links the square’s rigging directly to the harbour departure system.',
        };
      }
      if (targetId === 'camille') {
        return {
          id: 'camille',
          name: 'Chef Camille & Café Patio',
          role: 'Harbour Café Owner',
          category: 'resident',
          statusLabel:
            state.seatingState === 'arranged' ? 'Patio & lights ready!' : 'Waiting to set tables',
          clue:
            state.seatingState === 'arranged'
              ? '“Tables are set, parasols are open, and every festival lantern is glowing!”'
              : '“I’ll gladly bring out my café tables and switch on the festival string lights if pleasant, clear skies are expected—but I refuse to lay tablecloths over flooded stones or beneath sagging banners!”',
          hintNote:
            'Requires both dry ground and raised banners before Camille opens the patio.',
        };
      }
      if (targetId === 'keeper' || targetId === 'lighthouse' || targetId === 'boat') {
        return {
          id: targetId,
          name: 'Harbour Boat & Lighthouse',
          role: 'Harbour Departure System',
          category: 'landmark',
          statusLabel: state.harbourDepartureAvailable
            ? 'Trimmed for festival departure'
            : 'Awaiting Signal Bell',
          clue: state.harbourDepartureAvailable
            ? 'The Signal Bell alerted the pier crew—the boat’s bow lantern is lit and ready for the Harbour Lights parade!'
            : '“Real sea fog already blankets the harbour, so Mara’s lighthouse beam stays lit. Meanwhile, the festival boat crew stays at the pier waiting for the Signal Bell from the square.”',
          hintNote:
            'Actual fog keeps the lighthouse lit; the boat awaits the Signal Bell chain.',
        };
      }
      if (targetId === 'station') {
        return {
          id: 'station',
          name: 'Broadcast Tower',
          role: 'Bellwether Weather Radio',
          category: 'landmark',
          statusLabel: 'On Air · Real sky is FOG',
          clue: 'You only have 3 broadcasts for the whole festival preparation. Use your Clue Notebook to trace which prerequisite unlocks the next!',
          hintNote:
            'Every resident’s action depends on the state of the square around them.',
        };
      }
      return null;
    },
    successHeadline: 'Festival Square Is Lit!',
    successExplanation:
      'Every Domino chain clicked into place in exact order! Real fog lingered over the bay while your three broadcasts cleared the drainage valve, pulled the Signal Bell rigging for harbour departure, and opened Camille’s glowing festival patio.',
    failureHeadline: 'Festival Preparations Incomplete',
    failureExplanation: (state) => {
      if (state.plantsState === 'blocking_route' || state.drainageState !== 'drained') {
        return 'The exposed plants and flooded square stayed in everyone’s way. Check Pip’s and the Drainage Valve clues in your Clue Notebook to see what must happen first.';
      }
      if (state.bannersState === 'loose_blocking') {
        return 'The square drained, yet the sagging banners still blocked the terrace and kept the Signal Bell silent. Review Barnaby’s and the Signal Bell clues in your notebook.';
      }
      return 'The square and harbour were ready, yet Chef Camille still needed fair-weather expectations to set out the festival seating before your broadcasts ran out.';
    },
  },
  4: {
    id: 4,
    numberLabel: 'LEVEL 4/4',
    title: 'The Glasshouse Mystery',
    difficulty: 'EXPERT',
    location: 'Bellwether Botanical Glasshouse',
    actualWeather: 'RAIN',
    introStory:
      'Steady coastal rain drums outside Bellwether’s Botanical Glasshouse on the eve of a rare nighttime Moonflower bloom. Inside, cold drafts leak through open roof louvers, the water channel is diverted, and the steam boiler sits cold. Uncover how Elena, Dr. Linnea, and Tomas depend on one another.',
    objectiveSummary:
      'The rare nighttime Moonflower remains dormant. Investigate the glasshouse staff, roof louvers, water channels, ventilation shades, and copper boiler.',
    maxBroadcasts: 3,
    initialWorldState: () => ({
      ...createBaseWorldState(),
      merchandiseState: 'sheltered',
      bannersState: 'secured',
      ropeState: 'bell_rung',
      pulleyState: 'engaged',
      passageState: 'open',
      cartState: 'delivered',
      beaconActive: true,
      signalBellRung: true,
      harbourSlipClear: true,
      harbourDepartureAvailable: true,
      boatState: 'harbour_ready_depart',
      plantsState: 'in_greenhouse',
      drainageState: 'drained',
      seatingState: 'arranged',
      cafeUmbrellasOpen: true,
      marketAwningSecured: true,
      festivalLightsOn: false,
      roofLouversState: 'open',
      waterChannelState: 'diverted',
      heaterState: 'cold',
      ventShadeState: 'drawn',
      bloomState: 'dormant',
    }),
    getObjectives: (state) => [
      {
        id: 'seal_roof_vents',
        label: 'Seal the glass roof louvers and open ventilation shades',
        completed: state.roofLouversState === 'closed' && state.ventShadeState === 'open',
      },
      {
        id: 'fill_water_prime',
        label: 'Fill the glasshouse water channels to prime the heating boiler',
        completed: state.waterChannelState === 'filled' && state.heaterState !== 'cold',
      },
      {
        id: 'warm_moonflower_bloom',
        label: 'Circulate warm steam to awaken the nighttime Moonflower bloom',
        completed: state.heaterState === 'warming' && state.bloomState === 'blooming',
      },
    ],
    isComplete: (state) =>
      state.roofLouversState === 'closed' &&
      state.waterChannelState === 'filled' &&
      state.heaterState === 'warming' &&
      state.ventShadeState === 'open' &&
      state.bloomState === 'blooming',
    getRelevantTargetIds: () => [
      'elena',
      'linnea',
      'tomas',
      'roof_louvers',
      'water_channel',
      'heater',
      'plant_beds',
      'ventilation',
    ],
    getInvestigationTarget: (targetId, state): InvestigationTarget | null => {
      if (targetId === 'elena') {
        return {
          id: 'elena',
          name: 'Elena',
          role: 'Glasshouse Caretaker',
          category: 'resident',
          statusLabel:
            state.waterChannelState === 'filled'
              ? 'Roof sealed · Cistern full'
              : state.roofLouversState === 'closed'
              ? 'Roof sealed · Diverter ready'
              : 'Watching rattling roof vents',
          clue:
            state.waterChannelState === 'filled'
              ? '“The dome is sealed, the gutter runoff filled our water channel, and the boiler gauge is primed!”'
              : state.roofLouversState === 'closed'
              ? '“With the glass louvers latched shut, I’ve unlocked the exterior gutter diverter. If heavy downpours are expected, I can safely channel storm runoff straight into the interior cistern!”'
              : '“If rough gusts threaten to snap those glass roof louvers, I clamp the dome shut immediately—which also rolls up the flapping shade curtains and frees the gutter diverter. While the roof hangs open, though, I keep the rainwater channels diverted away so cold rain doesn’t pool under open panes.”',
          hintNote:
            'Elena seals the roof for gusts, and only routes rain into the water channel once the roof is sealed.',
        };
      }
      if (targetId === 'tomas') {
        return {
          id: 'tomas',
          name: 'Tomas',
          role: 'Maintenance Worker',
          category: 'resident',
          statusLabel:
            state.heaterState === 'warming'
              ? 'Copper boiler steaming'
              : state.heaterState === 'primed'
              ? 'Steam tank primed · Ready'
              : 'Boiler dry & cold',
          clue:
            state.heaterState === 'warming'
              ? '“Warm steam is flowing smoothly through every pipe into the Moonflower beds!”'
              : state.heaterState === 'primed'
              ? '“Water finally filled the boiler cistern! I only fire the furnace when chill coastal mist threatens to drop temperatures inside the dome.”'
              : '“I can’t light a dry copper boiler—it’ll crack the pipes! Until the water channel fills the steam tank AND the roof louvers stay shut to hold warmth, I keep the furnace off. Even then, I only stoke it when chill sea mist threatens.”',
          hintNote:
            'Tomas needs a primed water reservoir first, and only fires the boiler against chill mist.',
        };
      }
      if (targetId === 'linnea') {
        return {
          id: 'linnea',
          name: 'Dr. Linnea',
          role: 'Botanist',
          category: 'resident',
          statusLabel:
            state.bloomState === 'blooming'
              ? 'Moonflower in full bloom!'
              : state.ventShadeState === 'open'
              ? 'Shades open · Awaiting warm mist'
              : 'Protecting dormant Moonflowers',
          clue:
            state.bloomState === 'blooming'
              ? '“Luminous petals! Warm steam and cool twilight haze coaxed the Moonflower wide open!”'
              : '“Moonflowers are strictly nocturnal! If bright sunshine is forecast, I pull the heavy shade curtains shut to shield their petals from scorching daylight. They only open in gentle twilight mist once the dome is sealed, hydrated, and warm.”',
          hintNote:
            'Bright-sky broadcasts make Linnea draw the shade curtains closed—blocking ventilation.',
        };
      }
      if (targetId === 'roof_louvers') {
        return {
          id: 'roof_louvers',
          name: 'Glasshouse Roof Louvers',
          role: 'Glass Roof Mechanism',
          category: 'landmark',
          statusLabel:
            state.roofLouversState === 'closed' ? 'Louvers latched shut' : 'Louvers propped open',
          clue:
            state.roofLouversState === 'closed'
              ? 'Every overhead glass pane is clamped tight, keeping cold rain drafts out and trapping steam inside.'
              : 'Hinged glass panes stand open along the roof ridge, venting warmth into the rainy sky and blocking Elena from diverting gutter water indoors.',
          hintNote:
            'Linked by pulley to the canvas shade curtains and the exterior gutter diverter.',
        };
      }
      if (targetId === 'ventilation') {
        return {
          id: 'ventilation',
          name: 'Ventilation & Shade Curtains',
          role: 'Airflow & Canopy System',
          category: 'landmark',
          statusLabel:
            state.ventShadeState === 'open' ? 'Shades rolled open · Vents clear' : 'Shades drawn tight',
          clue:
            state.ventShadeState === 'open'
              ? 'With the heavy shades rolled up, warm boiler mist circulates freely above the Moonflower beds.'
              : 'Thick canvas shade curtains hang across the upper ducts, choking airflow over the plant beds. Securing the roof rigging rolls them up—while sunny expectations make Dr. Linnea pull them shut again.',
          hintNote:
            'Must remain open when the boiler emits warm mist for the petals.',
        };
      }
      if (targetId === 'water_channel') {
        return {
          id: 'water_channel',
          name: 'Glasshouse Water Channels',
          role: 'Cistern & Irrigation Trough',
          category: 'landmark',
          statusLabel:
            state.waterChannelState === 'filled' ? 'Channels full · Boiler primed' : 'Dry · Runoff diverted',
          clue:
            state.waterChannelState === 'filled'
              ? 'Clear rainwater fills the stone trough, feeding both the Moonflower root bed and Tomas’s copper boiler.'
              : 'The stone irrigation trough sits dry. Its exterior gutter valve stays locked away from the cistern until the glass roof louvers are latched shut.',
          hintNote:
            'Bridges Elena’s roof latch to Tomas’s steam boiler.',
        };
      }
      if (targetId === 'heater') {
        return {
          id: 'heater',
          name: 'Copper Heating Boiler',
          role: 'Thermal Steam Equipment',
          category: 'landmark',
          statusLabel:
            state.heaterState === 'warming'
              ? 'Lit · Circulating warm steam'
              : state.heaterState === 'primed'
              ? 'Cistern primed · Cold'
              : 'Cistern dry · Cold',
          clue:
            state.heaterState === 'warming'
              ? 'A steady amber firebox warms the copper coils, sending soft steam into the ventilation ducts.'
              : state.heaterState === 'primed'
              ? 'The water gauge shows full pressure, awaiting a chill mist forecast to prompt Tomas to light the firebox.'
              : 'Dry steam gauges read zero. Tomas refuses to light the firebox without water from the glasshouse channel.',
          hintNote:
            'Requires water priming before chill mist can trigger heating.',
        };
      }
      if (targetId === 'plant_beds') {
        return {
          id: 'plant_beds',
          name: 'Moonflower Plant Beds',
          role: 'Rare Nighttime Specimen',
          category: 'obstacle',
          statusLabel:
            state.bloomState === 'blooming' ? 'Blooming · Luminous petals' : 'Dormant buds · Cold & dry',
          clue:
            state.bloomState === 'blooming'
              ? 'Silver-white Moonflowers glow across the damp soil bed, filling the glasshouse with coastal fragrance.'
              : 'Tight silver buds wait beneath cool mist. They demand hydrated roots, rolled-open canopy shades, sealed roof glass, and warm steam.',
          hintNote:
            'Only opens when every glasshouse system works together.',
        };
      }
      if (targetId === 'station') {
        return {
          id: 'station',
          name: 'Broadcast Tower',
          role: 'Bellwether Weather Radio',
          category: 'landmark',
          statusLabel: 'On Air · Real sky is RAIN',
          clue: 'Real rain patters against the glasshouse roof tonight, yet the staff inside respond strictly to your radio broadcasts.',
          hintNote:
            'Order is crucial: seal the dome, prime the water system, then bring warm mist.',
        };
      }
      return null;
    },
    successHeadline: 'The Moonflower Blooms!',
    successExplanation:
      'Masterful deduction! While real rain fell outside, sealing the roof louvers unlocked the water channels, storm runoff primed the copper boiler, and a mist forecast spurred Tomas to warm the glasshouse into rare nocturnal bloom.',
    failureHeadline: 'Moonflower Still Dormant',
    failureExplanation: (state) => {
      if (state.roofLouversState === 'open') {
        return 'The glass roof louvers remained open to cold drafts, keeping the gutter diverter locked. Check Elena’s and the Roof Louvers clues in your Clue Notebook.';
      }
      if (state.waterChannelState === 'diverted') {
        return 'The roof was sealed, yet the water channel stayed dry so Tomas could not prime or fire the boiler. Check Elena’s and Tomas’s clues in your Clue Notebook.';
      }
      if (state.ventShadeState === 'drawn') {
        return 'The canvas shade curtains were drawn tight over the plant beds, blocking circulation. Review Dr. Linnea’s and Ventilation clues in your Clue Notebook.';
      }
      return 'The cistern was primed and the dome sealed, yet the boiler still needed chill-mist expectations to fire before broadcasts ran out.';
    },
  },
};

export function resolveBroadcast(
  levelId: LevelId,
  forecast: WeatherType,
  prevState: WorldState,
  nowMs: number
): BroadcastOutcome {
  const bubbleDuration = 4600;
  const next: WorldState = {
    ...prevState,
    npcStates: { ...prevState.npcStates },
    broadcastPulseAt: nowMs,
    broadcastCount: prevState.broadcastCount + 1,
    lastBroadcastWeather: forecast,
    speechBubbles: [],
    sparkleBursts: prevState.sparkleBursts.filter((s) => nowMs - s.createdAt < 1800),
    npcOverrides: { ...prevState.npcOverrides },
  };

  const addBubble = (npcId: string, text: string) => {
    next.speechBubbles.push({
      npcId,
      text,
      expiresAt: nowMs + bubbleDuration,
    });
  };

  const dominoChain = evaluateDominoChain(levelId, forecast, prevState);
  if (dominoChain) {
    return {
      nextState: next,
      dominoChain,
      feedbackTitle: dominoChain.finalFeedbackTitle,
      feedbackDetail: dominoChain.finalFeedbackDetail,
      progressMade: dominoChain.progressMade,
      setback: dominoChain.setback,
    };
  }

  // Fallback / Non-Domino Reactions & Blocked Prerequisites
  if (levelId === 1) {
    if (forecast === 'WIND') {
      if (prevState.drainageState !== 'drained') {
        next.merchandiseState = 'tarp_tangled';
        next.npcStates.vendor = 'tarp_tangled';
        addBubble('vendor', 'Puddles jam the pulley—tossing a tarp over these wet crates!');
        addBubble('driver', 'Uh oh—the tangled tarp blocked the lane even worse!');
        return {
          nextState: next,
          dominoChain: null,
          feedbackTitle: 'Forecast Broadcast: WIND (Pulley Jammed!)',
          feedbackDetail:
            'Standing water in the archway counterweight pit kept the pulley jammed! Barnaby threw a tarp over his wet crates instead, tangling the lane until the drain clears.',
          progressMade: false,
          setback: true,
        };
      }
      addBubble('vendor', 'Banners & pulley are already locked in!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: WIND',
        feedbackDetail: 'The pulley domino chain already opened the delivery passage.',
        progressMade: false,
        alreadyDone: true,
      };
    }
    if (forecast === 'RAIN') {
      addBubble('gardener', 'Plants are already safe and the counterweight pit is dry!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: RAIN',
        feedbackDetail:
          'Pip’s pots were already sheltered and the drain cleared, yet Barnaby left the banner pulley slack.',
        progressMade: false,
        alreadyDone: true,
      };
    }
    if (forecast === 'SUNNY') {
      next.cafeUmbrellasOpen = true;
      next.npcStates.camille = 'arranging_seating';
      addBubble('camille', 'Opening café umbrellas for the sun!');
      addBubble('vendor', 'Keeping banners slack in calm sunshine.');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: SUNNY',
        feedbackDetail:
          'Camille set out her café umbrellas, while Pip left his pots over the drain and Barnaby left the pulley slack.',
        progressMade: false,
      };
    }
    addBubble('keeper', 'Checking the bay—visibility looks fine.');
    addBubble('vendor', 'Mist won’t move Pip’s pots or rattle these banners.');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: FOG',
      feedbackDetail:
        'Captain Mara glanced toward the bay, while both the flooded drain and the market pulley stayed idle.',
      progressMade: false,
    };
  }

  if (levelId === 2) {
    if (forecast === 'WIND') {
      addBubble('vendor', 'Signal bell already rang—pier berth is clear!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: WIND',
        feedbackDetail: 'The Signal Bell chain already cleared the harbour slip.',
        progressMade: false,
        alreadyDone: true,
      };
    }
    if (forecast === 'FOG') {
      addBubble('keeper', 'The lighthouse beacon is already shining!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: FOG',
        feedbackDetail: 'Captain Mara already ignited the lighthouse beacon.',
        progressMade: false,
        alreadyDone: true,
      };
    }
    if (forecast === 'RAIN') {
      const wasLit = prevState.beaconActive;
      next.beaconActive = false;
      next.npcStates.keeper = 'closing_shutters';
      if (prevState.boatState === 'waiting_channel') {
        next.boatState = 'offshore';
      }
      addBubble('keeper', 'Driving rain?! Shutting the lantern storm blinds!');
      addBubble('vendor', 'Tucking stall baskets out of the rain.');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: wasLit
          ? 'Forecast Broadcast: RAIN (Setback!)'
          : 'Forecast Broadcast: RAIN',
        feedbackDetail: wasLit
          ? 'Captain Mara slammed the iron storm shutters over the lantern glass to protect it—extinguishing the beacon!'
          : 'Captain Mara closed the lantern storm shutters against rain, keeping the beacon dark.',
        progressMade: false,
        setback: wasLit,
      };
    }
    // SUNNY in L2
    const wasClear = prevState.harbourSlipClear;
    next.harbourSlipClear = false;
    next.signalBellRung = false;
    next.bannersState = 'loose_blocking';
    next.ropeState = 'slack';
    next.triggeredDominoIds = prevState.triggeredDominoIds.filter(
      (id) => id !== 'L2_WIND_SITUATION_B_SIGNAL_BELL'
    );
    next.cafeUmbrellasOpen = true;
    if (prevState.boatState === 'waiting_channel') {
      next.boatState = 'offshore';
    }
    addBubble('vendor', 'Sunny day! Untying my skiff into the slip!');
    addBubble('camille', 'Opening café umbrellas!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: wasClear
        ? 'Forecast Broadcast: SUNNY (Setback!)'
        : 'Forecast Broadcast: SUNNY',
      feedbackDetail: wasClear
        ? 'Hearing SUNNY, Barnaby untied his rowboat back into the harbour berth, re-blocking the supply boat!'
        : 'Camille opened café parasols and Barnaby left his skiff drifting across the supply berth.',
      progressMade: false,
      setback: wasClear,
    };
  }

  if (levelId === 3) {
    if (forecast === 'RAIN') {
      addBubble('gardener', 'Plants are already in the glasshouse and drain is open!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: RAIN',
        feedbackDetail:
          'Pip already sheltered his plants and uncovered the drainage valve—the square is already drained.',
        progressMade: false,
        alreadyDone: true,
      };
    }

    if (forecast === 'WIND') {
      if (prevState.plantsState === 'blocking_route') {
        addBubble('vendor', 'Can’t climb those poles through Pip’s pots and puddles!');
        addBubble('gardener', 'Keeping my pots outside in this breeze!');
        return {
          nextState: next,
          dominoChain: null,
          feedbackTitle: 'Forecast Broadcast: WIND (Blocked!)',
          feedbackDetail:
            'Barnaby refused to wade past Pip’s flowerpots and standing water beneath the banner poles. The square needs draining first.',
          progressMade: false,
          setback: true,
        };
      }
      addBubble('vendor', 'Banners and Signal Bell are already secured!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: WIND',
        feedbackDetail: 'The banners and Signal Bell chain already completed.',
        progressMade: false,
        alreadyDone: true,
      };
    }

    if (forecast === 'SUNNY') {
      if (prevState.plantsState === 'blocking_route' || prevState.drainageState !== 'drained') {
        addBubble('camille', 'Can’t set tables—plants and floodwater cover the square!');
        addBubble('gardener', 'Sun is great for leaving my pots out!');
        return {
          nextState: next,
          dominoChain: null,
          feedbackTitle: 'Forecast Broadcast: SUNNY (Blocked!)',
          feedbackDetail:
            'Camille couldn’t place outdoor seating while Pip’s flowerpots and standing water still covered the square.',
          progressMade: false,
          setback: true,
        };
      }
      if (prevState.bannersState === 'loose_blocking') {
        addBubble('camille', 'Loose banners hang too low for my café parasols!');
        addBubble('vendor', 'No gusts today—leaving the banners as they are.');
        return {
          nextState: next,
          dominoChain: null,
          feedbackTitle: 'Forecast Broadcast: SUNNY (Blocked!)',
          feedbackDetail:
            'The square is dry, yet low-hanging banners still droop over Camille’s terrace until Barnaby pulls them taut.',
          progressMade: false,
          setback: true,
        };
      }
      if (prevState.seatingState === 'stowed') {
        next.seatingState = 'arranged';
        next.cafeUmbrellasOpen = true;
        next.festivalLightsOn = true;
        next.npcStates.camille = 'arranging_seating';
        next.npcOverrides.camille = { targetGx: 9.2, targetGy: 5.7 };
        next.sparkleBursts.push({ gx: 9.2, gy: 5.55, createdAt: nowMs });
        addBubble('camille', 'Sunshine ahead! Setting up festival tables & lights!');
        return {
          nextState: next,
          dominoChain: null,
          feedbackTitle: 'Forecast Broadcast: SUNNY',
          feedbackDetail:
            'With the square drained, banners raised, and harbour boat readied, Chef Camille arranged the café seating and lit the festival lights!',
          progressMade: true,
        };
      }
      addBubble('camille', 'Festival seating is already arranged!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: SUNNY',
        feedbackDetail: 'Outdoor festival seating is already open.',
        progressMade: false,
        alreadyDone: true,
      };
    }

    // FOG in Level 3
    if (prevState.bannersState === 'loose_blocking' && prevState.drainageState === 'drained') {
      addBubble('vendor', 'Too misty to climb wet banner poles safely!');
      addBubble('keeper', 'Actual fog is already thick—beacon stays lit.');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: FOG (Rigging Halted!)',
        feedbackDetail:
          'Actual sea fog already keeps the beacon lit, and extra mist warnings convinced Barnaby not to climb the banner poles.',
        progressMade: false,
        setback: true,
      };
    }
    addBubble('keeper', 'Actual fog is already thick—beacon stays lit!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: FOG',
      feedbackDetail:
        'Fog already blankets Bellwether Bay and the beacon is lit—no square or café changes occurred.',
      progressMade: false,
    };
  }

  // LEVEL 4: THE GLASSHOUSE MYSTERY Fallbacks & Prerequisites
  if (forecast === 'WIND') {
    if (prevState.ventShadeState === 'drawn' && prevState.roofLouversState === 'closed') {
      next.ventShadeState = 'open';
      addBubble('elena', 'Gusts rattling the shades—rolling them back open!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: WIND (Shades Reopened!)',
        feedbackDetail:
          'Elena rolled the canvas shade curtains back open to keep them from flapping, restoring airflow inside the sealed dome.',
        progressMade: true,
      };
    }
    addBubble('elena', 'Roof louvers are already latched shut!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: WIND',
      feedbackDetail: 'The glass roof louvers are already sealed and the shades are rolled up.',
      progressMade: false,
      alreadyDone: true,
    };
  }

  if (forecast === 'RAIN') {
    if (prevState.roofLouversState === 'open') {
      addBubble('elena', 'Can’t channel runoff inside while the roof louvers hang open!');
      return {
        nextState: next,
        dominoChain: null,
        feedbackTitle: 'Forecast Broadcast: RAIN (Roof Open — Diverted!)',
        feedbackDetail:
          'Elena kept the rainwater diverted away from the cistern because the glass roof louvers are still open to cold drafts.',
        progressMade: false,
        setback: true,
      };
    }
    addBubble('elena', 'Water channel is already full and the boiler is primed!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: RAIN',
      feedbackDetail: 'The glasshouse cistern is already filled and feeding the boiler.',
      progressMade: false,
      alreadyDone: true,
    };
  }

  if (forecast === 'SUNNY') {
    const wasOpen = prevState.ventShadeState === 'open';
    next.ventShadeState = 'drawn';
    next.npcStates.linnea = 'shading_beds';
    addBubble('linnea', 'Direct sunlight?! Drawing the dark shade curtains immediately!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: wasOpen
        ? 'Forecast Broadcast: SUNNY (Setback!)'
        : 'Forecast Broadcast: SUNNY',
      feedbackDetail: wasOpen
        ? 'Fearing harsh sun on nocturnal Moonflowers, Dr. Linnea pulled the heavy canvas shade curtains shut—blocking ventilation!'
        : 'Dr. Linnea kept the heavy shade curtains drawn tight to protect the nocturnal buds from sun.',
      progressMade: false,
      setback: wasOpen,
    };
  }

  // FOG in Level 4 when prerequisites aren't met yet
  if (prevState.roofLouversState === 'open') {
    addBubble('tomas', 'No use firing the boiler with the roof louvers wide open!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: FOG (Heat Escapes!)',
      feedbackDetail:
        'Tomas refused to stoke the boiler because open glass roof louvers let all warmth escape and the cistern is still dry.',
      progressMade: false,
      setback: true,
    };
  }

  if (prevState.waterChannelState === 'diverted' || prevState.heaterState === 'cold') {
    addBubble('tomas', 'Boiler cistern is bone dry—cannot ignite the firebox!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: FOG (Boiler Dry!)',
      feedbackDetail:
        'Tomas checked the furnace against chill mist, but the water channel is still dry so the copper boiler could not ignite.',
      progressMade: false,
      setback: true,
    };
  }

  if (prevState.ventShadeState === 'drawn') {
    addBubble('linnea', 'The shade curtains are drawn shut—warm steam can’t reach the buds!');
    return {
      nextState: next,
      dominoChain: null,
      feedbackTitle: 'Forecast Broadcast: FOG (Shades Closed!)',
      feedbackDetail:
        'Tomas stoked the boiler, yet the drawn shade curtains blocked warm steam from reaching the Moonflower beds.',
      progressMade: false,
      setback: true,
    };
  }

  addBubble('linnea', 'The Moonflower is already in luminous bloom!');
  return {
    nextState: next,
    dominoChain: null,
    feedbackTitle: 'Forecast Broadcast: FOG',
    feedbackDetail: 'Warm steam already fills the glasshouse and the Moonflower is blooming.',
    progressMade: false,
    alreadyDone: true,
  };
}
