// #T1538 League table: parse results, build standings, break ties. Pure TypeScript, no DOM.
export type Match = { home: string; away: string; hg: number; ag: number };
export type Row = { team: string; p: number; w: number; d: number; l: number; gf: number; ga: number; gd: number; pts: number; rank: number };
export type Scoring = { win: number; draw: number; loss: number };
export type TieOrder = 'gd-gf-h2h' | 'gf-gd-h2h' | 'h2h-gd-gf' | 'h2h-gf-gd';
export const TIE_ORDERS: Record<TieOrder, { label: string; keys: ('gd' | 'gf' | 'h2h')[] }> = {
  'gd-gf-h2h': { label: 'Goal difference, goals scored, head-to-head', keys: ['gd', 'gf', 'h2h'] },
  'gf-gd-h2h': { label: 'Goals scored, goal difference, head-to-head', keys: ['gf', 'gd', 'h2h'] },
  'h2h-gd-gf': { label: 'Head-to-head, goal difference, goals scored', keys: ['h2h', 'gd', 'gf'] },
  'h2h-gf-gd': { label: 'Head-to-head, goals scored, goal difference', keys: ['h2h', 'gf', 'gd'] },
};

const RE = /^(.+?)\s+(\d{1,3})\s*(?:-|–|—|:|x)\s*(\d{1,3})\s+(.+)$/i;
export function parseResults(text: string): { matches: Match[]; bad: string[] } {
  const matches: Match[] = []; const bad: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/\s+/g, ' ');
    if (!line || line.startsWith('#')) continue;
    const m = RE.exec(line);
    if (!m) { bad.push(raw.trim()); continue; }
    const home = m[1].trim(), away = m[4].trim();
    if (home.toLowerCase() === away.toLowerCase()) { bad.push(raw.trim()); continue; }
    matches.push({ home, away, hg: +m[2], ag: +m[3] });
  }
  return { matches, bad };
}

type Acc = { team: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number };
function tally(teams: string[], matches: Match[], sc: Scoring): Map<string, Acc> {
  const map = new Map<string, Acc>();
  for (const t of teams) map.set(t, { team: t, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
  for (const m of matches) {
    const h = map.get(m.home), a = map.get(m.away);
    if (!h || !a) continue;
    h.p++; a.p++; h.gf += m.hg; h.ga += m.ag; a.gf += m.ag; a.ga += m.hg;
    if (m.hg > m.ag) { h.w++; a.l++; h.pts += sc.win; a.pts += sc.loss; }
    else if (m.hg < m.ag) { a.w++; h.l++; a.pts += sc.win; h.pts += sc.loss; }
    else { h.d++; a.d++; h.pts += sc.draw; a.pts += sc.draw; }
  }
  return map;
}

export function standings(matches: Match[], sc: Scoring, order: TieOrder): Row[] {
  const names = new Map<string, string>(); // case-insensitive name -> first spelling
  const fix = (n: string) => { const k = n.toLowerCase(); if (!names.has(k)) names.set(k, n); return names.get(k)!; };
  const ms = matches.map((m) => ({ ...m, home: fix(m.home), away: fix(m.away) }));
  const teams = [...names.values()];
  const all = tally(teams, ms, sc);
  const keysList = TIE_ORDERS[order].keys;
  const rank = (group: string[], keys: string[], depth: number): string[] => {
    if (group.length <= 1) return group;
    if (!keys.length) return [...group].sort((a, b) => a.localeCompare(b));
    const [k, ...rest] = keys;
    let key: (t: string) => number[];
    if (k === 'h2h') {
      const sub = tally(group, ms.filter((m) => group.includes(m.home) && group.includes(m.away)), sc);
      key = (t) => { const r = sub.get(t)!; return [r.pts, r.gf - r.ga, r.gf]; };
    } else if (k === 'pts') key = (t) => [all.get(t)!.pts];
    else if (k === 'gd') key = (t) => [all.get(t)!.gf - all.get(t)!.ga];
    else key = (t) => [all.get(t)!.gf];
    const cmp = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0; };
    const sorted = [...group].sort((a, b) => cmp(key(a), key(b)));
    const out: string[] = [];
    let i = 0;
    while (i < sorted.length) {
      let j = i + 1;
      while (j < sorted.length && cmp(key(sorted[i]), key(sorted[j])) === 0) j++;
      const block = sorted.slice(i, j);
      // a head-to-head that cannot separate anyone moves on to the next rule
      out.push(...(k === 'h2h' && block.length === group.length ? rank(block, rest, depth + 1) : rank(block, rest, depth + 1)));
      i = j;
    }
    return out;
  };
  const ordered = rank(teams, ['pts', ...keysList], 0);
  const rows: Row[] = ordered.map((t) => { const r = all.get(t)!; return { ...r, gd: r.gf - r.ga, rank: 0 }; });
  // equal on every rule: same rank number, listed A to Z
  rows.forEach((r, i) => {
    if (i && same(rows[i - 1], r, keysList, ms, sc, teams)) r.rank = rows[i - 1].rank; else r.rank = i + 1;
  });
  return rows;
}
function same(a: Row, b: Row, keys: string[], ms: Match[], sc: Scoring, teams: string[]) {
  if (a.pts !== b.pts) return false;
  for (const k of keys) {
    if (k === 'gd' && a.gd !== b.gd) return false;
    if (k === 'gf' && a.gf !== b.gf) return false;
  }
  if (keys.includes('h2h')) {
    const sub = tally([a.team, b.team], ms.filter((m) => (m.home === a.team && m.away === b.team) || (m.home === b.team && m.away === a.team)), sc);
    const x = sub.get(a.team)!, y = sub.get(b.team)!;
    if (x.pts !== y.pts || x.gf - x.ga !== y.gf - y.ga) return false;
  }
  return true;
}

export function toCsv(rows: Row[]): string {
  const q = (s: string | number) => { const t = String(s); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const head = ['Pos', 'Team', 'P', 'W', 'D', 'L', 'GF', 'GA', 'GD', 'Pts'];
  return [head, ...rows.map((r) => [r.rank, r.team, r.p, r.w, r.d, r.l, r.gf, r.ga, r.gd, r.pts])].map((r) => r.map(q).join(',')).join('\n') + '\n';
}
