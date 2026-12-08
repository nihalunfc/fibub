// Checks for src/lib/sci/hash-tables.ts (node tests/eqviz2/hash-tables.mjs)
import assert from 'node:assert/strict';
import * as H from '../../src/lib/sci/hash-tables.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const W = 'apple banana cherry date elder fig grape honey iris jade kiwi lemon'.split(' ');
const fill = (sc, m, keys, mode = 'good') => { const t = new H.HT(sc, m, mode); const res = keys.map((k) => t.insert(k)); return { t, res }; };
// 1. MurmurHash3 published test vectors
ok(H.murmur3('', 0) === 0 && H.murmur3('', 1) === 0x514e28b7 && H.murmur3('test', 0) === 0xba6bd213 && H.murmur3('Hello, world!', 1234) === 0xfaf6cdb3, 'murmur3 vectors');
// 2. birthday paradox: 23 people 50.73%, 50 people 97.04%, smallest n for 50% is 23; 2^32 slots needs about 77,000 keys
near(H.birthday(23, 365), 0.5072972, 1e-6, '23 people'); near(H.birthday(50, 365), 0.9703736, 1e-6, '50 people'); ok(H.birthdayN(365, 0.5) === 23, 'n for 50% is 23'); near(H.birthdayN(2 ** 32, 0.5), 1.1774 * Math.sqrt(2 ** 32), 300, 'about 1.18 sqrt(m)'); ok(H.birthday(366, 365) === 1, 'pigeonhole: 366 people certainly share');
near(H.birthdayApprox(23, 365), 0.5000, 0.01, 'approximation near 50%');
// 3. Knuth's formulas at a = 0.5 and 0.8
near(H.theory.linearS(0.5), 1.5, 1e-12, 'linear found 0.5'); near(H.theory.linearU(0.5), 2.5, 1e-12, 'linear missing 0.5'); near(H.theory.linearS(0.8), 3, 1e-12, 'linear found 0.8'); near(H.theory.linearU(0.8), 13, 1e-9, 'linear missing 0.8'); near(H.theory.chainS(1), 1.5, 1e-12, 'chaining 1+a/2'); near(H.theory.doubleU(0.5), 2, 1e-12, 'double missing 0.5'); near(H.theory.doubleS(0.5), 2 * Math.log(2), 1e-12, 'double found 0.5');
// 4. measured probes match theory (m = 1009, 10 runs): linear probing at 0.5 and 0.8, chaining at 0.5, double hashing at 0.5
{ const l = H.measure('linear', 1009, [0.5, 0.8], 10); near(l.S[0], 1.5, 0.12, 'linear found measured 0.5'); near(l.U[0], 2.5, 0.35, 'linear missing measured 0.5'); near(l.S[1], 3, 0.35, 'linear found measured 0.8'); near(l.U[1], 13, 2.5, 'linear missing measured 0.8');
  const c = H.measure('chain', 1009, [0.5], 10); near(c.S[0], 1.25, 0.06, 'chaining found 0.5'); near(c.U[0], 0.5, 0.06, 'chaining missing 0.5');
  const d = H.measure('double', 1009, [0.5], 10); near(d.S[0], 2 * Math.log(2), 0.1, 'double found'); near(d.U[0], 2, 0.3, 'double missing'); }
// 5. broken: a bad hash puts every multiple of 10 in one slot (key mod 10 = 0)
{ const { t } = fill('chain', 10, '10 20 30 40 50 60 70 80 90 100'.split(' '), 'mod'); ok(t.longest() === 10 && t.used() === 1, 'all in one chain'); ok(t.lookup('100').probes === 10, 'the last key takes 10 comparisons');
  const g = fill('chain', 10, '10 20 30 40 50 60 70 80 90 100'.split(' '), 'good'); ok(g.t.used() > 3, 'a good hash spreads them'); }
// 6. broken: i-squared probing from slot 0 in 16 slots reaches only slots 0, 1, 4, 9: the fifth key fails with 12 slots empty
{ const { t, res } = fill('quad', 16, '16 32 48 64 80 96'.split(' '), 'mod'); ok(res.slice(0, 4).every((r) => r.status === 'ok') && res[4].status === 'full' && res[5].status === 'full' && t.n === 4, 'only four keys fit'); ok(res[4].note.includes('does not reach every slot'), 'the message says why');
  const tri = fill('tri', 16, '16 32 48 64 80 96'.split(' '), 'mod'); ok(tri.t.n === 6, 'triangular probing reaches every slot when m is a power of two'); }
// 7. linear probing near full keeps one long run; Robin Hood has the same mean but a smaller worst case
{ const a = fill('linear', 16, W), b = fill('robin', 16, W); near(a.t.successful().mean, b.t.successful().mean, 1e-9, 'same mean probes'); ok(b.t.successful().max < a.t.successful().max, `Robin Hood worst case ${b.t.successful().max} < linear ${a.t.successful().max}`); ok(a.t.longest() >= 8, 'a long run forms');
  const full = fill('linear', 16, Array.from({ length: 16 }, (_, i) => 'k' + i)); ok(full.t.n === 16 && full.t.insert('extra').status === 'full', 'a full table refuses a new key'); }
// 8. cuckoo: lookups need at most 2 probes; above half full inserts start to fail; every stored key is findable
{ const { t, res } = fill('cuckoo', 16, W.slice(0, 6)); ok(res.every((r) => r.status === 'ok') && W.slice(0, 6).every((k) => t.lookup(k).found && t.lookup(k).probes <= 2), 'cuckoo finds every key in at most 2 probes');
  const big = fill('cuckoo', 32, Array.from({ length: 32 }, (_, i) => 'key' + i)); ok(big.res.some((r) => r.status === 'fail') && big.res.reduce((a, r) => a + r.rehashes, 0) > 5, 'a full cuckoo table fails and rehashes'); ok(Array.from(big.t.keys).every((k) => big.t.lookup(k).found), 'every stored key is still found after rehashing');
  const m = H.measure('cuckoo', 1024, [0.3, 0.45, 0.7], 6); ok(Number.isFinite(m.S[0]) && Number.isFinite(m.S[1]) && Number.isNaN(m.S[2]), 'cuckoo takes 0.45 but not 0.7'); near(m.U[0], 2, 1e-12, 'not found always costs 2'); }
// 9. chaining counts: duplicates refused, never full
{ const t = new H.HT('chain', 4); for (let i = 0; i < 20; i++) ok(t.insert('x' + i).status === 'ok', 'chain accepts'); ok(t.insert('x3').status === 'dup' && t.n === 20, 'duplicate refused'); near(t.load, 5, 1e-12, 'load 5'); }
// 10. consistent hashing: removing a server moves only that server's keys; mod-N moves about (n-1)/n of them
{ const S = [0, 1, 2, 3, 4], K = 5000, R = H.buildRing(S, 50), load = H.ringLoad(R, K, S); const mv = H.moved(S, 2, 50, K); ok(mv.ring === load.get(2), `moved ${mv.ring} equals the removed server's load ${load.get(2)}`); near(mv.mod / K, 0.8, 0.03, 'mod N moves about 4/5'); ok(mv.ring < K * 0.3, 'ring moves far fewer');
  const sp = (v) => { const L = [...H.ringLoad(H.buildRing(S, v), K, S).values()], mean = K / 5; return Math.sqrt(L.reduce((a, b) => a + (b - mean) ** 2, 0) / 5) / mean; }; ok(sp(1) > 2 * sp(100), `more virtual nodes even the load out (${sp(1)} vs ${sp(100)})`); }
console.log(`hash-tables: ${n} checks passed`);
