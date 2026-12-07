// RICE = reach x impact x confidence / effort. ICE = impact x confidence x ease.
export type Mode = 'rice' | 'ice';
export type Idea = { name: string; reach: number; impact: number; conf: number; effort: number; ease: number };

/** Score for one idea; confidence is a percentage (0 to 100). NaN when an input is missing or effort is 0. */
export function score(i: Idea, mode: Mode): number {
  const c = i.conf / 100;
  if (mode === 'rice') {
    if (![i.reach, i.impact, i.conf, i.effort].every(Number.isFinite) || i.effort <= 0 || i.reach < 0 || i.impact < 0 || i.conf < 0) return NaN;
    return (i.reach * i.impact * c) / i.effort;
  }
  if (![i.impact, i.conf, i.ease].every(Number.isFinite) || i.impact < 0 || i.conf < 0 || i.ease < 0) return NaN;
  return i.impact * c * i.ease;
}

export type Ranked = { idea: Idea; score: number; rank: number };

/** Ideas with scores and a rank (1 = best; ties share a rank). Unscorable ideas come last with rank 0. */
export function rank(ideas: Idea[], mode: Mode): Ranked[] {
  const list = ideas.map((idea) => ({ idea, score: score(idea, mode), rank: 0 }));
  const ok = list.filter((x) => Number.isFinite(x.score)).sort((a, b) => b.score - a.score);
  ok.forEach((x, k) => { x.rank = k > 0 && Math.abs(ok[k - 1].score - x.score) < 1e-12 ? ok[k - 1].rank : k + 1; });
  return list;
}

export type SortKey = 'name' | 'reach' | 'impact' | 'conf' | 'effort' | 'ease' | 'score';
/** Sorted copy; unscorable rows stay at the bottom for score sorts. */
export function sortBy(list: Ranked[], key: SortKey, dir: 1 | -1): Ranked[] {
  const val = (x: Ranked) => (key === 'score' ? x.score : key === 'name' ? x.idea.name.toLowerCase() : (x.idea as any)[key]);
  return [...list].sort((a, b) => {
    const A = val(a), B = val(b);
    const an = typeof A === 'number' && !Number.isFinite(A), bn = typeof B === 'number' && !Number.isFinite(B);
    if (an || bn) return an === bn ? 0 : an ? 1 : -1;
    return (A < B ? -1 : A > B ? 1 : 0) * dir;
  });
}

const q = (s: string) => (/[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
export function toCsv(list: Ranked[], mode: Mode): string {
  const head = mode === 'rice' ? ['Rank', 'Idea', 'Reach', 'Impact', 'Confidence %', 'Effort', 'RICE score'] : ['Rank', 'Idea', 'Impact', 'Confidence %', 'Ease', 'ICE score'];
  const lines = [head.join(',')];
  for (const { idea: i, score: s, rank: r } of list) {
    const sc = Number.isFinite(s) ? String(+s.toFixed(3)) : '';
    lines.push((mode === 'rice' ? [r || '', q(i.name), i.reach, i.impact, i.conf, i.effort, sc] : [r || '', q(i.name), i.impact, i.conf, i.ease, sc]).join(','));
  }
  return lines.join('\n');
}
