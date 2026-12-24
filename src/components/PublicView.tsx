import { useMemo, useState, useEffect } from 'react';
import {
  ArrowUpDown,
  AlertCircle,
  Clock,
  Database,
  RefreshCw,
  Search,
  MapPin,
} from 'lucide-react';
import type { Language, SearchMatch, TripRecord } from '../types';
import type { Translations } from '../lib/i18n';
import { getAllStopNames, searchTrips } from '../lib/search';
import { TripCard } from './TripCard';
import { TripTimelineModal } from './TripTimelineModal';

interface PublicViewProps {
  trips: TripRecord[];
  lang: Language;
  t: Translations;
  nowTotalMinutes: number;
  nowTime12: string;
  isConfigured: boolean;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function PublicView({
  trips,
  lang,
  t,
  nowTotalMinutes,
  nowTime12,
  isConfigured,
  loading,
  error,
  onRetry,
}: PublicViewProps) {
  const stopOptions = useMemo(() => getAllStopNames(trips), [trips]);
  const [fromStop, setFromStop] = useState<string>('');
  const [toStop, setToStop] = useState<string>('');
  const [selectedMatch, setSelectedMatch] = useState<SearchMatch | null>(null);

  // Initialize defaults cleanly once stops load (prefer Salem -> Attur if present)
  useEffect(() => {
    if (stopOptions.length === 0) return;
    setFromStop((prev) => {
      if (prev && stopOptions.some((s) => s.toLowerCase() === prev.toLowerCase())) return prev;
      const salem = stopOptions.find((s) => s.toLowerCase() === 'salem');
      return salem ?? stopOptions[0];
    });
    setToStop((prev) => {
      if (prev && stopOptions.some((s) => s.toLowerCase() === prev.toLowerCase())) return prev;
      const attur = stopOptions.find((s) => s.toLowerCase() === 'attur');
      if (attur) return attur;
      return stopOptions[stopOptions.length - 1] ?? '';
    });
  }, [stopOptions]);

  const sameStop =
    Boolean(fromStop) && Boolean(toStop) && fromStop.trim().toLowerCase() === toStop.trim().toLowerCase();

  const matches = useMemo(
    () => searchTrips(trips, fromStop, toStop, nowTotalMinutes),
    [trips, fromStop, toStop, nowTotalMinutes]
  );

  const nextMatch = matches.find((m) => m.isNextBus) ?? null;
  const laterUpcoming = matches.filter((m) => m.isUpcoming && !m.isNextBus);
  const earlierMatches = matches.filter((m) => !m.isUpcoming);

  const handleSwap = () => {
    setFromStop(toStop);
    setToStop(fromStop);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-5">
      {/* Configuration banner if Supabase env not yet wired */}
      {!isConfigured && (
        <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 shadow-sm">
          <div className="flex items-start gap-2.5">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <div className="font-bold">{t.previewModeBannerTitle}</div>
              <p className="mt-0.5 leading-relaxed text-amber-900/90">{t.previewModeBannerBody}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search Card */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-transit-900 sm:text-base">
              {t.appName} — {t.tagline}
            </h1>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-transit-700">
              <Search className="h-3.5 w-3.5" />
              <span>{t.directionOnlyNote}</span>
            </div>
          </div>
          {isConfigured && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-transit-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t.liveDbConnected}
            </span>
          )}
        </div>

        <div className="relative grid gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          {/* From */}
          <label className="block">
            <span className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-transit-700" />
              {t.fromLabel}
            </span>
            <select
              value={fromStop}
              onChange={(e) => setFromStop(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-base font-bold text-slate-900 outline-none transition focus:border-transit-600 focus:bg-white focus:ring-2 focus:ring-transit-500/20"
            >
              <option value="">{t.selectStop}</option>
              {stopOptions.map((stop) => (
                <option key={stop} value={stop}>
                  {stop}
                </option>
              ))}
            </select>
          </label>

          {/* Swap button */}
          <div className="flex justify-center sm:pb-1">
            <button
              type="button"
              onClick={handleSwap}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200 active:scale-95 sm:h-11 sm:w-11 sm:justify-center sm:p-0"
              title={t.swapStops}
              aria-label={t.swapStops}
            >
              <ArrowUpDown className="h-4 w-4" />
              <span className="sm:hidden">{t.swapStops}</span>
            </button>
          </div>

          {/* To */}
          <label className="block">
            <span className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-brand-600" />
              {t.toLabel}
            </span>
            <select
              value={toStop}
              onChange={(e) => setToStop(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-3 text-base font-bold text-slate-900 outline-none transition focus:border-transit-600 focus:bg-white focus:ring-2 focus:ring-transit-500/20"
            >
              <option value="">{t.selectStop}</option>
              {stopOptions.map((stop) => (
                <option key={stop} value={stop}>
                  {stop}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            {t.allTimesEstimated}
          </span>
          <span className="font-semibold text-slate-700">
            {nowTime12} {t.indiaTimeLabel}
          </span>
        </div>
      </section>

      {/* Error state */}
      {error && (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div className="flex-1">
              <div className="font-bold">{t.dbErrorTitle}</div>
              <p className="mt-1 text-xs text-red-800">{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t.retry}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="mt-8 flex flex-col items-center justify-center gap-3 py-10 text-slate-500">
          <RefreshCw className="h-6 w-6 animate-spin text-transit-700" />
          <p className="text-sm font-medium">{t.loading}</p>
        </div>
      )}

      {/* Results */}
      {!loading && !error && (
        <div className="mt-6 space-y-6">
          {sameStop ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-sm font-semibold text-amber-900">
              {t.sameStopError}
            </div>
          ) : !fromStop || !toStop ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              {t.searchHint}
            </div>
          ) : matches.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{t.noDirectBuses}</h3>
              <p className="mt-1 text-sm text-slate-500">{t.noDirectBusesDetail}</p>
              <button
                type="button"
                onClick={handleSwap}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-transit-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-transit-800"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {t.swapStops}: {toStop} → {fromStop}
              </button>
            </div>
          ) : (
            <>
              {/* Summary header */}
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold text-slate-800">
                  {fromStop} → {toStop}
                </h2>
                <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  {matches.length} {t.tripsFound}
                </span>
              </div>

              {/* Next bus highlighted */}
              {nextMatch ? (
                <section className="space-y-2.5">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                    {t.nextBus}
                  </div>
                  <TripCard match={nextMatch} lang={lang} t={t} onSelect={setSelectedMatch} />
                </section>
              ) : (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
                  {t.noMoreToday}
                </div>
              )}

              {/* Later today */}
              {laterUpcoming.length > 0 && (
                <section className="space-y-2.5">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-transit-800">
                    {t.upcomingTrips} ({laterUpcoming.length})
                  </div>
                  <div className="space-y-3">
                    {laterUpcoming.map((match) => (
                      <TripCard key={match.trip.id} match={match} lang={lang} t={t} onSelect={setSelectedMatch} />
                    ))}
                  </div>
                </section>
              )}

              {/* Earlier today */}
              {earlierMatches.length > 0 && (
                <section className="space-y-2.5">
                  <div className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {t.earlierTrips} ({earlierMatches.length})
                  </div>
                  <div className="space-y-3">
                    {earlierMatches.map((match) => (
                      <TripCard
                        key={match.trip.id}
                        match={match}
                        lang={lang}
                        t={t}
                        onSelect={setSelectedMatch}
                        muted
                      />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {/* Trip Timeline Modal */}
      <TripTimelineModal
        match={selectedMatch}
        lang={lang}
        t={t}
        onClose={() => setSelectedMatch(null)}
      />
    </main>
  );
}
