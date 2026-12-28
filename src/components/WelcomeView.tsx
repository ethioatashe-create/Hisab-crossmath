import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import { APP_ICON_URL } from '../constants/assets';

interface WelcomeViewProps {
  language: Language;
  onEnter: () => void;
}

const SPLASH_DURATION_MS = 5000;
const APP_VERSION = 'v1.0.0';

export function WelcomeView({ language, onEnter }: WelcomeViewProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [progressStarted, setProgressStarted] = useState(false);
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setProgressStarted(true));
    const timer = window.setTimeout(() => onEnterRef.current(), SPLASH_DURATION_MS);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  const handleSkip = () => {
    onEnterRef.current();
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={language === 'am' ? 'ለመጀመር ይንኩ' : 'Tap to enter'}
      onClick={handleSkip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSkip();
        }
      }}
      className="relative flex h-dvh w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-[#E9E0D1] px-6 py-10 text-center text-[#2A2018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6E4A30]"
    >
      {/* Calm linen, pale sage, and warm clay radial wash */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,252,245,0.88),rgba(198,211,200,0.42)_44%,rgba(212,197,174,0.58)_72%,rgba(192,174,149,0.72)_100%)]"
        aria-hidden="true"
      />

      {/* Top tibeb subtle accent line */}
      <div
        className="tibeb-hairline relative z-10 w-28 rounded-full opacity-90"
        aria-hidden="true"
      />

      {/* Centerpiece Emblem & Title */}
      <div className="animate-pop-in relative z-10 flex w-full max-w-sm flex-col items-center gap-6">
        <div className="relative">
          <div
            className="absolute -inset-5 rounded-[2.75rem] bg-[#B89266]/26 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative h-52 w-52 overflow-hidden rounded-[2.25rem] border border-[#B5A38A]/85 bg-[#E1D7C6] shadow-[0_18px_42px_rgba(68,50,34,0.22),inset_0_1px_0_rgba(255,255,255,0.78)] sm:h-64 sm:w-64">
            {!imgFailed ? (
              <img
                src={APP_ICON_URL}
                alt="የግእዝ ሂሳብ ጫወታ emblem"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EDE4D6] to-[#D4C4AC]">
                <span className="font-geez text-6xl font-extrabold text-[#5A3A24]">፩</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <h1
            className={`text-3xl font-extrabold tracking-tight text-[#251C14] sm:text-4xl ${
              language === 'am' ? 'font-geez' : 'font-display'
            }`}
          >
            የግእዝ ሂሳብ ጫወታ
          </h1>
          <p className="font-display text-sm font-semibold tracking-wide text-[#513F30]">
            Geez Crossmath
          </p>
        </div>

        {/* Calm 5-second auto-advance progress bar */}
        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-[#2A2018]/16">
          <div
            className={`h-full origin-left rounded-full bg-gradient-to-r from-[#527361] via-[#A67F4A] to-[#8C584A] transition-transform duration-[5000ms] ease-linear ${
              progressStarted ? 'scale-x-100' : 'scale-x-0'
            }`}
          />
        </div>
      </div>

      {/* Footer Credits & Version */}
      <footer className="relative z-10 flex flex-col items-center gap-1 text-[#423326]">
        <p className="font-display text-xs font-semibold tracking-wider uppercase text-[#3A2B1F]">
          By Frezer Asfaw
        </p>
        <p className="text-[11px] font-medium tabular-nums text-[#5A493A]">
          {APP_VERSION}
        </p>
        <p className="mt-1 text-[11px] font-medium text-[#625041]">
          {language === 'am' ? 'ለመጀመር ይንኩ' : 'Tap anywhere to skip'}
        </p>
      </footer>
    </div>
  );
}
