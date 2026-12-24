import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { RouteRecord, TripRecord } from '../types';
import type { Translations } from '../lib/i18n';
import type { SaveTripPayload } from '../lib/db';
import { findOutOfOrderStops, formatTime12, normalizeTime24 } from '../lib/time';

interface EditableStop {
  localId: string;
  stop_name: string;
  estimated_time: string;
  latitude: number | null;
  longitude: number | null;
  stop_code: string | null;
}

interface TripEditorModalProps {
  trip: TripRecord | null;
  routes: RouteRecord[];
  allTrips: TripRecord[];
  open: boolean;
  t: Translations;
  onClose: () => void;
  onSave: (payload: SaveTripPayload) => Promise<void>;
  onNotify: (message: string) => void;
}

let localCounter = 0;
function nextLocalId() {
  localCounter += 1;
  return `stop-${Date.now()}-${localCounter}`;
}

export function TripEditorModal({
  trip,
  routes,
  allTrips,
  open,
  t,
  onClose,
  onSave,
  onNotify,
}: TripEditorModalProps) {
  const [routeId, setRouteId] = useState<string>('');
  const [operator, setOperator] = useState('');
  const [routeNumber, setRouteNumber] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [verifiedDate, setVerifiedDate] = useState('');
  const [stops, setStops] = useState<EditableStop[]>([]);
  const [copySourceId, setCopySourceId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (trip) {
      setRouteId(trip.route_id ?? '');
      setOperator(trip.operator);
      setRouteNumber(trip.route_number ?? '');
      setOrigin(trip.origin);
      setDestination(trip.destination);
      setDepartureTime(normalizeTime24(trip.departure_time));
      setArrivalTime(normalizeTime24(trip.arrival_time));
      setVerifiedDate(trip.last_verified_date ?? '');
      const sorted = [...trip.stops].sort((a, b) => a.stop_order - b.stop_order);
      setStops(
        sorted.map((s) => ({
          localId: s.id || nextLocalId(),
          stop_name: s.stop_name,
          estimated_time: normalizeTime24(s.estimated_time),
          latitude: s.latitude ?? null,
          longitude: s.longitude ?? null,
          stop_code: s.stop_code ?? null,
        }))
      );
    } else {
      setRouteId('');
      setOperator('');
      setRouteNumber('');
      setOrigin('');
      setDestination('');
      setDepartureTime('');
      setArrivalTime('');
      setVerifiedDate('');
      setStops([
        { localId: nextLocalId(), stop_name: '', estimated_time: '', latitude: null, longitude: null, stop_code: null },
        { localId: nextLocalId(), stop_name: '', estimated_time: '', latitude: null, longitude: null, stop_code: null },
      ]);
    }
    setCopySourceId('');
    setError(null);
  }, [trip, open]);

  const copyCandidates = useMemo(
    () => allTrips.filter((item) => item.id !== trip?.id && item.stops.length > 0),
    [allTrips, trip]
  );

  // Detect out-of-order stop times strictly in travel sequence
  const warnings = useMemo(
    () => findOutOfOrderStops(stops, departureTime, arrivalTime),
    [stops, departureTime, arrivalTime]
  );

  const warningIndexes = useMemo(() => new Set(warnings.map((w) => w.index)), [warnings]);

  if (!open) return null;

  const handleRouteSelect = (selectedId: string) => {
    setRouteId(selectedId);
    const match = routes.find((r) => r.id === selectedId);
    if (match) {
      if (!operator) setOperator(match.operator);
      if (!routeNumber && match.route_number) setRouteNumber(match.route_number);
      if (!origin) setOrigin(match.origin);
      if (!destination) setDestination(match.destination);
    }
  };

  const handleCopyStops = () => {
    const source = copyCandidates.find((c) => c.id === copySourceId);
    if (!source) return;
    const copied = [...source.stops]
      .sort((a, b) => a.stop_order - b.stop_order)
      .map((s) => ({
        localId: nextLocalId(),
        stop_name: s.stop_name,
        estimated_time: normalizeTime24(s.estimated_time),
        latitude: s.latitude ?? null,
        longitude: s.longitude ?? null,
        stop_code: s.stop_code ?? null,
      }));
    setStops(copied);
    if (!origin) setOrigin(source.origin);
    if (!destination) setDestination(source.destination);
    onNotify(t.copiedStopsToast);
  };

  const updateStop = (index: number, patch: Partial<EditableStop>) => {
    setStops((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  const moveStop = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= stops.length) return;
    setStops((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const addStop = () => {
    setStops((prev) => [
      ...prev,
      { localId: nextLocalId(), stop_name: '', estimated_time: '', latitude: null, longitude: null, stop_code: null },
    ]);
  };

  const removeStop = (index: number) => {
    setStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operator.trim() || !origin.trim() || !destination.trim() || !departureTime || !arrivalTime) {
      setError('Operator, From, To, Departure, and Arrival are required.');
      return;
    }

    const cleanStops = stops
      .map((s) => ({
        stop_name: s.stop_name.trim(),
        estimated_time: normalizeTime24(s.estimated_time),
        latitude: s.latitude,
        longitude: s.longitude,
        stop_code: s.stop_code,
      }))
      .filter((s) => s.stop_name.length > 0 && s.estimated_time.length > 0);

    if (cleanStops.length < 2) {
      setError('Please enter at least 2 stops with both a name and estimated 24-hour time.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: trip?.id,
        route_id: routeId || null,
        operator,
        route_number: routeNumber.trim() || null,
        origin,
        destination,
        departure_time: departureTime,
        arrival_time: arrivalTime,
        last_verified_date: verifiedDate || null,
        stops: cleanStops,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save trip.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-transit-900 px-5 py-4 text-white">
          <div>
            <h2 className="text-base font-extrabold">{trip ? t.editTrip : t.addTrip}</h2>
            <p className="text-[11px] text-emerald-200">{t.timeStoredNote}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-1.5 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="space-y-5 overflow-y-auto p-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
              {error}
            </div>
          )}

          {/* Core fields */}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.linkedRouteLabel}</span>
              <select
                value={routeId}
                onChange={(e) => handleRouteSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              >
                <option value="">{t.noneOption}</option>
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.operator}
                    {r.route_number ? ` ${r.route_number}` : ''} — {r.origin} → {r.destination}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.operatorLabel} *</span>
              <input
                type="text"
                required
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                placeholder="e.g. TNSTC, Sri Saratha"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.routeNumberLabel}</span>
              <input
                type="text"
                value={routeNumber}
                onChange={(e) => setRouteNumber(e.target.value)}
                placeholder={t.routeNumberHint}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.originLabel} *</span>
              <input
                type="text"
                required
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. Salem"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.destinationLabel} *</span>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Attur"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.departureTime24} *</span>
              <input
                type="time"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
              {departureTime && (
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  Public: {formatTime12(departureTime)} ({t.estimatedShort})
                </span>
              )}
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.arrivalTime24} *</span>
              <input
                type="time"
                required
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
              {arrivalTime && (
                <span className="mt-0.5 block text-[11px] text-slate-500">
                  Public: {formatTime12(arrivalTime)} ({t.estimatedShort})
                </span>
              )}
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.verifiedDateLabel}</span>
              <input
                type="date"
                value={verifiedDate}
                onChange={(e) => setVerifiedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20 sm:max-w-xs"
              />
            </label>
          </div>

          {/* Copy stop list helper */}
          {copyCandidates.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Copy className="h-3.5 w-3.5 text-transit-700" />
                {t.copyStopsFrom}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  value={copySourceId}
                  onChange={(e) => setCopySourceId(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-transit-600"
                >
                  <option value="">Select trip…</option>
                  {copyCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.operator}
                      {c.route_number ? ` ${c.route_number}` : ''} · {c.origin} → {c.destination} ({c.departure_time}) · {c.stops.length} stops
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!copySourceId}
                  onClick={handleCopyStops}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-transit-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-transit-800 disabled:opacity-40"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {t.copyStopsButton}
                </button>
              </div>
            </div>
          )}

          {/* Out-of-order warnings */}
          {warnings.length > 0 && (
            <div className="rounded-2xl border border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                {t.outOfOrderWarning} ({warnings.length})
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-amber-900">
                {warnings.map((w, idx) => (
                  <li key={idx}>
                    <strong>{w.stopName}</strong> ({w.currentTime}) is earlier than {w.previousLabel} ({w.previousTime}).
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Ordered stops editor */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                {t.stopsSectionTitle} ({stops.length})
              </h3>
              <button
                type="button"
                onClick={addStop}
                className="inline-flex items-center gap-1 rounded-lg bg-transit-50 px-2.5 py-1.5 text-xs font-bold text-transit-800 border border-transit-200 hover:bg-transit-100"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.addStop}
              </button>
            </div>

            <div className="space-y-2">
              {stops.map((stop, idx) => {
                const isBad = warningIndexes.has(idx);
                return (
                  <div
                    key={stop.localId}
                    className={`flex flex-col gap-2 rounded-xl border p-2.5 sm:flex-row sm:items-center ${
                      isBad
                        ? 'border-amber-400 bg-amber-50'
                        : 'border-slate-200 bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-extrabold text-slate-700">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={stop.stop_name}
                        onChange={(e) => updateStop(idx, { stop_name: e.target.value })}
                        placeholder={t.stopNamePlaceholder}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-transit-600"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 pl-8 sm:pl-0">
                      <input
                        type="time"
                        value={stop.estimated_time}
                        onChange={(e) => updateStop(idx, { estimated_time: e.target.value })}
                        aria-label={t.stopTime24Label}
                        className={`w-[122px] rounded-lg border px-2.5 py-2 text-sm font-mono outline-none ${
                          isBad
                            ? 'border-amber-500 bg-white text-amber-900'
                            : 'border-slate-300 bg-white focus:border-transit-600'
                        }`}
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveStop(idx, -1)}
                        title={t.moveUp}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === stops.length - 1}
                        onClick={() => moveStop(idx, 1)}
                        title={t.moveDown}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStop(idx)}
                        title={t.removeStop}
                        className="rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-xl bg-transit-900 py-2.5 text-sm font-bold text-white hover:bg-transit-800 disabled:opacity-60"
          >
            {saving ? t.saving : t.saveChanges}
          </button>
        </div>
      </form>
    </div>
  );
}
