export type WeatherType = 'SUNNY' | 'RAIN' | 'WIND' | 'FOG';

export type ScreenState =
  | 'MAIN_MENU'
  | 'STORY_INTRO'
  | 'HOW_TO_PLAY'
  | 'PLAYING'
  | 'FESTIVAL_ENDING';

export type LevelId = 1 | 2 | 3 | 4;

export type DifficultyLabel = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';

export interface ObjectiveItem {
  id: string;
  label: string;
  completed: boolean;
  isNew?: boolean;
}

export interface SpeechBubble {
  npcId: string;
  text: string;
  expiresAt: number;
}

export interface SparkleBurst {
  gx: number;
  gy: number;
  createdAt: number;
}

export type DominoPhase =
  | 'NPC_REACTION'
  | 'ENV_CHANGE'
  | 'SECONDARY_SYSTEM'
  | 'GAMEPLAY_CONSEQUENCE';

export interface DominoStep {
  stepNumber: number;
  phase: DominoPhase;
  label: string;
  fromGx: number;
  fromGy: number;
  toGx: number;
  toGy: number;
  highlightTargetId?: string;
  speech?: { npcId: string; text: string };
  sparkleAt?: { gx: number; gy: number };
  statePatch: Partial<WorldState>;
}

export interface DominoChain {
  id: string;
  title: string;
  triggerForecast: WeatherType;
  situationLabel: string;
  steps: DominoStep[];
  finalFeedbackTitle: string;
  finalFeedbackDetail: string;
  progressMade: boolean;
  setback?: boolean;
}

export interface WorldState {
  // NPC States
  npcStates: Record<
    'vendor' | 'driver' | 'keeper' | 'gardener' | 'camille' | 'elena' | 'linnea' | 'tomas',
    string
  >;
  // Level 1 & Domino Mechanical Chain Objects
  merchandiseState: 'blocking_lane' | 'tarp_tangled' | 'sheltered';
  bannersState: 'loose_blocking' | 'secured';
  ropeState: 'slack' | 'pulled_pulley' | 'bell_rung';
  pulleyState: 'idle' | 'engaged';
  passageState: 'blocked' | 'open';
  cartState: 'waiting' | 'moving' | 'delivered';
  // Level 2 & Harbour Domino Objects
  beaconActive: boolean;
  signalBellRung: boolean;
  harbourSlipClear: boolean;
  harbourDepartureAvailable: boolean;
  boatState: 'offshore' | 'waiting_channel' | 'sailing' | 'docked' | 'harbour_ready_depart';
  // Level 3 & Rain Domino Objects
  plantsState: 'blocking_route' | 'in_greenhouse';
  drainageState: 'covered' | 'revealed' | 'drained';
  seatingState: 'stowed' | 'arranged';
  // Level 4: Botanical Glasshouse Mystery Objects
  roofLouversState: 'open' | 'closed';
  waterChannelState: 'diverted' | 'filled';
  heaterState: 'cold' | 'primed' | 'warming';
  ventShadeState: 'drawn' | 'open';
  bloomState: 'dormant' | 'blooming';
  // Shared ambient & domino tracking
  cafeUmbrellasOpen: boolean;
  marketAwningSecured: boolean;
  festivalLightsOn: boolean;
  broadcastPulseAt: number;
  broadcastCount: number;
  lastBroadcastWeather: WeatherType | null;
  triggeredDominoIds: string[];
  speechBubbles: SpeechBubble[];
  sparkleBursts: SparkleBurst[];
  npcOverrides: Record<string, { targetGx?: number; targetGy?: number; pose?: string }>;
}

export interface InvestigationTarget {
  id: string;
  name: string;
  role: string;
  category: 'resident' | 'landmark' | 'obstacle';
  statusLabel: string;
  clue: string;
  hintNote: string;
}

export interface LevelConfig {
  id: LevelId;
  numberLabel: string;
  title: string;
  difficulty: DifficultyLabel;
  location: string;
  actualWeather: WeatherType;
  introStory: string;
  objectiveSummary: string;
  maxBroadcasts: number;
  initialWorldState: () => WorldState;
  getObjectives: (state: WorldState) => ObjectiveItem[];
  isComplete: (state: WorldState) => boolean;
  getInvestigationTarget: (targetId: string, state: WorldState) => InvestigationTarget | null;
  getRelevantTargetIds: () => string[];
  successHeadline: string;
  successExplanation: string;
  failureHeadline: string;
  failureExplanation: (state: WorldState) => string;
}

export interface BroadcastOutcome {
  nextState: WorldState;
  dominoChain: DominoChain | null;
  feedbackTitle: string;
  feedbackDetail: string;
  progressMade: boolean;
  setback?: boolean;
  alreadyDone?: boolean;
}

export interface RunLevelRecord {
  levelId: LevelId;
  title: string;
  broadcastsUsed: number;
  maxBroadcasts: number;
  broadcasts: WeatherType[];
  dominoChains: string[];
  cluesDiscovered: number;
}
