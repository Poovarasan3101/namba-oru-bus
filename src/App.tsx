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

  // Keep document SEO metadata aligned with active language & view
  useEffect(() => {
    const isAdmin = view === 'admin';
    document.documentElement.lang = lang === 'ta' ? 'ta-IN' : 'en-IN';
    if (isAdmin) {
      document.title = lang === 'ta' ? 'நிர்வாகம் — நம்ம ஊரு பஸ்' : 'Admin Console — Namba Oru Bus';
    } else {
      document.title =
        lang === 'ta'
          ? 'நம்ம ஊரு பஸ் — சேலம் பேருந்து நேரங்கள் | Namba Oru Bus'
          : 'Namba Oru Bus — Salem Bus Timings | நம்ம ஊரு பஸ்';
    }

    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute('content', isAdmin ? 'noindex, nofollow' : 'index, follow');
    }

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && !isAdmin) {
      descMeta.setAttribute(
        'content',
        lang === 'ta'
          ? 'சேலம் மாவட்ட பொதுப் பேருந்து நேரங்கள் (ஆத்தூர், தலைவாசல், கோவிந்தம்பாளையம், ஆறகளூர், சித்தேரி). அடுத்த பேருந்து முதலில், 12 மணி நேரத் தோராய இந்திய நேரம்.'
          : 'Find estimated public bus timings in Salem, Tamil Nadu (Attur, Thalaivasal, Govindampalayam, Aragalur, Sitheri & TNSTC/private routes). Next bus first in 12-hour IST with Tamil & English support.'
      );
    }
  }, [lang, view]);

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
