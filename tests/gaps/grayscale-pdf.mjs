import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/grayscale-pdf.ts';
// pixels: red, green, blue, white, black, mid colour (100, 150, 200)
const px = (a) => new Uint8ClampedArray(a.flatMap(([r, g, b]) => [r, g, b, 255]));
let d = L.grayInPlace(px([[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 255], [0, 0, 0], [100, 150, 200]]));
eq([d[0], d[4], d[8], d[12], d[16], d[20]], [76, 150, 29, 255, 0, 141], 'BT.601 luma of each pixel');
ok(d[0] === d[1] && d[1] === d[2] && d[3] === 255, 'channels equal, opaque');
// 0.299*100 + 0.587*150 + 0.114*200 = 29.9 + 88.05 + 22.8 = 140.75 -> 141
eq(L.grayInPlace(px([[100, 150, 200]]))[0], 141, 'mid colour = 141');
// threshold 128: green (150) goes white, red (76) goes black
d = L.grayInPlace(px([[255, 0, 0], [0, 255, 0]]), 128);
eq([d[0], d[4]], [0, 255], 'threshold gives pure black and white');
eq(L.grayInPlace(px([[128, 128, 128]]), 128)[0], 255, 'at the threshold goes white');
near(L.renderScale(612, 792, 300), 300 / 72, 1e-9, 'letter at 300 dpi is not reduced');
ok(L.renderScale(5000, 5000, 300) < 300 / 72, 'huge page is reduced');
eq(L.sizeText(2097152), '2.0 MB', 'size text');
