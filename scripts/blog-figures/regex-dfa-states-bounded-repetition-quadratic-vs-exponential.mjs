// Figures for src/blog/discoveries/regex-dfa-states-bounded-repetition-quadratic-vs-exponential.md, made with the
// maths of the Regex and finite state machine visualiser (src/lib/sci/automata.ts: parseRegex, Thompson's
// construction, the subset construction and DFA minimisation).
// Run: node scripts/blog-figures/regex-dfa-states-bounded-repetition-quadratic-vs-exponential.mjs
import fs from 'node:fs';
import { fromRegex, LIMITS } from '../../src/lib/sci/automata.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/regex-dfa-states-bounded-repetition-quadratic-vs-exponential.md', import.meta.url);

// The tool page stops at 400 DFA states on purpose (it draws them). For the charts we raise the library's own
// ceiling so the explosion can be plotted past the point the page refuses; the article says where that is.
const PAGE_DFA_LIMIT = LIMITS.dfa;
LIMITS.dfa = 400000; LIMITS.nfa = 200000; LIMITS.alphabet = 200;

const states = (re) => { const o = fromRegex(re); return { nfa: o.nfa.n, dfa: o.dfa.n, min: o.min.n, alphabet: o.alphabet.length }; };

// The paper's two patterns. We write the newline class as [^N] with N a stand-in symbol, because the minimal
// DFA's state count depends only on how the character classes partition the alphabet, not on which bytes they
// hold. "absorbing" adds .* so that once the pattern has matched the automaton stays accepting, which is what a
// scanning engine does; "plain" accepts only at the end of the match.
const quadPlain = (n) => `A+[^N]{${n}}BC`;
const quadAbsorb = (n) => `A+[^N]{${n}}BC.*`;
const expPlain = (n) => `.*A.{${n}}BC`;
const expAbsorb = (n) => `.*A.{${n}}BC.*`;

const NS = Array.from({ length: 12 }, (_, i) => i + 1);
const minOf = (f) => NS.map((n) => states(f(n)).min);
const QA = minOf(quadAbsorb), QP = minOf(quadPlain), EP = minOf(expPlain), EA = minOf(expAbsorb);

// ---- 1. Quadratic against exponential, on a log scale.
const fig1 = chart({
  title: 'Two counting patterns, two growth laws',
  xLabel: 'n, the counting constraint', yLabel: 'states in the minimal DFA',
  xDomain: [1, 12], xTicks: NS, yDomain: [Math.log10(5), Math.log10(2e4)],
  yTicks: [1, 2, 3, 4].map((k) => k), yFmt: (t) => String(10 ** t),
  series: [
    { name: 'A+[^\\n]{n}BC — quadratic', x: NS, y: QA.map(Math.log10), kind: 'line' },
    { name: '.*A.{n}BC — exponential', x: NS, y: EP.map(Math.log10), kind: 'line', dash: '5 3' },
    { name: 'what the tool page will draw', x: [1, 12], y: [Math.log10(PAGE_DFA_LIMIT), Math.log10(PAGE_DFA_LIMIT)], kind: 'line', colour: 'var(--muted)', dash: '2 3' },
  ],
  vlines: [{ x: 4, text: 'the paper’s two examples', dy: 14 }],
  desc: 'On a logarithmic scale the first pattern grows as a straight-ish curve and the second as a straight line, doubling with every unit of n; at n = 4 they are 22 and 56 states.',
});

// ---- 2. The two reading conventions for each family.
const fig2 = chart({
  title: 'Which convention each published number comes from',
  xLabel: 'n, the counting constraint', yLabel: 'states in the minimal DFA',
  xDomain: [1, 5], xTicks: NS.slice(0, 5), yDomain: [0, 120],
  series: [
    { name: 'A+[^\\n]{n}BC, stop', x: NS.slice(0, 5), y: QP.slice(0, 5), kind: 'line' },
    { name: 'A+[^\\n]{n}BC, keep reading', x: NS.slice(0, 5), y: QA.slice(0, 5), kind: 'line', dash: '5 3' },
    { name: '.*A.{n}BC, stop', x: NS.slice(0, 5), y: EP.slice(0, 5), kind: 'line', colour: 'var(--ink)' },
    { name: '.*A.{n}BC, keep reading', x: NS.slice(0, 5), y: EA.slice(0, 5), kind: 'line', colour: 'var(--muted)', dash: '2 3' },
  ],
  hlines: [{ y: 22, text: 'the paper’s 22' }, { y: 56, text: 'the paper’s 56' }],
  desc: 'Four curves for n = 1 to 5: each of the two patterns under each of the two accepting conventions. The published 22 lies on one convention and the published 56 on the other.',
});

// ---- 3. Thompson NFA, subset DFA and minimal DFA for the exponential family.
const EN = NS.slice(0, 10);
const trip = EN.map((n) => states(expPlain(n)));
const fig3 = chart({
  title: 'Where the cost appears',
  xLabel: 'n, the counting constraint', yLabel: 'states',
  xDomain: [1, 10], xTicks: EN, yDomain: [Math.log10(5), Math.log10(5e3)],
  yTicks: [1, 2, 3], yFmt: (t) => String(10 ** t),
  series: [
    { name: 'Thompson NFA', x: EN, y: trip.map((t) => Math.log10(t.nfa)), kind: 'line' },
    { name: 'subset-construction DFA', x: EN, y: trip.map((t) => Math.log10(t.dfa)), kind: 'line', dash: '5 3' },
    { name: 'minimal DFA', x: EN, y: trip.map((t) => Math.log10(t.min)), kind: 'line', dash: '2 3' },
  ],
  desc: 'The NFA for .*A.{n}BC grows by two states per unit of n while the DFA doubles, so minimisation saves one state and no more.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'growth', figure(fig1, 'Minimal DFA size against the counting constraint for the paper’s two patterns, logarithmic. Made with src/lib/sci/automata.ts.'));
md = inject(md, 'convention', figure(fig2, 'The same two patterns under both accepting conventions. Made with src/lib/sci/automata.ts.'));
md = inject(md, 'layers', figure(fig3, 'Thompson NFA, subset-construction DFA and minimal DFA for .*A.{n}BC. Made with src/lib/sci/automata.ts.'));
fs.writeFileSync(ART, md);

// --- Console: every number the article quotes.
const quad = (n) => (n * n + 5 * n + 8) / 2, expo = (n) => 7 * 2 ** (n - 1);
console.log('n  quadAbsorb  (n^2+5n+8)/2  quadPlain  expPlain  7*2^(n-1)  expAbsorb');
for (const n of NS) console.log(String(n).padStart(2), String(QA[n - 1]).padStart(10), String(quad(n)).padStart(13), String(QP[n - 1]).padStart(10), String(EP[n - 1]).padStart(9), String(expo(n)).padStart(10), String(EA[n - 1]).padStart(10));
console.log('closed forms hold:', NS.every((n) => QA[n - 1] === quad(n)), NS.every((n) => EP[n - 1] === expo(n)));
console.log('the paper: 22 for A+[^\\n]{4}BC and 56 for .*A.{4}BC ->', QA[3], QP[3], EP[3], EA[3]);
console.log('n = 8 of the quadratic family is also 56:', QA[7]);
// The four-rule set.
const R = ['GET[^CL]*HTTP/', 'mailmsg.*google', 'stream.{5}ifenguc', 'Uptime[^Z]*TrojanZ'];
for (const [name, f] of [['anchored', (r) => `(${r})`], ['search (.* in front)', (r) => `(.*${r})`]]) {
  const per = R.map((r) => states(f(r)).min), u = states(R.map(f).join('|'));
  console.log(`four rules, ${name}: per-rule minimal ${per.join(' ')} (sum ${per.reduce((a, b) => a + b, 0)}); union NFA ${u.nfa}, subset DFA ${u.dfa}, minimal ${u.min}, alphabet ${u.alphabet}`);
}
console.log('tool page ceiling:', PAGE_DFA_LIMIT, 'DFA states; it refuses .*A.{7}BC and the four-rule search union');
