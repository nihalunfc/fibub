// Figures for src/blog/discoveries/municipal-waste-flow-system-loop-and-denominators.md
// Built with the maths of the Sankey diagram tool (src/lib/sci/sankey-diagram.ts: parseRows, findCycle,
// cycleMessage, layoutSankey). Ribbons are drawn here with the page's own colours from that layout.
// Run: node scripts/blog-figures/municipal-waste-flow-system-loop-and-denominators.mjs
import fs from 'node:fs';
import { parseRows, findCycle, cycleMessage, layoutSankey } from '../../src/lib/sci/sankey-diagram.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/municipal-waste-flow-system-loop-and-denominators.md', import.meta.url);

// From the basis column of Table 1 and Sections 4.1, 4.2 and 5 of Kabera and Nishimwe (2019),
// E3S Web Conf. 80: 03004, doi:10.1051/e3sconf/20198003004 (CC BY 4.0). Tonnes per day.
const F2 = 3 * 5 * 1 / 6 * 1, HEALTH = 15 / 6;         // 3 vehicles a week x 5 t, over 6 days
const STREET = 45 / 6;                                  // 9 vehicles a week x 5 t, over 6 days
const DOOR = 30 * 10 + 41 * 5;                          // vehicles a day arriving at the dumpsite
const MARKET = 9 * 5;                                   // 9 vehicles a day x 5 t
const COLLECTED = HEALTH + STREET + DOOR + MARKET;
const RECYCLED = 0.1 * (DOOR + MARKET);                 // F7 = 0.1 x (F5 + F6)
const TO_DUMP = DOOR + MARKET - RECYCLED;               // F10 = F5 + F6 - F7
const TOTAL = 638, COVER = 0.88, UNCOLLECTED_PC = 0.12;
const POP = 1574434, CENSUS = 1132686, GROWTH = 0.026, YEARS = 5;
const ORGANIC = 0.70, COMPOST = 1;                      // F8, 1 t/d to the compost plant

// The flows the paper quantifies, as Sankey rows, with the total split so the system closes.
const TABLE = [
  ['Source', 'Goes to', 'Tonnes a day'],
  ['Kigali waste', 'Door to door', String(DOOR)],
  ['Kigali waste', 'Markets, shops', String(MARKET)],
  ['Kigali waste', 'Street sweeping', String(STREET)],
  ['Kigali waste', 'Health centres', String(HEALTH)],
  ['Kigali waste', 'Uncollected', String(TOTAL - COLLECTED)],
  ['Door to door', 'Private fleet', String(DOOR)],
  ['Markets, shops', 'Private fleet', String(MARKET)],
  ['Private fleet', 'Recycled', String(RECYCLED)],
  ['Private fleet', 'Dumpsite', String(TO_DUMP)],
  ['Street sweeping', 'Dumpsite', String(STREET)],
  ['Health centres', 'Dumpsite', String(HEALTH)],
];
const { rows, notes } = parseRows(TABLE);

// The same system with the paper's own stated 12 % uncollected instead: the first node then fails to balance.
const stated = parseRows(TABLE.map((r) => (r[1] === 'Uncollected' ? [r[0], r[1], String(UNCOLLECTED_PC * TOTAL)] : r)));
const lay0 = layoutSankey(stated.rows, { width: 100, height: 100 });
const head = lay0.nodes.find((n) => n.name === 'Kigali waste');

// The whole 18-flow system as the paper describes it: structure only, so the loop shows.
const FULL = [
  ['Kigali waste', 'Collected', '1'], ['Kigali waste', 'Uncollected', '1'],
  ['Collected', 'Recycled', '1'], ['Collected', 'Dumpsite', '1'], ['Collected', 'Compost plant', '1'],
  ['Recycled', 'Dumpsite', '1'],            // F11, rejects from recycling go to the dumpsite
  ['Dumpsite', 'Recycled', '1'],            // F14, pickers at the dumpsite sort for recycling
  ['Dumpsite', 'Compost plant', '1'],       // F12
  ['Compost plant', 'Fertiliser', '1'],     // F16
  ['Uncollected', 'Illegal dumpsites', '1'],
  ['Illegal dumpsites', 'Recycled', '1'],   // F17
];
const full = parseRows(FULL);
const cycle = findCycle(full.rows);
let cycleErr = 'no error';
try { layoutSankey(full.rows, { width: 100, height: 100 }); } catch (e) { cycleErr = e.message; }

// Figure 1: the Sankey the tool lays out, drawn with the page's colours.
const W = 560, H = 330, FS = 12;
const lay = layoutSankey(rows, { width: 360, height: H - 44, align: 'justify', nodeWidth: 12, padding: 14 });
const OX = 96, OY = 30;
const g = [];
g.push(`<text x="12" y="16" style="fill:var(--ink);font-weight:600;font-size:14px">The flows the paper puts a number on (tonnes a day)</text>`);
const COL = ['var(--c-blog)', 'var(--c-tools)', 'var(--muted)'];
for (const l of lay.links) {
  const a = lay.nodes[l.source], b = lay.nodes[l.target], hw = l.width / 2;
  const x0 = OX + a.x1, x1 = OX + b.x0, xm = (x0 + x1) / 2;
  const up = [], dn = [];
  const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; };
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, x = bez(x0, xm, xm, x1, t);
    const yt = bez(l.y0 - hw, l.y0 - hw, l.y1 - hw, l.y1 - hw, t), yb = bez(l.y0 + hw, l.y0 + hw, l.y1 + hw, l.y1 + hw, t);
    up.push([x, OY + yt]); dn.push([x, OY + yb]);
  }
  const pts = [...up, ...dn.reverse()].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  g.push(`<polygon points="${pts}" style="fill:${COL[a.layer % COL.length]};fill-opacity:.32"/>`);
}
for (const n of lay.nodes) {
  g.push(`<rect x="${(OX + n.x0).toFixed(1)}" y="${(OY + n.y0).toFixed(1)}" width="${(n.x1 - n.x0).toFixed(1)}" height="${Math.max(1, n.y1 - n.y0).toFixed(1)}" style="fill:${COL[n.layer % COL.length]}"/>`);
  const label = `${n.name} ${(+n.value.toPrecision(4))}`;
  const first = n.layer === 0;
  g.push(`<text x="${(OX + (first ? n.x0 - 5 : n.x1 + 5)).toFixed(1)}" y="${(OY + (n.y0 + n.y1) / 2 + 4).toFixed(1)}" text-anchor="${first ? 'end' : 'start'}" style="fill:var(--ink);font-size:${FS}px">${label}</text>`);
}
const alt1 = `Sankey diagram of the quantified waste flows: 638 tonnes a day of waste splitting into 505 door to door, 45 from markets, 7.5 street sweeping, 2.5 from health centres and 78 uncollected, with 55 recycled and 505 reaching the dumpsite.`;
const fig1 = `<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt1}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The quantified municipal waste flows for Kigali</title>${g.join('')}${watermark(W, H)}</svg><figcaption>Figure 1. The seven flows the paper puts a number on, laid out by the Sankey diagram tool. Eleven of its eighteen flows carry no number at all, so the thicknesses beyond this point cannot be reproduced. The 78 tonnes a day uncollected is what closes the total of 638; the paper's own "12 %" gives 76.6.</figcaption></figure>`;

// Figure 2: the total the collected tonnage implies, against collection coverage.
const cs = Array.from({ length: 61 }, (_, i) => 0.8 + i * 0.0025);
const implied = COLLECTED / TOTAL;
const fig2 = chart({
  title: 'What the collected tonnage implies for the total', xLabel: 'Collection coverage (%)', yLabel: 'Total waste (t/day)',
  series: [
    { name: 'From 560 t/day collected', kind: 'line', x: cs.map((c) => c * 100), y: cs.map((c) => COLLECTED / c) },
    { name: 'Printed total', kind: 'line', x: [80, 92], y: [TOTAL, TOTAL], dash: '5 4', colour: 'var(--c-tools)' },
  ],
  xDomain: [80, 92], yDomain: [600, 700],
  vlines: [{ x: 88, text: '88 % as printed', left: true, dy: 12 }, { x: implied * 100, text: `${(implied * 100).toFixed(2)} %`, dy: 36 }],
  desc: `The total waste implied by 560 tonnes a day collected, as a function of collection coverage. The printed total of 638 needs ${(implied * 100).toFixed(2)} % coverage; the printed 88 % gives ${(COLLECTED / COVER).toFixed(2)}.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sankey', fig1);
md = inject(md, 'coverage', fig2);
fs.writeFileSync(ART, md);

console.log('health', HEALTH, 'street', STREET, 'door', DOOR, 'market', MARKET, 'collected', COLLECTED);
console.log('recycled', RECYCLED, 'to dumpsite', TO_DUMP, 'dumpsite in', TO_DUMP + STREET + HEALTH);
console.log('total 638 -> implied coverage', (100 * implied).toFixed(3) + '%', 'uncollected', (TOTAL - COLLECTED).toFixed(2));
console.log('88 % coverage -> total', (COLLECTED / COVER).toFixed(3), 'gap from 638', (TOTAL - COLLECTED / COVER).toFixed(3));
console.log('12 % uncollected -> total', (COLLECTED + UNCOLLECTED_PC * TOTAL).toFixed(2), 'first node: out', head.valueOut.toFixed(2), 'vs printed total', TOTAL, 'gap', (TOTAL - head.valueOut).toFixed(2), 'per year', ((TOTAL - head.valueOut) * 365).toFixed(0));
console.log('recycling: of collected door+market', (100 * RECYCLED / (DOOR + MARKET)).toFixed(2) + '%', 'of all collected', (100 * RECYCLED / COLLECTED).toFixed(2) + '%', 'of generation', (100 * RECYCLED / TOTAL).toFixed(2) + '%');
console.log('annual total', TOTAL * 365, 'per capita g/day', (1e6 * TOTAL / POP).toFixed(1), 'and per year kg', (365 * 1e3 * TOTAL / POP).toFixed(1));
console.log('organics', (ORGANIC * TOTAL).toFixed(1), 't/day; to compost', COMPOST, '=', (100 * COMPOST / (ORGANIC * TOTAL)).toFixed(3) + '% of them');
console.log('census projection', (CENSUS * (1 + GROWTH) ** YEARS).toFixed(0), 'vs printed', POP, 'rate needed', (100 * ((POP / CENSUS) ** (1 / YEARS) - 1)).toFixed(2) + '%', 'years at 2.6 %', (Math.log(POP / CENSUS) / Math.log(1 + GROWTH)).toFixed(1));
console.log('per capita on the projected population', (1e6 * TOTAL / (CENSUS * (1 + GROWTH) ** YEARS)).toFixed(1), 'g/day');
console.log('cycle', JSON.stringify(cycle), '\n', cycleErr);
console.log('parse notes', notes.join(' | '), '| rows', rows.length, '| full rows', full.rows.length);
console.log('fig bytes', fig1.length, fig2.length);
