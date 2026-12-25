// Pure logic for the Classroom seating plan maker (#T1249). No DOM.
/** One name per line (commas also split); blanks dropped; repeated names get (2), (3). */
export function parseNames(s: string): string[] {
  const seen = new Map<string, number>(); const out: string[] = [];
  for (const raw of s.split(/[\n,;]/)) {
    const n = raw.trim().replace(/\s+/g, ' '); if (!n) continue;
    const key = n.toLowerCase(); const c = (seen.get(key) ?? 0) + 1; seen.set(key, c);
    out.push(c === 1 ? n : `${n} (${c})`);
  }
  return out;
}
/** "Asha - Ben", "Asha, Ben", "Asha & Ben" or "Asha and Ben", one pair per line. Names are matched ignoring case. */
export function parsePairs(s: string, names: string[]) {
  const by = new Map(names.map((n) => [n.toLowerCase(), n])); const pairs: [string, string][] = []; const unknown: string[] = [];
  for (const line of s.split('\n')) {
    const parts = line.split(/\s+-\s+|\s*[,&/]\s*|\s+and\s+/i).map((x) => x.trim()).filter(Boolean);
    if (parts.length < 2) continue;
    const a = by.get(parts[0].toLowerCase()), b = by.get(parts[1].toLowerCase());
    if (a && b && a !== b) pairs.push([a, b]); else [parts[0], parts[1]].forEach((p) => { if (!by.has(p.toLowerCase())) unknown.push(p); });
  }
  return { pairs, unknown };
}
const near = (i: number, j: number, cols: number) => i !== j && Math.abs(Math.floor(i / cols) - Math.floor(j / cols)) <= 1 && Math.abs((i % cols) - (j % cols)) <= 1;
/** Pairs that sit next to each other (side, front, back or diagonal). */
export function conflicts(seats: string[], pairs: [string, string][], cols: number) {
  const out: [string, string][] = [];
  for (const [a, b] of pairs) { const i = seats.indexOf(a), j = seats.indexOf(b); if (i >= 0 && j >= 0 && near(i, j, cols)) out.push([a, b]); }
  return out;
}
const shuffle = <T,>(a: T[], rnd: () => number) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
/**
 * Fill rows x cols. mode "random" or "az". Front-row names go to the front seats first (row 1, then row 2 ...).
 * Random tries many shuffles and keeps the one with the fewest pairs side by side.
 */
export function arrange(names: string[], rows: number, cols: number, mode: 'random' | 'az', front: string[], pairs: [string, string][], rnd: () => number = Math.random) {
  const n = rows * cols, fr = names.filter((x) => front.includes(x)), rest = names.filter((x) => !front.includes(x));
  let best: string[] = [], bestC = Infinity;
  const tries = mode === 'random' && pairs.length ? 400 : 1;
  for (let t = 0; t < tries; t++) {
    const seats: string[] = Array(n).fill('');
    const f = mode === 'random' ? shuffle(fr, rnd) : fr.slice().sort((a, b) => a.localeCompare(b));
    const r = mode === 'random' ? shuffle(rest, rnd) : rest.slice().sort((a, b) => a.localeCompare(b));
    // Front people take the front seats (random seats among the front rows when shuffling).
    const frontSlots = Math.min(n, Math.ceil(f.length / cols) * cols);
    const idx = Array.from({ length: frontSlots }, (_, i) => i); const use = mode === 'random' ? shuffle(idx, rnd) : idx;
    f.forEach((name, i) => { if (i < n) seats[use[i]] = name; });
    const left = f.slice(n);
    // Other students: a random mix of free seats when shuffling (so empty desks are spread), else in order.
    const free = seats.map((s, i) => (s ? -1 : i)).filter((i) => i >= 0);
    const order = mode === 'random' ? shuffle(free, rnd) : free;
    [...r, ...left].forEach((name, i) => { if (i < order.length) seats[order[i]] = name; });
    const c = conflicts(seats, pairs, cols).length;
    if (c < bestC) { bestC = c; best = seats; if (!c) break; }
  }
  return best;
}
