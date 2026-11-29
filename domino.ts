import { DominoChain, LevelId, WeatherType, WorldState } from './types';

/**
 * Deterministic Domino Protocol Evaluator.
 * Evaluates (levelId, forecast, state) -> DominoChain | null.
 * Guarantees no duplicate firing of single-shot domino chains via state.triggeredDominoIds.
 */
export function evaluateDominoChain(
  levelId: LevelId,
  forecast: WeatherType,
  state: WorldState
): DominoChain | null {
  const hasTriggered = (id: string) => state.triggeredDominoIds.includes(id);

  // =========================================================================
  // 1. STATE-DEPENDENT WIND CHAIN (Levels 1–3)
  // =========================================================================
  if (forecast === 'WIND' && levelId !== 4) {
    // SITUATION A: DELIVERY PASSAGE BLOCKED (Level 1 — requires counterweight pit drained first!)
    if (levelId === 1 && state.passageState === 'blocked' && state.drainageState === 'drained') {
      const chainId = 'L1_WIND_SITUATION_A_PULLEY_PASSAGE';
      if (hasTriggered(chainId)) return null;

      return {
        id: chainId,
        title: 'WIND CHAIN · SITUATION A',
        triggerForecast: 'WIND',
        situationLabel: 'Counterweight pit is DRY · Delivery passage is BLOCKED',
        progressMade: true,
        finalFeedbackTitle: 'Domino Protocol: WIND (Passage Opened!)',
        finalFeedbackDetail:
          'With the counterweight pit drained, Barnaby cleared his stall and lashed the loose banners—turning the archway pulley, lifting the delivery gate, and letting Milo’s cart roll into the bakery!',
        steps: [
          {
            stepNumber: 1,
            phase: 'NPC_REACTION',
            label: 'Barnaby shelters his stall crates and hauls the loose banner rope taut.',
            fromGx: 3.2,
            fromGy: 1.75,
            toGx: 5.0,
            toGy: 3.5,
            highlightTargetId: 'vendor',
            speech: { npcId: 'vendor', text: 'Gusts ahead! Clearing the lane & lashing banners!' },
            statePatch: {
              bannersState: 'secured',
              marketAwningSecured: true,
              merchandiseState: 'sheltered',
              npcStates: { ...state.npcStates, vendor: 'securing_banners' },
              npcOverrides: { ...state.npcOverrides, vendor: { targetGx: 4.9, targetGy: 3.6 } },
            },
          },
          {
            stepNumber: 2,
            phase: 'ENV_CHANGE',
            label: 'The banner rope pulls the pulley.',
            fromGx: 4.9,
            fromGy: 3.5,
            toGx: 6.45,
            toGy: 3.7,
            highlightTargetId: 'pulley',
            statePatch: {
              ropeState: 'pulled_pulley',
              pulleyState: 'engaged',
            },
          },
          {
            stepNumber: 3,
            phase: 'SECONDARY_SYSTEM',
            label: 'The pulley opens the blocked delivery passage.',
            fromGx: 6.45,
            fromGy: 3.7,
            toGx: 6.5,
            toGy: 4.1,
            highlightTargetId: 'pulley',
            sparkleAt: { gx: 6.45, gy: 3.7 },
            statePatch: {
              passageState: 'open',
            },
          },
          {
            stepNumber: 4,
            phase: 'GAMEPLAY_CONSEQUENCE',
            label: 'The delivery cart moves through the passage to complete bakery delivery.',
            fromGx: 6.5,
            fromGy: 5.4,
            toGx: 7.3,
            toGy: 2.2,
            highlightTargetId: 'driver',
            speech: { npcId: 'driver', text: 'Passage is open! Delivering to the bakery!' },
            sparkleAt: { gx: 7.3, gy: 2.2 },
            statePatch: {
              cartState: 'moving',
              npcStates: { ...state.npcStates, driver: 'delivering' },
            },
          },
        ],
      };
    }

    // SITUATION B: DELIVERY PASSAGE ALREADY OPEN (Level 2 & Level 3)
    if ((levelId === 2 || levelId === 3) && state.passageState === 'open') {
      if (levelId === 3 && state.plantsState === 'blocking_route') {
        return null;
      }

      const chainId = `L${levelId}_WIND_SITUATION_B_SIGNAL_BELL`;
      if (hasTriggered(chainId) || state.bannersState === 'secured') return null;

      const isL2 = levelId === 2;
      const boatShouldSailNow = isL2 && state.beaconActive;

      return {
        id: chainId,
        title: 'WIND CHAIN · SITUATION B',
        triggerForecast: 'WIND',
        situationLabel: 'Delivery passage is ALREADY OPEN',
        progressMade: true,
        finalFeedbackTitle: 'Domino Protocol: WIND (Signal Bell Activated!)',
        finalFeedbackDetail: isL2
          ? 'Because the delivery passage was already open, securing the banners rang the harbour signal bell—alerting Barnaby on the pier to clear the skiff and ready the harbour berth!'
          : 'Because the delivery passage was already open, securing the square banners rang the harbour signal bell—alerting the harbour worker to prepare the festival boat departure!',
        steps: [
          {
            stepNumber: 1,
            phase: 'NPC_REACTION',
            label: 'Vendor secures the loose banners.',
            fromGx: 3.2,
            fromGy: 1.75,
            toGx: isL2 ? 5.2 : 8.9,
            toGy: isL2 ? 4.8 : 4.5,
            highlightTargetId: isL2 ? 'vendor' : 'banners',
            speech: {
              npcId: 'vendor',
              text: 'Wind gusts! Tying the banners taut—passage is already open!',
            },
            statePatch: {
              bannersState: 'secured',
              marketAwningSecured: true,
              npcStates: { ...state.npcStates, vendor: 'securing_banners' },
              npcOverrides: {
                ...state.npcOverrides,
                vendor: isL2 ? { targetGx: 5.5, targetGy: 6.4 } : { targetGx: 8.8, targetGy: 4.5 },
              },
            },
          },
          {
            stepNumber: 2,
            phase: 'ENV_CHANGE',
            label: 'The banner rope activates the nearby signal bell.',
            fromGx: isL2 ? 5.5 : 8.8,
            fromGy: isL2 ? 5.0 : 4.5,
            toGx: 6.2,
            toGy: 6.9,
            highlightTargetId: 'signal_bell',
            sparkleAt: { gx: 6.2, gy: 6.9 },
            statePatch: {
              ropeState: 'bell_rung',
              signalBellRung: true,
            },
          },
          {
            stepNumber: 3,
            phase: 'SECONDARY_SYSTEM',
            label: 'The bell alerts the harbour worker to clear & ready the pier.',
            fromGx: 6.2,
            fromGy: 6.9,
            toGx: 4.5,
            toGy: 8.3,
            highlightTargetId: isL2 ? 'skiff' : 'boat',
            speech: {
              npcId: 'vendor',
              text: isL2
                ? 'Heard the bell! Lashing the drifting skiff aside!'
                : 'Signal bell! Readying the harbour boat for departure!',
            },
            statePatch: {
              harbourSlipClear: true,
              npcOverrides: {
                ...state.npcOverrides,
                vendor: { targetGx: 4.9, targetGy: 7.2 },
              },
            },
          },
          {
            stepNumber: 4,
            phase: 'GAMEPLAY_CONSEQUENCE',
            label: isL2
              ? 'Boat docking state updates & harbour berth objective completes!'
              : 'Boat departure state updates—new Harbour Departure objective unlocked!',
            fromGx: 4.5,
            fromGy: 8.3,
            toGx: 3.8,
            toGy: 9.0,
            highlightTargetId: 'boat',
            sparkleAt: { gx: 4.3, gy: 8.8 },
            statePatch: {
              harbourDepartureAvailable: true,
              boatState: boatShouldSailNow
                ? 'sailing'
                : isL2
                ? 'offshore'
                : 'harbour_ready_depart',
            },
          },
        ],
      };
    }
  }

  // =========================================================================
  // 2. CONDITIONAL RAIN CHAIN (Levels 1 & 3)
  // =========================================================================
  if (forecast === 'RAIN' && levelId !== 4) {
    if (state.plantsState === 'blocking_route') {
      const chainId = `L${levelId}_RAIN_DRAINAGE_CHAIN`;
      if (hasTriggered(chainId)) return null;

      return {
        id: chainId,
        title: 'RAIN CHAIN · DRAINAGE CONTROL',
        triggerForecast: 'RAIN',
        situationLabel: 'Exposed plants cover the drainage control',
        progressMade: true,
        finalFeedbackTitle: 'Domino Protocol: RAIN (Drainage Cleared!)',
        finalFeedbackDetail:
          levelId === 1
            ? 'Pip moved the exposed flowerpots into the glasshouse, uncovering the bronze drainage wheel—which drained the archway counterweight pit and freed Barnaby’s lane rigging!'
            : 'Pip sheltered the exposed plants in the greenhouse, uncovering the drainage control which drained the flooded square and opened the path beneath the poles!',
        steps: [
          {
            stepNumber: 1,
            phase: 'NPC_REACTION',
            label: 'Gardener Pip rushes exposed flowerpots into the greenhouse.',
            fromGx: 3.2,
            fromGy: 1.75,
            toGx: 11.3,
            toGy: 1.9,
            highlightTargetId: 'gardener',
            speech: { npcId: 'gardener', text: 'Downpour?! Moving my pots into the glasshouse!' },
            statePatch: {
              plantsState: 'in_greenhouse',
              npcStates: { ...state.npcStates, gardener: 'sheltering_plants' },
              npcOverrides: {
                ...state.npcOverrides,
                gardener: { targetGx: 11.2, targetGy: 2.1 },
              },
            },
          },
          {
            stepNumber: 2,
            phase: 'ENV_CHANGE',
            label: 'Moving the pots exposes the hidden bronze drainage wheel.',
            fromGx: 10.6,
            fromGy: 2.3,
            toGx: 9.5,
            toGy: 3.5,
            highlightTargetId: 'drainage',
            statePatch: {
              drainageState: 'revealed',
            },
          },
          {
            stepNumber: 3,
            phase: 'SECONDARY_SYSTEM',
            label:
              levelId === 1
                ? 'The drainage wheel empties standing water from the archway counterweight pit.'
                : 'The drainage control lowers water level and drains the square route.',
            fromGx: 9.5,
            fromGy: 3.5,
            toGx: levelId === 1 ? 6.5 : 9.4,
            toGy: levelId === 1 ? 4.8 : 4.4,
            highlightTargetId: 'drainage',
            sparkleAt: { gx: 9.5, gy: 3.5 },
            statePatch: {
              drainageState: 'drained',
            },
          },
          {
            stepNumber: 4,
            phase: 'GAMEPLAY_CONSEQUENCE',
            label:
              levelId === 1
                ? 'Market lane dries & Barnaby clears crates—freeing the archway pulley for future rigging!'
                : 'Square route is dry & accessible—poles are now clear for securing banners!',
            fromGx: 9.5,
            fromGy: 3.5,
            toGx: levelId === 1 ? 4.8 : 9.0,
            toGy: levelId === 1 ? 3.5 : 4.5,
            highlightTargetId: levelId === 1 ? 'vendor' : 'banners',
            sparkleAt: { gx: levelId === 1 ? 4.8 : 9.0, gy: levelId === 1 ? 3.5 : 4.5 },
            statePatch:
              levelId === 1
                ? {
                    merchandiseState: 'sheltered',
                    npcStates: { ...state.npcStates, vendor: 'sheltering_goods' },
                  }
                : {},
          },
        ],
      };
    }
  }

  // =========================================================================
  // 3. LEVEL 2 FOG BEACON -> NAVIGATION CHAIN
  // =========================================================================
  if (levelId === 2 && forecast === 'FOG' && !state.beaconActive) {
    const chainId = 'L2_FOG_BEACON_CHAIN';
    if (hasTriggered(chainId)) return null;

    const slipReady = state.harbourSlipClear;
    return {
      id: chainId,
      title: 'FOG CHAIN · HARBOUR NAVIGATION',
      triggerForecast: 'FOG',
      situationLabel: slipReady
        ? 'Pier slip already cleared by Signal Bell'
        : 'Pier slip still blocked by drifting skiff',
      progressMade: true,
      finalFeedbackTitle: 'Domino Protocol: FOG (Beacon Activated!)',
      finalFeedbackDetail: slipReady
        ? 'Captain Mara ignited the lighthouse beacon, guiding the supply boat straight into the cleared harbour berth!'
        : 'Captain Mara ignited the lighthouse beacon and the boat moved into the outer channel, waiting for the harbour worker to clear the pier!',
      steps: [
        {
          stepNumber: 1,
          phase: 'NPC_REACTION',
          label: 'Lighthouse keeper spots fog warning and climbs to lantern room.',
          fromGx: 3.2,
          fromGy: 1.75,
          toGx: 1.8,
          toGy: 7.4,
          highlightTargetId: 'keeper',
          speech: { npcId: 'keeper', text: 'Fog rolling in! Firing up the harbour beacon!' },
          statePatch: {
            npcStates: { ...state.npcStates, keeper: 'lighting_beacon' },
            npcOverrides: { ...state.npcOverrides, keeper: { targetGx: 1.9, targetGy: 7.4 } },
          },
        },
        {
          stepNumber: 2,
          phase: 'ENV_CHANGE',
          label: 'Lighthouse beacon illuminates across Bellwether Bay.',
          fromGx: 1.8,
          fromGy: 7.4,
          toGx: 2.6,
          toGy: 9.2,
          highlightTargetId: 'lighthouse',
          sparkleAt: { gx: 1.75, gy: 7.4 },
          statePatch: {
            beaconActive: true,
          },
        },
        {
          stepNumber: 3,
          phase: 'GAMEPLAY_CONSEQUENCE',
          label: slipReady
            ? 'Supply boat follows the beam straight into the cleared harbour pier!'
            : 'Supply boat enters the outer channel and awaits pier clearance.',
          fromGx: 1.8,
          fromGy: 7.4,
          toGx: slipReady ? 3.8 : 2.6,
          toGy: slipReady ? 8.9 : 9.8,
          highlightTargetId: 'boat',
          statePatch: {
            boatState: slipReady ? 'sailing' : 'waiting_channel',
          },
        },
      ],
    };
  }

  // =========================================================================
  // 4. LEVEL 4: THE GLASSHOUSE MYSTERY (State-Dependent Domino Chains)
  // =========================================================================
  if (levelId === 4) {
    // WIND CHAIN: Seals Glass Roof Louvers & Rolls Up Flapping Shade Curtains
    if (forecast === 'WIND' && state.roofLouversState === 'open') {
      const chainId = 'L4_WIND_ROOF_VENT_CHAIN';
      if (hasTriggered(chainId)) return null;

      return {
        id: chainId,
        title: 'WIND CHAIN · ROOF & VENTILATION',
        triggerForecast: 'WIND',
        situationLabel: 'Glass roof louvers are OPEN & canvas shades rattle',
        progressMade: true,
        finalFeedbackTitle: 'Domino Protocol: WIND (Glass Roof Sealed!)',
        finalFeedbackDetail:
          'Elena clamped the glass roof louvers shut against coastal gusts, releasing the rattling shade curtains and unlocking the exterior gutter diverter toward the water channel!',
        steps: [
          {
            stepNumber: 1,
            phase: 'NPC_REACTION',
            label: 'Caretaker Elena rushes to latch the glass roof against wind gusts.',
            fromGx: 3.2,
            fromGy: 1.75,
            toGx: 11.4,
            toGy: 2.3,
            highlightTargetId: 'elena',
            speech: { npcId: 'elena', text: 'Gusts ahead! Clamping the glass roof louvers shut!' },
            statePatch: {
              npcStates: { ...state.npcStates, elena: 'sealing_roof' },
              npcOverrides: { ...state.npcOverrides, elena: { targetGx: 11.45, targetGy: 2.85 } },
            },
          },
          {
            stepNumber: 2,
            phase: 'ENV_CHANGE',
            label: 'Glass roof louvers seal tight, trapping the dome interior.',
            fromGx: 11.15,
            fromGy: 2.45,
            toGx: 11.75,
            toGy: 1.75,
            highlightTargetId: 'roof_louvers',
            sparkleAt: { gx: 11.75, gy: 1.75 },
            statePatch: {
              roofLouversState: 'closed',
            },
          },
          {
            stepNumber: 3,
            phase: 'SECONDARY_SYSTEM',
            label: 'Coupled ventilation pulley rolls up the flapping shade curtains.',
            fromGx: 11.75,
            fromGy: 1.75,
            toGx: 10.6,
            toGy: 2.0,
            highlightTargetId: 'ventilation',
            statePatch: {
              ventShadeState: 'open',
            },
          },
          {
            stepNumber: 4,
            phase: 'GAMEPLAY_CONSEQUENCE',
            label: 'Gutter diverter unlocks—the water channel can now feed the boiler safely!',
            fromGx: 10.6,
            fromGy: 2.0,
            toGx: 10.4,
            toGy: 2.4,
            highlightTargetId: 'water_channel',
            sparkleAt: { gx: 10.4, gy: 2.4 },
            statePatch: {},
          },
        ],
      };
    }

    // RAIN CHAIN: State-dependent on whether Roof Louvers are CLOSED!
    if (forecast === 'RAIN' && state.roofLouversState === 'closed' && state.waterChannelState === 'diverted') {
      const chainId = 'L4_RAIN_CHANNEL_PRIME_CHAIN';
      if (hasTriggered(chainId)) return null;

      return {
        id: chainId,
        title: 'RAIN CHAIN · WATER CHANNEL & BOILER PRIME',
        triggerForecast: 'RAIN',
        situationLabel: 'Glass roof is SEALED · Water channel diverted',
        progressMade: true,
        finalFeedbackTitle: 'Domino Protocol: RAIN (Water Channel & Boiler Primed!)',
        finalFeedbackDetail:
          'With the roof louvers safely sealed, Elena flipped the gutter diverter into the water channel—filling the cistern, priming Tomas’s copper boiler, and hydrating the Moonflower roots!',
        steps: [
          {
            stepNumber: 1,
            phase: 'NPC_REACTION',
            label: 'Elena spots storm runoff warnings with the dome already sealed.',
            fromGx: 3.2,
            fromGy: 1.75,
            toGx: 10.4,
            toGy: 2.55,
            highlightTargetId: 'elena',
            speech: { npcId: 'elena', text: 'Roof is sealed—routing runoff into the water channel!' },
            statePatch: {
              npcStates: { ...state.npcStates, elena: 'routing_water' },
              npcOverrides: { ...state.npcOverrides, elena: { targetGx: 10.25, targetGy: 2.9 } },
            },
          },
          {
            stepNumber: 2,
            phase: 'ENV_CHANGE',
            label: 'Water channels fill cleanly with rainwater across the glasshouse.',
            fromGx: 10.4,
            fromGy: 2.55,
            toGx: 10.1,
            toGy: 1.9,
            highlightTargetId: 'water_channel',
            sparkleAt: { gx: 10.4, gy: 2.4 },
            statePatch: {
              waterChannelState: 'filled',
            },
          },
          {
            stepNumber: 3,
            phase: 'SECONDARY_SYSTEM',
            label: 'Filled cistern feeds and primes the copper boiler steam tank.',
            fromGx: 10.4,
            fromGy: 2.4,
            toGx: 12.45,
            toGy: 2.15,
            highlightTargetId: 'heater',
            speech: { npcId: 'tomas', text: 'Boiler steam gauge just primed!' },
            statePatch: {
              heaterState: 'primed',
              npcStates: { ...state.npcStates, tomas: 'checking_gauge' },
            },
          },
          {
            stepNumber: 4,
            phase: 'GAMEPLAY_CONSEQUENCE',
            label: 'Plant bed roots hydrate—only warm mist is needed to wake the Moonflower!',
            fromGx: 12.45,
            fromGy: 2.15,
            toGx: 9.95,
            toGy: 1.75,
            highlightTargetId: 'plant_beds',
            sparkleAt: { gx: 9.95, gy: 1.75 },
            statePatch: {},
          },
        ],
      };
    }

    // FOG CHAIN: State-dependent on Boiler Primed + Roof Sealed + Shades Open!
    if (
      forecast === 'FOG' &&
      state.roofLouversState === 'closed' &&
      state.heaterState === 'primed' &&
      state.ventShadeState === 'open' &&
      state.bloomState === 'dormant'
    ) {
      const chainId = 'L4_FOG_MOONFLOWER_BLOOM';
      if (hasTriggered(chainId)) return null;

      return {
        id: chainId,
        title: 'FOG CHAIN · STEAM HEAT & MOONFLOWER BLOOM',
        triggerForecast: 'FOG',
        situationLabel: 'Roof sealed · Cistern primed · Shades open',
        progressMade: true,
        finalFeedbackTitle: 'Domino Protocol: FOG (Rare Moonflower Blooming!)',
        finalFeedbackDetail:
          'Tomas fired the primed boiler against chill mist, circulating warm steam through the vents while Dr. Linnea guided the nocturnal Moonflower into full luminous bloom!',
        steps: [
          {
            stepNumber: 1,
            phase: 'NPC_REACTION',
            label: 'Tomas fires up the primed copper boiler against chill harbour mist.',
            fromGx: 3.2,
            fromGy: 1.75,
            toGx: 12.1,
            toGy: 2.75,
            highlightTargetId: 'tomas',
            speech: { npcId: 'tomas', text: 'Chill fog coming—firing up the steam boiler!' },
            statePatch: {
              heaterState: 'warming',
              npcStates: { ...state.npcStates, tomas: 'stoking_boiler' },
              npcOverrides: { ...state.npcOverrides, tomas: { targetGx: 12.55, targetGy: 2.75 } },
            },
          },
          {
            stepNumber: 2,
            phase: 'ENV_CHANGE',
            label: 'Warm mist circulates through the ventilation pipes under the sealed roof.',
            fromGx: 12.45,
            fromGy: 2.15,
            toGx: 11.15,
            toGy: 2.4,
            highlightTargetId: 'ventilation',
            sparkleAt: { gx: 11.75, gy: 1.75 },
            statePatch: {},
          },
          {
            stepNumber: 3,
            phase: 'SECONDARY_SYSTEM',
            label: 'Botanist Dr. Linnea opens the root warmth valves across the plant beds.',
            fromGx: 11.15,
            fromGy: 2.4,
            toGx: 9.8,
            toGy: 1.85,
            highlightTargetId: 'linnea',
            speech: { npcId: 'linnea', text: 'Warm mist and twilight—look at the petals!' },
            statePatch: {
              npcStates: { ...state.npcStates, linnea: 'tending_bloom' },
            },
          },
          {
            stepNumber: 4,
            phase: 'GAMEPLAY_CONSEQUENCE',
            label: 'The rare nighttime Moonflower opens in luminous coastal bloom!',
            fromGx: 9.8,
            fromGy: 1.85,
            toGx: 9.95,
            toGy: 1.75,
            highlightTargetId: 'plant_beds',
            sparkleAt: { gx: 9.95, gy: 1.75 },
            statePatch: {
              bloomState: 'blooming',
              festivalLightsOn: true,
            },
          },
        ],
      };
    }
  }

  return null;
}
