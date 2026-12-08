// Pure logic for the random word generator. Pass the word array in.

/** Short, incomplete list of offensive words and slurs hidden by default. */
export const BLOCKLIST: string[] = [
  'anal', 'anus', 'arse', 'arses', 'bastard', 'bastards', 'bitch', 'bitches', 'bollocks', 'boob', 'boobs', 'bugger', 'butt', 'clit', 'cock', 'cocks', 'coon', 'coons',
  'crap', 'cunt', 'cunts', 'damn', 'dick', 'dicks', 'dyke', 'dykes', 'fag', 'faggot', 'faggots', 'fags', 'fuck', 'fucks', 'fucked', 'fucker', 'fuckers', 'fucking',
  'gook', 'gooks', 'homo', 'homos', 'jap', 'japs', 'kike', 'kikes', 'nazi', 'nazis', 'negro', 'negroes', 'nigger', 'niggers', 'penis', 'piss', 'pissed', 'porn', 'prick', 'pricks',
  'pussy', 'queer', 'rape', 'raped', 'rapes', 'rapist', 'retard', 'retards', 'semen', 'sex', 'shit', 'shits', 'shitty', 'slut', 'sluts', 'spic', 'spics', 'tit', 'tits', 'twat', 'twats',
  'vagina', 'whore', 'whores', 'wank', 'wanker', 'wop', 'wops',
];
const BLOCK = new Set(BLOCKLIST);

/** Unbiased random integer in [0, n) from crypto.getRandomValues. */
export function secureInt(n: number): number {
  if (n <= 1) return 0;
  const lim = Math.floor(0x100000000 / n) * n;
  const a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= lim);
  return a[0] % n;
}

export type Opts = {
  count?: number; minLen?: number; maxLen?: number;
  starts?: string; ends?: string; contains?: string;
  noRepeat?: boolean; filter?: boolean;
};

export function candidates(words: string[], o: Opts): string[] {
  const st = (o.starts || '').toLowerCase().replace(/[^a-z]/g, '');
  const en = (o.ends || '').toLowerCase().replace(/[^a-z]/g, '');
  const co = (o.contains || '').toLowerCase().replace(/[^a-z]/g, '');
  const min = o.minLen ?? 1, max = o.maxLen ?? 99, filter = o.filter !== false;
  return words.filter((w) =>
    w.length >= min && w.length <= max &&
    (!st || w.startsWith(st)) && (!en || w.endsWith(en)) && (!co || w.includes(co)) &&
    !(filter && BLOCK.has(w)));
}

/** Pick words at random. With noRepeat, never the same word twice (fewer come back if the pool is small). */
export function pickWords(words: string[], o: Opts, rand: (n: number) => number = secureInt): { words: string[]; pool: number } {
  const pool = candidates(words, o);
  const count = Math.max(0, Math.min(o.count ?? 10, 1000));
  const out: string[] = [];
  if (!pool.length) return { words: out, pool: 0 };
  if (o.noRepeat) {
    const a = pool.slice();
    const n = Math.min(count, a.length);
    for (let i = 0; i < n; i++) { const j = i + rand(a.length - i); [a[i], a[j]] = [a[j], a[i]]; out.push(a[i]); }
  } else {
    for (let i = 0; i < count; i++) out.push(pool[rand(pool.length)]);
  }
  return { words: out, pool: pool.length };
}
