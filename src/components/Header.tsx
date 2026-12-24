import { Bus, ShieldCheck, ArrowLeft, Clock } from 'lucide-react';
import type { Language } from '../types';
import type { Translations } from '../lib/i18n';

interface HeaderProps {
  lang: Language;
  t: Translations;
  nowTime12: string;
  view: 'public' | 'admin';
  onToggleLang: () => void;
  onSwitchView: (view: 'public' | 'admin') => void;
}

export function Header({
  lang,
  t,
  nowTime12,
  view,
  onToggleLang,
  onSwitchView,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-transit-900 text-white shadow-md">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3">
        <button
          type="button"
          onClick={() => onSwitchView('public')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm">
            <Bus className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className={`text-base font-extrabold tracking-tight sm:text-lg ${lang === 'ta' ? 'tamil-text' : ''}`}>
              {t.appName}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-200/90">
              <span>{t.tagline}</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                <Clock className="h-3 w-3" />
                {nowTime12} {t.indiaTimeLabel}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 active:scale-95"
            aria-label="Switch language"
          >
            <span className={lang === 'en' ? 'text-brand-200 font-bold' : 'text-white/60'}>EN</span>
            <span className="text-white/40">/</span>
            <span className={`tamil-text ${lang === 'ta' ? 'text-brand-200 font-bold' : 'text-white/60'}`}>தமிழ்</span>
          </button>

          {view === 'public' ? (
            <button
              type="button"
              onClick={() => onSwitchView('admin')}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-100 transition hover:bg-white/20 active:scale-95"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t.adminPortal}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSwitchView('public')}
              className="flex items-center gap-1.5 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 active:scale-95"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.publicView}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile live IST clock strip */}
      <div className="flex items-center justify-between border-t border-white/10 bg-transit-800/80 px-4 py-1 text-[11px] font-medium text-emerald-100/90 sm:hidden">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3 text-brand-300" />
          {nowTime12} {t.indiaTimeLabel}
        </span>
        <span>{t.estimatedBadge}</span>
      </div>
    </header>
  );
}
