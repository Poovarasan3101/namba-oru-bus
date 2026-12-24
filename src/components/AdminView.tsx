import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Database,
  Edit3,
  Lock,
  LogOut,
  Plus,
  Route,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import type { Language, RouteRecord, TripRecord } from '../types';
import type { Translations } from '../lib/i18n';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  checkIsAdmin,
  deleteRoute,
  deleteTrip,
  saveRoute,
  saveTrip,
  type SaveRoutePayload,
  type SaveTripPayload,
} from '../lib/db';
import { findOutOfOrderStops, formatTime12, formatVerifiedDate } from '../lib/time';
import { TripEditorModal } from './TripEditorModal';
import { RouteEditorModal } from './RouteEditorModal';

interface AdminViewProps {
  routes: RouteRecord[];
  trips: TripRecord[];
  lang: Language;
  t: Translations;
  onDataChanged: () => Promise<void>;
}

export function AdminView({ routes, trips, lang, t, onDataChanged }: AdminViewProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Tabs & modals
  const [tab, setTab] = useState<'trips' | 'routes'>('trips');
  const [tripModalOpen, setTripModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<TripRecord | null>(null);
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    const syncAuth = async (nextSession: Session | null) => {
      if (!mounted) return;
      setSession(nextSession);
      if (nextSession) {
        const ok = await checkIsAdmin();
        if (mounted) setIsAdmin(ok);
      } else {
        setIsAdmin(null);
      }
      if (mounted) setAuthLoading(false);
    };

    void supabase.auth.getSession().then(({ data }) => syncAuth(data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void syncAuth(nextSession);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoginBusy(true);
    setLoginError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoginBusy(false);
    if (error) {
      setLoginError(error.message);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const handleSaveTrip = async (payload: SaveTripPayload) => {
    await saveTrip(payload);
    await onDataChanged();
    showToast(t.savedToast);
  };

  const handleDeleteTrip = async (trip: TripRecord) => {
    if (!window.confirm(t.confirmDeleteTrip)) return;
    setActionError(null);
    try {
      await deleteTrip(trip.id);
      await onDataChanged();
      showToast(t.deletedToast);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleSaveRoute = async (payload: SaveRoutePayload) => {
    await saveRoute(payload);
    await onDataChanged();
    showToast(t.savedToast);
  };

  const handleDeleteRoute = async (route: RouteRecord) => {
    if (!window.confirm(t.confirmDeleteRoute)) return;
    setActionError(null);
    try {
      await deleteRoute(route.id);
      await onDataChanged();
      showToast(t.deletedToast);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  // Supabase not yet configured
  if (!isSupabaseConfigured) {
    return (
      <main className="mx-auto max-w-xl px-4 py-10">
        <div className="rounded-3xl border border-amber-300 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Database className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">{t.adminTitle}</h1>
          <p className="mt-2 text-sm text-slate-600">{t.adminNeedsSupabase}</p>
          <div className="mt-4 rounded-xl bg-slate-900 p-4 text-left font-mono text-xs text-emerald-300">
            <div>1. Create a Supabase project</div>
            <div>2. Run supabase/schema.sql &amp; supabase/seed.sql</div>
            <div>3. Add your Auth user UUID to public.admin_users</div>
            <div>4. Copy .env.example → .env and set URL + ANON key</div>
          </div>
        </div>
      </main>
    );
  }

  if (authLoading) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-slate-500">
        {t.loading}
      </main>
    );
  }

  // Not signed in — show secure server-backed login form
  if (!session) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <form
          onSubmit={handleLogin}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-transit-900 text-white shadow-sm">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">{t.adminTitle}</h1>
            <p className="mt-1 text-xs text-slate-500">{t.adminSubtitle}</p>
          </div>

          {loginError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
              {loginError}
            </div>
          )}

          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.emailLabel}</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-xs font-bold text-slate-700">{t.passwordLabel}</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-transit-600 focus:ring-2 focus:ring-transit-500/20"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loginBusy}
            className="mt-5 w-full rounded-xl bg-transit-900 py-3 text-sm font-bold text-white transition hover:bg-transit-800 disabled:opacity-60"
          >
            {loginBusy ? t.signingIn : t.signIn}
          </button>
        </form>
      </main>
    );
  }

  // Signed in, but NOT in public.admin_users (server-side RLS denies edits)
  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-3xl border border-red-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">{t.notAuthorizedTitle}</h1>
          <p className="mt-2 text-sm text-slate-600">{t.notAuthorizedBody}</p>
          <p className="mt-2 rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-700">
            {session.user.email}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            {t.signOut}
          </button>
        </div>
      </main>
    );
  }

  // Authenticated Admin Workspace
  return (
    <main className="mx-auto max-w-4xl px-4 pb-16 pt-5">
      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-transit-900 px-4 py-2.5 text-xs font-bold text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Header row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900">{t.adminTitle}</h1>
          <p className="text-xs text-slate-500">
            {session.user.email} · {t.timeStoredNote}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t.signOut}
        </button>
      </div>

      {actionError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          {actionError}
        </div>
      )}

      {/* Tabs + primary action */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab('trips')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              tab === 'trips' ? 'bg-transit-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bus className="h-3.5 w-3.5" />
            {t.tabTrips} ({trips.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('routes')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              tab === 'routes' ? 'bg-transit-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Route className="h-3.5 w-3.5" />
            {t.tabRoutes} ({routes.length})
          </button>
        </div>

        {tab === 'trips' ? (
          <button
            type="button"
            onClick={() => {
              setEditingTrip(null);
              setTripModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" />
            {t.addTrip}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingRoute(null);
              setRouteModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-600"
          >
            <Plus className="h-4 w-4" />
            {t.addRoute}
          </button>
        )}
      </div>

      {/* Trips list */}
      {tab === 'trips' ? (
        <div className="space-y-3">
          {trips.map((trip) => {
            const warnings = findOutOfOrderStops(trip.stops, trip.departure_time, trip.arrival_time);
            return (
              <div
                key={trip.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-transit-900 px-2.5 py-1 text-xs font-bold text-white">
                        {trip.operator}
                      </span>
                      {trip.route_number && (
                        <span className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
                          {t.routeLabel} {trip.route_number}
                        </span>
                      )}
                      {warnings.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                          <AlertTriangle className="h-3 w-3" />
                          {t.outOfOrderWarning}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 text-sm font-bold text-slate-900">
                      {trip.origin} → {trip.destination}
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="font-mono font-semibold text-slate-800">
                        {trip.departure_time} → {trip.arrival_time}
                      </span>
                      <span>
                        ({formatTime12(trip.departure_time)} → {formatTime12(trip.arrival_time)} {t.estimatedShort})
                      </span>
                      <span>{trip.stops.length} {t.stopsCount}</span>
                      <span>{t.lastVerified}: {formatVerifiedDate(trip.last_verified_date, lang)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTrip(trip);
                        setTripModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      {t.editTrip}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip)}
                      className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                      aria-label={t.deleteTrip}
                      title={t.deleteTrip}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Routes list */
        <div className="space-y-3">
          {routes.map((route) => {
            const linkedCount = trips.filter((tr) => tr.route_id === route.id).length;
            return (
              <div
                key={route.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-transit-900 px-2.5 py-1 text-xs font-bold text-white">
                      {route.operator}
                    </span>
                    {route.route_number ? (
                      <span className="rounded-lg border border-slate-200 bg-slate-100 px-2 py-1 text-xs font-bold text-slate-800">
                        {t.routeLabel} {route.route_number}
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">{t.noRouteNumber}</span>
                    )}
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900">
                    {route.origin} → {route.destination}
                  </div>
                  <div className="text-xs text-slate-500">
                    {linkedCount} {t.tabTrips.toLowerCase()}
                    {route.direction_label ? ` · ${route.direction_label}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoute(route);
                      setRouteModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {t.editRoute}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoute(route)}
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                    aria-label={t.deleteRoute}
                    title={t.deleteRoute}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <TripEditorModal
        trip={editingTrip}
        routes={routes}
        allTrips={trips}
        open={tripModalOpen}
        t={t}
        onClose={() => setTripModalOpen(false)}
        onSave={handleSaveTrip}
        onNotify={showToast}
      />

      <RouteEditorModal
        route={editingRoute}
        open={routeModalOpen}
        t={t}
        onClose={() => setRouteModalOpen(false)}
        onSave={handleSaveRoute}
      />
    </main>
  );
}
