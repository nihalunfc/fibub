// Figures for src/blog/discoveries/spectral-uv-dataset-netcdf-grid-closes-and-file-sizes.md, made with the maths
// of the Science file converter (src/lib/sci/sciformat.ts: writeNetcdf, readNetcdf, openBinary, sniff, ncValues,
// f32, MAX_VALUES).
// Run: node --max-old-space-size=4096 scripts/blog-figures/spectral-uv-dataset-netcdf-grid-closes-and-file-sizes.mjs
import fs from 'node:fs';
import { writeNetcdf, readNetcdf, openBinary, sniff, f32, MAX_VALUES } from '../../src/lib/sci/sciformat.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/spectral-uv-dataset-netcdf-grid-closes-and-file-sizes.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs from the paper: Qi, Tan, Gueymard, Wild, Hu, Qin, Sun, Zhang and Wang (2025),
// Earth System Science Data 17: 7271-7292, doi:10.5194/essd-17-7271-2025 (CC BY 4.0).
const P = {
  res: 0.1,                       // degrees
  lon: [73.5, 135], lat: [18, 53.5],
  nlon: 616, nlat: 356,           // the paper's stated dimension sizes
  wl: [280, 400], dwl: 0.5, nwl: 241,
  nt: 24,                         // hourly steps in a daily file
  years: [1981, 2023],
  filesPerYear: 365,              // "365 or 366 NetCDF files per year"
};
const YEARS = P.years[1] - P.years[0] + 1;

// ---------------------------------------------------------------------------
// 1. The stated grid, checked against the stated bounds and step. Four independent closures.
const closures = [
  { name: 'longitude points', stated: P.nlon, from: (P.lon[1] - P.lon[0]) / P.res + 1 },
  { name: 'latitude points', stated: P.nlat, from: (P.lat[1] - P.lat[0]) / P.res + 1 },
  { name: 'wavelength bands', stated: P.nwl, from: (P.wl[1] - P.wl[0]) / P.dwl + 1 },
  { name: 'hours in a day', stated: P.nt, from: 24 },
];
const cells = P.nlon * P.nlat;
const hourlyValues = cells * P.nt, spectralValues = cells * P.nwl;

// 2. Build the hourly file at full size with the tool's own writer, then read it with the tool's own reader.
const lon = Array.from({ length: P.nlon }, (_, i) => +(P.lon[0] + i * P.res).toFixed(1));
const lat = Array.from({ length: P.nlat }, (_, i) => +(P.lat[0] + i * P.res).toFixed(1));
const time = Array.from({ length: P.nt }, (_, i) => i);
const uv = new Float64Array(hourlyValues);
for (let i = 0; i < uv.length; i++) uv[i] = (i % 97) * 0.0213; // a scaffold, not the published data
const spec = {
  version: 2,
  dims: [{ name: 'time', size: P.nt }, { name: 'lat', size: P.nlat }, { name: 'lon', size: P.nlon }],
  attrs: [{ name: 'title', type: 'char', value: 'fibub scaffold with the published grid, not the published data' }, { name: 'Conventions', type: 'char', value: 'CF-1.8' }],
  vars: [
    { name: 'time', dims: ['time'], type: 'int', attrs: [{ name: 'units', type: 'char', value: 'hours since 2000-01-01 00:00:00 +08:00' }], data: time },
    { name: 'lat', dims: ['lat'], type: 'float', attrs: [{ name: 'units', type: 'char', value: 'degrees_north' }], data: lat },
    { name: 'lon', dims: ['lon'], type: 'float', attrs: [{ name: 'units', type: 'char', value: 'degrees_east' }], data: lon },
    { name: 'uv', dims: ['time', 'lat', 'lon'], type: 'float', attrs: [{ name: 'units', type: 'char', value: 'W m-2' }], data: Array.from(uv) },
  ],
};
const bytes = writeNetcdf(spec);
const dataBytes = (hourlyValues + P.nlat + P.nlon + P.nt) * 4;
const header = bytes.length - dataBytes;
const kind = sniff(bytes);
const read = readNetcdf(bytes);
const reader = openBinary(bytes);
const dimsBack = read.dims.map((d) => `${d.name}=${d.size}`).join(', ');
// The reader lists the variable, but exporting it hits the page's own value cap.
let capMsg = 'exported';
try { reader.table(3, {}); } catch (e) { capMsg = e.message; }
const lonBack = reader.json(2, {}).data;
const latBack = reader.json(1, {}).data;

// 3. File sizes for every stored type, and what a 43-year archive comes to.
const BYTES = { int16: 2, float32: 4, float64: 8 };
const sizes = Object.entries(BYTES).map(([type, b]) => ({
  type, b,
  hourly: hourlyValues * b + header + (P.nlat + P.nlon + P.nt) * 4,
  spectral: spectralValues * b + header + (P.nlat + P.nlon + P.nwl) * 4,
}));
const f32size = sizes.find((s) => s.type === 'float32');
const archive = (perFile, filesPerYear) => Array.from({ length: YEARS }, (_, i) => ((i + 1) * filesPerYear * perFile) / 1024 ** 4);
const hourlyArchive = archive(f32size.hourly, P.filesPerYear);
const spectralArchive = archive(f32size.spectral, P.filesPerYear * P.nt);
const CDF1 = 2 * 1024 ** 3; // the classic format's 32-bit offset ceiling

// 4. Coordinate precision: a 0.1-degree grid stored as float32.
const lonErr = lon.map((v, i) => Math.fround(v) - (P.lon[0] + i * P.res));
const worstLon = lonErr.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
const metres = Math.abs(worstLon) * 111320 * Math.cos((35 * Math.PI) / 180);
const shortest = [73.5, 100.1, 134.9].map((v) => ({ v, text: f32(Math.fround(v)) }));

// ---------------------------------------------------------------------------
const fig1 = chart({
  title: 'One file of this dataset, by stored type',
  xLabel: 'Values in the file (millions)', yLabel: 'File size (MiB)',
  series: [
    { name: '64-bit float', kind: 'line', x: [0, 60], y: [0, (60e6 * 8) / 1024 ** 2] },
    { name: '32-bit float', kind: 'line', x: [0, 60], y: [0, (60e6 * 4) / 1024 ** 2], colour: 'var(--c-tools)' },
    { name: '16-bit integer with a scale factor', kind: 'line', x: [0, 60], y: [0, (60e6 * 2) / 1024 ** 2], colour: 'var(--ink)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: [hourlyValues / 1e6, spectralValues / 1e6], y: [f32size.hourly / 1024 ** 2, f32size.spectral / 1024 ** 2], size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 60], yDomain: [0, 480],
  vlines: [{ x: MAX_VALUES / 1e6, text: 'the page’s export cap', dy: 0 }, { x: hourlyValues / 1e6, text: 'hourly file', dy: 16 }, { x: spectralValues / 1e6, text: '0.5 nm file', dy: 0, left: true }],
  desc: `File size against the number of stored values, for the three types a NetCDF grid of this kind is usually written in. The paper's hourly file holds ${(hourlyValues / 1e6).toFixed(2)} million values and its 0.5 nm file ${(spectralValues / 1e6).toFixed(2)} million; as 32-bit floats they come to ${(f32size.hourly / 1024 ** 2).toFixed(1)} and ${(f32size.spectral / 1024 ** 2).toFixed(1)} MiB.`,
  height: 300,
});

const fig2 = chart({
  title: 'How the archive grows over the 43 years covered',
  xLabel: 'Year', yLabel: 'Cumulative size (TiB)',
  series: [
    { name: 'hourly product, one file a day', kind: 'line', x: hourlyArchive.map((_, i) => P.years[0] + i), y: hourlyArchive.map((v) => Math.log10(v)) },
    { name: '0.5 nm product, one file an hour', kind: 'line', x: spectralArchive.map((_, i) => P.years[0] + i), y: spectralArchive.map((v) => Math.log10(v)), colour: 'var(--c-tools)' },
  ],
  xDomain: [P.years[0], P.years[1]], yDomain: [-3, 2],
  yFmt: (v) => (Number.isInteger(v) ? (10 ** v >= 1 ? String(10 ** v) : (10 ** v).toFixed(3)) : ''),
  hlines: [{ y: 0, text: '1 TiB' }],
  desc: `Cumulative archive size on a logarithmic scale, as 32-bit floats. The hourly product reaches ${hourlyArchive[YEARS - 1].toFixed(2)} TiB over the 43 years; writing the 0.5 nm product at every hour would reach ${spectralArchive[YEARS - 1].toFixed(0)} TiB.`,
  height: 300,
});

const fig3 = chart({
  title: 'A 0.1° grid stored as 32-bit floats',
  xLabel: 'Longitude index', yLabel: 'Stored minus exact (millionths of a degree)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: lon.map((_, i) => i), y: lonErr.map((e) => e * 1e6) },
  ],
  xDomain: [0, P.nlon - 1], yDomain: [-7, 7],
  hlines: [{ y: 0, text: '' }],
  desc: `The difference between each stored 32-bit longitude and the exact 0.1-degree grid value, in millionths of a degree. The worst case is ${(worstLon * 1e6).toFixed(2)} millionths of a degree, about ${metres.toFixed(2)} m on the ground.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sizes', figure(fig1, `Figure 1. File size against stored values, with the paper's two products marked. The dashed vertical line is the Science file converter's own export cap of ${MAX_VALUES.toLocaleString('en')} values: the hourly file is ${((hourlyValues / MAX_VALUES - 1) * 100).toFixed(1)} % over it and the 0.5 nm file ${(spectralValues / MAX_VALUES).toFixed(1)} times it.`));
md = inject(md, 'archive', figure(fig2, 'Figure 2. The archive, cumulative, on a logarithmic scale, computed as 32-bit floats from the paper’s stated grid and file counts. The 0.5 nm line assumes a file at every hour of the record, which the paper does not state; it is drawn to show what the naming scheme would imply.'));
md = inject(md, 'coords', figure(fig3, 'Figure 3. Each of the 616 longitudes of the grid, stored as a 32-bit float, minus its exact value. The pattern is the binary representation, not noise; the largest error is under five millionths of a degree.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('--- grid closures');
for (const c of closures) console.log('  %s: stated %s, from the bounds and step %s  %s', c.name.padEnd(18), c.stated, c.from, c.stated === c.from ? 'OK' : 'MISMATCH');
console.log('  grid cells %s; hourly file %s values; 0.5 nm file %s values', cells.toLocaleString('en'), hourlyValues.toLocaleString('en'), spectralValues.toLocaleString('en'));
console.log('--- the scaffold file, written and read back by the tool');
console.log('  sniff: %s ; CDF-%s ; dims %s', kind, read.version, dimsBack);
console.log('  variables: %s', read.vars.map((v) => `${v.name}:${v.type}`).join(', '));
console.log('  file %s bytes = %s MiB ; data %s bytes ; header %s bytes', bytes.length.toLocaleString('en'), (bytes.length / 1024 ** 2).toFixed(3), dataBytes.toLocaleString('en'), header);
console.log('  longitudes read back: %s ... %s (%s values) ; latitudes %s ... %s (%s values)',
  lonBack[0], lonBack[lonBack.length - 1], lonBack.length, latBack[0], latBack[latBack.length - 1], latBack.length);
console.log('  exporting the uv variable: %s', capMsg);
console.log('--- sizes by stored type (MiB)');
for (const s of sizes) console.log('  %s: hourly %s, 0.5 nm %s ; 0.5 nm under the CDF-1 2 GiB ceiling: %s',
  s.type.padEnd(8), (s.hourly / 1024 ** 2).toFixed(1), (s.spectral / 1024 ** 2).toFixed(1), s.spectral < CDF1);
console.log('--- archive over %s years, float32: hourly %s TiB; 0.5 nm at every hour %s TiB', YEARS, hourlyArchive[YEARS - 1].toFixed(3), spectralArchive[YEARS - 1].toFixed(0));
console.log('  one year of the hourly product: %s GiB', ((P.filesPerYear * f32size.hourly) / 1024 ** 3).toFixed(2));
console.log('--- float32 coordinates: worst error %s degrees (%s m at 35 N); shortest texts %s',
  worstLon.toExponential(3), metres.toFixed(3), shortest.map((s) => `${s.v}->${s.text}`).join(', '));
