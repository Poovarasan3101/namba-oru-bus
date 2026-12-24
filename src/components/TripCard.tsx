import { ArrowRight, Bus, ChevronRight, Clock } from 'lucide-react';
import type { Language, SearchMatch } from '../types';
import type { Translations } from '../lib/i18n';
import { formatCountdown, formatDuration, formatTime12 } from '../lib/time';

interface TripCardProps {
  match: SearchMatch;
  lang: Language;
  t: Translations;
  onSelect: (match: SearchMatch) => void;
  muted?: boolean;
}

export function TripCard({ match, lang, t, onSelect, muted = false }: TripCardProps) {
  const { trip, boardingStop, alightingStop, durationMinutes, isNextBus, isUpcoming, minutesUntil } = match;
  const boardingTime12 = formatTime12(boardingStop.estimated_time);
  const alightingTime12 = formatTime12(alightingStop.estimated_time);
  const hasRouteNum = Boolean(trip.route_number && trip.route_number.trim());

  return (
    <button
      type="button"
      onClick={() => onSelect(match)}
      className={`group w-full rounded-2xl border p-4 text-left transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
        isNextBus
          ? 'border-brand-500/60 bg-white shadow-md ring-1 ring-brand-500/20 hover:shadow-lg'
          : muted
          ? 'border-slate-200/80 bg-white/75 opacity-80 hover:opacity-100 hover:bg-white'
          : 'border-slate-200 bg-white shadow-sm hover:border-transit-500/40 hover:shadow-md'
      }`}
    >
      {/* Top row: Operator, Route number, status pill */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
              isNextBus
                ? 'bg-transit-900 text-white'
                : 'bg-transit-50 text-transit-800 border border-transit-100'
            }`}
          >
            <Bus className="h-3.5 w-3.5" />
            {trip.operator}
          </span>

          {hasRouteNum && (
            <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
              {t.routeLabel} {trip.route_number}
            </span>
          )}
        </div>

        {isNextBus ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            <Clock className="h-3 w-3" />
            {t.nextBus} · {formatCountdown(minutesUntil, lang)}
          </span>
        ) : isUpcoming ? (
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-transit-700">
            {formatCountdown(minutesUntil, lang)}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
            {t.earlierTrips}
          </span>
        )}
      </div>

      {/* Middle row: Boarding time -> Destination time */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xl font-extrabold tracking-tight sm:text-2xl ${isNextBus ? 'text-transit-900' : 'text-slate-900'}`}>
              {boardingTime12}
            </span>
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200/70">
              {t.estimatedShort}
            </span>
          </div>
          <div className="mt-0.5 truncate text-xs font-medium text-slate-600">{boardingStop.stop_name}</div>
        </div>

        <div className="flex flex-col items-center px-1 text-slate-400">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-transit-600" />
            <span className="h-[2px] w-7 rounded bg-slate-300 sm:w-10" />
            <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <span className="mt-1 text-[10px] font-semibold text-slate-500">
            {formatDuration(durationMinutes, lang)}
          </span>
        </div>

        <div className="text-right">
          <div className="flex items-baseline justify-end gap-1.5">
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200/70">
              {t.estimatedShort}
            </span>
            <span className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              {alightingTime12}
            </span>
          </div>
          <div className="mt-0.5 truncate text-xs font-medium text-slate-600">{alightingStop.stop_name}</div>
        </div>
      </div>

      {/* Bottom meta row */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-500">
        <span>
          {trip.origin} → {trip.destination} · {trip.stops.length} {t.stopsCount}
        </span>
        <span className="inline-flex items-center gap-0.5 font-semibold text-transit-700 group-hover:translate-x-0.5 transition">
          {t.tapForTimeline}
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}
