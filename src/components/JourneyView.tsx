import { ArrowLeft, Lock, Star } from 'lucide-react';
import type { Language, PlayerProgress } from '../types';
import {
  getTotalJourneyStars,
  isJourneyStageUnlocked,
  JOURNEY_STAGES,
} from '../data/journey';
import { getSiteById, getSiteText } from '../data/sites';
import { toGeez } from '../utils/geez';
import { getTranslations } from '../utils/i18n';
import { SiteImage } from './SiteImage';

interface JourneyViewProps {
  progress: PlayerProgress;
  language: Language;
  onStartStage: (stageIndex: number) => void;
  onBack: () => void;
}

export function JourneyView({
  progress,
  language,
  onStartStage,
  onBack,
}: JourneyViewProps) {
  const t = getTranslations(language);
  const { earned, total } = getTotalJourneyStars(progress.journeyStars);

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8 lg:px-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={t.journey.backHome}
            className="mt-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#DDD4C6] bg-[#FAF8F4] text-[#2B2620] transition-colors hover:bg-[#EFE8DC] dark:border-[#27312C] dark:bg-[#171E1B] dark:text-[#EAE7E1]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
              {t.journey.kicker}
            </p>
            <h1
              className={`text-2xl font-extrabold tracking-tight text-[#2B2620] dark:text-[#EAE7E1] sm:text-3xl ${
                language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {t.journey.title}
            </h1>
            <p className="max-w-xl text-xs text-[#6A6258] dark:text-[#9CA69F] sm:text-sm">
              {t.journey.subtitle}
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-[#D4C3AA] bg-[#EFE5D5] px-3 py-2 text-xs font-bold text-[#4C3623] tabular-nums dark:border-[#5D4C3B] dark:bg-[#2A221A] dark:text-[#DFC8A9]">
          <Star className="h-3.5 w-3.5 fill-[#B08346] text-[#B08346] dark:fill-[#D4A77E] dark:text-[#D4A77E]" />
          <span>{t.journey.starsProgress(earned, total)}</span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#DFD8CC] dark:bg-[#242D29]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#527361] via-[#A67F4A] to-[#63422A] transition-all duration-300"
          style={{ width: `${Math.round((earned / Math.max(1, total)) * 100)}%` }}
        />
      </div>

      {/* Stage Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {JOURNEY_STAGES.map((stage) => {
          const site = getSiteById(stage.siteId);
          const siteText = getSiteText(site, language);
          const unlocked = isJourneyStageUnlocked(stage.index, progress.journeyStars);
          const stars = Math.min(3, Math.max(0, progress.journeyStars[site.id] ?? 0));

          return (
            <button
              key={site.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onStartStage(stage.index)}
              className={`group relative flex overflow-hidden rounded-3xl border text-left transition-all ${
                unlocked
                  ? 'cursor-pointer border-[#D9CEBE] bg-[#FAF8F4] shadow-[0_3px_0_rgba(92,72,52,0.14)] hover:border-[#A68868] hover:bg-white active:translate-y-[1px] dark:border-[#27312C] dark:bg-[#171E1B] dark:hover:border-[#6E5641]'
                  : 'cursor-not-allowed border-[#E5DFD6] bg-[#F1EDE6] opacity-70 dark:border-[#202824] dark:bg-[#141917]'
              }`}
            >
              <div className="relative h-28 w-28 shrink-0 overflow-hidden sm:h-32 sm:w-32">
                <SiteImage
                  site={site}
                  className={`h-full w-full transition-transform duration-300 ${
                    unlocked ? 'group-hover:scale-105' : 'grayscale'
                  }`}
                  alt={siteText.name}
                />
                <div
                  className={`absolute inset-0 ${
                    unlocked ? 'bg-black/15' : 'bg-black/45'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-geez absolute left-2 top-2 flex h-7 min-w-[28px] items-center justify-center rounded-lg bg-[#63422A]/90 px-1.5 text-sm font-extrabold text-[#FAF6F0] shadow-sm backdrop-blur-sm">
                  {toGeez(stage.index + 1)}
                </span>
                {!unlocked && (
                  <span className="absolute inset-0 flex items-center justify-center text-white">
                    <Lock className="h-6 w-6 drop-shadow" />
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-between p-3.5">
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#63422A] dark:text-[#DFC8A9]">
                      {t.journey.stageLabel(toGeez(stage.index + 1))} ·{' '}
                      {t.difficulty[stage.difficulty]}
                    </span>
                  </div>
                  <h2
                    className={`truncate text-base font-extrabold text-[#2B2620] dark:text-[#EAE7E1] ${
                      language === 'am' ? 'font-geez' : 'font-display'
                    }`}
                  >
                    {siteText.name}
                  </h2>
                  <p className="truncate text-xs text-[#6A6258] dark:text-[#9CA69F]">
                    {siteText.region}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  {unlocked ? (
                    <>
                      <div className="flex items-center gap-0.5" aria-label={`${stars} / 3`}>
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-4 w-4 ${
                              s <= stars
                                ? 'fill-[#B08346] text-[#B08346] dark:fill-[#D4A77E] dark:text-[#D4A77E]'
                                : 'fill-transparent text-[#CFC6B8] dark:text-[#3A453F]'
                            }`}
                            strokeWidth={2}
                          />
                        ))}
                      </div>
                      <span className="rounded-xl bg-[#63422A] px-2.5 py-1 text-[11px] font-bold text-[#FAF6F0] dark:bg-[#9E714C]">
                        {stars > 0 ? t.journey.replayStage : t.journey.playStage}
                      </span>
                    </>
                  ) : (
                    <span className="truncate text-[11px] font-medium text-[#7A7167] dark:text-[#84908A]">
                      {t.journey.lockedNote}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {earned >= total && (
        <div className="rounded-2xl border border-[#B8CBBE] bg-[#E3EDE6] px-4 py-3 text-center text-sm font-bold text-[#22392C] dark:border-[#344B3E] dark:bg-[#1E2C24] dark:text-[#B9D8C4]">
          {t.journey.allComplete}
        </div>
      )}
    </div>
  );
}
