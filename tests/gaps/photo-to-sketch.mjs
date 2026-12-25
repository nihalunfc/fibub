import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/photo-to-sketch.ts';
const make = (w, h, f) => { const a = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = f(x, y); const i = (y * w + x) * 4; a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; a[i + 3] = 255; } return a; };
const flat = make(8, 8, () => [120, 120, 120]);
const step = make(8, 8, (x) => (x < 4 ? [0, 0, 0] : [255, 255, 255]));
// flat image gives a white sketch
const p = L.applyEffect('pencil', flat, 8, 8);
ok([...p].every((v, i) => (i % 4 === 3 ? v === 255 : v === 255)), 'flat image gives a white pencil sketch');
// sobel on a step edge: 255 at the edge columns, 0 far away
const m = L.sobel(L.toGray(step, 8, 8), 8, 8);
near(m[3], 255, 0.01, 'sobel step edge left of the step');
near(m[4], 255, 0.01, 'sobel step edge right of the step');
eq(m[1], 0, 'sobel flat area is zero');
// line art: edges black, flat white
const la = L.lineArt(step, 8, 8, { strength: 50, blur: 0, threshold: 30 });
eq([la[3], la[4], la[0], la[7]], [0, 0, 255, 255], 'line art draws the edge only');
eq(Math.min(...L.lineArt(flat, 8, 8, L.DEFAULT_OPTS)), 255, 'flat image gives blank line art');
// posterise
eq([0, 100, 128, 200, 255].map((v) => L.posterizeValue(v, 2)), [0, 0, 255, 255, 255], 'posterise to 2 levels');
eq([0, 60, 127, 128, 255].map((v) => L.posterizeValue(v, 3)), [0, 0, 128, 128, 255], 'posterise to 3 levels snaps to 0,128,255');
// colour dodge and invert
eq([...L.colourDodge(Uint8ClampedArray.of(100, 100), Uint8ClampedArray.of(255, 100))], [255, 165], 'colour dodge');
// blur keeps a flat image flat; dilate grows mask
eq([...L.gaussianBlur(Uint8ClampedArray.of(50, 50, 50, 50, 50, 50, 50, 50, 50), 3, 3, 1)], Array(9).fill(50), 'blur of flat stays flat');
eq([...L.dilate(Uint8Array.of(0, 0, 0, 0, 1, 0, 0, 0, 0), 3, 3)], Array(9).fill(1), 'dilate grows a dot to 3x3');
eq(L.fitSize(4000, 1000, 2000), { w: 2000, h: 500 }, 'fitSize downscales');
eq(L.fitSize(300, 200, 2000), { w: 300, h: 200 }, 'fitSize never enlarges');
// every effect returns opaque RGBA of the right size
for (const e of L.EFFECTS) { const r = L.applyEffect(e.id, step, 8, 8); ok(r.length === 256 && r[3] === 255, 'effect ' + e.id + ' size'); }
