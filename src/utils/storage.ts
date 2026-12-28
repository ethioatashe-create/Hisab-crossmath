import type { AppSettings, LeaderboardEntry, PlayerProgress } from '../types';
import { getTodayKey } from './geez';

const STORAGE_KEY = 'hisab_crossmath_progress_v1';
const DAILY_HINT_GRANT = 3;
const STARTING_HINTS = 5;

export const DEFAULT_SETTINGS: AppSettings = {
  playerName: 'Explorer',
  theme: 'light',
  language: 'am',
  soundEnabled: true,
  soundVolume: 0.72,
  soundTheme: 'krar',
  hapticsEnabled: true,
  showArabicHelper: false,
  autoCheckEquations: true,
  allowedOperators: ['+', '-', '×', '÷'],
  largeText: false,
  highContrast: false,
  showHomeCaption: false,
};

export function createInitialProgress(): PlayerProgress {
  return {
    hintsRemaining: STARTING_HINTS,
    lastHintBonusDate: getTodayKey(),
    currentStreak: 0,
    bestStreak: 0,
    lastDailyCompletedDate: null,
    completedDailyDates: [],
    gamesWon: 0,
    pureGeezWins: 0,
    hasSeenTutorial: false,
    totalScore: 0,
    journeyStars: {},
    leaderboard: [],
    savedGame: null,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createInitialProgress();
    const parsedSettings = (parsed.settings ?? {}) as Partial<AppSettings>;
    const merged: PlayerProgress = {
      ...base,
      hintsRemaining: typeof parsed.hintsRemaining === 'number' ? parsed.hintsRemaining : base.hintsRemaining,
      lastHintBonusDate: typeof parsed.lastHintBonusDate === 'string' ? parsed.lastHintBonusDate : base.lastHintBonusDate,
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : base.currentStreak,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : base.bestStreak,
      lastDailyCompletedDate: parsed.lastDailyCompletedDate ?? null,
      gamesWon: typeof parsed.gamesWon === 'number' ? parsed.gamesWon : base.gamesWon,
      pureGeezWins: typeof parsed.pureGeezWins === 'number' ? parsed.pureGeezWins : 0,
      hasSeenTutorial: typeof parsed.hasSeenTutorial === 'boolean' ? parsed.hasSeenTutorial : false,
      totalScore: typeof parsed.totalScore === 'number' ? parsed.totalScore : base.totalScore,
      journeyStars:
        parsed.journeyStars && typeof parsed.journeyStars === 'object'
          ? (parsed.journeyStars as Record<string, number>)
          : {},
      savedGame: parsed.savedGame && parsed.savedGame.puzzle ? parsed.savedGame : null,
      settings: {
        playerName: typeof parsedSettings.playerName === 'string' ? parsedSettings.playerName : DEFAULT_SETTINGS.playerName,
        theme: parsedSettings.theme ?? DEFAULT_SETTINGS.theme,
        language: parsedSettings.language ?? DEFAULT_SETTINGS.language,
        soundEnabled: typeof parsedSettings.soundEnabled === 'boolean' ? parsedSettings.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
        soundVolume: typeof parsedSettings.soundVolume === 'number' ? parsedSettings.soundVolume : DEFAULT_SETTINGS.soundVolume,
        soundTheme: parsedSettings.soundTheme === 'coffee' ? 'coffee' : DEFAULT_SETTINGS.soundTheme,
        hapticsEnabled: typeof parsedSettings.hapticsEnabled === 'boolean' ? parsedSettings.hapticsEnabled : DEFAULT_SETTINGS.hapticsEnabled,
        showArabicHelper: typeof parsedSettings.showArabicHelper === 'boolean' ? parsedSettings.showArabicHelper : DEFAULT_SETTINGS.showArabicHelper,
        autoCheckEquations: typeof parsedSettings.autoCheckEquations === 'boolean' ? parsedSettings.autoCheckEquations : DEFAULT_SETTINGS.autoCheckEquations,
        allowedOperators:
          Array.isArray(parsedSettings.allowedOperators) &&
          parsedSettings.allowedOperators.length > 0
            ? (parsedSettings.allowedOperators.filter((op) =>
                ['+', '-', '×', '÷'].includes(op)
              ) as AppSettings['allowedOperators'])
            : [...DEFAULT_SETTINGS.allowedOperators],
        largeText: typeof parsedSettings.largeText === 'boolean' ? parsedSettings.largeText : false,
        highContrast: typeof parsedSettings.highContrast === 'boolean' ? parsedSettings.highContrast : false,
        showHomeCaption: typeof parsedSettings.showHomeCaption === 'boolean' ? parsedSettings.showHomeCaption : false,
      },
      completedDailyDates: Array.isArray(parsed.completedDailyDates) ? parsed.completedDailyDates : [],
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : [],
    };

    // Grant daily bonus hints once per new day
    const today = getTodayKey();
    if (merged.lastHintBonusDate !== today) {
      merged.hintsRemaining = Math.max(merged.hintsRemaining, 0) + DAILY_HINT_GRANT;
      merged.lastHintBonusDate = today;
      saveProgress(merged);
    }

    // Validate streak if yesterday was missed
    const yesterday = getTodayKey(-1);
    if (
      merged.lastDailyCompletedDate &&
      merged.lastDailyCompletedDate !== today &&
      merged.lastDailyCompletedDate !== yesterday
    ) {
      merged.currentStreak = 0;
    }

    return merged;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordCrossmathWin(
  prev: PlayerProgress,
  entry: LeaderboardEntry,
  wasPureGeez = false
): PlayerProgress {
  const today = entry.dateKey;
  const yesterday = getTodayKey(-1);

  let currentStreak = prev.currentStreak;
  let bestStreak = prev.bestStreak;
  let lastDailyCompletedDate = prev.lastDailyCompletedDate;
  const completedDailyDates = new Set(prev.completedDailyDates);

  if (entry.mode === 'daily') {
    if (!completedDailyDates.has(today)) {
      completedDailyDates.add(today);
      if (prev.lastDailyCompletedDate === yesterday) {
        currentStreak = prev.currentStreak + 1;
      } else if (prev.lastDailyCompletedDate === today) {
        currentStreak = prev.currentStreak;
      } else {
        currentStreak = 1;
      }
      bestStreak = Math.max(bestStreak, currentStreak);
      lastDailyCompletedDate = today;
    }
  }

  // Reward +1 bonus hint for every win (+2 for daily challenge!)
  const hintReward = entry.mode === 'daily' ? 2 : 1;

  const leaderboard = [entry, ...prev.leaderboard].slice(0, 100);
  const journeyStars = { ...prev.journeyStars };
  if (entry.mode === 'journey') {
    const earned = Math.max(1, 3 - entry.mistakes);
    journeyStars[entry.siteId] = Math.max(journeyStars[entry.siteId] ?? 0, earned);
  }

  return {
    ...prev,
    hintsRemaining: prev.hintsRemaining + hintReward,
    currentStreak,
    bestStreak,
    lastDailyCompletedDate,
    completedDailyDates: Array.from(completedDailyDates),
    gamesWon: prev.gamesWon + 1,
    pureGeezWins: prev.pureGeezWins + (wasPureGeez ? 1 : 0),
    totalScore: prev.totalScore + entry.score,
    journeyStars,
    leaderboard,
    savedGame: null,
  };
}
