import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/bingo-card-generator.ts';
const rng = L.mulberry32(42);
let good75 = true, good90 = true;
for (let i = 0; i < 200; i++) { if (!L.valid75(L.card75(rng))) good75 = false; if (!L.valid90(L.ticket90(rng))) good90 = false; }
ok(good75, '200 cards of 75-ball follow column ranges, free centre, no repeats');
ok(good90, '200 UK 90-ball tickets: 15 numbers, 5 per row, column ranges, ascending');
const t = L.ticket90(rng); eq(t.flat().filter((v) => v > 0).length, 15, 'ticket has 15 numbers');
const m = L.makeCards('75', 100, rng); eq(m.cards.length, 100, '100 cards'); eq(new Set(m.cards.map(L.cardKey)).size, 100, '100 cards all different'); ok(!m.short, 'not short');
const m90 = L.makeCards('90', 50, L.mulberry32(1)); eq(new Set(m90.cards.map(L.cardKey)).size, 50, '50 tickets all different');
const w = L.cleanWords('Cat\ndog\nCAT\n bird ,fish'); eq(w, ['Cat', 'dog', 'bird', 'fish'], 'words trimmed and de-duplicated');
const wc = L.wordCard(['a','b','c','d','e','f','g','h','i','j'], 3, true, rng); eq(wc[1][1], 'FREE', 'free centre'); eq(new Set(wc.flat()).size, 9, 'no repeated words on a card');
let threw = false; try { L.wordCard(['a', 'b'], 3, false, rng); } catch { threw = true; } ok(threw, 'too few words is refused');
const tiny = L.makeCards('words', 5, rng, { words: ['a', 'b', 'c', 'd'], size: 2, free: false }); eq(tiny.cards.length, 5, '2x2 from 4 words: 24 arrangements, so 5 different cards are possible');
const one = L.makeCards('words', 5, rng, { words: ['a'], size: 1, free: false }); eq(one.cards.length, 1, 'only one possible card is not repeated'); ok(one.short, 'short flag is set');
const c = new L.Caller(L.ballItems('75'), L.mulberry32(7)); const seen = new Set(); let v; while ((v = c.next())) seen.add(v);
eq(seen.size, 75, 'caller draws every ball exactly once'); eq(c.called.length, 75, 'history length'); eq(c.next(), null, 'caller ends');
ok(L.ballItems('75')[0] === 'B1' && L.ballItems('75')[74] === 'O75' && L.ballItems('75')[39] === 'N40', 'ball letters');
