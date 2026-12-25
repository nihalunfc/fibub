// Checks for src/lib/sci/turing-machines.ts (node tests/eqviz2/turing-machines.mjs)
import assert from 'node:assert/strict';
import * as T from '../../src/lib/sci/turing-machines.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const P = Object.fromEntries(T.PRESETS.map((p) => [p.id, p]));
const run = (id, input = P[id].input, limit = P[id].limit, detect = true) => T.runMachine(T.parseMachine(P[id].rules).machine, input, limit, detect);
// 1. Busy beaver records (Rado 1962, Lin and Rado 1965, Brady 1983, Marxen and Buntrock 1990, bbchallenge 2024): steps and ones
{ const a = run('bb2'); ok(a.steps === 6 && a.nonblank === 4 && a.status === 'halted', 'BB(2): 6 steps, 4 ones'); }
{ const a = run('bb3'); ok(a.steps === 21 && a.nonblank === 5, 'BB(3) longest: 21 steps (5 ones)'); const b = run('bb3b'); ok(b.nonblank === 6 && b.steps === 14, 'BB(3) most ones: 6'); }
{ const a = run('bb4'); ok(a.steps === 107 && a.nonblank === 13, 'BB(4): 107 steps, 13 ones'); }
{ const a = run('bb5'); ok(a.steps === 47176870 && a.nonblank === 4098 && a.status === 'halted', `BB(5): ${a.steps} steps, ${a.nonblank} ones`); }
// 2. Worked machines give the right tapes
ok(run('add').tape === '11111' && run('add', '1111+111').tape === '1111111', 'unary addition 3+2 and 4+3');
ok(run('inc').tape === '1100' && run('inc', '111').tape === '1000' && run('inc', '0').tape === '1', 'binary increment 1011 -> 1100, 111 -> 1000, 0 -> 1');
ok(run('copy').tape === '111_111' && run('copy', '11111').tape === '11111_11111', 'copy a block of 1s');
for (const [w, want] of [['', 'accept'], ['0', 'accept'], ['0110', 'accept'], ['01010', 'accept'], ['0111', 'reject'], ['01', 'reject'], ['1101', 'reject']]) ok(run('pal', w).state === want, `palindrome ${w} -> ${want}`);
// 3. Loop detector: exact cycle, drifting cycle, and never a false alarm on halting machines
{ const a = run('bounce'); ok(a.status === 'loop' && a.loop.kind === 'exact' && a.loop.period === 2, 'bouncer: exact cycle of 2'); const b = run('forever'); ok(b.status === 'loop' && b.loop.kind === 'right' && b.loop.shift === 1, 'run-away machine drifts right'); const c = run('counter', '', 100000); ok(c.status === 'limit', 'binary counter is not flagged, only the limit stops it'); ok(run('missing').status === 'stuck' && run('missing').stuck.state === 'c', 'missing rule detected'); }
for (const id of ['bb2', 'bb3', 'bb4', 'add', 'copy']) ok(run(id).status === 'halted', `${id} is never flagged as a loop`);
// 4. Soundness on 1500 random 2 to 4 state machines: whenever a loop is reported, a long run without the detector never halts; halting runs agree with and without it
{ let seed = 7; const r = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; let flagged = 0, good = true;
  for (let it = 0; it < 1500; it++) { const ns = 2 + Math.floor(r() * 3), names = 'ABCD'.slice(0, ns).split(''); let txt = ''; for (const s of names) for (const y of ['_', '1']) txt += `${s} ${y} ${r() < 0.5 ? '1' : '_'} ${'LR'[Math.floor(r() * 2)]} ${r() < 0.15 ? 'halt' : names[Math.floor(r() * ns)]}\n`;
    const m = T.parseMachine(txt).machine, a = T.runMachine(m, '', 3000, true), b = T.runMachine(m, '', 200000, false);
    if (a.status === 'loop') { flagged++; if (b.status !== 'limit') good = false; } else if (a.status === 'halted' && (b.steps !== a.steps || b.nonblank !== a.nonblank)) good = false; }
  ok(good && flagged > 100, `loop detector sound on random machines (${flagged} flagged)`); }
// 5. Parser: errors, comments, wildcard, start line, halting names
ok(T.parseMachine('A _ 1 R').errors[0].startsWith('Line 1'), 'short line');
ok(T.parseMachine('A _ 1 X B').errors[0].includes('move must be'), 'bad move');
ok(T.parseMachine('A _ 1 R B\nA _ 0 L B').errors[0].includes('already has a rule'), 'duplicate rule');
ok(T.parseMachine('').errors.length === 1 && !T.parseMachine('# only a note').machine, 'empty rules');
{ const m = T.parseMachine('# note\nstart: B\nA _ 1 R B  # trailing\nB _ _ S H\nB * * S H').machine; ok(m.states[m.start] === 'B' && m.halt[m.states.indexOf('H')], 'start line and halting name'); }
{ const r = T.runMachine(T.parseMachine('s 1 0 R s\ns * * S halt').machine, '1110', 100); ok(r.tape === '0000' || r.tape === '000', `wildcard: ${r.tape}`); }
// 6. Space-time diagram: BB(2) has 7 snapshots (steps 0 to 6) and ends with four 1s; the head column is inside the tape
{ const m = T.parseMachine(P.bb2.rules).machine, d = T.diagram(m, '', 6); ok(d.rows.length === 7 && d.rows[0].every((v) => v === 0) && d.rows[6].filter((v) => v).length === 4 && d.heads.every((h) => h >= 0 && h < d.cols), 'BB(2) diagram'); const big = T.diagram(T.parseMachine(P.bb4.rules).machine, '', 107); ok(big.rows.length === 108 && big.rows[107].filter((v) => v).length === 13, 'BB(4) diagram'); }
// 7. The tape grows in both directions without losing symbols
{ const m = T.parseMachine('r _ 1 R r').machine, t = new T.TM(m, '', false); t.run(5000); ok(t.nonblank === 5000 && t.maxPos === 5000, 'grows right'); const l = T.parseMachine('r _ 1 L r').machine, u = new T.TM(l, '', false); u.run(5000); ok(u.nonblank === 5000 && u.minPos === -5000, 'grows left'); }
console.log(`turing-machines: ${n} checks passed`);
