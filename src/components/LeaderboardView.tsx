import { useMemo, useState } from 'react';
import {
  Award,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { Difficulty, Language, PlayerProgress } from '../types';
import { getSiteById } from '../data/sites';
import { formatDisplayDate, formatDuration, getTodayKey, toGeez } from '../utils/geez';
import { getTranslations } from '../utils/i18n';
import { SiteImage } from './SiteImage';

interface LeaderboardViewProps {
  progress: PlayerProgress;
  language: Language;
  onStartDaily: () => void;
}

type SortTab = 'score' | 'time' | 'daily';
type FilterDiff = 'all' | Difficulty;

export function LeaderboardView({
  progress,
  language,
  onStartDaily,
}: LeaderboardViewProps) {
  const [sortTab, setSortTab] = useState<SortTab>('score');
  const [diffFilter, setDiffFilter] = useState<FilterDiff>('all');
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth()); // 0..11
  const todayKey = getTodayKey();
  const t = getTranslations(language);

  const completedSet = useMemo(
    () => new Set(progress.completedDailyDates),
    [progress.completedDailyDates]
  );

  const calendarData = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1);
    const startWeekday = firstDay.getDay(); // 0=Sun
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateKey: string | null; won: boolean; isToday: boolean }> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ day: null, dateKey: null, won: false, isToday: false });
    }
    let monthWins = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const won = completedSet.has(dateKey);
      if (won) monthWins++;
      cells.push({ day: d, dateKey, won, isToday: dateKey === todayKey });
    }
    const label = firstDay.toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', {
      month: 'long',
      year: 'numeric',
    });
    const weekdays =
      language === 'am'
        ? ['እ', 'ሰ', 'ማ', 'ረ', 'ሐ', 'ዓ', 'ቅ']
        : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    return { cells, monthWins, label, weekdays };
  }, [calYear, calMonth, completedSet, todayKey, language]);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const rows = useMemo(() => {
    let list = [...progress.leaderboard];
    if (sortTab === 'daily') {
      list = list.filter((e) => e.mode === 'daily');
    }
    if (diffFilter !== 'all') {
      list = list.filter((e) => e.difficulty === diffFilter);
    }
    if (sortTab === 'time') {
      list.sort((a, b) => a.durationSec - b.durationSec || b.score - a.score);
    } else if (sortTab === 'daily') {
      list.sort((a, b) => b.dateKey.localeCompare(a.dateKey) || b.score - a.score);
    } else {
      list.sort((a, b) => b.score - a.score || a.durationSec - b.durationSec);
    }
    return list.slice(0, 5);
  }, [progress.leaderboard, sortTab, diffFilter]);

  const bestScore =
    progress.leaderboard.length > 0
      ? Math.max(...progress.leaderboard.map((e) => e.score))
      : 0;
  const fastestTime =
    progress.leaderboard.length > 0
      ? Math.min(...progress.leaderboard.map((e) => e.durationSec))
      : null;

  const hasFlawless = progress.leaderboard.some((e) => e.mistakes === 0 && e.hintsUsed === 0);
  const hasMasterWin = progress.leaderboard.some((e) => e.difficulty === 'master');

  const badges = [
    { id: 'first', label: t.leaderboard.badgeFirstWin, unlocked: progress.gamesWon >= 1, icon: Trophy },
    { id: 's3', label: t.leaderboard.badgeStreak3, unlocked: progress.bestStreak >= 3, icon: Flame },
    { id: 's7', label: t.leaderboard.badgeStreak7, unlocked: progress.bestStreak >= 7, icon: Crown },
    { id: 'pure', label: t.leaderboard.badgePureGeez, unlocked: progress.pureGeezWins >= 1, icon: Sparkles },
    { id: 'flawless', label: t.leaderboard.badgeFlawless, unlocked: hasFlawless, icon: Award },
    { id: 'master', label: t.leaderboard.badgeMaster, unlocked: hasMasterWin, icon: Crown },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8 lg:px-8">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
          {t.leaderboard.kicker}
        </p>
        <h1
          className={`text-3xl font-extrabold tracking-tight text-[#2B2620] dark:text-[#EAE7E1] ${
            language === 'am' ? 'font-geez' : 'font-display'
          }`}
        >
          {t.leaderboard.title}
        </h1>
        <p className="text-sm text-[#6A6258] dark:text-[#9CA69F]">{t.leaderboard.subtitle}</p>
      </div>

      {/* Personal Career Summary */}
      <div className="grid grid-cols-2 divide-y divide-[#ECE7DE] rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] dark:divide-[#242D29] dark:border-[#242D29] dark:bg-[#171E1B] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#6A6258] dark:text-[#9CA69F]">
            {t.leaderboard.gamesWon}
          </p>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#2B2620] tabular-nums dark:text-[#EAE7E1]">
            {progress.gamesWon}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#6A6258] dark:text-[#9CA69F]">
            {t.leaderboard.topScore}
          </p>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#63422A] tabular-nums dark:text-[#DFC8A9]">
            {bestScore > 0 ? bestScore.toLocaleString() : '—'}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#6A6258] dark:text-[#9CA69F]">
            {t.leaderboard.fastestSolve}
          </p>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#2B2620] tabular-nums dark:text-[#EAE7E1]">
            {fastestTime !== null ? formatDuration(fastestTime) : '—'}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-[#6A6258] dark:text-[#9CA69F]">
            {t.leaderboard.bestStreak}
          </p>
          <p className="font-display mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-[#9A7A4E] tabular-nums dark:text-[#CFB086]">
            <Flame className="h-5 w-5" />
            <span>{progress.bestStreak}d</span>
          </p>
        </div>
      </div>

      {/* Compact Local Badges Strip */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6A6258] dark:text-[#9CA69F]">
          {t.leaderboard.badgesTitle}
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {badges.map(({ id, label, unlocked, icon: Icon }) => (
            <div
              key={id}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition-colors ${
                unlocked
                  ? 'border-[#CBB496]/55 bg-[#F4EDE3] text-[#4C3B2B] dark:border-[#6A5A49] dark:bg-[#29231B] dark:text-[#DFC8A9]'
                  : 'border-[#E3DDD2] bg-[#FAF8F4]/70 text-[#968E83] opacity-65 dark:border-[#242D29] dark:bg-[#171E1B] dark:text-[#657069]'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                  unlocked
                    ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                    : 'bg-[#EFEBE3] text-[#9E968B] dark:bg-[#212925] dark:text-[#657069]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-[11px] font-bold">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Compact Monthly Daily-Win Calendar */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-4 dark:border-[#242D29] dark:bg-[#171E1B] sm:p-5">
        <div
          className="tibeb-hairline pointer-events-none absolute inset-x-0 top-0 opacity-65"
          aria-hidden="true"
        />
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
              <CalendarDays className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-[#2B2620] dark:text-[#EAE7E1] sm:text-base">
                {t.leaderboard.calendarTitle} · {calendarData.label}
              </h2>
              <p className="text-[11px] font-medium text-[#6A6258] dark:text-[#9CA69F]">
                {t.leaderboard.calendarWinsLabel(calendarData.monthWins)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={t.leaderboard.calendarPrev}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E6DF] bg-[#F8FAF7] text-[#3E4A43] transition-colors hover:bg-[#F5ECE4] dark:border-[#24332E] dark:bg-[#1A2622] dark:text-[#B8C7BF]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={t.leaderboard.calendarNext}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E6DF] bg-[#F8FAF7] text-[#3E4A43] transition-colors hover:bg-[#F5ECE4] dark:border-[#24332E] dark:bg-[#1A2622] dark:text-[#B8C7BF]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {calendarData.weekdays.map((wd, idx) => (
            <div
              key={`${wd}-${idx}`}
              className="pb-1 text-[11px] font-bold text-[#7A877F] dark:text-[#7D9186]"
            >
              {wd}
            </div>
          ))}
          {calendarData.cells.map((cell, idx) => {
            if (cell.day === null) {
              return <div key={`empty-${idx}`} className="h-8 sm:h-9" aria-hidden="true" />;
            }
            return (
              <div
                key={cell.dateKey}
                className={`flex h-8 items-center justify-center rounded-lg text-xs font-bold tabular-nums sm:h-9 ${
                  cell.won
                    ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                    : cell.isToday
                    ? 'border border-[#BFA072] bg-[#F5ECDE] text-[#4C3B2B] dark:border-[#9E8058] dark:bg-[#2F271E] dark:text-[#E5D3B8]'
                    : 'bg-[#F2EFE9] text-[#5C554C] dark:bg-[#1E2622] dark:text-[#9CA69F]'
                }`}
              >
                {cell.won ? (
                  <span className="inline-flex items-center gap-0.5">
                    <Check className="h-3 w-3" strokeWidth={3} />
                    <span className="hidden sm:inline">{cell.day}</span>
                  </span>
                ) : (
                  cell.day
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Controls: Sort Tabs + Difficulty Filter */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-1 rounded-xl border border-[#E3DDD2] bg-[#FAF8F4] p-1 dark:border-[#242D29] dark:bg-[#171E1B]">
          {(
            [
              { id: 'score', label: t.leaderboard.tabScores, icon: Trophy },
              { id: 'time', label: t.leaderboard.tabFastest, icon: Clock },
              { id: 'daily', label: t.leaderboard.tabDaily, icon: Flame },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSortTab(id)}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold transition-colors sm:flex-initial ${
                sortTab === id
                  ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                  : 'text-[#62594F] hover:text-[#2B2620] dark:text-[#A6B0A9] dark:hover:text-[#EAE7E1]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-[#E3DDD2] bg-[#FAF8F4] p-1 dark:border-[#242D29] dark:bg-[#171E1B]">
          {(['all', 'easy', 'medium', 'hard', 'master'] as FilterDiff[]).map((df) => (
            <button
              key={df}
              type="button"
              onClick={() => setDiffFilter(df)}
              className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                diffFilter === df
                  ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                  : 'text-[#62594F] hover:text-[#2B2620] dark:text-[#A6B0A9] dark:hover:text-[#EAE7E1]'
              }`}
            >
              {df === 'all' ? t.leaderboard.filterAll : t.difficulty[df]}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard List */}
      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-[#CFC7B9] bg-[#FAF8F4] px-6 py-14 text-center dark:border-[#2D3631] dark:bg-[#171E1B]">
          <Trophy className="h-10 w-10 text-[#BFA072]" />
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#2B2620] dark:text-[#EAE7E1]">
              {t.leaderboard.emptyTitle}
            </h2>
            <p className="max-w-sm text-sm text-[#6A6258] dark:text-[#9CA69F]">
              {diffFilter !== 'all' || sortTab === 'daily'
                ? t.leaderboard.emptyFiltered
                : t.leaderboard.emptyFirst}
            </p>
          </div>
          <button
            type="button"
            onClick={onStartDaily}
            className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl bg-[#63422A] px-5 py-2.5 text-sm font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{t.leaderboard.playDaily}</span>
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] dark:border-[#242D29] dark:bg-[#171E1B]">
          <div className="divide-y divide-[#ECE7DE] dark:divide-[#242D29]">
            {rows.map((entry, idx) => {
              const site = getSiteById(entry.siteId);
              const rank = idx + 1;
              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-geez text-base font-bold ${
                        rank === 1
                          ? 'bg-[#F0E3CC] text-[#5C4631] dark:bg-[#3A3022] dark:text-[#DFC8A9]'
                          : rank === 2
                          ? 'bg-[#EAE7E1] text-[#45403A] dark:bg-[#27302C] dark:text-[#DCE0DA]'
                          : rank === 3
                          ? 'bg-[#EFE2DA] text-[#6B483B] dark:bg-[#332722] dark:text-[#D9B6A8]'
                          : 'bg-[#F3F0EA] text-[#6A6258] dark:bg-[#1F2723] dark:text-[#9CA69F]'
                      }`}
                    >
                      {toGeez(rank)}
                    </div>

                    <SiteImage
                      site={site}
                      className="hidden h-10 w-12 shrink-0 rounded-lg sm:block"
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#131A16] dark:text-[#F1F5F2]">
                        {entry.playerName}
                      </p>
                      <p className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A6760] dark:text-[#9AA9A1]">
                        <span>
                          {entry.mode === 'daily'
                            ? t.leaderboard.daily
                            : t.difficulty[entry.difficulty]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDisplayDate(entry.dateKey, language)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {t.leaderboard.hintsLabel(entry.hintsUsed)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-display text-lg font-extrabold text-[#131A16] tabular-nums dark:text-[#F1F5F2]">
                      {entry.score.toLocaleString()}
                    </p>
                    <p className="text-xs font-medium text-[#5A6760] tabular-nums dark:text-[#9AA9A1]">
                      {formatDuration(entry.durationSec)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
