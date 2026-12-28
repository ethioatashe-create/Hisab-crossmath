import { useState } from 'react';
import { ChevronRight, Info, Monitor, Moon, Sun, Trash2, Volume2, X } from 'lucide-react';
import type {
  AppSettings,
  Language,
  MathOperator,
  SoundTheme,
  ThemePreference,
} from '../types';
import { APP_ICON_URL } from '../constants/assets';
import { getTranslations } from '../utils/i18n';
import { soundEngine } from '../utils/sound';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllProgress: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetAllProgress,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const t = getTranslations(settings.language);

  const handleTestSound = () => {
    soundEngine.configure(true, settings.soundVolume, settings.soundTheme);
    soundEngine.confettiFanfare();
    // Restore the user's mute preference after queueing the preview tones
    soundEngine.configure(settings.soundEnabled, settings.soundVolume, settings.soundTheme);
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 pb-24 pt-5 sm:px-6 md:pb-12 md:pt-8">
      <h1
        className={`text-2xl font-extrabold tracking-tight text-[#2B2620] dark:text-[#EAE7E1] ${
          settings.language === 'am' ? 'font-geez' : 'font-display'
        }`}
      >
        {t.settings.title}
      </h1>

      {/* Language & Theme */}
      <section className="space-y-4 rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] p-5 dark:border-[#242D29] dark:bg-[#171E1B]">
        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A6258] dark:text-[#9CA69F]">
            {t.settings.languageTitle}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'am', label: 'አማርኛ' },
                { id: 'en', label: 'English' },
              ] as Array<{ id: Language; label: string }>
            ).map((lang) => {
              const active = settings.language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onUpdateSettings({ language: lang.id })}
                  className={`flex min-h-[46px] cursor-pointer items-center justify-center rounded-2xl border text-sm font-bold transition-colors ${
                    lang.id === 'am' ? 'font-geez' : ''
                  } ${
                    active
                      ? 'border-[#63422A] bg-[#63422A] text-[#FAF6F0] dark:border-[#9E714C] dark:bg-[#9E714C]'
                      : 'border-[#E3DDD2] bg-[#F3F0EA] text-[#4E463D] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#B5BFB8]'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#6A6258] dark:text-[#9CA69F]">
            {t.settings.appearanceTitle}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: t.settings.light, icon: Sun },
                { id: 'dark', label: t.settings.dark, icon: Moon },
                { id: 'system', label: t.settings.system, icon: Monitor },
              ] as Array<{ id: ThemePreference; label: string; icon: typeof Sun }>
            ).map(({ id, label, icon: Icon }) => {
              const active = settings.theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: id })}
                  className={`flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#63422A] bg-[#63422A] text-[#FAF6F0] dark:border-[#9E714C] dark:bg-[#9E714C]'
                      : 'border-[#E3DDD2] bg-[#F3F0EA] text-[#4E463D] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#B5BFB8]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="player-name-input"
            className="block text-xs font-bold uppercase tracking-wider text-[#6A6258] dark:text-[#9CA69F]"
          >
            {t.settings.displayNameLabel}
          </label>
          <input
            id="player-name-input"
            type="text"
            maxLength={24}
            value={settings.playerName}
            onChange={(e) => onUpdateSettings({ playerName: e.target.value })}
            placeholder="Explorer"
            className="h-11 w-full rounded-xl border border-[#D8D0C2] bg-[#F5F2EC] px-3.5 text-sm font-semibold text-[#2B2620] focus:border-[#6E4A30] focus:outline-none focus:ring-2 focus:ring-[#6E4A30]/20 dark:border-[#2C3631] dark:bg-[#121715] dark:text-[#EAE7E1]"
          />
        </div>
      </section>

      {/* Sound & Gameplay Toggles */}
      <section className="divide-y divide-[#ECE7DE] rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] px-5 dark:divide-[#242D29] dark:border-[#242D29] dark:bg-[#171E1B]">
        <div className="space-y-3 py-4">
          <ToggleRow
            label={t.settings.customSound}
            checked={settings.soundEnabled}
            onChange={(v) => onUpdateSettings({ soundEnabled: v })}
          />
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.soundVolume}
              disabled={!settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundVolume: Number(e.target.value) })}
              className="h-2 flex-1 cursor-pointer accent-[#63422A] dark:accent-[#D4A77E] disabled:opacity-40"
              aria-label={t.settings.volume}
            />
            <button
              type="button"
              onClick={handleTestSound}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#63422A] px-3 text-xs font-bold text-[#FAF6F0] hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>{t.settings.test}</span>
            </button>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs font-semibold text-[#6A6258] dark:text-[#9CA69F]">
              {t.settings.soundThemeLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'krar', label: t.settings.soundKrar },
                  { id: 'coffee', label: t.settings.soundCoffee },
                ] as Array<{ id: SoundTheme; label: string }>
              ).map((theme) => {
                const active = settings.soundTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ soundTheme: theme.id });
                      soundEngine.configure(true, settings.soundVolume, theme.id);
                      soundEngine.equationSolved();
                      soundEngine.configure(settings.soundEnabled, settings.soundVolume, theme.id);
                    }}
                    className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-[#63422A] bg-[#63422A] text-[#FAF6F0] dark:border-[#9E714C] dark:bg-[#9E714C]'
                        : 'border-[#E3DDD2] bg-[#F3F0EA] text-[#4E463D] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#B5BFB8]'
                    }`}
                  >
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="py-4">
          <ToggleRow
            label={t.settings.haptics}
            checked={settings.hapticsEnabled}
            onChange={(v) => onUpdateSettings({ hapticsEnabled: v })}
          />
        </div>

        <div className="py-4">
          <ToggleRow
            label={t.settings.arabicHelper}
            checked={settings.showArabicHelper}
            onChange={(v) => onUpdateSettings({ showArabicHelper: v })}
          />
        </div>

        <div className="py-4">
          <ToggleRow
            label={t.settings.autoCheck}
            checked={settings.autoCheckEquations}
            onChange={(v) => onUpdateSettings({ autoCheckEquations: v })}
          />
        </div>

        <div className="space-y-2.5 py-4">
          <p className="text-sm font-bold text-[#2B2620] dark:text-[#EAE7E1]">
            {t.settings.operatorsTitle}
          </p>
          <div className="grid grid-cols-4 gap-2">
            {(['+', '-', '×', '÷'] as MathOperator[]).map((op) => {
              const active = settings.allowedOperators.includes(op);
              return (
                <button
                  key={op}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const next = active
                      ? settings.allowedOperators.length > 1
                        ? settings.allowedOperators.filter((item) => item !== op)
                        : settings.allowedOperators
                      : [...settings.allowedOperators, op];
                    onUpdateSettings({ allowedOperators: next });
                    soundEngine.tap();
                  }}
                  className={`flex h-11 cursor-pointer items-center justify-center rounded-xl border text-lg font-extrabold transition-colors active:scale-95 ${
                    active
                      ? 'border-[#63422A] bg-[#63422A] text-[#FAF6F0] dark:border-[#9E714C] dark:bg-[#9E714C]'
                      : 'border-[#E3DDD2] bg-[#F3F0EA] text-[#7A7167] dark:border-[#27312C] dark:bg-[#1D2521] dark:text-[#86918B]'
                  }`}
                >
                  {op}
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-4">
          <ToggleRow
            label={t.settings.largeText}
            checked={settings.largeText}
            onChange={(v) => onUpdateSettings({ largeText: v })}
          />
        </div>

        <div className="py-4">
          <ToggleRow
            label={t.settings.highContrast}
            checked={settings.highContrast}
            onChange={(v) => onUpdateSettings({ highContrast: v })}
          />
        </div>

        <div className="py-4">
          <ToggleRow
            label={t.settings.homeCaption}
            checked={settings.showHomeCaption}
            onChange={(v) => onUpdateSettings({ showHomeCaption: v })}
          />
        </div>
      </section>

      {/* About the Game */}
      <button
        type="button"
        onClick={() => {
          soundEngine.tap();
          setShowAbout(true);
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-3xl border border-[#E3DDD2] bg-[#FAF8F4] px-5 py-4 text-left transition-colors hover:bg-[#F3EFE8] dark:border-[#242D29] dark:bg-[#171E1B] dark:hover:bg-[#1D2521]"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#63422A] text-[#FAF6F0] dark:bg-[#9E714C]">
            <Info className="h-4 w-4" />
          </span>
          <span className="text-sm font-bold text-[#2B2620] dark:text-[#EAE7E1]">
            {t.settings.aboutTitle}
          </span>
        </div>
        <ChevronRight className="h-4 w-4 text-[#857B70]" />
      </button>

      {/* Reset Data */}
      <section className="flex items-center justify-between gap-3 rounded-3xl border border-[#DEC9C5] bg-[#F6EEEC]/70 px-5 py-4 dark:border-[#4F3733] dark:bg-[#241B1A]/60">
        <span className="text-sm font-bold text-[#7A4640] dark:text-[#DFAF9E]">
          {t.settings.resetTitle}
        </span>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4B5AF] bg-[#FAF8F4] px-3.5 text-xs font-bold text-[#8A4A43] hover:bg-[#F2E5E2] dark:border-[#6B4843] dark:bg-[#2E201E] dark:text-[#E2B4AA]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.settings.resetButton}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAllProgress();
                setConfirmReset(false);
              }}
              className="h-10 cursor-pointer rounded-xl bg-[#A35E56] px-3.5 text-xs font-bold text-[#FAF6F0] hover:bg-[#8F5049]"
            >
              {t.settings.confirmReset}
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-10 cursor-pointer rounded-xl border border-[#DDD7CB] bg-white px-3 text-xs font-bold text-[#2B2620] dark:border-[#2C3631] dark:bg-[#1D2521] dark:text-[#EAE7E1]"
            >
              {t.settings.cancel}
            </button>
          </div>
        )}
      </section>

      {/* About Modal */}
      {showAbout && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setShowAbout(false)}
        >
          <div
            className="animate-pop-in relative w-full max-w-sm rounded-3xl bg-[#FAF8F4] p-6 text-center shadow-2xl dark:bg-[#171E1B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowAbout(false)}
              aria-label={t.settings.close}
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#6A6258] hover:bg-black/5 dark:text-[#9CA69F] dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={APP_ICON_URL}
              alt={t.brand}
              referrerPolicy="no-referrer"
              className="mx-auto mb-3 h-20 w-20 rounded-2xl border border-[#C6B39A]/50 object-cover shadow-md"
            />
            <h2
              className={`text-xl font-extrabold text-[#2B2620] dark:text-[#EAE7E1] ${
                settings.language === 'am' ? 'font-geez' : 'font-display'
              }`}
            >
              {t.brand}
            </h2>
            <p className="mt-1 text-xs font-semibold text-[#63422A] dark:text-[#DFC8A9]">
              {t.settings.aboutVersion} v1.0.0
            </p>
            <p className="mt-3 text-xs leading-relaxed text-[#62594F] dark:text-[#A6B0A9] sm:text-sm">
              {t.settings.aboutDesc}
            </p>

            {/* Simple How to Play card inside About */}
            <div className="mt-4 space-y-1.5 rounded-2xl border border-[#E6E0D6] bg-[#F3F0EA] p-3.5 text-left dark:border-[#27312C] dark:bg-[#1D2521]">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#63422A] dark:text-[#DFC8A9]">
                {t.settings.howToPlayTitle}
              </h3>
              <ul className="space-y-1 text-xs leading-snug text-[#554D44] dark:text-[#B5BFB8]">
                {t.settings.howToPlaySteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-0.5 font-geez font-bold text-[#63422A] dark:text-[#DFC8A9]">
                      •
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 text-xs font-semibold text-[#6A6258] dark:text-[#9CA69F]">
              {t.settings.aboutCreator}
            </p>

            <button
              type="button"
              onClick={() => setShowAbout(false)}
              className="mt-5 min-h-[44px] w-full cursor-pointer rounded-2xl bg-[#63422A] px-5 py-2.5 text-sm font-bold text-[#FAF6F0] transition-colors hover:bg-[#503421] dark:bg-[#9E714C] dark:hover:bg-[#B08059]"
            >
              {t.settings.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface ToggleRowProps {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ label, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm font-bold text-[#2B2620] dark:text-[#EAE7E1]">{label}</p>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
          checked ? 'bg-[#63422A] dark:bg-[#A87B54]' : 'bg-[#D1CBC0] dark:bg-[#2F3934]'
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
