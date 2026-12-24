import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { RouteRecord } from '../types';
import type { Translations } from '../lib/i18n';
import type { SaveRoutePayload } from '../lib/db';

interface RouteEditorModalProps {
  route: RouteRecord | null;
  open: boolean;
  t: Translations;
  onClose: () => void;
  onSave: (payload: SaveRoutePayload) => Promise<void>;
}

export function RouteEditorModal({ route, open, t, onClose, onSave }: RouteEditorModalProps) {
  const [operator, setOperator] = useState('');
  const [routeNumber, setRouteNumber] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [directionLabel, setDirectionLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setOperator(route?.operator ?? '');
    setRouteNumber(route?.route_number ?? '');
    setOrigin(route?.origin ?? '');
    setDestination(route?.destination ?? '');
    setDirectionLabel(route?.direction_label ?? '');
    setNotes(route?.notes ?? '');
    setError(null);
  }, [route, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!operator.trim() || !origin.trim() || !destination.trim()) {
      setError('Operator, From, and To are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        id: route?.id,
        operator,
        route_number: routeNumber.trim() || null,
        origin,
        destination,
        direction_label: directionLabel.trim() || null,
        notes: notes.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save route.');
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
        className="animate-sheet flex w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between bg-transit-900 px-5 py-4 text-white">
          <h2 className="text-base font-extrabold">{route ? t.editRoute : t.addRoute}</h2>
          <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-1.5 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.operatorLabel} *</span>
              <input
                type="text"
                required
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                placeholder="e.g. TNSTC"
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
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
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
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-slate-700">Direction (optional)</span>
            <input
              type="text"
              value={directionLabel}
              onChange={(e) => setDirectionLabel(e.target.value)}
              placeholder="outbound / return"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-slate-700">Notes (optional)</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
            />
          </label>
        </div>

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
