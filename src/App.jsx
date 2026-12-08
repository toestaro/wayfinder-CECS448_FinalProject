// App shell + state. One state object holds everything (no backend, resets on refresh).
import { useEffect, useState } from 'react';
import { Home, Plan, Needs, Routes, Ride, Alert, Reroute, Assist, Arrived, Account } from './screens.jsx';
import { RECENTS, DEFAULT_PROFILE } from './data/mockData.js';

const SCREENS = { home: Home, plan: Plan, needs: Needs, routes: Routes, ride: Ride, alert: Alert, reroute: Reroute, assist: Assist, arrived: Arrived, account: Account };
const NEEDS_TRIP = ['ride', 'alert', 'reroute', 'assist', 'arrived']; // these make no sense without a chosen route

const initial = {
  screen: 'home', dest: null, route: null, alt: null,
  profile: DEFAULT_PROFILE, // saved accommodations (Account)
  trip: [],                 // accommodations for the current trip
  editing: false, recents: RECENTS, toast: '', confirm: null,
};

export default function App() {
  const [s, set] = useState(initial);
  const up = (p) => set((x) => ({ ...x, ...p }));
  // go() changes screen and adds a history entry so the browser Back button works
  const go = (screen, p = {}) => { history.pushState({ screen }, '', '#' + screen); up({ screen, ...p }); };
  const toast = (t) => up({ toast: t });

  useEffect(() => {
    const onPop = (e) => up({ screen: e.state?.screen || 'home', confirm: null });
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => { // toast disappears after 4 seconds
    if (!s.toast) return;
    const t = setTimeout(() => up({ toast: '' }), 4000);
    return () => clearTimeout(t);
  }, [s.toast]);

  const Screen = NEEDS_TRIP.includes(s.screen) && !s.route ? Home : s.screen === 'plan' && !s.dest ? Home : SCREENS[s.screen];
  return (
    <div className="min-h-screen bg-soft">
      <main className="mx-auto min-h-screen max-w-md bg-white px-5 pb-28 pt-5">
        <Screen s={s} up={up} go={go} toast={toast} />
      </main>
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 flex justify-center px-5">
        {s.toast && <p className="max-w-sm rounded-2xl bg-ink px-4 py-3 text-base text-white">{s.toast}</p>}
      </div>
    </div>
  );
}
