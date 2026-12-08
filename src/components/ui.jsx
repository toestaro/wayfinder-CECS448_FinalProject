// Small reusable pieces used by every screen.
import { useEffect, useRef } from 'react';

const PATHS = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M3 13h18"/>',
  cafe: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h2a2 2 0 0 1 0 4h-2"/><path d="M8 3v3M12 3v3"/>',
  gym: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  bus: '<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M4 11h16M8 21v-4M16 21v-4"/><path d="M8 14h.01M16 14h.01"/>',
  pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
};

export const Icon = ({ name, className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
    strokeLinejoin="round" aria-hidden="true" className={className}
    dangerouslySetInnerHTML={{ __html: PATHS[name] }} />
);

const KINDS = { primary: 'bg-brand text-white', secondary: 'bg-soft text-brand', danger: 'bg-danger text-white' };
export const Btn = ({ kind = 'secondary', className = '', ...p }) => (
  <button className={`mt-3 min-h-[52px] w-full rounded-2xl px-4 py-2 font-bold disabled:opacity-60 ${KINDS[kind]} ${className}`} {...p} />
);

// Title of every screen. Focus moves here on arrival so keyboard/screen reader users know the screen changed.
export function Header({ title, sub, onBack }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <header className="pb-3">
      {onBack && <button onClick={onBack} className="min-h-11 font-bold text-brand">‹ Back</button>}
      <h1 ref={ref} tabIndex={-1} className="text-3xl font-bold outline-none">{title}</h1>
      {sub && <p className="text-sub">{sub}</p>}
    </header>
  );
}

// alert / success / info boxes: a bold title and a thick left bar, so color is never the only signal
const BOX = { err: 'border-danger text-danger', ok: 'border-ok text-ok', info: 'border-brand text-brand' };
export const Status = ({ kind, title, children }) => (
  <div role={kind === 'err' ? 'alert' : 'status'} className={`my-4 rounded-2xl border-l-8 bg-soft px-4 py-3 ${BOX[kind]}`}>
    <strong>{title}</strong> <span className="text-ink">{children}</span>
  </div>
);

export const Row = ({ icon, title, sub, right, onClick, disabled }) => (
  <li>
    <button disabled={disabled} onClick={onClick} className="flex w-full items-center gap-3 rounded-2xl bg-soft px-4 py-3 text-left">
      <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-white text-brand"><Icon name={icon} /></span>
      <span className="flex-1"><b className="block">{title}</b><span className="text-[15px] text-sub">{sub}</span></span>
      <b className="text-brand">{right}</b>
    </button>
  </li>
);

export const EmptyState = ({ title, children }) => (
  <div className="py-8 text-center text-sub"><p className="font-bold text-ink">{title}</p><p>{children}</p></div>
);

export const Spinner = ({ label }) => (
  <div role="status" className="py-10 text-center text-sub">
    <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-soft border-t-brand" />{label}
  </div>
);

// confirmation dialog for risky actions (cancel ride, delete data)
export function Confirm({ title, body, yes, no, onYes, onNo }) {
  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-black/40 p-5" role="dialog" aria-modal="true"
      aria-labelledby="dlg" onKeyDown={(e) => e.key === 'Escape' && onNo()}>
      <div className="w-full max-w-sm rounded-3xl bg-white p-5">
        <h2 id="dlg" className="text-xl font-bold">{title}</h2>
        <p className="my-2 text-sub">{body}</p>
        <Btn kind="danger" onClick={onYes}>{yes}</Btn>
        <Btn autoFocus onClick={onNo}>{no}</Btn>
      </div>
    </div>
  );
}
