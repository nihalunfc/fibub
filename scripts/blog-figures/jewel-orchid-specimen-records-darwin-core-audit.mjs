// Figures for src/blog/discoveries/jewel-orchid-specimen-records-darwin-core-audit.md, made with the maths of the
// Herbarium label maker (src/lib/sci/herbarium.ts: readRecords, checkRecord, validDate, formatDate, dms, labelLines).
// Run: node scripts/blog-figures/jewel-orchid-specimen-records-darwin-core-audit.mjs
import fs from 'node:fs';
import { readRecords, recordsCsv, checkRecord, validDate, formatDate, dms, labelLines } from '../../src/lib/sci/herbarium.ts';
import { chart, figure, inject, watermark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/jewel-orchid-specimen-records-darwin-core-audit.md', import.meta.url);

// Every value below is printed in the paper: Sukiman, Hakim L, Batoro J, Mulyaningsih T (2025),
// BIO Web of Conferences 154: 01002, doi:10.1051/bioconf/202515401002 (CC BY 4.0).
// Table 1: individuals of each species in four sub-areas of the national park ("-" for absent).
const AREAS = ['Joben', 'Aik berik', 'Timbanuh', 'Aik Mel'];
const T1 = [
  ['Anoectochilus setaceus', [6, 3, 4, 17]],
  ['Myrmechis sp.', [NaN, 2, NaN, NaN]],
  ['Goodyera colorata', [2, 3, NaN, 2]],
  ['Goodyera reticulata', [8, 5, 3, 50]],
  ['Goodyera velutina', [5, NaN, NaN, NaN]],
  ['Vrydagzynea nuda', [NaN, NaN, 2, 1]],
  ['Vrydagzynea viridiflora', [28, 10, 31, NaN]],
  ['Goodyera sp.', [NaN, NaN, 1, NaN]],
  ['Macodes petola', [2, NaN, NaN, NaN]],
];
const PRINTED_TOTAL = 193;
// The specimen codes as printed, with the elevation given in each species account.
const SPECIMENS = [
  ['04/23-05-2024/SK', 'Anoectochilus setaceus', 951, 1562],
  ['05B/2-05-2024/SK', 'Myrmechis sp.', 1386, 1386],
  ['07B/23-04-2024/SK', 'Goodyera colorata', 924, 1114],
  ['02/23-05-2024/SK', 'Goodyera reticulata', 1326, 1729],
  ['01/05-07-2024/SK', 'Goodyera velutina', 1232, 1467],
  ['03/24-02-2024/SK', 'Vrydagzynea nuda', 864, 936],
  ['03/02-04-2023/SK', 'Vrydagzynea viridiflora', 950, 1383],
  ['03/30-04-2024/SK', 'Vrydagzynea viridiflora', 950, 1383],
  ['05/22-04-2023/SK', 'Vrydagzynea viridiflora', 950, 1383],
  ['16/24-02-2024/SK', 'Goodyera sp.', 864, 864],
  ['12/08-06-2023/SK', 'Macodes petola', 1380, 1380],
];
// The paper's only georeferenced specimen, printed as:  S 08d30'53".74"   T 116d25'20.78''
const LAT_D = 8, LAT_M = 30, LAT_S_FULL = 53.74, LAT_S_CUT = 53;
const LON_D = 116, LON_M = 25, LON_S = 20.78;
const ELEV = 864;

const dec = (d, m, s) => d + m / 60 + s / 3600;
const latA = dec(LAT_D, LAT_M, LAT_S_FULL), latB = dec(LAT_D, LAT_M, LAT_S_CUT), lon = dec(LON_D, LON_M, LON_S);
const M_PER_SEC = 2 * Math.PI * 6371000 / 360 / 3600;   // metres per arcsecond of latitude on a sphere of mean radius
const gap = (latA - latB) * 3600 * M_PER_SEC;

// Table 1 arithmetic.
const rowT = T1.map(([s, v]) => [s, v.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0)]);
const colT = AREAS.map((_, j) => T1.reduce((a, [, v]) => a + (Number.isFinite(v[j]) ? v[j] : 0), 0));
const sum = rowT.reduce((a, [, v]) => a + v, 0);
const genera = [...new Set(T1.map(([s]) => s.split(' ')[0]))];
const richness = AREAS.map((_, j) => T1.filter(([, v]) => Number.isFinite(v[j])).length);

// The records, read by the real parser out of a Darwin Core table we typed from the paper.
const iso = (d) => { const [dd, mm, yy] = d.split('-'); return `${yy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`; };
const head = 'scientificName,recordNumber,eventDate,minimumElevationInMeters,decimalLatitude,decimalLongitude,locality,country,institutionCode';
const asPrinted = [head, ...SPECIMENS.map(([code, sp, lo, hi]) => [sp, code.split('/')[0], code.split('/')[1], lo === hi ? String(lo) : `${lo}-${hi}`,
  code.startsWith('16/') ? '' : '', '', code.startsWith('16/') ? 'Jeruk Manis' : '', 'Indonesia', 'MUL'].join(','))].join('\n');
const printedRecs = readRecords(asPrinted).records;
const flagged = printedRecs.map((r) => checkRecord(r));
const repaired = printedRecs.map((r, i) => ({ ...r, eventDate: iso(r.eventDate), minimumElevationInMeters: String(SPECIMENS[i][2]) }));
const repairedFlags = repaired.map((r) => checkRecord(r));
const geo = { ...repaired[9], decimalLatitude: (-latA).toFixed(6), decimalLongitude: lon.toFixed(6), recordedBy: '' };
const lines = labelLines(geo, { heading: 'Mataram University Herbarium (MUL)', dateStyle: 'roman', coords: 'both', feet: true });
const numbers = {};
for (const [code] of SPECIMENS) { const n = code.split('/')[0]; numbers[n] = (numbers[n] || 0) + 1; }

// ---- Figure 1: Table 1 as stacked bars, against the printed total.
const W = 560, Hh = 320, L = 158, R = 24, T = 58, B = 46;
const maxRow = Math.max(...rowT.map(([, v]) => v));
const bx = (v) => (v / maxRow) * (W - L - R), by = (i) => T + i * ((Hh - T - B) / T1.length);
const bh = (Hh - T - B) / T1.length * 0.62;
const f1 = [`<svg class="blog-fig" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Individuals of nine jewel orchid species in four sub-areas, stacked. The nine rows add to 185 against a printed total of 193." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  `<title>Table 1 re-added: 185 individuals against a printed 193</title>`,
  `<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Table 1 re-added: ${sum} individuals against a printed ${PRINTED_TOTAL}</text>`,
  `<text x="8" y="36" style="fill:var(--muted);font-size:12px">${AREAS.map((a, j) => `${a} ${colT[j]}`).join('  |  ')}</text>`];
T1.forEach(([sp, v], i) => {
  f1.push(`<text x="${L - 6}" y="${(by(i) + bh * 0.8).toFixed(1)}" text-anchor="end" style="fill:var(--ink);font-size:11px">${sp}</text>`);
  let x = L;
  v.forEach((n, j) => { if (!Number.isFinite(n)) return; const w = bx(n); f1.push(`<rect x="${x.toFixed(1)}" y="${by(i).toFixed(1)}" width="${w.toFixed(1)}" height="${bh.toFixed(1)}" style="fill:${COLOURS[j % 3]};opacity:${j === 3 ? 0.45 : 1 - j * 0.18}"/>`); x += w; });
  f1.push(`<text x="${(x + 5).toFixed(1)}" y="${(by(i) + bh * 0.8).toFixed(1)}" style="fill:var(--muted);font-size:11px">${rowT[i][1]}</text>`);
});
f1.push(`<line x1="${L}" x2="${L}" y1="${T - 4}" y2="${Hh - B}" style="stroke:var(--muted)"/>`);
f1.push(`<text x="${(L + W - R) / 2}" y="${Hh - 10}" text-anchor="middle" style="fill:var(--ink)">Individuals recorded, stacked by sub-area in the order of Table 1</text>`);
f1.push(watermark(W, Hh), '</svg>');
const fig1 = figure(f1.join(''), `Figure 1. The paper's species-by-sub-area counts, re-added. The nine species rows come to ${sum} individuals; the text states ${PRINTED_TOTAL}, a shortfall of ${PRINTED_TOTAL - sum}. The four columns come to ${colT.join(', ')}, and the species present in each are ${richness.join(', ')}.`);

// ---- Figure 2: elevations and what the Darwin Core check says about each record.
const W2 = 560, H2 = 300, L2 = 158, R2 = 44, T2 = 56, B2 = 46;
const elo = 800, ehi = 1800;
const ex = (m) => L2 + ((m - elo) / (ehi - elo)) * (W2 - L2 - R2);
const ey = (i) => T2 + (i + 0.5) * ((H2 - T2 - B2) / SPECIMENS.length);
const f2 = [`<svg class="blog-fig" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="The eleven specimen codes, each drawn across the elevation range its species account gives. Eight of the eleven carry a range rather than a single elevation, which the Darwin Core check rejects." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  `<title>Eleven specimen codes and their elevations</title>`,
  `<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Eleven specimen codes and their elevations</text>`,
  `<text x="8" y="36" style="fill:var(--muted);font-size:12px">bar = the elevation range printed for that species; dot = a single printed elevation</text>`];
SPECIMENS.forEach(([code, sp, lo, hi], i) => {
  const dup = numbers[code.split('/')[0]] > 1;
  f2.push(`<text x="${L2 - 6}" y="${(ey(i) + 4).toFixed(1)}" text-anchor="end" style="fill:${dup ? COLOURS[0] : 'var(--ink)'};font-size:11px">${code}</text>`);
  if (lo === hi) f2.push(`<circle cx="${ex(lo).toFixed(1)}" cy="${ey(i).toFixed(1)}" r="4" style="fill:${COLOURS[1]}"/>`);
  else f2.push(`<line x1="${ex(lo).toFixed(1)}" x2="${ex(hi).toFixed(1)}" y1="${ey(i).toFixed(1)}" y2="${ey(i).toFixed(1)}" style="stroke:${COLOURS[1]};stroke-width:4"/>`);
});
for (const t of [800, 1000, 1200, 1400, 1600, 1800]) f2.push(`<line x1="${ex(t).toFixed(1)}" x2="${ex(t).toFixed(1)}" y1="${H2 - B2}" y2="${H2 - B2 + 4}" style="stroke:var(--muted)"/><text x="${ex(t).toFixed(1)}" y="${H2 - B2 + 17}" text-anchor="middle" style="fill:var(--muted)">${t}</text>`);
f2.push(`<line x1="${L2}" x2="${W2 - R2}" y1="${H2 - B2}" y2="${H2 - B2}" style="stroke:var(--muted)"/>`);
f2.push(`<text x="${(L2 + W2 - R2) / 2}" y="${H2 - 10}" text-anchor="middle" style="fill:var(--ink)">Elevation (m above sea level)</text>`);
f2.push(watermark(W2, H2), '</svg>');
const fig2 = figure(f2.join(''), `Figure 2. The eleven specimen codes, each set against the elevation its species account gives. Eight of the eleven are ranges, which a Darwin Core elevation field cannot hold, and the three codes drawn in the first colour all begin "03": the same collector number stands for three different collections, in two different genera.`);

// ---- Figure 3: how far the coordinate moves, in metres.
const steps = [0, 1, 2, 3].map((k) => ({ k, m: 0.5 * 10 ** -k * M_PER_SEC }));
const fig3 = chart({
  title: 'The georeferenced specimen: metres at stake',
  desc: 'The two readings of the paper\'s doubled seconds mark are 22.9 m apart, while rounding the seconds to one decimal place, as the tool does by default, moves the point by at most 1.5 m.',
  xLabel: 'Decimal places kept on the seconds', yLabel: 'Metres on the ground',
  xTicks: [0, 1, 2, 3], yTicks: [-2, -1, 0, 1, 2], yFmt: (v) => (10 ** v >= 1 ? String(Math.round(10 ** v)) : (10 ** v).toFixed(2)),
  yDomain: [-2.2, 1.8],
  series: [
    { x: steps.map((s) => s.k), y: steps.map((s) => Math.log10(s.m)), kind: 'dots', size: 4, name: 'Rounding of the tool\'s output' },
    { x: [0, 3], y: [Math.log10(gap), Math.log10(gap)], colour: COLOURS[0], dash: '5 4', name: 'Gap between the two readings' },
  ],
  height: 262,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'table1', fig1);
md = inject(md, 'elevations', fig2);
md = inject(md, 'coords', fig3);
fs.writeFileSync(ART, md);

console.log('row totals:', rowT.map(([s, v]) => s + '=' + v).join(', '));
console.log('col totals:', AREAS.map((a, j) => a + '=' + colT[j]).join(', '), '| grand', sum, 'printed', PRINTED_TOTAL, 'short by', PRINTED_TOTAL - sum, '=', ((PRINTED_TOTAL - sum) / PRINTED_TOTAL * 100).toFixed(2) + '%');
console.log('species', T1.length, 'genera', genera.length, genera.join('/'), '| presences', T1.flatMap(([, v]) => v).filter(Number.isFinite).length, '| richness', richness.join(','));
console.log('record numbers', JSON.stringify(numbers), '-> distinct', Object.keys(numbers).length, 'for', SPECIMENS.length, 'specimens');
console.log('dates: validDate as printed ->', SPECIMENS.map(([c]) => validDate(c.split('/')[1])).filter(Boolean).length, 'of', SPECIMENS.length, '; after conversion ->', SPECIMENS.map(([c]) => validDate(iso(c.split('/')[1]))).filter(Boolean).length);
console.log('roman style:', SPECIMENS.map(([c]) => formatDate(iso(c.split('/')[1]), 'roman')).join(' '));
console.log('checkRecord as printed: total flags', flagged.flat().length, JSON.stringify(flagged[0]));
console.log('checkRecord after repair: total flags', repairedFlags.flat().length);
console.log('latitude reading A', latA.toFixed(6), 'B', latB.toFixed(6), 'longitude', lon.toFixed(6));
console.log('metres per arcsecond', M_PER_SEC.toFixed(3), '| gap between readings', gap.toFixed(1), 'm | rounding at 1 dp', (0.05 * M_PER_SEC).toFixed(2), 'm');
console.log('dms back:', dms(-latA, true), dms(lon, false), '| elevation', ELEV, 'm =', Math.round(ELEV / 0.3048), 'ft');
console.log('label lines:'); lines.forEach((l) => console.log('  [' + l.align + ']', l.runs.map((r) => r.text).join(' ')));
console.log('Darwin Core CSV the tool writes back:\n' + recordsCsv([geo]));
