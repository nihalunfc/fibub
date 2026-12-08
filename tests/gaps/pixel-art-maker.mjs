import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/pixel-art-maker.ts';
let a = L.create(8);
eq(a.px.length, 64, '8x8 has 64 cells');
L.setPixel(a, 1, 2, '#ff0000', 'x'); eq([L.get(a, 1, 2), L.get(a, 6, 2)], ['#ff0000', '#ff0000'], 'x mirror paints the opposite column');
L.setPixel(a, 3, 0, '#00ff00', 'xy'); eq(a.px.filter((c) => c === '#00ff00').length, 4, 'xy mirror paints four cells');
eq(L.mirrorCells(8, 3, 3, '').length, 1, 'no mirror: one cell'); eq(L.mirrorCells(7, 3, 3, 'xy').length, 1, 'odd grid centre has no duplicates');
a = L.create(4); L.setPixel(a, 1, 0, '#000000'); L.setPixel(a, 0, 1, '#000000');
eq(L.fill(a, 3, 3, '#0000ff'), 13, 'fill paints connected empty cells (16 - 2 walls - 1 cut-off corner)'); eq(L.get(a, 0, 0), '', 'corner cut off by walls stays empty');
eq(L.fill(a, 3, 3, '#0000ff'), 0, 'fill with the same colour does nothing');
const h = new L.History(); const b = L.create(2); h.push(b); b.px[0] = '#111111';
const u = h.undo(b); eq(u.px[0], '', 'undo restores'); const r = h.redo(u); eq(r.px[0], '#111111', 'redo returns the change');
// 4x4 image: left half red, right half blue -> 2x2 grid
const img = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) img.push(...(x < 2 ? [255, 0, 0, 255] : [0, 0, 255, 255]));
eq(L.pixelate(img, 4, 4, 2).px, ['#ff0000', '#0000ff', '#ff0000', '#0000ff'], 'pixelate averages blocks');
eq(L.nearest('#fe0101', ['#000000', '#ff0000']), '#ff0000', 'nearest palette colour');
const px = L.toRGBA({ n: 2, px: ['#ff0000', '', '', ''] }, 3); eq(px.length, 6 * 6 * 4, 'scaled size'); eq([px[0], px[3], px[(0 * 6 + 3) * 4 + 3]], [255, 255, 0], 'scaled colour and transparency');
eq(L.toBoxShadow({ n: 2, px: ['#ff0000', '', '', '#00ff00'] }, 10), 'box-shadow: 10px 10px 0 #ff0000, 20px 20px 0 #00ff00;', 'box-shadow output');
