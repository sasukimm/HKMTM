export type StatKey = 'vocal' | 'acting' | 'charm' | 'talent' | 'wit' | 'dance';

export interface ArtistStats {
  vocal: number;   // 唱功
  acting: number;  // 演技
  charm: number;   // 儀態/外形
  talent: number;  // 才藝/創作
  wit: number;     // 口才/綜藝
  dance: number;   // 舞技/體態
}

export type Expression = 'normal' | 'happy' | 'stressed' | 'sparkle';

export type ArtistId =
  | 'joey'
  | 'miriam'
  | 'eason'
  | 'nicholas'
  | 'kelly'
  | 'louis'
  | 'gigi'
  | 'sammi';

export type AgencyId = 'player' | 'emperor' | 'goldtyphoon' | 'mediaasia' | 'free';

export interface StoryChoice {
  label: string;
  subtext?: string;
  statChanges?: Partial<ArtistStats>;
  fameDelta?: number;
  loyaltyDelta?: number;
  stressDelta?: number;
  moneyDelta?: number;
  reputationDelta?: number;
  unlockSong?: string;
  outcomeText: string;
  expression?: Expression;
}

export interface StoryDialogueLine {
  speaker: string;
  speakerId?: ArtistId | 'manager' | 'narrator' | 'rival' | 'reporter';
  expression?: Expression;
  text: string;
}

export interface StoryChapter {
  chapter: number; // 1 to 4
  title: string;
  subtitle: string;
  backdrop: 'office' | 'studio' | 'coliseum' | 'tvb' | 'street';
  triggerCondition: {
    minWeek: number;
    minFame?: number;
    minLoyalty?: number;
    minStat?: { key: StatKey; value: number };
  };
  lines: StoryDialogueLine[];
  choices: StoryChoice[];
}

export interface Artist {
  id: ArtistId;
  name: string;
  englishName: string;
  title: string;
  gender: 'M' | 'F';
  age: number;
  accentColor: string;
  specialty: string;
  personality: string;
  bio: string;
  signatureSong: string;
  favoriteGiftId: string;
  agency: AgencyId;
  contractWeeksLeft: number;
  signingFee: number;
  weeklySalary: number;
  revenueShare: number; // company keeps e.g. 0.55 (55%)
  stats: ArtistStats;
  stamina: number; // 0-100
  stress: number;  // 0-100
  fame: number;    // 0-1000
  loyalty: number; // 0-100
  mood: number;    // 0-100
  storyProgress: number; // 0..4 completed chapters
  unlockedSignatures: string[];
  awardsWon: string[];
  worksCount: {
    music: number;
    film: number;
    ad: number;
    concert: number;
  };
  activeGig: ActiveGig | null;
  weeklyPlan: [ScheduleSlot, ScheduleSlot, ScheduleSlot]; // 週一二, 週三四, 週五六
}

export type ScheduleSlotType = 'training' | 'gig' | 'rest' | 'promo';

export interface ScheduleSlot {
  type: ScheduleSlotType;
  targetId: string; // trainingId, gigId, 'rest_home', 'rest_trip', 'promo_media'
  label: string;
}

export interface TrainingCourse {
  id: string;
  name: string;
  icon: string;
  cost: number;
  primaryStat: StatKey;
  secondaryStat?: StatKey;
  primaryGain: [number, number];
  secondaryGain?: [number, number];
  staminaCost: number;
  stressDelta: number;
  description: string;
}

export type GigCategory = 'music' | 'film' | 'ad' | 'variety' | 'concert';
export type GigTier = 'C' | 'B' | 'A' | 'S';

export interface Gig {
  id: string;
  title: string;
  category: GigCategory;
  tier: GigTier;
  client: string;
  description: string;
  slotsRequired: number; // number of 2-day slots needed to complete
  pay: number;
  fameReward: number;
  reqStats: Partial<ArtistStats>;
  reqFame: number;
  staminaPerSlot: number;
  stressPerSlot: number;
  auditionDifficulty: number; // 0 means direct booking, >0 means audition vs rival
  expiresWeek: number;
  isExclusive?: boolean;
}

export interface ActiveGig {
  gig: Gig;
  slotsCompleted: number;
  qualityScore: number; // accumulates during work
}

export interface ChartEntry {
  rank: number;
  prevRank: number | null;
  title: string;
  artistName: string;
  artistId?: ArtistId;
  agencyName: string;
  isPlayer: boolean;
  score: number;
  weeksOnChart: number;
  category: 'music' | 'film';
}

export interface NewsItem {
  id: string;
  week: number;
  year: number;
  headline: string;
  body: string;
  tag: '頭條' | '樂壇' | '影視' | '緋聞' | '紅館' | '頒獎禮';
  isPlayerRelated: boolean;
}

export interface RivalAgency {
  id: Exclude<AgencyId, 'player' | 'free'>;
  name: string;
  boss: string;
  style: string;
  color: string;
  power: number;
  money: number;
  reputation: number;
}

export interface GiftItem {
  id: string;
  name: string;
  price: number;
  loyaltyBonus: number;
  stressRelief: number;
  moodBonus: number;
  description: string;
}

export interface CityLocation {
  id: 'office' | 'tvb' | 'causeway' | 'coliseum' | 'studio' | 'mongkok';
  name: string;
  district: string;
  subtitle: string;
  description: string;
  accent: string;
}

export interface AwardWinner {
  awardName: string;
  winnerName: string;
  agencyName: string;
  isPlayer: boolean;
  workTitle?: string;
}

export interface AwardCeremonyResult {
  year: number;
  winners: AwardWinner[];
  playerAwardsCount: number;
  bonusMoney: number;
  bonusReputation: number;
}

export interface WeekExecutionLog {
  artistId: ArtistId;
  artistName: string;
  slotIndex: number;
  actionLabel: string;
  outcome: string;
  statDeltas: Partial<ArtistStats>;
  moneyDelta: number;
  fameDelta: number;
  completedGigTitle?: string;
}

export interface PendingEvent {
  type: 'story' | 'random' | 'poach';
  artistId?: ArtistId;
  chapter?: StoryChapter;
  title?: string;
  backdrop?: 'office' | 'studio' | 'coliseum' | 'tvb' | 'street';
  lines?: StoryDialogueLine[];
  choices?: StoryChoice[];
}

export interface GameState {
  started: boolean;
  companyName: string;
  managerName: string;
  originBonus: 'music' | 'film' | 'capital';
  week: number; // 1 to 156 (3 years: 2000, 2001, 2002)
  money: number;
  reputation: number; // 0-1000
  actionPoints: number; // max 2 per week
  artists: Record<ArtistId, Artist>;
  rivals: RivalAgency[];
  availableGigs: Gig[];
  musicChart: ChartEntry[];
  filmChart: ChartEntry[];
  news: NewsItem[];
  inventoryGifts: Record<string, number>;
  completedAwards: AwardCeremonyResult[];
  pendingAwards: AwardCeremonyResult | null;
  pendingEvent: PendingEvent | null;
  lastWeekLogs: WeekExecutionLog[];
  gameOver: boolean;
  totalRevenue: number;
  totalAlbumsReleased: number;
  totalConcertsHeld: number;
}
