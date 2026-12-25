import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/drawing-pad.ts';

const mk = (rows) => { const h = rows.length, w = rows[0].length, d = new Uint8ClampedArray(w * h * 4); rows.forEach((r, y) => [...r].forEach((c, x) => { const i = (y * w + x) * 4; const v = c === '#' ? 0 : 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; })); return { d, w, h }; };
const red = [255, 0, 0, 255];
// A wall splits a 4x4 board: only the left side fills.
let { d, w, h } = mk(['..#.', '..#.', '..#.', '..#.']);
eq(L.floodFill(d, w, h, 0, 0, red), 8, 'fills 8 pixels on the left');
eq([d[0], d[1], d[2]], [255, 0, 0], 'pixel is red');
eq([d[(0 * 4 + 3) * 4], d[(0 * 4 + 3) * 4 + 1]], [255, 255], 'right side untouched');
eq(L.floodFill(d, w, h, 0, 0, red), 0, 'same colour does nothing');
// Open board fills everything
({ d, w, h } = mk(['....', '....']));
eq(L.floodFill(d, w, h, 3, 1, red), 8, 'whole board');
// Diagonal gap: 4-way fill does not leak through a diagonal
({ d, w, h } = mk(['.#.', '#..', '...']));
eq(L.floodFill(d, w, h, 0, 0, red), 1, 'no diagonal leak');
// Tolerance: near-white pixels fill too
({ d, w, h } = mk(['....']));
d[4] = 250; d[5] = 250; d[6] = 250;
eq(L.floodFill(d, w, h, 0, 0, red, 0), 1, 'tolerance 0 stops at the off-white pixel');
({ d, w, h } = mk(['....'])); d[4] = 250; d[5] = 250; d[6] = 250;
eq(L.floodFill(d, w, h, 0, 0, red, 10), 4, 'tolerance 10 crosses it');
eq(L.floodFill(d, w, h, 99, 0, red), 0, 'outside the canvas');
eq(L.hexToRgba('#ff8000'), [255, 128, 0, 255], 'hex to rgba');
ok(L.brushWidth(10, 0.5, 'pen', true) < 10, 'pen pressure thins the line');
eq(L.brushWidth(10, 0.5, 'mouse', true), 10, 'mouse ignores pressure');
eq(L.pushLimited([1, 2, 3], 4, 3), [2, 3, 4], 'undo stack limit');
eq(L.fitSize(4000, 2000, 2000), [2000, 1000], 'fit large image');
eq(L.fitSize(400, 200, 2000), [400, 200], 'small image kept');
