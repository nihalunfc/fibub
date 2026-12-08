// Figures for src/blog/discoveries/curcumin-biofilm-assay-24-well-plate-cannot-hold-its-own-triplicates.md,
// made with the maths of the Plate layout designer (src/lib/sci/plate.ts: PLATES, order, layout, names, wellName).
// Run: node scripts/blog-figures/curcumin-biofilm-assay-24-well-plate-cannot-hold-its-own-triplicates.mjs
import fs from 'node:fs';
import { PLATES, order, layout, names, wellName } from '../../src/lib/sci/plate.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/curcumin-biofilm-assay-24-well-plate-cannot-hold-its-own-triplicates.md', import.meta.url);

// From the paper: Hamzah et al. (2020), BIO Web Conf. 28: 04001, doi:10.1051/bioconf/20202804001 (CC BY 4.0).
// Stated in words: three agents (curcumin, nystatin, chloramphenicol); concentrations named 0.125, 0.25 and 1 % b/v
// inside a stated 0.125-1 % range; every experiment in triplicate; one polymicrobial culture.
const REPS = 3;
const NAMED = names('Cur 0.125, Cur 0.25, Cur 1, Nys 0.125, Nys 0.25, Nys 1, Chl 0.125, Chl 0.25, Chl 1');
const SERIES = names('Cur 0.125, Cur 0.25, Cur 0.5, Cur 1, Nys 0.125, Nys 0.25, Nys 0.5, Nys 1, Chl 0.125, Chl 0.25, Chl 0.5, Chl 1');

const opts = (size, skipEdge, repsAcross) => ({ size, byColumn: false, repsAcross, skipEdge, skip: new Set() });
const namedGroups = [{ kind: 'sample', names: NAMED, reps: REPS }, { kind: 'control', names: ['Growth'], reps: REPS }];
const seriesGroups = [{ kind: 'sample', names: SERIES, reps: REPS }, { kind: 'control', names: ['Growth'], reps: REPS }, { kind: 'blank', names: ['Medium'], reps: REPS }];

const SIZES = [6, 12, 24, 48, 96, 384];
const idx = SIZES.map((_, i) => i);
const wholeWells = SIZES.map((s) => order(opts(s, false, true)).length);
const innerWells = SIZES.map((s) => order(opts(s, true, true)).length);
const condsWhole = wholeWells.map((w) => Math.floor(w / REPS));
const condsInner = innerWells.map((w) => Math.floor(w / REPS));

// --- Figure 1: conditions a plate holds in triplicate, with and without the edge wells.
const fig1 = chart({
  title: 'Conditions in triplicate that a plate holds',
  xLabel: 'Plate format (wells)', yLabel: 'Conditions',
  series: [
    { name: 'All wells used', kind: 'step', x: idx, y: condsWhole },
    { name: 'Edge wells left empty', kind: 'step', x: idx, y: condsInner, dash: '4 4' },
  ],
  xTicks: idx, xFmt: (t) => String(SIZES[t] ?? ''),
  yDomain: [0, 130],
  hlines: [{ y: 10, text: 'named design: 10 conditions' }, { y: 14, text: 'full series: 14' }],
  desc: `A 24-well plate holds ${condsWhole[2]} conditions in triplicate, or ${condsInner[2]} with the edge wells spared; a 96-well plate holds ${condsWhole[4]} and ${condsInner[4]}. The paper's named design has 10 conditions.`,
  height: 290,
});

// --- Figure 2: the 14-condition design on a 96-well plate with the edge wells spared.
const res = layout(seriesGroups, opts(96, true, true));
const [R, C] = PLATES[96];
const CELL = 30, PAD = 26, W = PAD + C * CELL + 10, H = PAD + R * CELL + 48;
const FILL = { sample: 'var(--c-blog)', control: 'var(--c-tools)', blank: 'var(--ink)' };
const svg2 = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="A 96-well plate map. ${res.placed} wells of the 14-condition design sit in the 60 inner wells, with every edge well empty." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:11px system-ui,sans-serif">`];
svg2.push(`<title>The 14-condition design on a 96-well plate, edges spared</title>`);
for (let c = 0; c < C; c++) svg2.push(`<text x="${PAD + c * CELL + CELL / 2}" y="${PAD - 8}" text-anchor="middle" style="fill:var(--muted)">${c + 1}</text>`);
for (let r = 0; r < R; r++) svg2.push(`<text x="${PAD - 8}" y="${PAD + r * CELL + CELL / 2 + 4}" text-anchor="end" style="fill:var(--muted)">${wellName(r, 0)[0]}</text>`);
const cxOf = (w) => PAD + w.c * CELL + CELL / 2, cyOf = (w) => PAD + w.r * CELL + CELL / 2;
const dots = (ws) => ws.map((w) => `<circle cx="${cxOf(w)}" cy="${cyOf(w)}" r="12"/>`).join('');
svg2.push(`<g style="fill:none;stroke:var(--line)">${dots(res.wells.filter((w) => !w.kind))}</g>`);
for (const k of ['sample', 'control', 'blank']) {
  const ws = res.wells.filter((w) => w.kind === k);
  if (ws.length) svg2.push(`<g style="fill:${FILL[k]};fill-opacity:.85;stroke:var(--line)">${dots(ws)}</g>`);
}
svg2.push(`<circle cx="${PAD + 6}" cy="${H - 32}" r="5" style="fill:var(--c-blog);fill-opacity:.85"/><text x="${PAD + 15}" y="${H - 28}" style="fill:var(--muted)">agent x concentration</text>`);
svg2.push(`<circle cx="${PAD + 175}" cy="${H - 32}" r="5" style="fill:var(--c-tools);fill-opacity:.85"/><text x="${PAD + 184}" y="${H - 28}" style="fill:var(--muted)">growth control</text>`);
svg2.push(`<circle cx="${PAD + 285}" cy="${H - 32}" r="5" style="fill:var(--ink);fill-opacity:.85"/><text x="${PAD + 294}" y="${H - 28}" style="fill:var(--muted)">medium blank</text>`);
svg2.push(watermark(W, H));
svg2.push('</svg>');

// --- Figure 3: replicates per condition that fit, for the 14-condition design.
const CONDS = SERIES.length + 2;
const repsWhole = wholeWells.map((w) => Math.floor(w / CONDS));
const repsInner = innerWells.map((w) => Math.floor(w / CONDS));
const fig3 = chart({
  title: `Replicates per condition that fit a ${CONDS}-condition design`,
  xLabel: 'Plate format (wells)', yLabel: 'Replicates',
  series: [
    { name: 'All wells used', kind: 'step', x: idx, y: repsWhole },
    { name: 'Edge wells left empty', kind: 'step', x: idx, y: repsInner, dash: '4 4' },
  ],
  xTicks: idx, xFmt: (t) => String(SIZES[t] ?? ''),
  yDomain: [0, 28],
  hlines: [{ y: 3, text: 'triplicate' }],
  desc: `For ${CONDS} conditions a 24-well plate fits ${repsWhole[2]} replicate, a 48-well plate ${repsWhole[3]} and a 96-well plate ${repsWhole[4]} (${repsInner[4]} with the edge wells spared).`,
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'capacity', figure(fig1, `Figure 1. How many conditions each plate format holds in triplicate, worked out by the Plate layout designer's own well ordering, with and without the edge wells. The paper's named design needs 10 conditions (30 wells) and the full doubling series 14 (42 wells).`));
md = inject(md, 'map', figure(svg2.join(''), `Figure 2. The 14-condition design placed by the tool on a 96-well plate with every edge well left empty: all ${res.placed} wells it needs, inside the 60 inner wells. This is a reconstruction of the paper's stated design, not a figure from the paper.`));
md = inject(md, 'reps', figure(fig3, `Figure 3. The same arithmetic the other way round: replicates per condition that fit, for the ${CONDS}-condition design. A 24-well plate falls below triplicate; a 96-well plate stays above it even with the edges spared.`));
fs.writeFileSync(ART, md);

console.log('named design: needed', layout(namedGroups, opts(96, false, true)).needed);
console.log('on 24, blocks:', layout(namedGroups, opts(24, false, true)).placed, 'sequential:', layout(namedGroups, opts(24, false, false)).placed);
console.log('on 96:', layout(namedGroups, opts(96, false, true)).placed, 'inner 96:', layout(namedGroups, opts(96, true, true)).placed);
console.log('series needed', res.needed, 'placed inner 96', res.placed, 'inner 24', layout(seriesGroups, opts(24, true, true)).placed);
console.log('inner wells', SIZES.map((s, i) => `${s}:${innerWells[i]}`).join(' '));
console.log('conds whole', condsWhole.join(' '), '| inner', condsInner.join(' '));
console.log('reps whole', repsWhole.join(' '), '| inner', repsInner.join(' '));
const a = [78.50, 74.94], b = [62.23, 59.43];
const f = (b[0] * a[0] + b[1] * a[1]) / (a[0] ** 2 + a[1] ** 2);
console.log('ratios', b.map((x, i) => (x / a[i]).toFixed(5)).join(' '), 'one factor', f.toFixed(5), 'leftovers', a.map((x, i) => (b[i] - f * x).toFixed(3)).join(' '));
console.log('fig sizes (bytes):', fig1.length, svg2.join('').length, fig3.length);
