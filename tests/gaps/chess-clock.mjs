import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/chess-clock.ts';

const cfg = (mode, min, inc) => ({ ms: [min * 60000, min * 60000], inc: [inc * 1000, inc * 1000], mode });
// Fischer 3+2: Black taps to start White's clock; White thinks 5 s, taps: 180 - 5 + 2 = 177 s.
let g = L.newGame(cfg('fischer', 3, 2));
g = L.tap(g, 1, 0);
eq(g.turn, 0, 'first tap starts the other clock');
near(L.remaining(g, 5000, 0), 175000, 0, 'running time');
g = L.tap(g, 0, 5000);
near(g.left[0], 177000, 0, 'fischer increment added');
eq([g.turn, g.moves[0]], [1, 1], 'turn passes, move counted');
g = L.tap(g, 0, 6000);
eq(g.turn, 1, 'tapping the wrong side does nothing');
// Delay 5 s: 3 s used costs nothing, 8 s costs 3 s.
let d = L.tap(L.newGame(cfg('delay', 5, 5)), 1, 0);
near(L.remaining(d, 3000, 0), 300000, 0, 'delay: 3 s free');
near(L.remaining(d, 8000, 0), 297000, 0, 'delay: 8 s costs 3 s');
d = L.tap(d, 0, 8000);
near(d.left[0], 297000, 0, 'delay: nothing added back');
// Bronstein 5 s: 3 s used gives 3 s back, 8 s used gives 5 s back.
let b = L.tap(L.newGame(cfg('bronstein', 5, 5)), 1, 0);
b = L.tap(b, 0, 3000);
near(b.left[0], 300000, 0, 'bronstein returns time used');
b = L.tap(b, 1, 3000); b = L.tap(b, 0, 11000);
near(b.left[0], 300000 - 8000 + 5000, 0, 'bronstein capped at the increment');
// Flag
let f = L.tap(L.newGame(cfg('none', 1, 0)), 1, 0);
eq(L.flagCheck(f, 59000), -1, 'not yet');
eq(L.flagCheck(f, 60000), 0, 'white flags at 1:00');
f = L.tap(f, 0, 61000); eq(f.flagged, 0, 'flag is kept');
// Pause keeps the used time
let p = L.tap(L.newGame(cfg('none', 5, 0)), 1, 0);
p = L.pause(p, 10000); near(L.remaining(p, 99999, 0), 300000, 0, 'paused clock holds its start value');
p = L.resume(p, 50000); near(L.remaining(p, 60000, 0), 280000, 0, 'resume counts the earlier 10 s');
eq(L.fmt(180000), '3:00', 'fmt'); eq(L.fmt(9400), '0:09.4', 'fmt tenths'); eq(L.fmt(5400000), '1:30:00', 'fmt hours');
eq(L.PRESETS.length, 7, '7 presets');
