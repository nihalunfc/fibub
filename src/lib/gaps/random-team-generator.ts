// Random team generator: pure logic with an injectable rng (returns a number in [0,1)). No DOM.
export type Person = { name: string; skill: number };
export type Team = { name: string; members: Person[]; total: number };
export type TeamResult = { teams: Team[]; broken: [string, string][]; ignoredPairs: string[] };
export type Rng = () => number;

/** Read "Name" or "Name, 4" lines. The last comma or tab before a number is the skill. Blank lines are skipped. */
export function parseNames(text: string): Person[] {
  const out: Person[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(.*?)[,\t]\s*(-?\d+(?:\.\d+)?)$/);
    if (m && m[1].trim()) out.push({ name: m[1].trim(), skill: parseFloat(m[2]) });
    else out.push({ name: line, skill: 0 });
  }
  return out;
}

/** Read keep-apart pairs, one per line: "Asha, Ben" or "Asha & Ben". Groups of 3 or more names make every pair. */
export function parsePairs(text: string): [string, string][] {
  const out: [string, string][] = [];
  for (const raw of text.split(/\r?\n/)) {
    const names = raw.split(/[,&;|]/).map((s) => s.trim()).filter(Boolean);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) out.push([names[i], names[j]]);
  }
  return out;
}

export function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const FUN_NAMES = ['Red Rockets', 'Blue Jays', 'Green Giants', 'Golden Eagles', 'Purple Panthers', 'Silver Sharks', 'Orange Owls', 'Mighty Mice', 'Flying Foxes', 'Thunder Tigers', 'Cosmic Cats', 'Wild Wolves', 'Brave Bears', 'Lucky Lions', 'Swift Swans', 'Happy Hippos'];

export function teamNames(n: number, style: 'numbered' | 'fun', rng: Rng): string[] {
  if (style === 'numbered') return Array.from({ length: n }, (_, i) => `Team ${i + 1}`);
  const pool = shuffle(FUN_NAMES, rng);
  return Array.from({ length: n }, (_, i) => (i < pool.length ? pool[i] : `${pool[i % pool.length]} ${Math.floor(i / pool.length) + 1}`));
}

/** How many teams: a set number, or enough teams of about `size`. Never more teams than people. */
export function teamCount(people: number, mode: 'count' | 'size', n: number): number {
  const v = Math.max(1, Math.floor(n) || 1);
  return Math.max(1, Math.min(people, mode === 'count' ? v : Math.ceil(people / v)));
}

/** Team sizes: as even as possible (differ by at most 1). The bigger teams are the first `extra` ones. */
export function teamSizes(people: number, teams: number): number[] {
  const base = Math.floor(people / teams), extra = people % teams;
  return Array.from({ length: teams }, (_, i) => base + (i < extra ? 1 : 0));
}

type Opts = { mode: 'count' | 'size'; n: number; rng: Rng; apart?: [string, string][]; names?: 'numbered' | 'fun' };

export function makeTeams(people: Person[], o: Opts): TeamResult {
  const T = teamCount(people.length, o.mode, o.n);
  const rng = o.rng;
  const key = (s: string) => s.trim().toLowerCase();
  // Which names each person must avoid (by index, so duplicate names still work).
  const idxOf = new Map<string, number[]>();
  people.forEach((p, i) => { const k = key(p.name); idxOf.set(k, [...(idxOf.get(k) || []), i]); });
  const avoid: Set<number>[] = people.map(() => new Set());
  const ignoredPairs: string[] = [];
  for (const [a, b] of o.apart || []) {
    const A = idxOf.get(key(a)), B = idxOf.get(key(b));
    if (!A || !B) { ignoredPairs.push(`${a}, ${b}`); continue; }
    for (const i of A) for (const j of B) if (i !== j) { avoid[i].add(j); avoid[j].add(i); }
  }
  // Capacity of each team; the bigger ones are picked at random.
  const sizes = teamSizes(people.length, T);
  const caps = shuffle(sizes, rng);
  // Shuffle, then strongest first (ties stay in shuffled order).
  const order = shuffle(people.map((_, i) => i), rng).sort((a, b) => people[b].skill - people[a].skill);
  const groups: number[][] = Array.from({ length: T }, () => []);
  const totals = new Array(T).fill(0);
  const clash = (i: number, t: number) => groups[t].some((j) => avoid[i].has(j));
  for (const i of order) {
    let best = -1;
    for (const pass of [true, false]) {
      for (let t = 0; t < T; t++) {
        if (groups[t].length >= caps[t] || (pass && clash(i, t))) continue;
        if (best < 0 || totals[t] < totals[best] || (totals[t] === totals[best] && groups[t].length < groups[best].length) || (totals[t] === totals[best] && groups[t].length === groups[best].length && rng() < 0.5)) best = t;
      }
      if (best >= 0) break;
    }
    groups[best].push(i); totals[best] += people[i].skill;
  }
  // Repair: swap people between teams to remove clashes where a swap is clean for both sides.
  const total = (t: number) => groups[t].reduce((s, i) => s + people[i].skill, 0);
  for (let round = 0; round < 3; round++) {
    for (let t = 0; t < T; t++) for (const i of groups[t].slice()) {
      if (!groups[t].some((j) => avoid[i].has(j))) continue;
      swap: for (let u = 0; u < T; u++) {
        if (u === t) continue;
        for (const j of groups[u]) {
          const gt = groups[t].filter((x) => x !== i), gu = groups[u].filter((x) => x !== j);
          if (gt.some((x) => avoid[j].has(x)) || gu.some((x) => avoid[i].has(x))) continue;
          groups[t] = [...gt, j]; groups[u] = [...gu, i]; break swap;
        }
      }
    }
  }
  const names = teamNames(T, o.names || 'numbered', rng);
  const teams: Team[] = groups.map((g, t) => ({ name: names[t], members: g.map((i) => people[i]), total: total(t) }));
  const broken: [string, string][] = [];
  groups.forEach((g) => { for (const i of g) for (const j of g) if (i < j && avoid[i].has(j)) broken.push([people[i].name, people[j].name]); });
  return { teams, broken, ignoredPairs };
}

/** Plain text for copying: team name, then one name per line. */
export function formatText(res: TeamResult, showSkill = false): string {
  return res.teams.map((t) => `${t.name}${showSkill ? ` (total ${t.total})` : ''}\n` + t.members.map((m) => `- ${m.name}${showSkill ? ` (${m.skill})` : ''}`).join('\n')).join('\n\n');
}

/** A random rng from the browser or Node crypto. */
export function cryptoRng(): Rng {
  const b = new Uint32Array(1);
  return () => { globalThis.crypto.getRandomValues(b); return b[0] / 4294967296; };
}
