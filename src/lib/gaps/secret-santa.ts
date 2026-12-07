// Secret Santa draw and private-link encoding. Plain TypeScript, no DOM.
export type Rand = () => number;
/** Uniform random in [0,1) from crypto.getRandomValues. */
export const cryptoRand: Rand = () => {
  const a = new Uint32Array(2);
  crypto.getRandomValues(a);
  return (a[0] * 2 ** 21 + (a[1] >>> 11)) / 2 ** 53;
};

export function parseNames(text: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of text.split(/[\n,;]+/)) {
    const n = raw.trim().replace(/\s+/g, ' ');
    if (n && !seen.has(n.toLowerCase())) { seen.add(n.toLowerCase()); out.push(n); }
  }
  return out;
}
export function duplicateNames(text: string): string[] {
  const seen = new Set<string>(); const dup: string[] = [];
  for (const raw of text.split(/[\n,;]+/)) {
    const n = raw.trim().replace(/\s+/g, ' ');
    if (!n) continue;
    if (seen.has(n.toLowerCase())) dup.push(n); else seen.add(n.toLowerCase());
  }
  return dup;
}
/** Parse lines like "Asha + Ben" or "Asha - Ben" into index pairs; unknown names are returned in `unknown`. */
export function parseExclusions(text: string, names: string[]): { pairs: [number, number][]; unknown: string[] } {
  const idx = new Map(names.map((n, i) => [n.toLowerCase(), i]));
  const pairs: [number, number][] = []; const unknown: string[] = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const parts = line.split(/\s*(?:\+|&|\band\b|-|\/|,)\s*/i).map((p) => p.trim().replace(/\s+/g, ' ')).filter(Boolean);
    const ids: number[] = [];
    for (const p of parts) { const i = idx.get(p.toLowerCase()); if (i === undefined) unknown.push(p); else ids.push(i); }
    for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) if (ids[a] !== ids[b]) pairs.push([ids[a], ids[b]]);
  }
  return { pairs, unknown };
}

/**
 * Random draw: result[i] is the index of the person i gives to. Nobody gets themselves, and nobody is
 * paired (either way round) with a person they are excluded from. Random order backtracking, so every
 * valid draw is possible. Returns null if none exists.
 */
export function draw(n: number, exclusions: [number, number][] = [], rand: Rand = cryptoRand): number[] | null {
  if (n < 2) return null;
  const bad = Array.from({ length: n }, () => new Set<number>());
  for (const [a, b] of exclusions) { bad[a].add(b); bad[b].add(a); }
  const shuffle = <T,>(a: T[]): T[] => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const order = shuffle(Array.from({ length: n }, (_, i) => i));
  const taken = new Array(n).fill(false);
  const res: number[] = new Array(n).fill(-1);
  let steps = 0;
  const go = (k: number): boolean => {
    if (k === n) return true;
    if (++steps > 200000) return false;
    const g = order[k];
    for (const r of shuffle(Array.from({ length: n }, (_, i) => i))) {
      if (r === g || taken[r] || bad[g].has(r)) continue;
      taken[r] = true; res[g] = r;
      if (go(k + 1)) return true;
      taken[r] = false; res[g] = -1;
    }
    return false;
  };
  return go(0) ? res : null;
}

// Private links: the payload is XORed with a random key and both go in the URL hash (after the #, so
// they are never sent to a server). This hides the answer from a casual glance, it is not strong secrecy.
const b64u = (b: Uint8Array): string => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s: string): Uint8Array => {
  const t = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(t); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
export interface Note { giver: string; receiver: string; budget?: string; note?: string }
export function encodeNote(note: Note, key?: Uint8Array): string {
  const k = key ?? (() => { const a = new Uint8Array(8); crypto.getRandomValues(a); return a; })();
  const data = new TextEncoder().encode(JSON.stringify([note.giver, note.receiver, note.budget ?? '', note.note ?? '']));
  const x = data.map((v, i) => v ^ k[i % k.length]);
  return 'k=' + b64u(k) + '&d=' + b64u(x);
}
export function decodeNote(hash: string): Note | null {
  try {
    const p = new URLSearchParams(hash.replace(/^#/, ''));
    const ks = p.get('k'), ds = p.get('d');
    if (!ks || !ds) return null;
    const k = unb64u(ks); const x = unb64u(ds);
    const arr = JSON.parse(new TextDecoder().decode(x.map((v, i) => v ^ k[i % k.length])));
    if (!Array.isArray(arr) || typeof arr[0] !== 'string' || typeof arr[1] !== 'string') return null;
    return { giver: arr[0], receiver: arr[1], budget: String(arr[2] ?? ''), note: String(arr[3] ?? '') };
  } catch { return null; }
}
