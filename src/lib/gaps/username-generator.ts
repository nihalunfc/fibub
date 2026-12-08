// Username generator logic. Takes an rng function (returns a number from 0 up to but not including 1) so tests are deterministic.
export type Rng = () => number;
export type Sep = 'none' | '_' | '.';
export type Opts = { name: string; hobby: string; combine: boolean; words: boolean; numbers: boolean; leet: boolean; short: boolean; sep: Sep; maxLen: number; count: number };

export const ADJECTIVES = ['happy', 'swift', 'brave', 'quiet', 'clever', 'lucky', 'sunny', 'cosmic', 'silent', 'wild', 'mighty', 'gentle', 'bright', 'cool', 'fuzzy', 'sneaky', 'epic', 'misty', 'golden', 'crimson', 'frosty', 'jolly', 'nimble', 'rapid', 'royal', 'stormy', 'lunar', 'solar', 'witty', 'zesty', 'daring', 'calm', 'noble', 'plucky', 'fierce', 'dreamy', 'electric', 'ancient', 'tiny', 'turbo'];
export const NOUNS = ['fox', 'panda', 'tiger', 'falcon', 'otter', 'wolf', 'owl', 'dragon', 'comet', 'river', 'rocket', 'pixel', 'ninja', 'wizard', 'pirate', 'robot', 'koala', 'badger', 'raven', 'lynx', 'maple', 'ember', 'canyon', 'harbor', 'meteor', 'phoenix', 'sparrow', 'walrus', 'yeti', 'zebra', 'cactus', 'beacon', 'drifter', 'knight', 'rider', 'sailor', 'hunter', 'cloud', 'storm', 'orbit'];

const LEET: Record<string, string> = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7' };

const pick = <T>(list: T[], rng: Rng): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** Lower-case letters and digits only, split into words. */
export function tokens(text: string): string[] {
  return text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/** Swap letters for look-alike digits. `chance` is the share of swappable letters changed (0 to 1). */
export function leetspeak(s: string, rng: Rng, chance = 0.8): string {
  let out = '';
  for (const ch of s) out += LEET[ch] && rng() < chance ? LEET[ch] : ch;
  return out;
}

function digits(rng: Rng): string {
  const kind = Math.floor(rng() * 3);
  if (kind === 0) return String(10 + Math.floor(rng() * 90));
  if (kind === 1) return String(100 + Math.floor(rng() * 900));
  return String(1980 + Math.floor(rng() * 40));
}

/** Make one username. */
export function makeOne(o: Opts, rng: Rng): string {
  const nameT = tokens(o.name), hobbyT = tokens(o.hobby);
  const mine = [...nameT, ...hobbyT];
  let parts: string[];
  if (o.words || !mine.length) {
    const adj = pick(ADJECTIVES, rng);
    const noun = hobbyT.length && rng() < 0.5 ? pick(hobbyT, rng) : pick(NOUNS, rng);
    parts = nameT.length && rng() < 0.3 ? [pick(nameT, rng), noun] : [adj, noun];
  } else if (o.combine && mine.length > 1) {
    const a = nameT.length ? pick(nameT, rng) : pick(hobbyT, rng);
    const b = hobbyT.length ? pick(hobbyT, rng) : pick(nameT.slice(1).length ? nameT.slice(1) : nameT, rng);
    parts = rng() < 0.5 ? [a, b] : [b, a];
  } else {
    parts = [pick(mine, rng)];
  }
  if (o.short) parts = parts.map((p) => p.slice(0, 3 + Math.floor(rng() * 3)));
  const sep = o.sep === 'none' ? '' : o.sep;
  let num = o.numbers ? digits(rng) : '';
  const build = () => {
    let s = parts.join(sep);
    if (o.leet) s = leetspeak(s, rng);
    return s + (num ? (sep && parts.length > 0 && rng() < 0.3 ? sep : '') + num : '');
  };
  // Fit the length limit: shorten the number, then trim the last part, then cut.
  let u = build();
  const max = Math.max(3, Math.floor(o.maxLen) || 3);
  while (u.length > max && num.length > 2) { num = num.slice(0, -1); u = build(); }
  while (u.length > max && parts.length > 1 && parts[parts.length - 1].length > 2) { parts[parts.length - 1] = parts[parts.length - 1].slice(0, -1); u = build(); }
  if (u.length > max) u = u.slice(0, max);
  return u.replace(/[._]+$/, '') || u;
}

/** Make `count` different usernames (fewer if the options cannot give that many). */
export function generate(o: Opts, rng: Rng): string[] {
  const out: string[] = [], seen = new Set<string>();
  const want = Math.max(1, Math.min(100, Math.floor(o.count) || 1));
  for (let tries = 0; out.length < want && tries < want * 40; tries++) {
    const u = makeOne(o, rng);
    if (u.length >= 3 && !seen.has(u)) { seen.add(u); out.push(u); }
  }
  return out;
}
