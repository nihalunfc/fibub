// Kitchen timers: each timer stores the clock time it ends at, so it stays right when the tab is hidden.
export type KT = { id: number; name: string; total: number; end: number; left: number; state: 'run' | 'pause' | 'done' };
export const PRESETS: { name: string; sec: number }[] = [
  { name: 'Soft-boiled egg', sec: 6 * 60 },
  { name: 'Hard-boiled egg', sec: 10 * 60 },
  { name: 'Pasta', sec: 10 * 60 },
  { name: 'Rice (white)', sec: 18 * 60 },
  { name: 'Tea', sec: 4 * 60 },
  { name: 'Toast / bake check', sec: 15 * 60 },
];
export function fmt(sec: number): string {
  const s = Math.max(0, Math.ceil(sec - 1e-9));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const p = (x: number) => String(x).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`;
}
export const remaining = (t: KT, now: number) => (t.state === 'run' ? Math.max(0, (t.end - now) / 1000) : t.state === 'done' ? 0 : t.left);
