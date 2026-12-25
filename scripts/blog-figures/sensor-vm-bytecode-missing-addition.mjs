// Figures for src/blog/discoveries/sensor-vm-bytecode-missing-addition.md, made with the maths of the Compiler
// stage visualiser (src/lib/sci/toycomp.ts: lex, parse, compile to stack bytecode, and the virtual machine).
// Run: node scripts/blog-figures/sensor-vm-bytecode-missing-addition.mjs
import fs from 'node:fs';
import { build, newVM, stepVM, runAll } from '../../src/lib/sci/toycomp.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sensor-vm-bytecode-missing-addition.md', import.meta.url);

// ---- Inputs from the paper: Bosse, S. (2026), Algorithms 19(6): 445, doi:10.3390/a19060445 (CC BY 4.0).
// Example 1 compiles  x = (a + b)*c + millis(10)  to ten bytecode lines at these byte offsets.
const PAPER = [
  { at: 0, ins: 'SETSP(0)' }, { at: 3, ins: 'READ($1022)' }, { at: 6, ins: 'READ($1004)' }, { at: 9, ins: 'ADD' },
  { at: 10, ins: 'READ($986)' }, { at: 13, ins: 'MUL' }, { at: 14, ins: 'PUSHD(10)' }, { at: 17, ins: 'CCALL(0)' },
  { at: 20, ins: 'WRITE($968)' }, { at: 23, ins: 'END' },
];
const ADDRESSES = [1022, 1004, 986, 968];                       // a, b, c and x, in the order they appear

// ---- What the published offsets imply about the encoding.
const widths = PAPER.map((p, i) => ({ ins: p.ins, at: p.at, width: (i + 1 < PAPER.length ? PAPER[i + 1].at : p.at + 1) - p.at, hasArg: /\(/.test(p.ins) }));
const argWidths = [...new Set(widths.filter((w) => w.hasArg).map((w) => w.width))];
const bareWidths = [...new Set(widths.filter((w) => !w.hasArg).map((w) => w.width))];
const totalBytes = PAPER[PAPER.length - 1].at + 1;
const gaps = ADDRESSES.slice(1).map((a, i) => ADDRESSES[i] - a);

// ---- The same expression through the real compiler in fibub's Compiler stage visualiser.
const SRC = 'a = 4;\nb = 5;\nc = 6;\nm = 10;\nx = (a + b) * c + m;\nprint x;\n';
const built = build(SRC);
const exprCode = built.code.slice(8, 16);                       // the eight instructions of the x = ... line
const vmFull = runAll(built.code);

// ---- The paper's ten lines written in the visualiser's own instruction set, so its VM can run them.
// OUR translation: READ -> LOAD, PUSHD -> PUSH, WRITE -> STORE, and the C call modelled as what a call does to
// the stack - take its one argument off (STORE into a scratch name) and put its result back (PUSH).
const CALL_RESULT = 1234;                                        // a stand-in for whatever millis(10) returns
const L = (op, arg) => ({ op, arg: arg === undefined ? undefined : String(arg), line: 1 });
const asPrinted = [L('LOAD', 'a'), L('LOAD', 'b'), L('ADD'), L('LOAD', 'c'), L('MUL'), L('PUSH', 10), L('STORE', '_arg'), L('PUSH', CALL_RESULT), L('STORE', 'x'), L('HALT')];
const repaired = [...asPrinted.slice(0, 8), L('ADD'), L('STORE', 'x'), L('HALT')];

/** Step a listing with the real VM, recording the stack depth after every instruction. */
const trace = (code, vars) => {
  const vm = newVM();
  for (const [k, v] of Object.entries(vars)) vm.vars.set(k, BigInt(v));
  const depth = [vm.stack.length]; const stacks = [[]];
  while (!vm.halted && vm.steps < 1000) { stepVM(vm, code); depth.push(vm.stack.length); stacks.push(vm.stack.map(Number)); }
  return { depth, stacks, x: vm.vars.has('x') ? Number(vm.vars.get('x')) : null, left: vm.stack.map(Number), steps: vm.steps };
};
const VARS = { a: 4, b: 5, c: 6 };
const tPrinted = trace(asPrinted, VARS), tRepaired = trace(repaired, VARS);

// ---- What a 16-bit machine would do with the same expression (our own numbers).
const wrap = (v, bits) => { const m = 2 ** bits, r = ((v % m) + m) % m; return r >= m / 2 ? r - m : r; };
const CS = Array.from({ length: 121 }, (_, i) => i + 1);
const exact = CS.map((c) => { const b = build(`a = 300;\nb = 400;\nc = ${c};\nx = (a + b) * c;\nprint x;\n`); return Number(runAll(b.code).out[0]); });
const w16 = exact.map((v) => wrap(v, 16));
const firstWrap = CS[exact.findIndex((v, i) => v !== w16[i])];

// ---- Figures
const fig1 = chart({
  title: 'Stack depth through the published bytecode', xLabel: 'Instructions executed', yLabel: 'Values on the stack',
  series: [
    { name: 'The listing as printed', kind: 'step', x: tPrinted.depth.map((_, i) => i), y: tPrinted.depth },
    { name: 'Addition restored', kind: 'step', x: tRepaired.depth.map((_, i) => i), y: tRepaired.depth, dash: '5 4' },
  ],
  xDomain: [0, 11], yDomain: [0, 3.4], xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 1, 2, 3],
  hlines: [{ y: 0, text: '' }],
  desc: `The number of values on the stack after each instruction, from the virtual machine in fibub's compiler stage visualiser. The published sequence ends with one value still on the stack; with the missing addition restored it ends empty, as a statement should.`, height: 260,
});
const fig2 = chart({
  title: 'Where each instruction sits in memory', xLabel: 'Instruction number', yLabel: 'Byte offset',
  series: [
    { name: 'As printed (24 bytes)', kind: 'step', x: PAPER.map((_, i) => i + 1), y: PAPER.map((p) => p.at) },
    { name: 'With one more byte', kind: 'step', x: [...PAPER.map((_, i) => i + 1), 11], y: [...PAPER.map((p, i) => p.at + (i >= 8 ? 1 : 0)), 25], dash: '5 4' },
  ],
  xDomain: [1, 11], yDomain: [0, 26], xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], yTicks: [0, 5, 10, 15, 20, 25],
  desc: `The published byte offsets rise in steps of three for an instruction with an argument and one for an instruction without, which fixes the encoding at one opcode byte plus a two-byte argument and the whole example at 24 bytes. An extra one-byte addition would have pushed every later offset up by one.`, height: 270,
});
const fig3 = chart({
  title: 'The same expression on a 16-bit machine', xLabel: 'c in (300 + 400) × c', yLabel: 'Result',
  series: [
    { name: 'Exact', kind: 'line', x: CS, y: exact },
    { name: 'Signed 16-bit', kind: 'line', x: CS, y: w16 },
  ],
  xDomain: [1, 120], yDomain: [-40000, 90000], yTicks: [-32768, 0, 32767, 65535],
  vlines: [{ x: firstWrap, text: `first wrap at c = ${firstWrap}`, left: true }],
  desc: `An expression of our own, compiled and run by the visualiser's arbitrary-precision virtual machine, against the same arithmetic wrapped to a signed 16-bit integer. Past c = ${firstWrap} the two answers differ, and the 16-bit one is silently wrong.`, height: 280,
});

console.log(JSON.stringify({
  encoding: { argWidths, bareWidths, totalBytes, widths: widths.map((w) => `${w.ins} at ${w.at}, ${w.width} byte${w.width === 1 ? '' : 's'}`) },
  addresses: { ADDRESSES, gaps, allEqual: new Set(gaps).size === 1, topBelow1024: 1024 - ADDRESSES[0] },
  compiler: { tokens: built.tokens.length, allCode: built.code.length, expr: exprCode.map((i) => i.op + (i.arg !== undefined ? ' ' + i.arg : '')), out: vmFull.out, steps: vmFull.steps },
  paperLines: PAPER.length,
  printedRun: { x: tPrinted.x, left: tPrinted.left, steps: tPrinted.steps, maxDepth: Math.max(...tPrinted.depth), endDepth: tPrinted.depth[tPrinted.depth.length - 1] },
  repairedRun: { x: tRepaired.x, left: tRepaired.left, steps: tRepaired.steps, endDepth: tRepaired.depth[tRepaired.depth.length - 1] },
  wrap16: { firstWrap, at120: { exact: exact[119], w16: w16[119] }, exampleAt100: { exact: exact[99], w16: w16[99] } },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'stack', figure(fig1, "Figure 1. The stack depth after every instruction, measured by stepping fibub's own stack-machine virtual machine through the published sequence (translated instruction for instruction into its instruction set). As printed, the sequence leaves one value behind; with the addition restored it ends clean."));
  md = inject(md, 'bytes', figure(fig2, 'Figure 2. The published byte offsets, and what they would have been with one more one-byte instruction. The offsets themselves prove that nothing was dropped from the printed listing.'));
  md = inject(md, 'wrap', figure(fig3, 'Figure 3. Our own expression (300 + 400) × c, compiled and run by the visualiser, against the same arithmetic wrapped to 16 bits. The crossing point is where a microcontroller virtual machine would start giving a different answer with no error at all.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
