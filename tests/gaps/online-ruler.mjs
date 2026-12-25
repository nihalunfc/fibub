import { near, eq } from './_h.mjs';
import * as L from '../../src/lib/gaps/online-ruler.ts';

near(L.fromCard(342.4, 'width'), 4, 1e-9, 'card width 342.4 px is 4 px/mm');
near(L.fromCard(215.92, 'height'), 4, 1e-9, 'card height 215.92 px is 4 px/mm');
// 13.3 inch laptop at 1920 x 1080: hypot 2202.9 px, 165.6 ppi, 6.52 px/mm
near(L.fromDiagonal(13.3, 1920, 1080), 6.5207, 0.001, '13.3 inch 1080p');
near(L.pixelsPerInch(L.fromDiagonal(13.3, 1920, 1080)), 165.63, 0.05, 'ppi of a 13.3 inch 1080p screen');
near(L.fromDiagonal(24, 1920, 1080), 3.6137, 0.001, '24 inch 1080p is about 92 ppi');
near(L.fromDiagonal(0, 1920, 1080), 96 / 25.4, 1e-9, 'bad input falls back to 96 dpi');
near(L.mmToPx(10, 4), 40, 1e-9, 'mm to px'); near(L.pxToMm(40, 4), 10, 1e-9, 'px to mm');
const c = L.ticks(25, 'cm');
eq(c.length, 26, '26 cm ticks to 25 mm');
eq(c.filter((t) => t.kind === 'major').map((t) => t.label), ['0', '1', '2'], 'cm labels');
eq(L.ticks(25.4, 'in').filter((t) => t.label).map((t) => t.label), ['0', '1'], 'inch labels');
eq(L.ticks(25.4, 'in').length, 17, '17 sixteenth ticks in an inch');
eq(L.formatInchFraction(38.1), '1 1/2 in', '38.1 mm is 1 1/2 in');
eq(L.formatInchFraction(0), '0 in', 'zero');
eq(L.formatInchFraction(85.6), '3 3/8 in', 'card is 3 3/8 in');
eq(L.readout(85.6).cm, '8.6 cm', 'readout cm');
eq(L.readout(25.4).inch, '1.00 in', 'readout inch');
