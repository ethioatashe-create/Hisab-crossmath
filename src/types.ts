export type AppView =
  | 'home'
  | 'crossmath'
  | 'journey'
  | 'leaderboard'
  | 'guide'
  | 'settings';

export type Difficulty = 'easy' | 'medium' | 'hard' | 'master';
export type GameMode = 'classic' | 'daily' | 'timed' | 'zen' | 'journey';
export type ThemePreference = 'light' | 'dark' | 'system';
export type SoundTheme = 'krar' | 'coffee';
export type Language = 'en' | 'am';
export type MathOperator = '+' | '-' | '×' | '÷';

export interface NumberCell {
  kind: 'number';
  row: number;
  col: number;
  solution: number;
  isGiven: boolean;
  placedTileId: string | null;
}

export interface OperatorCell {
  kind: 'operator';
  row: number;
  col: number;
  op: MathOperator | '=';
}

export interface EmptyCell {
  kind: 'empty';
  row: number;
  col: number;
}

export type GridCell = NumberCell | OperatorCell | EmptyCell;

export interface EquationDef {
  id: string;
  orientation: 'h' | 'v';
  cells: Array<{ row: number; col: number }>; // [a, op1, b, '=', result]
  operators: MathOperator[];
}

export interface BankTile {
  id: string;
  value: number;
  usedAtKey: string | null; // "row,col"
}

export interface CrossmathPuzzle {
  id: string;
  mode: GameMode;
  difficulty: Difficulty;
  dateKey?: string;
  rows: number;
  cols: number;
  grid: GridCell[][];
  equations: EquationDef[];
  bank: BankTile[];
  rewardSiteId: string;
  seed?: number;
  operators?: MathOperator[];
  journeyStageIndex?: number;
}

export interface HistoricalSite {
  id: string;
  name: string;
  amharicName: string;
  region: string;
  amharicRegion: string;
  era: string;
  amharicEra: string;
  imageUrl: string;
  tagline: string;
  amharicTagline: string;
  description: string;
  amharicDescription: string;
  facts: string[];
  amharicFacts: string[];
  accentColor: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  durationSec: number;
  hintsUsed: number;
  mistakes: number;
  dateKey: string;
  completedAt: string;
  siteId: string;
}

export interface SavedGameSession {
  puzzle: CrossmathPuzzle;
  elapsedSec: number;
  mistakes: number;
  hintsUsed: number;
  usedArabicHelper: boolean;
}

export interface AppSettings {
  playerName: string;
  theme: ThemePreference;
  language: Language;
  soundEnabled: boolean;
  soundVolume: number; // 0..1
  soundTheme: SoundTheme;
  hapticsEnabled: boolean;
  showArabicHelper: boolean;
  autoCheckEquations: boolean;
  allowedOperators: MathOperator[];
  largeText: boolean;
  highContrast: boolean;
  showHomeCaption: boolean;
}

export interface PlayerProgress {
  hintsRemaining: number;
  lastHintBonusDate: string;
  currentStreak: number;
  bestStreak: number;
  lastDailyCompletedDate: string | null;
  completedDailyDates: string[];
  gamesWon: number;
  pureGeezWins: number;
  hasSeenTutorial: boolean;
  totalScore: number;
  journeyStars: Record<string, number>;
  leaderboard: LeaderboardEntry[];
  savedGame: SavedGameSession | null;
  settings: AppSettings;
}

export interface LastRunSummary {
  puzzleId: string;
  mode: GameMode;
  difficulty: Difficulty;
  dateKey: string;
  score: number;
  durationSec: number;
  hintsUsed: number;
  mistakes: number;
  siteId: string;
  entryId: string;
}
