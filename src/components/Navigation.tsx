import {
  BookOpen,
  Calendar,
  Home,
  Moon,
  Settings,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppView, Language } from '../types';
import { APP_ICON_URL } from '../constants/assets';
import { getTranslations } from '../utils/i18n';

interface NavigationProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  language: Language;
  onToggleLanguage: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  dailyCompleted: boolean;
}

export function DesktopHeader({
  activeView,
  onNavigate,
  language,
}: Pick<NavigationProps, 'activeView' | 'onNavigate' | 'language'>) {
  const t = getTranslations(language);

  const desktopLinks: Array<{ view: AppView; label: string }> = [
    { view: 'home', label: t.nav.home },
    { view: 'leaderboard', label: t.nav.leaderboard },
    { view: 'guide', label: t.nav.guide },
  ];

  return (
    <header className="sticky top-0 z-30 hidden border-b border-[#E3DDD2] bg-[#F3F0EA]/92 backdrop-blur-md dark:border-[#242D29] dark:bg-[#121715]/92 md:block">
      <div
        className="tibeb-hairline pointer-events-none opacity-65"
        aria-hidden="true"
      />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Brand icon + single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap shrink-0 text-xl font-extrabold tracking-tight text-[#2B2620] transition-opacity hover:opacity-80 dark:text-[#EAE7E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E4A30] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#121715] ${
            language === 'am' ? 'font-geez' : 'font-display'
          }`}
        >
          <img
            src={APP_ICON_URL}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-lg border border-[#C6B39A]/50 object-cover shadow-sm"
          />
          <span>{t.brand}</span>
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="flex items-center gap-7" aria-label="Primary navigation">
          {desktopLinks.map((item) => {
            const isActive =
              activeView === item.view ||
              (item.view === 'home' && activeView === 'crossmath');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E4A30] ${
                  isActive
                    ? 'text-[#63422A] dark:text-[#DFC8A9]'
                    : 'text-[#62594F] hover:text-[#2B2620] dark:text-[#A6B0A9] dark:hover:text-[#EAE7E1]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[#63422A] dark:bg-[#DFC8A9]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-xl bg-[#63422A] px-4 py-2 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#503421] active:scale-[0.98] dark:bg-[#9E714C] dark:text-[#FAF6F0] dark:hover:bg-[#B08059] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E714C] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#121715]"
          >
            {t.nav.settings}
          </button>
        </div>
      </div>
    </header>
  );
}

export function MobileTopBar({
  activeView,
  onNavigate,
  language,
  onToggleLanguage,
  isDark,
  onToggleDark,
  soundEnabled,
  onToggleSound,
}: Omit<NavigationProps, 'dailyCompleted'>) {
  const isPlaying = activeView === 'crossmath';
  if (isPlaying) return null;

  const t = getTranslations(language);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E3DDD2] bg-[#F3F0EA]/92 px-4 backdrop-blur-md dark:border-[#242D29] dark:bg-[#121715]/92 md:hidden">
      <div
        className="tibeb-hairline pointer-events-none absolute inset-x-0 top-0 opacity-65"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => onNavigate('home')}
        className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-base font-extrabold tracking-tight text-[#2B2620] dark:text-[#EAE7E1] ${
          language === 'am' ? 'font-geez' : 'font-display'
        }`}
      >
        <img
          src={APP_ICON_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-7 w-7 rounded-lg border border-[#C6B39A]/50 object-cover shadow-sm"
        />
        <span>{t.brandShort}</span>
      </button>

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label="Switch language"
          className="flex h-11 min-w-[44px] items-center justify-center rounded-xl px-2 text-xs font-bold text-[#63422A] transition-colors hover:bg-black/5 dark:text-[#DFC8A9] dark:hover:bg-white/10"
        >
          {language === 'en' ? 'አማ' : 'EN'}
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#524B42] transition-colors hover:bg-black/5 dark:text-[#B5BFB8] dark:hover:bg-white/10"
        >
          {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
        <button
          type="button"
          onClick={onToggleDark}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#524B42] transition-colors hover:bg-black/5 dark:text-[#B5BFB8] dark:hover:bg-white/10"
        >
          {isDark ? <Sun className="h-5 w-5 text-[#D8B98A]" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeView,
  onNavigate,
  language,
  dailyCompleted,
}: Pick<NavigationProps, 'activeView' | 'onNavigate' | 'language' | 'dailyCompleted'>) {
  if (activeView === 'crossmath') return null;

  const t = getTranslations(language);

  const mobileTabs: Array<{
    view: AppView;
    label: string;
    icon: typeof Home;
  }> = [
    { view: 'home', label: t.nav.home, icon: Home },
    { view: 'leaderboard', label: t.nav.leaderboardShort, icon: Trophy },
    { view: 'guide', label: t.nav.guideShort, icon: BookOpen },
    { view: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E3DDD2] bg-[#FAF8F4]/95 backdrop-blur-md pb-safe dark:border-[#242D29] dark:bg-[#171E1B]/95 md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="grid h-14 grid-cols-4 items-center px-2">
        {mobileTabs.map(({ view, label, icon: Icon }) => {
          const isActive = activeView === view;
          return (
            <button
              key={view}
              type="button"
              aria-label={label}
              title={label}
              onClick={() => onNavigate(view)}
              className={`relative flex h-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl transition-colors active:scale-95 ${
                isActive
                  ? 'text-[#63422A] dark:text-[#DFC8A9]'
                  : 'text-[#6A6258] hover:text-[#2B2620] dark:text-[#8F9C94] dark:hover:text-[#EAE7E1]'
              }`}
            >
              <span
                className={`flex h-9 w-12 items-center justify-center rounded-xl transition-colors ${
                  isActive ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]' : ''
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
              </span>
              {view === 'home' && !dailyCompleted && !isActive && (
                <Calendar className="sr-only" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
