import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/random-team-generator.ts';
const seeded = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
eq(L.parseNames('Asha, 4\n\n  Ben  \nChen,2\nSmith, John'), [{ name: 'Asha', skill: 4 }, { name: 'Ben', skill: 0 }, { name: 'Chen', skill: 2 }, { name: 'Smith, John', skill: 0 }], 'parseNames');
eq(L.parsePairs('Asha, Ben\nCal & Dev & Eli'), [['Asha', 'Ben'], ['Cal', 'Dev'], ['Cal', 'Eli'], ['Dev', 'Eli']], 'parsePairs');
eq(L.teamSizes(10, 3), [4, 3, 3], 'teamSizes 10 into 3');
eq([L.teamCount(10, 'size', 4), L.teamCount(10, 'count', 99), L.teamCount(3, 'size', 0)], [3, 10, 3], 'teamCount');
// worked example: skills 4,3,2,1 into 2 teams -> totals 5 and 5
const ppl = L.parseNames('Asha, 4\nBen, 3\nChen, 2\nDev, 1');
for (let s = 1; s <= 20; s++) {
  const r = L.makeTeams(ppl, { mode: 'count', n: 2, rng: seeded(s) });
  eq(r.teams.map((t) => t.total), [5, 5], 'balanced totals seed ' + s);
}
// sizes differ by at most 1 and everyone is used once
for (let s = 1; s <= 30; s++) {
  const names = Array.from({ length: 23 }, (_, i) => ({ name: 'P' + i, skill: (i * 7) % 5 }));
  const r = L.makeTeams(names, { mode: 'count', n: 5, rng: seeded(s) });
  const sz = r.teams.map((t) => t.members.length);
  ok(Math.max(...sz) - Math.min(...sz) <= 1, 'sizes within 1, seed ' + s);
  const all = r.teams.flatMap((t) => t.members.map((m) => m.name)).sort();
  eq(all, names.map((p) => p.name).sort(), 'every name used once, seed ' + s);
  const tot = r.teams.map((t) => t.total);
  ok(Math.max(...tot) - Math.min(...tot) <= 4, 'skill totals close, seed ' + s);
}
// keep apart
for (let s = 1; s <= 30; s++) {
  const names = ['A', 'B', 'C', 'D', 'E', 'F'].map((n) => ({ name: n, skill: 0 }));
  const r = L.makeTeams(names, { mode: 'count', n: 2, rng: seeded(s), apart: [['a', 'B'], ['C', 'D'], ['A', 'C']] });
  const team = (n) => r.teams.findIndex((t) => t.members.some((m) => m.name === n));
  ok(team('A') !== team('B') && team('C') !== team('D') && team('A') !== team('C') && r.broken.length === 0, 'keep-apart honoured, seed ' + s);
}
// impossible pair is reported, unknown names ignored
const imp = L.makeTeams([{ name: 'A', skill: 0 }, { name: 'B', skill: 0 }], { mode: 'count', n: 1, rng: seeded(1), apart: [['A', 'B'], ['A', 'Zed']] });
eq([imp.broken.length, imp.ignoredPairs], [1, ['A, Zed']], 'one team cannot split a pair');
eq(L.teamNames(2, 'numbered', seeded(1)), ['Team 1', 'Team 2'], 'numbered names');
eq(new Set(L.teamNames(20, 'fun', seeded(1))).size, 20, 'fun names are unique even past the list');
ok(L.formatText(L.makeTeams(ppl, { mode: 'count', n: 2, rng: seeded(1) })).startsWith('Team 1\n- '), 'formatText');
const r = L.cryptoRng()(); ok(r >= 0 && r < 1, 'cryptoRng in range');
