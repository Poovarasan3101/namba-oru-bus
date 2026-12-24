import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { PublicView } from './components/PublicView';
import { AdminView } from './components/AdminView';
import { translations } from './lib/i18n';
import { getNowIST } from './lib/time';
import { isSupabaseConfigured } from './lib/supabase';
import { fetchAllData, subscribeToScheduleChanges } from './lib/db';
import { STARTING_ROUTES, STARTING_TRIPS } from './data/startingData';
import type { Language, RouteRecord, TripRecord } from './types';

function readInitialView(): 'public' | 'admin' {
  if (typeof window === 'undefined') return 'public';
  return window.location.hash.startsWith('#/admin') || window.location.pathname === '/admin'
    ? 'admin'
    : 'public';
}

export function App() {
  const [lang, setLang] = useState<Language>('en');
  const [view, setView] = useState<'public' | 'admin'>(readInitialView);
  const [nowIST, setNowIST] = useState(() => getNowIST());

  const [routes, setRoutes] = useState<RouteRecord[]>(isSupabaseConfigured ? [] : STARTING_ROUTES);
  const [trips, setTrips] = useState<TripRecord[]>(isSupabaseConfigured ? [] : STARTING_TRIPS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);

  const t = translations[lang];

  // Update IST clock every 30 seconds so "Next bus" shifts accurately
  useEffect(() => {
    const id = window.setInterval(() => setNowIST(getNowIST()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  // Sync URL hash for bookmarkable /admin view
  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash.startsWith('#/admin') ? 'admin' : 'public');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const switchView = (next: 'public' | 'admin') => {
    setView(next);
    window.location.hash = next === 'admin' ? '#/admin' : '#/';
  };

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setRoutes(STARTING_ROUTES);
      setTrips(STARTING_TRIPS);
      setLoading(false);
      setError(null);
      return;
    }
    try {
      setError(null);
      const data = await fetchAllData();
      setRoutes(data.routes);
      setTrips(data.trips);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Database connection error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    if (!isSupabaseConfigured) return;
    const unsubscribe = subscribeToScheduleChanges(() => {
      void loadData();
    });
    return unsubscribe;
  }, [loadData]);

  // Update document title when language changes
  useEffect(() => {
    document.title = lang === 'ta' ? 'நம்ம ஊரு பஸ் — சேலம் பேருந்து நேரங்கள்' : 'Namba Oru Bus — Salem Bus Timings';
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className={`min-h-screen bg-[#f4f5f0] text-slate-900 flex flex-col ${lang === 'ta' ? 'tamil-text' : ''}`}>
      <Header
        lang={lang}
        t={t}
        nowTime12={nowIST.time12}
        view={view}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ta' : 'en'))}
        onSwitchView={switchView}
      />

      <div className="flex-1">
        {view === 'public' ? (
          <PublicView
            trips={trips}
            lang={lang}
            t={t}
            nowTotalMinutes={nowIST.totalMinutes}
            nowTime12={nowIST.time12}
            isConfigured={isSupabaseConfigured}
            loading={loading}
            error={error}
            onRetry={() => {
              setLoading(true);
              void loadData();
            }}
          />
        ) : (
          <AdminView
            routes={routes}
            trips={trips}
            lang={lang}
            t={t}
            onDataChanged={loadData}
          />
        )}
      </div>

      <footer className="border-t border-slate-200/80 bg-white/70 px-4 py-4 text-center text-[11px] font-medium text-slate-500">
        {t.footerNote}
      </footer>
    </div>
  );
}

export default App;
