// Pure helpers for the Timer and alarm tool. Everything works from clock times (ms since 1970), so it stays right
// when a browser slows a hidden tab.

export function toMs(h: number, m: number, s: number): number {
  const c = (n: number) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
  return ((c(h) * 60 + c(m)) * 60 + c(s)) * 1000;
}

// "90" -> 90 s, "5:30" -> 5 min 30 s, "1:02:03" -> 1 h 2 min 3 s. Returns null when it cannot be read.
export function parseDuration(text: string): number | null {
  const t = text.trim();
  if (!/^\d+(:\d{1,2}){0,2}$/.test(t)) return null;
  const p = t.split(':').map(Number);
  if (p.length === 1) return toMs(0, 0, p[0]);
  if (p.length === 2) return toMs(0, p[0], p[1]);
  return toMs(p[0], p[1], p[2]);
}

const pad = (n: number) => String(n).padStart(2, '0');

// Time left, rounded up to a whole second, as m:ss or h:mm:ss.
export function formatRemaining(ms: number): string {
  const t = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// Stopwatch reading: m:ss.cc or h:mm:ss.cc (hundredths, rounded down).
export function formatStopwatch(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 10));
  const cs = t % 100, s = Math.floor(t / 100) % 60, m = Math.floor(t / 6000) % 60, h = Math.floor(t / 360000);
  return (h > 0 ? `${h}:${pad(m)}` : `${m}`) + `:${pad(s)}.${pad(cs)}`;
}

// The next moment the wall clock reads h:m (24 hour). If that time has already passed today, it is tomorrow.
export function nextAlarm(h: number, m: number, now: number): number {
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.getTime();
}

export function parseClock(text: string): { h: number; m: number } | null {
  const k = text.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!k) return null;
  const h = +k[1], m = +k[2];
  return h < 24 && m < 60 ? { h, m } : null;
}

// Lap list: each lap is the time since the last one. Input is the running total at each press.
export function laps(totals: number[]): { n: number; lap: number; total: number }[] {
  return totals.map((t, i) => ({ n: i + 1, lap: t - (i ? totals[i - 1] : 0), total: t }));
}

export function titleFor(label: string, ms: number): string {
  return `${formatRemaining(ms)} ${label} | fibub`;
}
