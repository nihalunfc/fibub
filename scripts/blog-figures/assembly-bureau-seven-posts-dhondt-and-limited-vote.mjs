// Figures for src/blog/discoveries/assembly-bureau-seven-posts-dhondt-and-limited-vote.md, made with the maths of
// the Voting systems tool (src/lib/sci/voting.ts: listSeats for D'Hondt, Sainte-Laguë and largest remainder, and
// gallagher for the least-squares index of disproportionality).
// Run: node scripts/blog-figures/assembly-bureau-seven-posts-dhondt-and-limited-vote.mjs
import fs from 'node:fs';
import { listSeats, gallagher } from '../../src/lib/sci/voting.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/assembly-bureau-seven-posts-dhondt-and-limited-vote.md', import.meta.url);

// Seat counts stated in the paper: de la Cruz Vicente, Tomé Bermejo and Ramiro Moreno (2021), Games 12(4): 92,
// doi:10.3390/g12040092 (CC BY 4.0). IX legislature: a 93-seat group against PSOE's 36, of 129. X legislature:
// 65, 36 and 27, of 128.
const IX = [{ name: 'Group of 93', votes: 93 }, { name: 'Opposition (36)', votes: 36 }];
const X = [{ name: 'Largest group (65)', votes: 65 }, { name: 'Second group (36)', votes: 36 }, { name: 'Third group (27)', votes: 27 }];

const METHODS = ['dhondt', 'sainte-lague', 'hare', 'droop', 'modified-sainte-lague'];
const seatsBy = (parties, k, m) => listSeats(parties, k, m).seats;
const gal = (parties, s) => gallagher(parties, s);

// ---- 1. Gallagher index of the D'Hondt answer against the size of the body.
const KS = Array.from({ length: 20 }, (_, i) => i + 1);
const gIX = KS.map((k) => gal(IX, seatsBy(IX, k, 'dhondt')));
const gX = KS.map((k) => gal(X, seatsBy(X, k, 'dhondt')));
const fig1 = chart({
  title: 'How unfair a small body has to be',
  xLabel: 'posts shared out', yLabel: 'Gallagher index (points)',
  xDomain: [1, 20], xTicks: [1, 5, 7, 10, 15, 20],
  series: [
    { name: '129-seat house: 93 and 36', x: KS, y: gIX, kind: 'step' },
    { name: '128-seat house: 65, 36 and 27', x: KS, y: gX, kind: 'step' },
  ],
  vlines: [{ x: 7, text: 'the Bureau', dy: 14 }],
  desc: 'The Gallagher index of the D’Hondt allocation falls in a saw-tooth as the number of posts grows; at seven posts it is 0.7 points for the two-group house and 6.6 for the three-group house.',
});

// ---- 2. The X legislature: what each method gives at every size, for the third group.
const third = (m) => KS.map((k) => seatsBy(X, k, m)['Third group (27)']);
const fig2 = chart({
  title: 'When the third group gets its first post',
  xLabel: 'posts shared out', yLabel: 'posts for the 27-seat group',
  xDomain: [1, 20], xTicks: [1, 3, 5, 7, 10, 15, 20], yDomain: [0, 5],
  series: [
    { name: "D'Hondt", x: KS, y: third('dhondt'), kind: 'step' },
    { name: 'Sainte-Laguë', x: KS, y: third('sainte-lague'), kind: 'step', dash: '5 3' },
    { name: 'Largest remainder (Hare)', x: KS, y: third('hare'), kind: 'step', dash: '2 3' },
  ],
  vlines: [{ x: 3, text: 'the three Vice-Presidents', dy: 28 }, { x: 7, text: 'the whole Bureau', dy: 14 }],
  desc: 'At three posts D’Hondt gives the 27-seat group nothing while Sainte-Laguë and the Hare quota give it one; at seven posts all three methods give it one.',
});

// ---- 3. The limited vote: how many single-name ballots a 93-member group can win against a disciplined minority.
const MS = Array.from({ length: 65 }, (_, i) => i);          // size of the opposing, perfectly disciplined group
const winnable = (block, m, posts) => Math.min(posts, Math.floor(block / (m + 1)));
const fig3 = chart({
  title: 'Splitting 93 votes across single-name ballots',
  xLabel: 'votes the other side can concentrate', yLabel: 'ballots the 93 can win',
  xDomain: [0, 64], yDomain: [0, 7],
  series: [
    { name: 'three ballots on offer', x: MS, y: MS.map((m) => winnable(93, m, 3)), kind: 'step' },
    { name: 'seven ballots on offer', x: MS, y: MS.map((m) => winnable(93, m, 7)), kind: 'step', dash: '5 3' },
  ],
  vlines: [{ x: 36, text: '36 opposing seats', dy: 14, left: true }],
  desc: 'A group of 93 can beat a concentrated block of m votes on floor(93 / (m + 1)) separate single-name ballots; against 36 that is two, not three.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gallagher', figure(fig1, 'The Gallagher index of the D’Hondt share-out, against the number of posts. Seven posts is the Bureau. Made with src/lib/sci/voting.ts from the seat counts the paper states.'));
md = inject(md, 'third', figure(fig2, 'Posts for the 27-seat group under three divisor and quota methods, as the body grows. Made with src/lib/sci/voting.ts.'));
md = inject(md, 'limited', figure(fig3, 'How many separate single-name ballots a 93-member group can win against a perfectly disciplined opposing block of m votes. Our arithmetic, not the paper’s.'));
fs.writeFileSync(ART, md);

// Console: every number quoted in the article.
const row = (parties, k) => METHODS.map((m) => `${m}:${parties.map((p) => seatsBy(parties, k, m)[p.name]).join('/')}`).join('  ');
console.log('X, 7 posts  ', row(X, 7));
console.log('X, 3 posts  ', row(X, 3));
console.log('IX, 7 posts ', row(IX, 7));
console.log('IX, 6 posts ', row(IX, 6));
console.log('IX, 3 posts ', row(IX, 3));
const G = (p, s) => gal(p, s).toFixed(3);
console.log('Gallagher  X 4/2/1', G(X, { 'Largest group (65)': 4, 'Second group (36)': 2, 'Third group (27)': 1 }),
  ' X VPs 1/1/1', G(X, { 'Largest group (65)': 1, 'Second group (36)': 1, 'Third group (27)': 1 }),
  ' X secs 2/1/0', G(X, { 'Largest group (65)': 2, 'Second group (36)': 1, 'Third group (27)': 0 }));
console.log('Gallagher  IX 5/2', G(IX, { 'Group of 93': 5, 'Opposition (36)': 2 }), ' IX 5/1', G(IX, { 'Group of 93': 5, 'Opposition (36)': 1 }),
  ' IX 6/1', G(IX, { 'Group of 93': 6, 'Opposition (36)': 1 }), ' IX secs 3/0', G(IX, { 'Group of 93': 3, 'Opposition (36)': 0 }),
  ' IX secs 2/1', G(IX, { 'Group of 93': 2, 'Opposition (36)': 1 }));
const V = 128, S = 7, act = [4, 2, 1];
const dif = X.map((p, i) => Math.abs(act[i] - (p.votes / V) * S));
console.log('X: seat-unit misallocation', dif.reduce((a, b) => a + b, 0).toFixed(6), '-> Loosemore-Hanby %', (100 * dif.reduce((a, b) => a + b, 0) / (2 * S)).toFixed(4));
console.log('X: quotas  Hare', listSeats(X, 7, 'hare').quota, ' Droop', listSeats(X, 7, 'droop').quota);
console.log('limited vote: 93 vs 36 ->', Math.floor(93 / 37), 'of 3;  56 + 37 =', 56 + 37, ';  16 + 13 + 8 =', 16 + 13 + 8);
