import { useCallback, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Flame, HelpCircle, Trophy } from 'lucide-react';
import type { Language } from '../types';
import {
  ETHIOPIAN_MONTHS,
  ethiopianToGregorianDate,
  GEEZ_HIGH_CHART,
  GEEZ_ONES_CHART,
  GEEZ_TENS_CHART,
  getEthiopianMonthDays,
  gregorianToEthiopianDate,
  isEthiopianLeapYear,
  isEthiopianNewYearOnSep12,
  toGeez,
} from '../utils/geez';
import { getTranslations } from '../utils/i18n';

interface GeezGuideViewProps {
  language: Language;
}

type QuizMode = 'geezToNum' | 'numToGeez' | 'mixed';

interface QuizQuestion {
  answer: number;
  direction: 'geezToNum' | 'numToGeez';
  options: number[];
}

const QUIZ_BEST_KEY = 'hisab_geez_quiz_best_v1';

function buildQuizQuestion(mode: QuizMode): QuizQuestion {
  const direction: 'geezToNum' | 'numToGeez' =
    mode === 'mixed' ? (Math.random() < 0.5 ? 'geezToNum' : 'numToGeez') : mode;
  // Balanced pool: ones, teens/tens, compound 2-digit numbers, and occasional 3-digit
  const r = Math.random();
  const answer =
    r < 0.25
      ? 1 + Math.floor(Math.random() * 9)
      : r < 0.8
      ? 10 + Math.floor(Math.random() * 90)
      : 100 + Math.floor(Math.random() * 150);
  const optionSet = new Set<number>([answer]);
  while (optionSet.size < 4) {
    const spread = answer < 10 ? 4 : answer < 100 ? 15 : 40;
    const offset =
      (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * spread));
    const candidate = Math.max(1, answer + offset);
    optionSet.add(candidate);
  }
  const options = Array.from(optionSet).sort(() => Math.random() - 0.5);
  return { answer, direction, options };
}

export function GeezGuideView({ language }: GeezGuideViewProps) {
  const [inputVal, setInputVal] = useState('124');
  const [quizMode, setQuizMode] = useState<QuizMode>('geezToNum');
  const [quizQuestion, setQuizQuestion] = useState<QuizQuestion>(() =>
    buildQuizQuestion('geezToNum')
  );
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizBest, setQuizBest] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem(QUIZ_BEST_KEY) || '0') || 0;
    } catch {
      return 0;
    }
  });

  const handleSelectQuizMode = useCallback((nextMode: QuizMode) => {
    setQuizMode(nextMode);
    setPickedOption(null);
    setQuizQuestion(buildQuizQuestion(nextMode));
  }, []);

  const handleAnswerQuiz = useCallback(
    (option: number) => {
      if (pickedOption !== null) return;
      setPickedOption(option);
      if (option === quizQuestion.answer) {
        setQuizStreak((s) => {
          const next = s + 1;
          setQuizBest((b) => {
            if (next > b) {
              try {
                window.localStorage.setItem(QUIZ_BEST_KEY, String(next));
              } catch {
                // ignore storage errors
              }
              return next;
            }
            return b;
          });
          return next;
        });
      } else {
        setQuizStreak(0);
      }
    },
    [pickedOption, quizQuestion.answer]
  );

  const handleNextQuestion = useCallback(() => {
    setPickedOption(null);
    setQuizQuestion(buildQuizQuestion(quizMode));
  }, [quizMode]);

  const [calDir, setCalDir] = useState<'gcToEc' | 'ecToGc'>('gcToEc');
  const todayDate = useMemo(() => new Date(), []);
  const todayEth = useMemo(() => gregorianToEthiopianDate(todayDate), [todayDate]);
  const todayIso = useMemo(() => {
    const y = todayDate.getFullYear();
    const m = String(todayDate.getMonth() + 1).padStart(2, '0');
    const d = String(todayDate.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, [todayDate]);

  const [gregDateInput, setGregDateInput] = useState(todayIso);
  const [ethYearInput, setEthYearInput] = useState(String(todayEth.year));
  const [ethMonthInput, setEthMonthInput] = useState(todayEth.month);
  const [ethDayInput, setEthDayInput] = useState(todayEth.day);

  const parsed = Number(inputVal);
  const isValid = Number.isFinite(parsed) && parsed >= 1 && parsed <= 99999;

  // Gregorian -> Ethiopian full date
  const gcInputDate = useMemo(() => {
    const parts = gregDateInput.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
    const [y, m, d] = parts;
    if (y < 100 || y > 9999 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    return new Date(y, m - 1, d);
  }, [gregDateInput]);

  const fullEcResult = useMemo(
    () => (gcInputDate ? gregorianToEthiopianDate(gcInputDate) : null),
    [gcInputDate]
  );

  // Ethiopian -> Gregorian full date
  const parsedEthYear = Math.floor(Number(ethYearInput));
  const isValidEthYear =
    ethYearInput.trim() !== '' &&
    Number.isFinite(parsedEthYear) &&
    parsedEthYear >= 100 &&
    parsedEthYear <= 9999;
  const maxEthDays = isValidEthYear
    ? getEthiopianMonthDays(parsedEthYear, ethMonthInput)
    : 30;
  const safeEthDay = Math.min(maxEthDays, Math.max(1, ethDayInput));

  const fullGcResult = useMemo(
    () =>
      isValidEthYear
        ? ethiopianToGregorianDate(parsedEthYear, ethMonthInput, safeEthDay)
        : null,
    [isValidEthYear, parsedEthYear, ethMonthInput, safeEthDay]
  );

  const t = getTranslations(language);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8 lg:px-8">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
          {t.guide.kicker}
        </p>
        <h1
          className={`text-3xl font-extrabold tracking-tight text-[#2B2620] dark:text-[#EAE7E1] ${
            language === 'am' ? 'font-geez' : 'font-display'
          }`}
        >
          {t.guide.title}
        </h1>
        <p className="max-w-2xl text-sm text-[#6A6258] dark:text-[#9CA69F]">{t.guide.subtitle}</p>
      </div>

      {/* Live Converter */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-6 dark:border-[#242D29] dark:bg-[#171E1B]">
        <div
          className="tibeb-hairline pointer-events-none absolute inset-x-0 top-0 opacity-65"
          aria-hidden="true"
        />
        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="geez-converter-input"
              className="block text-xs font-bold text-[#524B42] dark:text-[#B5BFB8]"
            >
              {t.guide.inputLabel}
            </label>
            <input
              id="geez-converter-input"
              type="number"
              min={1}
              max={99999}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="h-14 w-full rounded-2xl border border-[#D8D0C2] bg-[#F5F2EC] px-4 text-2xl font-bold text-[#2B2620] tabular-nums focus:border-[#6E4A30] focus:outline-none focus:ring-2 focus:ring-[#6E4A30]/20 dark:border-[#2C3631] dark:bg-[#121715] dark:text-[#EAE7E1]"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {[7, 15, 24, 48, 100, 2026].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setInputVal(String(n))}
                  className="cursor-pointer rounded-lg border border-[#DDD7CB] bg-[#F3F0EA] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#4E463D] transition-colors hover:border-[#9E8266] hover:bg-[#EFE8DC] active:scale-95 dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#B5BFB8] dark:hover:border-[#A88E6C]"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex min-h-[120px] flex-col items-center justify-center rounded-2xl bg-[#F2ECE2] p-5 text-center dark:bg-[#29231B]">
            <span className="text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
              {t.guide.geezNumeral}
            </span>
            <span className="font-geez mt-1 text-5xl font-extrabold text-[#2B2620] dark:text-[#FAF6F0]">
              {isValid ? toGeez(parsed) : '—'}
            </span>
          </div>
        </div>
      </section>

      {/* Ethiopian Calendar Year Converter */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-6 dark:border-[#242D29] dark:bg-[#171E1B]">
        <div
          className="tibeb-hairline pointer-events-none absolute inset-x-0 top-0 opacity-65"
          aria-hidden="true"
        />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
              <CalendarDays className="h-4 w-4" />
            </span>
            <h2
              className={`text-lg font-bold text-[#2B2620] dark:text-[#EAE7E1] ${
                language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {t.guide.calendarTitle}
            </h2>
          </div>
          <div className="rounded-xl border border-[#E3DDD2] bg-[#F3F0EA] px-3 py-1.5 text-xs font-semibold text-[#4E463D] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#C4CDC7]">
            <span className="mr-1.5 text-[#6A6258] dark:text-[#9CA69F]">
              {t.guide.calendarToday}:
            </span>
            <span className="font-geez font-bold text-[#63422A] dark:text-[#DFC8A9]">
              {language === 'am' ? todayEth.monthNameAm : todayEth.monthNameEn} {todayEth.day},{' '}
              {todayEth.year} ({toGeez(todayEth.year)})
            </span>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-[#E3DDD2] bg-[#F2EFE9] p-1 dark:border-[#242D29] dark:bg-[#121715]">
          <button
            type="button"
            onClick={() => setCalDir('gcToEc')}
            className={`min-h-[40px] cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              calDir === 'gcToEc'
                ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                : 'text-[#62594F] hover:text-[#2B2620] dark:text-[#9CA69F] dark:hover:text-[#EAE7E1]'
            }`}
          >
            {t.guide.calendarGcToEc}
          </button>
          <button
            type="button"
            onClick={() => setCalDir('ecToGc')}
            className={`min-h-[40px] cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              calDir === 'ecToGc'
                ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                : 'text-[#62594F] hover:text-[#2B2620] dark:text-[#9CA69F] dark:hover:text-[#EAE7E1]'
            }`}
          >
            {t.guide.calendarEcToGc}
          </button>
        </div>

        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
          {calDir === 'gcToEc' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="greg-date-input"
                  className="block text-xs font-bold text-[#425048] dark:text-[#AAB9B1]"
                >
                  {t.guide.calendarDateInput}
                </label>
                <button
                  type="button"
                  onClick={() => setGregDateInput(todayIso)}
                  className="cursor-pointer rounded-lg border border-[#DDD7CB] bg-[#F3F0EA] px-2.5 py-1 text-[11px] font-bold text-[#63422A] transition-colors hover:bg-[#EAE1D3] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#DFC8A9]"
                >
                  {t.guide.calendarTodayBtn}
                </button>
              </div>
              <input
                id="greg-date-input"
                type="date"
                value={gregDateInput}
                onChange={(e) => setGregDateInput(e.target.value)}
                className="h-14 w-full rounded-2xl border border-[#D8D0C2] bg-[#F5F2EC] px-4 text-lg font-bold text-[#2B2620] tabular-nums focus:border-[#6E4A30] focus:outline-none focus:ring-2 focus:ring-[#6E4A30]/20 dark:border-[#2C3631] dark:bg-[#121715] dark:text-[#EAE7E1]"
              />
              {gcInputDate && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    { label: language === 'am' ? 'እንቁጣጣሽ' : 'Enkutatash', iso: `${gcInputDate.getFullYear()}-09-${isEthiopianNewYearOnSep12(gcInputDate.getFullYear()) ? '12' : '11'}` },
                    { label: language === 'am' ? 'ገና' : 'Genna', iso: `${gcInputDate.getFullYear()}-01-07` },
                    { label: language === 'am' ? 'ጥምቀት' : 'Timket', iso: `${gcInputDate.getFullYear()}-01-19` },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setGregDateInput(preset.iso)}
                      className="cursor-pointer rounded-lg border border-[#DDD7CB] bg-[#F3F0EA] px-2.5 py-1 text-xs font-semibold text-[#4E463D] transition-colors hover:border-[#9E8266] hover:bg-[#EFE8DC] active:scale-95 dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#B5BFB8]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#425048] dark:text-[#AAB9B1]">
                  {t.guide.calendarResultEc}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEthYearInput(String(todayEth.year));
                    setEthMonthInput(todayEth.month);
                    setEthDayInput(todayEth.day);
                  }}
                  className="cursor-pointer rounded-lg border border-[#DDD7CB] bg-[#F3F0EA] px-2.5 py-1 text-[11px] font-bold text-[#63422A] transition-colors hover:bg-[#EAE1D3] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#DFC8A9]"
                >
                  {t.guide.calendarTodayBtn}
                </button>
              </div>
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-5">
                  <label htmlFor="eth-month-select" className="mb-1 block text-[11px] font-semibold text-[#6A6258] dark:text-[#9CA69F]">
                    {t.guide.calendarMonth}
                  </label>
                  <select
                    id="eth-month-select"
                    value={ethMonthInput}
                    onChange={(e) => {
                      const nextM = Number(e.target.value);
                      setEthMonthInput(nextM);
                      if (isValidEthYear) {
                        const maxD = getEthiopianMonthDays(parsedEthYear, nextM);
                        if (ethDayInput > maxD) setEthDayInput(maxD);
                      }
                    }}
                    className="h-12 w-full rounded-xl border border-[#D8D0C2] bg-[#F5F2EC] px-2 text-sm font-bold text-[#2B2620] focus:border-[#6E4A30] focus:outline-none dark:border-[#2C3631] dark:bg-[#121715] dark:text-[#EAE7E1]"
                  >
                    {ETHIOPIAN_MONTHS.map((m, idx) => (
                      <option key={m.en} value={idx + 1}>
                        {language === 'am' ? m.am : m.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-3">
                  <label htmlFor="eth-day-select" className="mb-1 block text-[11px] font-semibold text-[#6A6258] dark:text-[#9CA69F]">
                    {t.guide.calendarDay}
                  </label>
                  <select
                    id="eth-day-select"
                    value={safeEthDay}
                    onChange={(e) => setEthDayInput(Number(e.target.value))}
                    className="h-12 w-full rounded-xl border border-[#D8D0C2] bg-[#F5F2EC] px-2 text-sm font-bold tabular-nums text-[#2B2620] focus:border-[#6E4A30] focus:outline-none dark:border-[#2C3631] dark:bg-[#121715] dark:text-[#EAE7E1]"
                  >
                    {Array.from({ length: maxEthDays }).map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-4">
                  <label htmlFor="eth-year-input" className="mb-1 block text-[11px] font-semibold text-[#6A6258] dark:text-[#9CA69F]">
                    {t.guide.calendarYearInput}
                  </label>
                  <input
                    id="eth-year-input"
                    type="number"
                    min={100}
                    max={9999}
                    value={ethYearInput}
                    onChange={(e) => setEthYearInput(e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#D8D0C2] bg-[#F5F2EC] px-2.5 text-sm font-bold tabular-nums text-[#2B2620] focus:border-[#6E4A30] focus:outline-none dark:border-[#2C3631] dark:bg-[#121715] dark:text-[#EAE7E1]"
                  />
                </div>
              </div>
              {isValidEthYear && isEthiopianLeapYear(parsedEthYear) && (
                <p className="text-[11px] font-semibold text-[#476B55] dark:text-[#9FC4AD]">
                  {t.guide.calendarLeapNote(parsedEthYear)}
                </p>
              )}
            </div>
          )}

          <div className="flex min-h-[144px] flex-col items-center justify-center rounded-2xl bg-[#F2ECE2] p-5 text-center dark:bg-[#29231B]">
            <span className="text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
              {calDir === 'gcToEc' ? t.guide.calendarResultEc : t.guide.calendarResultGc}
            </span>
            {calDir === 'gcToEc' ? (
              fullEcResult && gcInputDate ? (
                <>
                  <span className="font-display mt-1 text-2xl font-extrabold text-[#2B2620] tabular-nums dark:text-[#FAF6F0] sm:text-3xl">
                    {language === 'am' ? fullEcResult.monthNameAm : fullEcResult.monthNameEn}{' '}
                    {fullEcResult.day}, {fullEcResult.year}
                  </span>
                  <span className="font-geez mt-1 text-xl font-bold text-[#63422A] dark:text-[#DFC8A9]">
                    {fullEcResult.monthNameAm} {toGeez(fullEcResult.day)}፣ {toGeez(fullEcResult.year)}
                  </span>
                  <span className="mt-1.5 text-[11px] font-medium text-[#635345] dark:text-[#CFC3B2]">
                    {gcInputDate.toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', {
                      weekday: 'long',
                    })}
                    {isEthiopianLeapYear(fullEcResult.year)
                      ? ` · ${t.guide.calendarLeapNote(fullEcResult.year)}`
                      : ''}
                  </span>
                </>
              ) : (
                <span className="font-display mt-1 text-3xl font-extrabold text-[#2B2620] dark:text-[#FAF6F0]">
                  —
                </span>
              )
            ) : fullGcResult ? (
              <>
                <span className="font-display mt-1 text-2xl font-extrabold text-[#2B2620] tabular-nums dark:text-[#FAF6F0] sm:text-3xl">
                  {fullGcResult.toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className="font-geez mt-1 text-lg font-bold text-[#63422A] dark:text-[#DFC8A9]">
                  {ETHIOPIAN_MONTHS[ethMonthInput - 1]?.am} {toGeez(safeEthDay)}፣{' '}
                  {toGeez(parsedEthYear)}
                </span>
                <span className="mt-1.5 text-[11px] font-medium text-[#635345] dark:text-[#CFC3B2]">
                  {fullGcResult.toLocaleDateString(language === 'am' ? 'am-ET' : 'en-US', {
                    weekday: 'long',
                  })}
                </span>
              </>
            ) : (
              <span className="font-display mt-1 text-3xl font-extrabold text-[#2B2620] dark:text-[#FAF6F0]">
                —
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Quick Ge'ez Numeral Quiz */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-6 dark:border-[#242D29] dark:bg-[#171E1B]">
        <div
          className="tibeb-hairline pointer-events-none absolute inset-x-0 top-0 opacity-65"
          aria-hidden="true"
        />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
              <HelpCircle className="h-4 w-4" />
            </span>
            <h2
              className={`text-lg font-bold text-[#2B2620] dark:text-[#EAE7E1] ${
                language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {t.guide.quizTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-xl bg-[#F2ECE2] px-2.5 py-1 text-[#6B513B] dark:bg-[#29231B] dark:text-[#DFC8A9]">
              <Flame className="h-3.5 w-3.5 text-[#9A7A4E] dark:text-[#CFB086]" />
              {t.guide.quizStreak}: {quizStreak}
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-[#E3DDD2] bg-[#F3F0EA] px-2.5 py-1 text-[#4E463D] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#C4CDC7]">
              <Trophy className="h-3.5 w-3.5 text-[#9A7A4E] dark:text-[#CFB086]" />
              {t.guide.quizBest}: {quizBest}
            </span>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-[#E3DDD2] bg-[#F2EFE9] p-1 dark:border-[#242D29] dark:bg-[#121715]">
          {(
            [
              { id: 'geezToNum', label: t.guide.quizGeezToNum },
              { id: 'numToGeez', label: t.guide.quizNumToGeez },
              { id: 'mixed', label: t.guide.quizMixed },
            ] as const
          ).map((modeOpt) => (
            <button
              key={modeOpt.id}
              type="button"
              onClick={() => handleSelectQuizMode(modeOpt.id)}
              className={`min-h-[38px] cursor-pointer rounded-xl px-2 py-1 text-xs font-bold transition-colors ${
                quizMode === modeOpt.id
                  ? 'bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]'
                  : 'text-[#62594F] hover:text-[#2B2620] dark:text-[#9CA69F] dark:hover:text-[#EAE7E1]'
              }`}
            >
              {modeOpt.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-[#F2ECE2] p-5 text-center dark:bg-[#29231B]">
          <p className="text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
            {quizQuestion.direction === 'geezToNum'
              ? t.guide.quizPromptGeez
              : t.guide.quizPromptNum}
          </p>
          <p
            className={`mt-1 text-5xl font-extrabold text-[#2B2620] dark:text-[#FAF6F0] ${
              quizQuestion.direction === 'geezToNum' ? 'font-geez' : 'font-display tabular-nums'
            }`}
          >
            {quizQuestion.direction === 'geezToNum'
              ? toGeez(quizQuestion.answer)
              : quizQuestion.answer}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {quizQuestion.options.map((option) => {
            const isCorrect = option === quizQuestion.answer;
            const isPicked = pickedOption === option;
            const showResult = pickedOption !== null;
            return (
              <button
                key={option}
                type="button"
                disabled={showResult}
                onClick={() => handleAnswerQuiz(option)}
                className={`flex min-h-[54px] cursor-pointer items-center justify-center rounded-2xl border text-xl font-extrabold transition-all active:scale-[0.97] disabled:cursor-default ${
                  showResult && isCorrect
                    ? 'border-[#6F997F] bg-[#EAF2EC] text-[#2E4D3A] dark:border-[#6F997F] dark:bg-[#213328] dark:text-[#C5DFCE]'
                    : showResult && isPicked && !isCorrect
                    ? 'border-[#B8746B] bg-[#F7ECEA] text-[#733A34] dark:border-[#B8746B] dark:bg-[#382321] dark:text-[#ECC7C2]'
                    : 'border-[#DDD7CB] bg-[#F5F2EC] text-[#2B2620] hover:border-[#9E8266] hover:bg-[#EFE8DC] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1] dark:hover:border-[#A88E6C]'
                } ${
                  quizQuestion.direction === 'geezToNum'
                    ? 'font-display tabular-nums'
                    : 'font-geez'
                }`}
              >
                {quizQuestion.direction === 'geezToNum' ? option : toGeez(option)}
              </button>
            );
          })}
        </div>

        {pickedOption !== null && (
          <div className="animate-pop-in mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#E3DDD2] bg-[#F5F2EC] px-4 py-2.5 dark:border-[#27312C] dark:bg-[#1D2521]">
            <p
              className={`text-sm font-bold ${
                pickedOption === quizQuestion.answer
                  ? 'text-[#3F6B51] dark:text-[#9FC4AD]'
                  : 'text-[#8C4A43] dark:text-[#DFA39B]'
              }`}
            >
              {pickedOption === quizQuestion.answer
                ? t.guide.quizCorrect
                : `${t.guide.quizWrong} ${quizQuestion.answer} (${toGeez(quizQuestion.answer)})`}
            </p>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#63422A] px-3.5 text-xs font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
            >
              <span>{t.guide.quizNext}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Reference Charts */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-5 dark:border-[#242D29] dark:bg-[#171E1B]">
          <h2 className="font-display mb-3 text-lg font-bold text-[#2B2620] dark:text-[#EAE7E1]">
            {t.guide.onesTitle}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {GEEZ_ONES_CHART.map((item) => (
              <div
                key={item.value}
                className="flex flex-col items-center justify-center rounded-2xl border border-[#ECE7DE] bg-[#F5F2EC] py-3 dark:border-[#27312C] dark:bg-[#1D2521]"
              >
                <span className="font-geez text-2xl font-bold text-[#63422A] dark:text-[#DFC8A9]">
                  {item.geez}
                </span>
                <span className="mt-0.5 text-sm font-bold tabular-nums text-[#2B2620] dark:text-[#EAE7E1]">
                  {item.value}
                </span>
                <span className="text-[11px] text-[#6A6258] dark:text-[#9CA69F]">{item.name}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-5 dark:border-[#242D29] dark:bg-[#171E1B]">
          <h2 className="font-display mb-3 text-lg font-bold text-[#2B2620] dark:text-[#EAE7E1]">
            {t.guide.tensTitle}
          </h2>
          <div className="grid grid-cols-3 gap-2.5">
            {GEEZ_TENS_CHART.map((item) => (
              <div
                key={item.value}
                className="flex flex-col items-center justify-center rounded-2xl border border-[#ECE7DE] bg-[#F5F2EC] py-3 dark:border-[#27312C] dark:bg-[#1D2521]"
              >
                <span className="font-geez text-2xl font-bold text-[#8A6A46] dark:text-[#CFB086]">
                  {item.geez}
                </span>
                <span className="mt-0.5 text-sm font-bold tabular-nums text-[#2B2620] dark:text-[#EAE7E1]">
                  {item.value}
                </span>
                <span className="text-[11px] text-[#6A6258] dark:text-[#9CA69F]">{item.name}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Larger Units */}
      <section className="rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-5 dark:border-[#242D29] dark:bg-[#171E1B]">
        <h2 className="font-display mb-3 text-lg font-bold text-[#2B2620] dark:text-[#EAE7E1]">
          {t.guide.hundredsTitle}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GEEZ_HIGH_CHART.map((item) => (
            <div
              key={item.value}
              className="flex flex-col items-center justify-center rounded-2xl border border-[#ECE7DE] bg-[#F5F2EC] py-3.5 dark:border-[#27312C] dark:bg-[#1D2521]"
            >
              <span className="font-geez text-3xl font-bold text-[#94645C] dark:text-[#CFA39B]">
                {item.geez}
              </span>
              <span className="mt-1 text-sm font-bold tabular-nums text-[#2B2620] dark:text-[#EAE7E1]">
                {item.value.toLocaleString()}
              </span>
              <span className="text-[11px] text-[#6A6258] dark:text-[#9CA69F]">{item.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
