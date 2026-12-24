import { useEffect } from 'react';
import { X, Bus, CalendarCheck, Clock, MapPin } from 'lucide-react';
import type { Language, SearchMatch } from '../types';
import type { Translations } from '../lib/i18n';
import { formatDuration, formatTime12, formatVerifiedDate } from '../lib/time';

interface TripTimelineModalProps {
  match: SearchMatch | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
}

export function TripTimelineModal({ match, lang, t, onClose }: TripTimelineModalProps) {
  useEffect(() => {
    if (!match) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [match, onClose]);

  if (!match) return null;

  const { trip, boardingStop, alightingStop, durationMinutes } = match;
  const stops = [...trip.stops].sort((a, b) => a.stop_order - b.stop_order);
  const boardingOrder = boardingStop.stop_order;
  const alightingOrder = alightingStop.stop_order;
  const hasRouteNum = Boolean(trip.route_number && trip.route_number.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.timelineTitle}
    >
      <div
        className="animate-sheet flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet header */}
        <div className="bg-transit-900 px-5 pb-4 pt-4 text-white">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25 sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-2.5 py-1 text-xs font-bold text-white">
                  <Bus className="h-3.5 w-3.5" />
                  {trip.operator}
                </span>
                {hasRouteNum && (
                  <span className="inline-flex items-center rounded-lg bg-white/15 px-2 py-1 text-xs font-semibold text-white">
                    {t.routeLabel} {trip.route_number}
                  </span>
                )}
              </div>
              <h2 className="mt-2.5 text-lg font-extrabold tracking-tight">
                {trip.origin} → {trip.destination}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-100/90">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brand-300" />
                  {t.duration}: {formatDuration(durationMinutes, lang)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarCheck className="h-3.5 w-3.5 text-emerald-300" />
                  {t.lastVerified}: {formatVerifiedDate(trip.last_verified_date, lang)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Estimated banner */}
        <div className="border-b border-amber-200/70 bg-amber-50 px-5 py-2 text-xs font-medium text-amber-900">
          {t.allTimesEstimated}
        </div>

        {/* Scrollable timeline */}
        <div className="overflow-y-auto px-5 py-5">
          <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            {t.timelineTitle} ({stops.length} {t.stopsCount})
          </div>

          <ol className="relative space-y-0">
            {stops.map((stop, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === stops.length - 1;
              const isBoarding = stop.stop_order === boardingOrder;
              const isAlighting = stop.stop_order === alightingOrder;
              const inSegment = stop.stop_order >= boardingOrder && stop.stop_order <= alightingOrder;
              const isHighlighted = isBoarding || isAlighting;

              return (
                <li key={stop.id ?? `${idx}-${stop.stop_name}`} className="relative flex gap-4 pb-6 last:pb-1">
                  {/* Connecting line */}
                  {!isLast && (
                    <span
                      className={`absolute left-[11px] top-6 bottom-0 w-[3px] rounded-full ${
                        stop.stop_order >= boardingOrder && stop.stop_order < alightingOrder
                          ? 'bg-transit-600'
                          : 'bg-slate-200'
                      }`}
                    />
                  )}

                  {/* Node dot */}
                  <div className="relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center">
                    {isHighlighted ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-white shadow-sm ring-4 ring-brand-100">
                        <MapPin className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <span
                        className={`h-3.5 w-3.5 rounded-full border-2 ${
                          inSegment
                            ? 'border-transit-700 bg-transit-100'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                    )}
                  </div>

                  {/* Stop info */}
                  <div
                    className={`flex flex-1 items-start justify-between gap-3 rounded-xl px-3 py-2 -mt-1.5 ${
                      isHighlighted
                        ? 'bg-brand-50/70 border border-brand-200/80'
                        : 'bg-transparent'
                    }`}
                  >
                    <div>
                      <div className={`text-sm ${isHighlighted || isFirst || isLast ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                        {stop.stop_name}
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {isFirst && (
                          <span className="rounded bg-transit-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-transit-800">
                            {t.departure}
                          </span>
                        )}
                        {isLast && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                            {t.arrival}
                          </span>
                        )}
                        {isBoarding && !isFirst && (
                          <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-800">
                            {t.fromLabel}
                          </span>
                        )}
                        {isAlighting && !isLast && (
                          <span className="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand-800">
                            {t.toLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className={`text-sm font-extrabold tabular-nums ${isHighlighted ? 'text-brand-800' : 'text-slate-900'}`}>
                        {formatTime12(stop.estimated_time)}
                      </div>
                      <div className="text-[10px] font-medium text-amber-700">{t.estimatedShort}</div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Footer button */}
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-transit-900 py-2.5 text-sm font-bold text-white transition hover:bg-transit-800 active:scale-[0.99]"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
