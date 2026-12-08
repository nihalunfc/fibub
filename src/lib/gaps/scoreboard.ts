// #T1476 Scoreboard: pure logic (scores, undo, game clock). No DOM.
export type Team = { name: string; color: string; score: number };
export type Entry = { kind: 'score' | 'period'; i: number; d: number };
export type Board = { teams: Team[]; period: number; log: Entry[] };
export type Clock = { running: boolean; base: number; startedAt: number; down: boolean; limit: number };

export const COLORS = ['#c62828', '#1565c0', '#2e7d32', '#ef6c00', '#6a1b9a', '#00838f', '#ad1457', '#4e342e'];

export function newBoard(n: number): Board {
  const c = Math.max(2, Math.min(8, Math.round(n) || 2));
  const teams: Team[] = [];
  for (let i = 0; i < c; i++) teams.push({ name: 'Team ' + (i + 1), color: COLORS[i], score: 0 });
  return { teams, period: 1, log: [] };
}

// Change the number of teams, keeping the ones that stay.
export function resize(b: Board, n: number): Board {
  const c = Math.max(2, Math.min(8, Math.round(n) || 2));
  const teams = b.teams.slice(0, c).map((t) => ({ ...t }));
  for (let i = teams.length; i < c; i++) teams.push({ name: 'Team ' + (i + 1), color: COLORS[i], score: 0 });
  return { teams, period: b.period, log: b.log.filter((e) => e.kind === 'period' || e.i < c) };
}

export function change(b: Board, i: number, d: number): Board {
  if (!(i >= 0 && i < b.teams.length) || !Number.isFinite(d) || d === 0) return b;
  const teams = b.teams.map((t, k) => (k === i ? { ...t, score: Math.round((t.score + d) * 1000) / 1000 } : t));
  return { ...b, teams, log: [...b.log, { kind: 'score', i, d }].slice(-200) };
}

export function setPeriod(b: Board, d: number): Board {
  const p = Math.max(1, Math.min(99, b.period + d));
  if (p === b.period) return b;
  return { ...b, period: p, log: [...b.log, { kind: 'period', i: 0, d: p - b.period }].slice(-200) };
}

export function undo(b: Board): Board {
  const last = b.log[b.log.length - 1];
  if (!last) return b;
  const log = b.log.slice(0, -1);
  if (last.kind === 'period') return { ...b, period: b.period - last.d, log };
  const teams = b.teams.map((t, k) => (k === last.i ? { ...t, score: Math.round((t.score - last.d) * 1000) / 1000 } : t));
  return { ...b, teams, log };
}

export function reset(b: Board): Board {
  return { teams: b.teams.map((t) => ({ ...t, score: 0 })), period: 1, log: [] };
}

export function leaders(b: Board): number[] {
  const top = Math.max(...b.teams.map((t) => t.score));
  return b.teams.map((t, i) => (t.score === top ? i : -1)).filter((i) => i >= 0);
}

export function newClock(down: boolean, limitMs: number): Clock {
  return { running: false, base: 0, startedAt: 0, down, limit: limitMs };
}
export function elapsed(c: Clock, now: number): number {
  return c.base + (c.running ? Math.max(0, now - c.startedAt) : 0);
}
// What the clock shows, in ms: time left when counting down, time played when counting up.
export function shown(c: Clock, now: number): number {
  const e = elapsed(c, now);
  return c.down ? Math.max(0, c.limit - e) : e;
}
export function isDone(c: Clock, now: number): boolean {
  return c.down && elapsed(c, now) >= c.limit;
}
export function start(c: Clock, now: number): Clock {
  return c.running || isDone(c, now) ? c : { ...c, running: true, startedAt: now };
}
export function stop(c: Clock, now: number): Clock {
  return c.running ? { ...c, running: false, base: elapsed(c, now) } : c;
}
export function toggle(c: Clock, now: number): Clock {
  return c.running ? stop(c, now) : start(c, now);
}
export function resetClock(c: Clock): Clock {
  return { ...c, running: false, base: 0, startedAt: 0 };
}

export function fmt(ms: number): string {
  const s = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? h + ':' + p(m) + ':' + p(sec) : m + ':' + p(sec);
}
// "10", "10:00", "1:30:00" (minutes, m:ss, h:mm:ss) to ms. Returns NaN when it cannot be read.
export function parseTime(text: string): number {
  const parts = text.trim().split(':');
  if (parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return NaN;
  const n = parts.map(Number);
  if (n.length === 1) return n[0] * 60000;
  if (n.length === 2) return (n[0] * 60 + n[1]) * 1000;
  return (n[0] * 3600 + n[1] * 60 + n[2]) * 1000;
}
