// Figures for src/blog/discoveries/harbor-seal-time-budgets-sum-to-100-7-and-what-a-transition-count-implies.md,
// made with the maths of the Ethogram logger (src/lib/sci/ethogram.ts: bouts, analyse).
// Run: node scripts/blog-figures/harbor-seal-time-budgets-sum-to-100-7-and-what-a-transition-count-implies.mjs
import fs from 'node:fs';
import { analyse } from '../../src/lib/sci/ethogram.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/harbor-seal-time-budgets-sum-to-100-7-and-what-a-transition-count-implies.md', import.meta.url);

// Inputs: Briguori, Carlino, Carpino, Giglio, Leonetti, Romano, Castiglioni and Sperone (2025),
// J. Zool. Bot. Gard. 6(4): 64, doi:10.3390/jzbg6040064 (CC BY 4.0). Every number below is printed in the paper.
const PROTOCOL = { startH: 9, endH: 16.5, scanMin: 5, breakMin: 90, focalMin: 15, seals: 4, scanDays: 28, focalDays: 20 };
const BUDGET = {
  Group: { cats: { Moving: 65, Resting: 28, Playing: 4.5, 'Interaction, social interaction and out of view': 3 }, parts: null },
  Zoe: { cats: { Moving: 87, Resting: 12, 'Play and affiliative': 1 }, parts: { 'SUW-U': 50, 'SUW-D + SHAW': 37, 'R-D': 10, 'R-V': 1.5, 'Play and affiliative': 1 } },
  Schizzo: { cats: { Resting: 50, Moving: 40.5, 'SI-SF': 1.22, OUT: 9 }, parts: { 'R-D': 48, 'R-V (50 − 48)': 2, 'SUW-U': 21, SHAW: 16, 'SUW-D': 4, ML: 0.1, 'SI-SF': 1.22, OUT: 9 } },
  Mohana: { cats: { Moving: 70, Resting: 18, Playing: 12 }, parts: { 'SUW-U': 35, SHAW: 22, 'SUW-D': 13, 'PL-E': 11, 'Playing, rest of': 1, Resting: 18 } },
  Rhea: { cats: { Moving: 61, Resting: 32, 'PL-C': 1.58, SI: 0.2, I: 0.3, OUT: 1 }, parts: null },
};
const TRANS = { Zoe: 10009, Schizzo: 4043, Mohana: 8557, Rhea: 7443 };
const SCHIZZO_RD_TO_SUWU = 0.0537; // "R-D→SUW-U 5.37 %" of Schizzo's transitions

const sum = (o) => +Object.values(o).reduce((a, b) => a + b, 0).toFixed(2);
const r2 = (v, n = 2) => +v.toFixed(n);

// The protocol arithmetic, all forced by the printed times.
const dayMin = (PROTOCOL.endH - PROTOCOL.startH) * 60;
const prot = {
  dayMin, scansPerDay: dayMin / PROTOCOL.scanMin + 1, scanIntervals: dayMin / PROTOCOL.scanMin,
  maxScans: PROTOCOL.scanDays * (dayMin / PROTOCOL.scanMin + 1),
  focalDayMin: dayMin - PROTOCOL.breakMin, focalDayH: (dayMin - PROTOCOL.breakMin) / 60,
  perSealMin: (dayMin - PROTOCOL.breakMin) / PROTOCOL.seals, sessionsPerDay: (dayMin - PROTOCOL.breakMin) / PROTOCOL.focalMin,
  sessionsPerSeal: PROTOCOL.focalDays * ((dayMin - PROTOCOL.breakMin) / PROTOCOL.focalMin / PROTOCOL.seals),
  perSealTotalMin: PROTOCOL.focalDays * ((dayMin - PROTOCOL.breakMin) / PROTOCOL.seals),
};
const SESSION_S = PROTOCOL.focalMin * 60, TOTAL_S = prot.perSealTotalMin * 60;

// Binomial standard error of a published share from the maximum number of scans (independence assumed).
const se = (p, n) => 100 * Math.sqrt((p / 100) * (1 - p / 100) / n);

// Reconstruct one focal log per seal that has the paper's printed shares and its transition total, then let the
// Ethogram logger's own analyse() read the bout statistics back off it. The busiest category takes every other
// bout and the rest share the gaps in proportion to their printed shares (OUR assumption, made so that no
// behaviour ever follows itself and the transition count comes out at the paper's figure).
let seed = 64; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
function rebuild(name) {
  const shares = BUDGET[name].cats, keys = Object.keys(shares).sort((a, b) => shares[b] - shares[a]);
  const boutsWanted = TRANS[name] + prot.sessionsPerSeal; // one bout opens each focal session
  const nTop = Math.ceil(boutsWanted / 2), rest = keys.slice(1), restTotal = rest.reduce((s, k) => s + shares[k], 0);
  const nb = [nTop, ...rest.map((k) => Math.max(1, Math.round((boutsWanted - nTop) * shares[k] / restTotal)))];
  const gaps = nb.slice(1).flatMap((n, i) => Array.from({ length: n }, () => i + 1));
  for (let i = gaps.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [gaps[i], gaps[j]] = [gaps[j], gaps[i]]; }
  const order = []; for (let i = 0; i < nb[0]; i++) { order.push(0); if (gaps[i] !== undefined) order.push(gaps[i]); }
  const dur = keys.map((k, i) => (shares[k] / 100) * TOTAL_S / nb[i]);
  const log = []; let t = 0;
  for (const i of order) { log.push({ t: +t.toFixed(3), name: keys[i], kind: 'state' }); t += dur[i]; }
  const a = analyse(log, t, keys.map((k, i) => ({ key: String(i), name: k, kind: 'state' })));
  const st = Object.fromEntries(a.states.map((s) => [s.name, s]));
  return {
    name, transitions: TRANS[name], bouts: order.length, meanBout: r2(TOTAL_S / boutsWanted),
    ratePerMin: r2(TRANS[name] / prot.perSealTotalMin, 3), resting: shares.Resting ?? 0,
    toolBouts: a.bouts.length, toolTransitions: a.transitions, toolLengthS: r2(a.length), toolLengthH: r2(a.length / 3600, 3),
    toolShares: Object.fromEntries(a.states.map((s) => [s.name, r2(s.share * 100, 3)])),
    toolMeanBout: r2(a.bouts.reduce((s, b) => s + (b.end - b.start), 0) / a.bouts.length),
    topCategory: keys[0], topMeanBout: r2(st[keys[0]].mean), topBouts: st[keys[0]].bouts,
  };
}
const SEALS = ['Zoe', 'Schizzo', 'Mohana', 'Rhea'];
const rebuilt = SEALS.map(rebuild);

const res = {
  protocol: prot,
  totals: Object.fromEntries(Object.entries(BUDGET).map(([k, v]) => [k, { cats: sum(v.cats), parts: v.parts ? sum(v.parts) : null }])),
  rheaMovingParts: 37 + 15, rheaShawImplied: 61 - (37 + 15),
  schizzoMovingParts: 21 + 16 + 4 + 0.1,
  minutesFor: Object.fromEntries([0.1, 0.2, 0.3, 1, 1.22, 1.5, 1.58, 4, 9, 48].map((p) => [p, r2(p / 100 * prot.perSealTotalMin)])),
  se95: Object.fromEntries([65, 28, 4.5, 3].map((p) => [p, r2(1.96 * se(p, prot.maxScans))])),
  rebuilt,
  schizzoRdSeconds: r2(0.48 * TOTAL_S), schizzoRdExits: r2(SCHIZZO_RD_TO_SUWU * TRANS.Schizzo, 1),
  schizzoRdMeanMax: r2(0.48 * TOTAL_S / (SCHIZZO_RD_TO_SUWU * TRANS.Schizzo), 1),
};

// Figure 1: does each published time budget add up to 100 %?
const names = Object.keys(BUDGET);
const fig1 = chart({
  title: 'Each published time budget, added up',
  xLabel: 'Budget (1 group, 2 Zoe, 3 Schizzo, 4 Mohana, 5 Rhea)', yLabel: 'Sum of the printed shares (%)',
  series: [
    { name: 'Main categories', kind: 'dots', x: names.map((_, i) => i + 1), y: names.map((n) => res.totals[n].cats), size: 4.4, colour: 'var(--c-tools)' },
    { name: 'Sub-behaviours where printed', kind: 'dots', x: names.map((_, i) => i + 1.14).filter((_, i) => res.totals[names[i]].parts !== null), y: names.map((n) => res.totals[n].parts).filter((v) => v !== null), size: 3.4, colour: 'var(--ink)' },
  ],
  xDomain: [0.6, 5.6], yDomain: [94, 102.5], xTicks: [1, 2, 3, 4, 5],
  hlines: [{ y: 100, text: 'a whole day of behaviour' }],
  desc: `The five time budgets the paper prints add up to ${res.totals.Group.cats}, ${res.totals.Zoe.cats}, ${res.totals.Schizzo.cats}, ${res.totals.Mohana.cats} and ${res.totals.Rhea.cats} per cent. Only two reach exactly 100.`,
  height: 290,
});

// Figure 2: how often each seal changed state, against how much of her day she spent resting.
const fig2 = chart({
  title: 'The quieter the seal, the longer her bouts',
  xLabel: 'Resting share of the time budget (%)', yLabel: 'Mean bout length (seconds)',
  series: [
    { name: '', noLegend: true, kind: 'dots', x: rebuilt.map((r) => r.resting), y: rebuilt.map((r) => r.meanBout), size: 4.4, colour: 'var(--c-tools)' },
    ...rebuilt.map((r) => ({ name: '', noLegend: true, kind: 'dots', x: [r.resting], y: [r.meanBout], size: 0.1, colour: 'var(--c-tools)', label: { text: `${r.name} (${r.transitions.toLocaleString('en-GB')})`, dx: 8, dy: 4 } })),
  ],
  xDomain: [8, 56], yDomain: [8, 29],
  desc: `Mean bout length against resting share for the four seals, with each seal's transition total in brackets. Zoe rests 12 per cent of the time and changes behaviour every ${rebuilt[0].meanBout} seconds; Schizzo rests 50 per cent and changes every ${rebuilt[1].meanBout} seconds.`,
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sums', figure(fig1, `Figure 1. The five time budgets in the paper, each added up. Blue points are the main behaviour categories; black points, offset slightly to the right, are the sub-behaviours where the paper prints them. The dashed line is 100 per cent, which a complete time budget has to reach.`));
md = inject(md, 'bouts', figure(fig2, `Figure 2. Mean bout length for each seal, worked out from her printed transition total and the paper's stated focal effort, against her printed resting share. Transition totals are in brackets. The focal window is 30 hours per seal; a shorter window shortens every bout in proportion.`));
fs.writeFileSync(ART, md);
console.log(JSON.stringify(res, null, 1));
console.log('fig sizes', fig1.length, fig2.length);
