// All 10 screens. Use case 1 (routine): Home > Plan > Needs > Routes > Ride > Arrived.
// Use case 2 (high-stress): Ride > Alert > Reroute / Assist / Keep / Cancel > Ride > Arrived.
// Use case 3 (privacy): Account > Needs (edit) or delete data.
import { useEffect, useRef, useState } from 'react';
import { Btn, Header, Status, Row, EmptyState, Spinner, Confirm, Icon } from './components/ui.jsx';
import { FAVORITES, PLACES, ACCOMMODATIONS, USER, DISRUPTION, ALT_STOPS, ASSISTANT, PAYMENT, HISTORY } from './data/mockData.js';
import { findRoutes, eta } from './data/simulate.js';

const needText = (ids) => (ids.length ? ids.map((id) => ACCOMMODATIONS.find((a) => a.id === id).short).join(', ') : 'none selected');
const Field = ({ label, value }) => (
  <label className="my-3 block font-bold">{label}
    <input readOnly value={value} className="mt-1 block w-full rounded-2xl border-2 border-soft bg-soft px-4 py-3 font-normal" />
  </label>
);

// ---------- HOME ----------
export function Home({ s, go, toast }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null); // null = no search yet
  const title = useRef(null);
  useEffect(() => title.current?.focus(), []);
  const submit = (e) => {
    e.preventDefault();
    const t = q.trim().toLowerCase();
    if (!t) { setRes(null); return toast('Type a place to search, or pick a favorite.'); }
    setRes(PLACES.filter((p) => p.name.toLowerCase().includes(t)));
  };
  const pick = (dest) => go('plan', { dest });
  return (
    <>
      <header className="flex items-start justify-between pb-3">
        <div><p className="text-sub">Good morning, {USER.first}</p>
          <h1 ref={title} tabIndex={-1} className="text-3xl font-bold outline-none">Where to?</h1></div>
        <button aria-label="Account" onClick={() => go('account')} className="grid h-[52px] w-[52px] place-items-center rounded-full bg-soft text-brand">
          <Icon name="user" className="h-6 w-6" /></button>
      </header>
      <form role="search" onSubmit={submit} className="flex items-center gap-2 rounded-full bg-soft py-1 pl-4 pr-1 focus-within:ring-[3px] focus-within:ring-brand">
        <Icon name="search" className="h-5 w-5 text-sub" />
        <label className="sr-only" htmlFor="q">Search places</label>
        <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places" autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-2 outline-none" />
        <button className="min-h-11 rounded-full bg-brand px-5 font-bold text-white">Search</button>
      </form>
      {res && (res.length
        ? <><h2 className="mb-3 mt-6 text-xl font-bold">Results</h2><ul className="grid gap-2.5">
            {res.map((p) => <Row key={p.name} icon={p.icon} title={p.name} sub="" right={`${p.mins} min`} onClick={() => pick(p)} />)}</ul></>
        : <EmptyState title={`No places match “${q}”.`}>Try Cafe, Gym or City Library.</EmptyState>)}
      <h2 className="mb-3 mt-6 text-xl font-bold">Favorites</h2>
      <ul className="grid grid-cols-4 gap-2">
        {FAVORITES.map((f) => (
          <li key={f.name}><button onClick={() => pick(f)} aria-label={`${f.name}, ${f.mins} minutes`} className="flex w-full flex-col items-center gap-1 py-1">
            <span className="grid h-[68px] w-[68px] place-items-center rounded-full bg-soft text-brand"><Icon name={f.icon} className="h-8 w-8" /></span>
            <b>{f.name}</b><small className="text-[15px] text-sub">{f.mins} min</small></button></li>))}
      </ul>
      <h2 className="mb-3 mt-6 text-xl font-bold">Recents</h2>
      {s.recents.length
        ? <ul className="grid gap-2.5">{s.recents.map((r) => <Row key={r.name} icon={r.icon} title={r.name} sub="Recent trip" right={`${r.mins} min`} onClick={() => pick(r)} />)}</ul>
        : <EmptyState title="No recent trips yet.">Finished trips show up here.</EmptyState>}
    </>
  );
}

// ---------- PLAN YOUR TRIP (use case 1) ----------
export function Plan({ s, go }) {
  return (
    <>
      <Header title="Plan your trip" sub="Step 1 of 3" onBack={() => go('home')} />
      <Field label="From" value="Current location" />
      <Field label="To" value={s.dest.name} />
      <p className="text-[15px] text-sub">To pick a different place, go Back.</p>
      <Btn kind="primary" onClick={() => go('needs', { trip: s.profile, editing: false })}>Continue</Btn>
    </>
  );
}

// ---------- ACCOMMODATIONS (use cases 1 and 3) ----------
export function Needs({ s, up, go, toast }) {
  const key = s.editing ? 'profile' : 'trip'; // editing from Account changes the saved profile
  const list = s[key];
  const toggle = (id) => up({ [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] });
  return (
    <>
      <Header title="Accommodations" sub={s.editing ? 'Edit your saved needs' : 'Step 2 of 3 · optional'} onBack={() => go(s.editing ? 'account' : 'plan')} />
      {ACCOMMODATIONS.map((a) => (
        <label key={a.id} className="my-2 flex items-center gap-3 rounded-2xl bg-soft px-4 py-3">
          <input type="checkbox" checked={list.includes(a.id)} onChange={() => toggle(a.id)} className="h-6 w-6 flex-none accent-brand" />{a.label}
        </label>))}
      <p className="mt-3 text-[15px] text-sub">Privacy: we only keep what a ride needs. No medical history. Edit or delete anytime in Account.</p>
      {s.editing
        ? <Btn kind="primary" onClick={() => { go('account'); toast('Accommodations saved.'); }}>Save</Btn>
        : <><Btn kind="primary" onClick={() => go('routes')}>Continue</Btn><Btn onClick={() => go('routes', { trip: [] })}>Skip</Btn></>}
    </>
  );
}

// ---------- AVAILABLE ROUTES: loading, error + retry, ready ----------
export function Routes({ s, go }) {
  const [st, setSt] = useState({ status: 'loading' });
  const load = () => {
    setSt({ status: 'loading' });
    findRoutes(s.dest).then((routes) => setSt({ status: 'ok', routes }), (e) => setSt({ status: 'err', msg: e.message }));
  };
  useEffect(load, []); // eslint-disable-line
  return (
    <>
      <Header title="Available routes" sub={`To ${s.dest.name}`} onBack={() => go('needs')} />
      {st.status === 'loading' && <Spinner label="Finding accessible routes…" />}
      {st.status === 'err' && <><Status kind="err" title="Routes did not load.">{st.msg}</Status><Btn kind="primary" onClick={load}>Try again</Btn></>}
      {st.status === 'ok' && (
        <ul className="grid gap-2.5">
          {st.routes.map((r) => {
            const blocked = s.trip.includes('ramp') && !r.stepFree; // accommodations change which routes are usable
            return <Row key={r.id} icon="bus" title={r.name} disabled={blocked} right={blocked ? '—' : `${r.mins} min`}
              sub={blocked ? 'Unavailable: transfer is not step-free' : `${r.transfers ? '1 transfer' : 'No transfers'} · ${r.pickup}`}
              onClick={() => go('ride', { route: r, alt: null })} />;
          })}
        </ul>)}
      <p className="mt-3 text-[15px] text-sub">All times and vehicles are simulated.</p>
    </>
  );
}

// ---------- RIDE (before and after a reroute) ----------
export function Ride({ s, go, toast }) {
  const { route: r, alt, trip, dest } = s;
  const mins = r.mins + (alt ? alt.delay : 0);
  return (
    <>
      <Header title={alt ? 'Route updated' : 'Your ride'} sub={`To ${dest.name}`} />
      {alt && <Status kind="ok" title={`New stop: ${alt.stop}.`}>{alt.walk}. Arrival {alt.delay} min later.</Status>}
      <div className="rounded-2xl bg-soft p-4">
        <b className="text-xl">{r.name} · {r.vehicle}</b>
        <p className="text-sub">{r.desc}</p>
        <div className="my-3 h-2.5 overflow-hidden rounded bg-white" role="progressbar" aria-label="Trip progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={alt ? 70 : 40}>
          <div className="h-full bg-brand" style={{ width: alt ? '70%' : '40%' }} /></div>
        <p className="font-bold">Arriving {eta(mins)} · {mins} min</p>
        <p className="text-[15px] text-sub">Pickup: {alt ? alt.stop : r.pickup}. {trip.includes('ramp') ? 'Ramp deploys automatically at your stop. ' : ''}Accommodations: {needText(trip)}.</p>
      </div>
      <div className="flex gap-2">
        <Btn onClick={() => toast('Simulated call to your assistant. No real call placed.')}>Call assistant</Btn>
        <Btn onClick={() => toast('Simulated message sent to your assistant.')}>Message assistant</Btn>
      </div>
      <Btn kind="primary" onClick={() => go('arrived')}>Arrive at destination</Btn>
      {!alt && <Btn onClick={() => go('alert')}>Simulate route disruption (demo)</Btn>}
    </>
  );
}

// ---------- ROUTE CHANGED (use case 2, high-stress) ----------
export function Alert({ s, up, go, toast }) {
  return (
    <>
      <Header title="Route changed" />
      <Status kind="err" title={DISRUPTION.what}>{DISRUPTION.detail}</Status>
      <p className="text-[15px] text-sub">This alert also uses vibration and spoken text (simulated).</p>
      <Btn kind="primary" onClick={() => go('reroute')}>Reroute</Btn>
      <Btn onClick={() => go('assist')}>Request assistance</Btn>
      <Btn onClick={() => { go('ride'); toast('Keeping current route. Arrival may be about 6 minutes later.'); }}>Keep current route</Btn>
      <Btn onClick={() => up({ confirm: 'cancel' })}>Cancel ride</Btn>
      {s.confirm === 'cancel' && (
        <Confirm title="Cancel this ride?" body="Your shuttle will be released. You can plan a new trip anytime." yes="Yes, cancel ride" no="Keep my ride"
          onYes={() => { go('home', { route: null, alt: null, confirm: null }); toast('Ride cancelled.'); }} onNo={() => up({ confirm: null })} />)}
    </>
  );
}

export function Reroute({ go, toast }) {
  return (
    <>
      <Header title="Choose a new stop" sub="Walking directions included" onBack={() => go('alert')} />
      <ul className="grid gap-2.5">
        {ALT_STOPS.map((a) => <Row key={a.id} icon="pin" title={a.stop} sub={`${a.walk} · ${a.access}`} right={`+${a.delay} min`}
          onClick={() => { go('ride', { alt: a }); toast('Route updated.'); }} />)}
      </ul>
      <Btn onClick={() => go('assist')}>Can’t use these stops? Request assistance</Btn>
    </>
  );
}

// ---------- REMOTE ASSISTANCE (simulated chat) ----------
export function Assist({ go, toast }) {
  const [n, setN] = useState(0); // how many assistant messages have "arrived"
  useEffect(() => {
    const t = [setTimeout(() => setN(1), 900), setTimeout(() => setN(2), 2200)];
    return () => t.forEach(clearTimeout);
  }, []);
  return (
    <>
      <Header title="Remote assistance" onBack={() => go('alert')} />
      <div aria-live="polite">
        {ASSISTANT.messages.slice(0, n).map((m) => (
          <div key={m} className="my-2.5 rounded-2xl bg-soft px-4 py-3"><b className="block text-[15px] text-brand">{ASSISTANT.name}</b>{m}</div>))}
        {n < 2 && <p className="my-2.5 text-sub" role="status">{ASSISTANT.name} is typing…</p>}
      </div>
      <Btn kind="primary" disabled={n < 2} onClick={() => { go('ride', { alt: ALT_STOPS[0] }); toast('New plan confirmed.'); }}>Confirm new plan</Btn>
      <Btn onClick={() => go('alert')}>Back</Btn>
    </>
  );
}

// ---------- ARRIVED ----------
export function Arrived({ s, go, toast }) {
  const done = () => {
    const recents = s.recents.some((r) => r.name === s.dest.name) ? s.recents : [s.dest, ...s.recents];
    go('home', { recents, route: null, alt: null });
    toast('Trip saved to Recents.');
  };
  return (
    <>
      <Header title="You have arrived" sub={s.dest.name} />
      <Status kind="ok" title="Trip complete.">You reached {s.dest.name}.</Status>
      <Btn kind="primary" onClick={done}>Done</Btn>
    </>
  );
}

// ---------- ACCOUNT (use case 3: privacy and data control) ----------
export function Account({ s, up, go, toast }) {
  return (
    <>
      <Header title="Account" sub={USER.name} onBack={() => go('home')} />
      <h2 className="mb-2 mt-4 text-xl font-bold">Accessibility</h2>
      {s.profile.length
        ? <div className="rounded-2xl bg-soft p-4">Saved accommodations: {needText(s.profile)}.</div>
        : <EmptyState title="No accommodations saved.">Add them so a ramp can deploy automatically.</EmptyState>}
      <Btn onClick={() => go('needs', { editing: true })}>Edit accommodations</Btn>
      <Btn disabled={!s.profile.length} onClick={() => up({ confirm: 'wipe' })}>Delete accommodation data</Btn>
      <h2 className="mb-2 mt-6 text-xl font-bold">Payment</h2>
      <div className="rounded-2xl bg-soft p-4">{PAYMENT}</div>
      <h2 className="mb-2 mt-6 text-xl font-bold">Ride history</h2>
      <ul className="grid gap-2.5">{HISTORY.map((h) => <Row key={h.name} icon="clock" title={h.name} sub={h.when} />)}</ul>
      {s.confirm === 'wipe' && (
        <Confirm title="Delete accommodation data?" body="Your saved accommodations will be removed from this profile." yes="Yes, delete" no="Keep it"
          onYes={() => { up({ profile: [], confirm: null }); toast('Accommodation data deleted.'); }} onNo={() => up({ confirm: null })} />)}
    </>
  );
}
