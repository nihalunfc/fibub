// #T1539 Team generator: split people into random or skill-balanced teams. Pure TypeScript, no DOM.
export type Person = { name: string; skill: number; given: boolean };
export type Team = { members: Person[]; total: number };
export type Result = { teams: Team[]; error?: undefined } | { teams?: undefined; error: string };

/** One name per line, or a single line separated by commas. "Name: 4" gives a skill 1 to 5 (3 if left out). */
export function parseNames(text: string): Person[] {
  let parts = text.split(/\r?\n/);
  const filled = parts.filter((p) => p.trim());
  if (filled.length === 1 && filled[0].includes(',')) parts = filled[0].split(',');
  const out: Person[] = [];
  for (const raw of parts) {
    const s = raw.trim();
    if (!s) continue;
    const m = /^(.*?)\s*[:=]\s*([1-5])$/.exec(s);
    if (m && m[1].trim()) out.push({ name: m[1].trim(), skill: +m[2], given: true });
    else out.push({ name: s, skill: 3, given: false });
  }
  return out;
}
/** Each line is a set of people who must not share a team: "Ann + Ben" or "Ann, Ben, Cy". */
export function parseApart(text: string): string[][] {
  return text.split(/\r?\n/).map((l) => l.split(/[+,&]/).map((x) => x.trim()).filter(Boolean)).filter((g) => g.length > 1);
}
/** Unbiased integer in [0, n) from crypto.getRandomValues (rejection sampling). */
export function cryptoInt(n: number): number {
  const lim = Math.floor(0x100000000 / n) * n; const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}
export function shuffle<T>(arr: T[], rand: (n: number) => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function teamCount(n: number, mode: 'teams' | 'size', v: number): number {
  return mode === 'teams' ? v : Math.ceil(n / v);
}

export function makeTeams(people: Person[], k: number, balanced: boolean, apart: string[][], rand: (n: number) => number = cryptoInt): Result {
  const n = people.length;
  if (n < 2) return { error: 'Add at least 2 names.' };
  if (!Number.isInteger(k) || k < 2) return { error: 'Choose at least 2 teams.' };
  if (k > n) return { error: `You have ${n} names, so you can make at most ${n} teams.` };
  // who must be apart: indexes of people, matched by name without regard to capitals
  const idx = (nm: string) => people.map((p, i) => (p.name.toLowerCase() === nm.toLowerCase() ? i : -1)).filter((i) => i >= 0);
  const foes: Set<number>[] = people.map(() => new Set());
  for (const g of apart) {
    const ids = [...new Set(g.flatMap(idx))];
    if (ids.length > k) return { error: `${g.join(', ')} must all be apart, which needs at least ${ids.length} teams.` };
    for (const a of ids) for (const b of ids) if (a !== b) foes[a].add(b);
  }
  const base = Math.floor(n / k), extra = n % k;
  for (let attempt = 0; attempt < 600; attempt++) {
    const caps = shuffle(Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0)), rand);
    const teams: { ids: number[]; total: number }[] = Array.from({ length: k }, () => ({ ids: [], total: 0 }));
    let order = shuffle(people.map((_, i) => i), rand);
    if (balanced) order = order.sort((a, b) => people[b].skill - people[a].skill); // stable: ties stay shuffled
    // people with keep-apart rules first, they are the hardest to place
    order = [...order.filter((i) => foes[i].size), ...order.filter((i) => !foes[i].size)];
    let ok = true;
    for (const i of order) {
      const open = teams.map((t, ti) => ti).filter((ti) => teams[ti].ids.length < caps[ti] && !teams[ti].ids.some((j) => foes[i].has(j)));
      if (!open.length) { ok = false; break; }
      let pick: number;
      if (balanced) {
        const best = Math.min(...open.map((ti) => teams[ti].total / caps[ti]));
        const tied = open.filter((ti) => Math.abs(teams[ti].total / caps[ti] - best) < 1e-9);
        pick = tied[rand(tied.length)];
      } else pick = open[rand(open.length)];
      teams[pick].ids.push(i); teams[pick].total += people[i].skill;
    }
    if (ok) return { teams: teams.map((t) => ({ members: shuffle(t.ids, rand).map((i) => people[i]), total: t.total })) };
  }
  return { error: 'Could not keep those names apart with these teams. Try fewer keep-apart pairs or more teams.' };
}
