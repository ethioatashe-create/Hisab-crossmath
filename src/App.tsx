import { useCallback, useEffect, useState } from 'react';
import type {
  AppSettings,
  AppView,
  CrossmathPuzzle,
  Difficulty,
  Language,
  LeaderboardEntry,
  MathOperator,
  PlayerProgress,
  SavedGameSession,
} from './types';
import { generateCrossmathPuzzle } from './utils/crossmath';
import { getTodayKey } from './utils/geez';
import { JOURNEY_STAGES } from './data/journey';
import { soundEngine } from './utils/sound';
import {
  createInitialProgress,
  loadProgress,
  recordCrossmathWin,
  saveProgress,
} from './utils/storage';
import { DesktopHeader, MobileBottomNav, MobileTopBar } from './components/Navigation';
import { WelcomeView } from './components/WelcomeView';
import { HomeView } from './components/HomeView';
import { JourneyView } from './components/JourneyView';
import { CrossmathView } from './components/CrossmathView';
import { LeaderboardView } from './components/LeaderboardView';
import { GeezGuideView } from './components/GeezGuideView';
import { SettingsView } from './components/SettingsView';

function resolveIsDark(pref: AppSettings['theme']): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [showWelcome, setShowWelcome] = useState<boolean>(true);
  const [view, setView] = useState<AppView>('home');
  const [activePuzzle, setActivePuzzle] = useState<CrossmathPuzzle | null>(null);
  const [resumeSession, setResumeSession] = useState<SavedGameSession | null>(null);
  const [timedSolvedCount, setTimedSolvedCount] = useState(0);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  // Sync system dark mode preference listener
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark =
    progress.settings.theme === 'system'
      ? systemDark
      : resolveIsDark(progress.settings.theme);

  const language: Language = progress.settings.language ?? 'am';

  // Apply .dark, lang, and accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.classList.toggle('text-scale-lg', Boolean(progress.settings.largeText));
    root.classList.toggle('high-contrast', Boolean(progress.settings.highContrast));
    root.lang = language === 'am' ? 'am' : 'en';
  }, [isDark, language, progress.settings.largeText, progress.settings.highContrast]);

  // Open a friend challenge puzzle directly if ?challenge=diff:ops:seed is in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const challenge = params.get('challenge');
    if (!challenge) return;
    const [diffRaw, opsRaw, seedRaw] = challenge.split(':');
    const diff: Difficulty = ['easy', 'medium', 'hard', 'master'].includes(diffRaw)
      ? (diffRaw as Difficulty)
      : 'medium';
    const ops = decodeURIComponent(opsRaw || '')
      .split(',')
      .filter((op): op is MathOperator => ['+', '-', '×', '÷'].includes(op));
    const seed = Number(seedRaw);
    if (!Number.isFinite(seed)) return;
    setActivePuzzle(
      generateCrossmathPuzzle(
        'classic',
        diff,
        undefined,
        ops.length > 0 ? ops : ['+', '-', '×', '÷'],
        seed
      )
    );
    setView('crossmath');
    window.history.replaceState({}, '', window.location.pathname);
  }, []);

  // Configure sound engine
  useEffect(() => {
    soundEngine.configure(
      progress.settings.soundEnabled,
      progress.settings.soundVolume,
      progress.settings.soundTheme
    );
  }, [progress.settings.soundEnabled, progress.settings.soundVolume, progress.settings.soundTheme]);

  // Persist progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleToggleDark = useCallback(() => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  }, [isDark, updateSettings]);

  const handleToggleSound = useCallback(() => {
    updateSettings({ soundEnabled: !progress.settings.soundEnabled });
  }, [progress.settings.soundEnabled, updateSettings]);

  const handleToggleLanguage = useCallback(() => {
    soundEngine.tap();
    updateSettings({ language: language === 'en' ? 'am' : 'en' });
  }, [language, updateSettings]);

  const handleNavigate = useCallback((nextView: AppView) => {
    soundEngine.tap();
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const startDaily = useCallback(() => {
    soundEngine.tap();
    const today = getTodayKey();
    setResumeSession(null);
    setProgress((prev) => ({ ...prev, savedGame: null }));
    setActivePuzzle(generateCrossmathPuzzle('daily', 'medium', today));
    setView('crossmath');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const startClassic = useCallback(
    (difficulty: Difficulty) => {
      soundEngine.tap();
      setResumeSession(null);
      setProgress((prev) => ({ ...prev, savedGame: null }));
      setActivePuzzle(
        generateCrossmathPuzzle(
          'classic',
          difficulty,
          undefined,
          progress.settings.allowedOperators
        )
      );
      setView('crossmath');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [progress.settings.allowedOperators]
  );

  const startTimed = useCallback(
    (resetCount = true) => {
      soundEngine.tap();
      const nextCount = resetCount ? 0 : timedSolvedCount;
      if (resetCount) setTimedSolvedCount(0);
      const nextDiff: Difficulty =
        nextCount >= 3 ? 'hard' : nextCount >= 1 ? 'medium' : 'easy';
      setResumeSession(null);
      setActivePuzzle(
        generateCrossmathPuzzle(
          'timed',
          nextDiff,
          undefined,
          progress.settings.allowedOperators
        )
      );
      setView('crossmath');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [timedSolvedCount, progress.settings.allowedOperators]
  );

  const startZen = useCallback(
    (difficulty: Difficulty = 'medium') => {
      soundEngine.tap();
      setResumeSession(null);
      setActivePuzzle(
        generateCrossmathPuzzle(
          'zen',
          difficulty,
          undefined,
          progress.settings.allowedOperators
        )
      );
      setView('crossmath');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [progress.settings.allowedOperators]
  );

  const startJourneyStage = useCallback((stageIndex: number) => {
    const stage = JOURNEY_STAGES[stageIndex];
    if (!stage) return;
    soundEngine.tap();
    setResumeSession(null);
    const puzzle = generateCrossmathPuzzle(
      'journey',
      stage.difficulty,
      undefined,
      stage.operators,
      stage.seed
    );
    puzzle.rewardSiteId = stage.siteId;
    puzzle.journeyStageIndex = stage.index;
    puzzle.id = `journey-${stage.siteId}`;
    setActivePuzzle(puzzle);
    setView('crossmath');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleResumeSaved = useCallback(() => {
    if (!progress.savedGame) return;
    soundEngine.tap();
    setResumeSession(progress.savedGame);
    setActivePuzzle(progress.savedGame.puzzle);
    setView('crossmath');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [progress.savedGame]);

  const handleSaveSession = useCallback((session: SavedGameSession) => {
    setProgress((prev) => ({ ...prev, savedGame: session }));
  }, []);

  const handleClearSavedSession = useCallback(() => {
    setProgress((prev) => (prev.savedGame ? { ...prev, savedGame: null } : prev));
  }, []);

  const handleDismissTutorial = useCallback(() => {
    setProgress((prev) => ({ ...prev, hasSeenTutorial: true }));
  }, []);

  const handleCrossmathVictory = useCallback(
    (summary: {
      score: number;
      durationSec: number;
      hintsUsed: number;
      mistakes: number;
      wasPureGeez: boolean;
    }) => {
      if (!activePuzzle) return;
      if (activePuzzle.mode === 'timed') {
        setTimedSolvedCount((c) => c + 1);
        return;
      }
      if (activePuzzle.mode === 'zen') {
        return;
      }
      const entryId = `entry-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const entry: LeaderboardEntry = {
        id: entryId,
        playerName: progress.settings.playerName.trim() || 'Explorer',
        mode: activePuzzle.mode,
        difficulty: activePuzzle.difficulty,
        score: summary.score,
        durationSec: summary.durationSec,
        hintsUsed: summary.hintsUsed,
        mistakes: summary.mistakes,
        dateKey: activePuzzle.dateKey ?? getTodayKey(),
        completedAt: new Date().toISOString(),
        siteId: activePuzzle.rewardSiteId,
      };
      setProgress((prev) => recordCrossmathWin(prev, entry, summary.wasPureGeez));
    },
    [activePuzzle, progress.settings.playerName]
  );

  const handleConsumeHint = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      hintsRemaining: Math.max(0, prev.hintsRemaining - 1),
    }));
  }, []);

  const handleResetAllProgress = useCallback(() => {
    const fresh = createInitialProgress();
    fresh.settings.language = language;
    setProgress(fresh);
    saveProgress(fresh);
    setView('home');
  }, [language]);

  const dailyCompleted = progress.completedDailyDates.includes(getTodayKey());

  if (showWelcome) {
    return (
      <WelcomeView
        language={language}
        onEnter={() => setShowWelcome(false)}
      />
    );
  }

  const isLockedViewport = view === 'home' || view === 'crossmath';

  return (
    <div
      className={`${
        isLockedViewport ? 'h-dvh overflow-hidden' : 'min-h-dvh overflow-x-hidden'
      } ${
        view === 'crossmath'
          ? 'bg-[#E6E0D4] dark:bg-[#121715]'
          : 'bg-[#F3F0EA] dark:bg-[#121715]'
      } text-[#2B2620] transition-colors duration-200 dark:text-[#EAE7E1]`}
    >
      <DesktopHeader activeView={view} onNavigate={handleNavigate} language={language} />
      <MobileTopBar
        activeView={view}
        onNavigate={handleNavigate}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        isDark={isDark}
        onToggleDark={handleToggleDark}
        soundEnabled={progress.settings.soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <main
        className={
          view === 'home' || view === 'crossmath'
            ? 'overflow-hidden'
            : 'min-h-[calc(100dvh-4rem)]'
        }
      >
        {view === 'home' && (
          <HomeView
            progress={progress}
            language={language}
            onStartDaily={startDaily}
            onStartClassic={startClassic}
            onStartTimed={() => startTimed(true)}
            onStartZen={() => startZen('medium')}
            onResumeSaved={handleResumeSaved}
          />
        )}

        {view === 'journey' && (
          <JourneyView
            progress={progress}
            language={language}
            onStartStage={startJourneyStage}
            onBack={() => handleNavigate('home')}
          />
        )}

        {view === 'crossmath' && activePuzzle && (
          <CrossmathView
            puzzle={activePuzzle}
            initialSession={resumeSession}
            language={language}
            playerName={progress.settings.playerName}
            hintsRemaining={progress.hintsRemaining}
            timedSolvedCount={timedSolvedCount}
            hasSeenTutorial={progress.hasSeenTutorial}
            showArabicHelper={progress.settings.showArabicHelper}
            autoCheckEquations={progress.settings.autoCheckEquations}
            soundEnabled={progress.settings.soundEnabled}
            hapticsEnabled={progress.settings.hapticsEnabled}
            onToggleArabicHelper={() =>
              updateSettings({ showArabicHelper: !progress.settings.showArabicHelper })
            }
            onToggleSound={handleToggleSound}
            onConsumeHint={handleConsumeHint}
            onDismissTutorial={handleDismissTutorial}
            onSaveSession={handleSaveSession}
            onClearSavedSession={handleClearSavedSession}
            onExit={() =>
              handleNavigate(activePuzzle.mode === 'journey' ? 'journey' : 'home')
            }
            onNewPuzzle={() => {
              if (activePuzzle.mode === 'timed') {
                startTimed(false);
              } else if (activePuzzle.mode === 'zen') {
                startZen(activePuzzle.difficulty);
              } else if (activePuzzle.mode === 'journey') {
                const nextIdx = (activePuzzle.journeyStageIndex ?? 0) + 1;
                if (nextIdx < JOURNEY_STAGES.length) {
                  startJourneyStage(nextIdx);
                } else {
                  handleNavigate('journey');
                }
              } else if (activePuzzle.mode === 'daily') {
                startClassic('medium');
              } else {
                startClassic(activePuzzle.difficulty);
              }
            }}
            onVictory={handleCrossmathVictory}
          />
        )}

        {view === 'leaderboard' && (
          <LeaderboardView
            progress={progress}
            language={language}
            onStartDaily={startDaily}
          />
        )}

        {view === 'guide' && <GeezGuideView language={language} />}

        {view === 'settings' && (
          <SettingsView
            settings={progress.settings}
            onUpdateSettings={updateSettings}
            onResetAllProgress={handleResetAllProgress}
          />
        )}
      </main>

      <MobileBottomNav
        activeView={view}
        onNavigate={handleNavigate}
        language={language}
        dailyCompleted={dailyCompleted}
      />
    </div>
  );
}
