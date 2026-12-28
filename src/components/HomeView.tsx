import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Feather,
  Image as ImageIcon,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import type { Difficulty, Language, PlayerProgress } from '../types';
import { ETHIOPIAN_SITES, getDailySite, getSiteText } from '../data/sites';
import { getTodayKey } from '../utils/geez';
import { getTranslations } from '../utils/i18n';
import { SiteImage } from './SiteImage';

interface HomeViewProps {
  progress: PlayerProgress;
  language: Language;
  onStartDaily: () => void;
  onStartClassic: (difficulty: Difficulty) => void;
  onStartTimed: () => void;
  onStartZen: () => void;
  onResumeSaved: () => void;
}

const DIFFICULTIES: Array<{ id: Difficulty; geez: string }> = [
  { id: 'easy', geez: '፩' },
  { id: 'medium', geez: '፪' },
  { id: 'hard', geez: '፫' },
  { id: 'master', geez: '፬' },
];

export function HomeView({
  progress,
  language,
  onStartDaily,
  onStartClassic,
  onStartTimed,
  onStartZen,
  onResumeSaved,
}: HomeViewProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const todayKey = getTodayKey();
  const dailySite = getDailySite(todayKey);
  const initialIndex = Math.max(
    0,
    ETHIOPIAN_SITES.findIndex((s) => s.id === dailySite.id)
  );
  const [bgIndex, setBgIndex] = useState(initialIndex);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const t = getTranslations(language);
  const activeSite = ETHIOPIAN_SITES[bgIndex % ETHIOPIAN_SITES.length] ?? dailySite;
  const siteText = getSiteText(activeSite, language);
  const dailyDone = progress.completedDailyDates.includes(todayKey);
  const hasSavedGame = Boolean(progress.savedGame);

  const handleCycleBg = () => {
    setBgIndex((idx) => (idx + 1) % ETHIOPIAN_SITES.length);
  };

  return (
    <div
      className="relative flex h-[calc(100dvh-7rem)] w-full items-center justify-center overflow-hidden bg-[#DCD5C9] p-4 sm:p-6 md:h-[calc(100dvh-4rem)]"
      onClick={handleCycleBg}
    >
      {/* Full-bleed Ethiopian Historical Site Background (tap outside card to cycle) */}
      <SiteImage
        site={activeSite}
        className="absolute inset-0 h-full w-full transition-opacity duration-300"
        alt={siteText.name}
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F1A15]/48 via-[#1F1A15]/20 to-[#1F1A15]/14"
        aria-hidden="true"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex w-full max-w-xs flex-col gap-3 sm:max-w-sm"
      >
        {/* Start New Game Menu Card (contains only Resume & 4 Difficulty Levels) */}
        <div
          ref={menuRef}
          className="relative w-full overflow-hidden rounded-[2rem] border border-white/75 bg-[#F5F0E6]/86 p-4 shadow-[0_20px_48px_rgba(38,29,21,0.26),inset_0_1px_0_rgba(255,255,255,0.88)] backdrop-blur-md sm:p-5"
        >
          <div
            className="tibeb-hairline pointer-events-none absolute inset-x-0 top-0 opacity-85"
            aria-hidden="true"
          />
          {hasSavedGame && (
            <button
              type="button"
              onClick={onResumeSaved}
              className="group relative mb-2.5 flex min-h-[50px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-2xl border border-[#98B4A1] bg-[#D8E5DC]/95 px-4 py-2.5 text-sm font-extrabold text-[#1F3629] shadow-[0_3px_0_rgba(68,96,79,0.32)] transition-all duration-150 hover:bg-[#CCE0D2] active:translate-y-[2px]"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#4E6E5B] text-[#F7FAF7]">
                  <RotateCcw className="h-3.5 w-3.5" />
                </span>
                <span className={language === 'am' ? 'font-geez' : 'font-display'}>
                  {t.home.resumeGame}
                </span>
              </span>
              <Play className="h-3.5 w-3.5 fill-current text-[#3B5B49]" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="group relative flex min-h-[58px] w-full cursor-pointer items-center justify-between overflow-hidden whitespace-nowrap rounded-2xl border border-[#5E3E26]/55 bg-gradient-to-b from-[#775135] to-[#5E3D26] px-5 py-3.5 text-[15px] font-extrabold tracking-wide text-[#FAF6F0] shadow-[inset_0_1px_0_rgba(255,248,236,0.34),0_4px_0_rgba(62,40,24,0.52),0_10px_22px_rgba(48,32,20,0.24)] transition-all duration-150 hover:from-[#855B3C] hover:to-[#69442B] active:translate-y-[2px] active:shadow-[inset_0_1px_0_rgba(255,248,236,0.25),0_2px_0_rgba(62,40,24,0.52)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E4A30]"
          >
            <span
              className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/14 to-transparent"
              aria-hidden="true"
            />
            <span className={`relative ${language === 'am' ? 'font-geez' : 'font-display'}`}>
              {t.home.startNewGame}
            </span>
            <ChevronDown
              className={`relative h-5 w-5 shrink-0 text-[#FAF6F0] transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown List: Easy -> Medium -> Expert -> Master */}
          {menuOpen && (
            <div
              role="menu"
              className="animate-pop-in mt-3 space-y-2 rounded-2xl border border-[#C9BBA6] bg-[#EAE1D3]/94 p-2 shadow-[inset_0_1px_4px_rgba(52,38,26,0.1)] backdrop-blur-sm"
            >
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onStartClassic(diff.id);
                  }}
                  className="group relative flex min-h-[46px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-xl border border-[#D0C3AE] bg-white/94 px-4 py-2 text-sm font-bold text-[#2B2017] shadow-[0_2px_0_rgba(92,72,52,0.18)] transition-all duration-150 hover:border-[#A68868] hover:bg-[#FAF6EF] active:translate-y-[1px]"
                >
                  <span className="flex items-center gap-3">
                    <span className="font-geez w-6 text-center text-lg font-bold text-[#63422A]">
                      {diff.geez}
                    </span>
                    <span className={language === 'am' ? 'font-geez' : ''}>
                      {t.difficulty[diff.id]}
                    </span>
                  </span>
                  <Play className="h-3.5 w-3.5 fill-current text-[#6E4D33] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#4F3420]" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Standalone Home Quick-Play Modes (hidden while Start New Game menu is open) */}
        {!menuOpen && (
          <div className="space-y-2.5 rounded-[1.75rem] border border-white/70 bg-[#F5F0E6]/82 p-3.5 shadow-[0_14px_36px_rgba(38,29,21,0.22),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md">
            <button
              type="button"
              onClick={onStartDaily}
              className="group relative flex min-h-[52px] w-full cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border border-[#C8B498] bg-[#ECE1CE]/95 px-4 py-3 text-sm font-bold text-[#2C2016] shadow-[0_3px_0_rgba(92,69,46,0.26)] transition-all duration-150 hover:border-[#AB906E] hover:bg-[#E4D5BC] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E4A30]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D0B896] text-[#442D1B]">
                {dailyDone ? (
                  <Check className="h-4 w-4" strokeWidth={3} />
                ) : (
                  <CalendarDays className="h-4 w-4" />
                )}
              </span>
              <span className={language === 'am' ? 'font-geez' : 'font-display'}>
                {t.home.dailyChallenge}
              </span>
            </button>

            <button
              type="button"
              onClick={onStartTimed}
              className="group relative flex min-h-[52px] w-full cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border border-[#C1B4A2] bg-[#E5DCCF]/95 px-4 py-3 text-sm font-bold text-[#2C231B] shadow-[0_3px_0_rgba(88,75,60,0.26)] transition-all duration-150 hover:border-[#A5947E] hover:bg-[#DBD0BF] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E4A30]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#C8BBA7] text-[#3F3124]">
                <Timer className="h-4 w-4" />
              </span>
              <span className={language === 'am' ? 'font-geez' : 'font-display'}>
                {t.home.timedPractice}
              </span>
            </button>

            <button
              type="button"
              onClick={onStartZen}
              className="group relative flex min-h-[48px] w-full cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border border-[#A6BFB0] bg-[#DAE6DD]/95 px-4 py-2.5 text-sm font-bold text-[#1F3629] shadow-[0_3px_0_rgba(64,92,76,0.26)] transition-all duration-150 hover:border-[#88A995] hover:bg-[#CEE0D3] active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E6E5B]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#B7CEBF] text-[#234030]">
                <Feather className="h-4 w-4" />
              </span>
              <span className={language === 'am' ? 'font-geez' : 'font-display'}>
                {t.home.zenMode}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Optional Calm Photo Caption */}
      {progress.settings.showHomeCaption && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-4 left-4 z-10 max-w-[calc(100%-5rem)] rounded-2xl border border-white/65 bg-[#F5F0E6]/85 px-3.5 py-2 text-left shadow-sm backdrop-blur-sm"
        >
          <p
            className={`truncate text-xs font-bold text-[#2C2016] ${
              language === 'am' ? 'font-geez' : 'font-display'
            }`}
          >
            {siteText.name}
          </p>
          <p className="truncate text-[11px] font-medium text-[#5A4839]">
            {siteText.region}
          </p>
        </div>
      )}

      {/* Subtle Cycle Background Photo Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleCycleBg();
        }}
        aria-label={t.home.nextPhoto}
        title={t.home.nextPhoto}
        className="absolute bottom-4 right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-[#F5F0E6]/88 text-[#3A2B1F] shadow-sm backdrop-blur-sm transition-colors hover:bg-white/95"
      >
        <ImageIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
