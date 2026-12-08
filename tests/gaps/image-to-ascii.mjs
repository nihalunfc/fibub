import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/image-to-ascii.ts';
const solid = (w, h, v) => { const a = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = v; a[i * 4 + 3] = 255; } return a; };
const base = { cols: 4, aspect: 0.5, ramp: L.getRamp('simple'), contrast: 0, invert: false };
eq(L.toAscii(solid(8, 8, 0), 8, 8, base).lines, ['@@@@', '@@@@'], 'black image gives the densest character');
eq(L.toAscii(solid(8, 8, 255), 8, 8, base).lines, ['    ', '    '], 'white image gives spaces');
eq(L.toAscii(solid(8, 8, 0), 8, 8, { ...base, invert: true }).lines[0], '    ', 'invert swaps black and white');
eq(L.gridSize(200, 100, 80), { cols: 80, rows: 20 }, '80 columns of a 2:1 picture at aspect 0.5 is 20 rows');
eq(L.gridSize(100, 100, 100, 0.5), { cols: 100, rows: 50 }, 'square picture gives half as many rows');
eq(L.gridSize(100, 100, 100, 1), { cols: 100, rows: 100 }, 'aspect 1 keeps the shape');
eq(L.gridSize(1000, 1, 20), { cols: 20, rows: 1 }, 'at least one row');
eq([...L.RAMPS.detailed].length, 70, 'detailed ramp has 70 characters');
eq(L.getRamp('custom', 'X'), [...'@%#*+=-:. '], 'a one-character custom ramp falls back to simple');
eq(L.getRamp('custom', '#.'), ['#', '.'], 'custom ramp is used as typed');
// left half black, right half white
const half = solid(4, 2, 255); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) half[(y * 4 + x) * 4] = half[(y * 4 + x) * 4 + 1] = half[(y * 4 + x) * 4 + 2] = 0;
eq(L.toAscii(half, 4, 2, { ...base, cols: 4 }).lines, ['@@  '], 'half black half white');
// colour html escapes and merges runs
const rg = new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255]);
const res = { lines: ['<&'], cols: 2, rows: 1, text: '<&', colors: rg };
eq(L.toColourHtml(res), '<span style="color:#ff0000">&lt;&amp;</span>', 'colour html merges runs and escapes');
near(L.brightness(128, 128, 128, 0), 128, 1, 'zero contrast keeps mid grey');
ok(L.brightness(200, 200, 200, 80) > 200, 'more contrast brightens light tones');
