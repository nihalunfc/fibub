// Figures for src/blog/discoveries/medieval-bell-hum-partial-330-hz-note-name-semitone-check.md, made with the maths
// of the Tuning calculator (src/lib/sci/tuning.ts: cents, ratioOf, nearestJust).
// Run: node scripts/blog-figures/medieval-bell-hum-partial-330-hz-note-name-semitone-check.mjs
import fs from 'node:fs';
import { cents, ratioOf, nearestJust } from '../../src/lib/sci/tuning.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/medieval-bell-hum-partial-330-hz-note-name-semitone-check.md', import.meta.url);

// From the paper: Dordevic, Alvarez-Morales and Novkovic (2025), Heritage 8(9): 359, doi:10.3390/heritage8090359
// (CC BY 4.0 per Crossref). Bell SL01's partials as its running text gives them, and the reference pitch it names.
const HUM = 330, PRIME = 554.5, TIERCE = 762.5, A4 = 440;
// True Harmonic Tuning, the target bell-founders aim at: hum two octaves below the nominal, prime one octave below,
// tierce a minor third above the prime, quint a fifth above the prime.
const IDEAL = [{ name: 'hum', dev: -2400 }, { name: 'prime', dev: -1200 }, { name: 'tierce', dev: -900 }, { name: 'quint', dev: -500 }, { name: 'nominal', dev: 0 }];

// 12-tone equal temperament note names from A4 = 440, as the paper says it used.
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
const eqHz = (midi) => A4 * 2 ** ((midi - 69) / 12);
const nameOf = (hz) => {
  const m = 69 + 12 * Math.log2(hz / A4), k = Math.round(m);
  return { note: `${NAMES[((k % 12) + 12) % 12]}${Math.floor(k / 12) - 1}`, dev: +((m - k) * 100).toFixed(2), nearestHz: +eqHz(k).toFixed(3) };
};

const measured = [{ name: 'hum', hz: HUM }, { name: 'prime', hz: PRIME }, { name: 'tierce', hz: TIERCE }];
const rows = measured.map((p) => ({ ...p, above: +cents(p.hz / HUM).toFixed(2), ...nameOf(p.hz) }));
const intervals = [
  { from: 'hum', to: 'prime', c: cents(PRIME / HUM), ideal: 1200 },
  { from: 'prime', to: 'tierce', c: cents(TIERCE / PRIME), ideal: 300 },
  { from: 'hum', to: 'tierce', c: cents(TIERCE / HUM), ideal: 1500 },
].map((i) => ({ ...i, c: +i.c.toFixed(2), off: +(i.c - i.ideal).toFixed(2), just: nearestJust(i.c) }));

// The hum's note name: 330 Hz against the two candidates the paper's text offers.
const humNames = [63, 64].map((midi) => ({ note: `${NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`, hz: +eqHz(midi).toFixed(3), cents: +cents(HUM / eqHz(midi)).toFixed(2) }));

// Figure 1: the three measured partials against True Harmonic Tuning, on a cents axis measured from the hum.
// The ideal set is anchored so its hum sits on the measured hum: the comparison is of the intervals, not the pitch.
const fig1 = chart({
  title: "Bell SL01's partials against true-harmonic tuning", xLabel: 'Cents above the hum partial', yLabel: '',
  series: [
    { name: 'measured (paper)', kind: 'dots', x: rows.map((r) => r.above), y: rows.map(() => 1), size: 5 },
    { name: 'true-harmonic ideal', kind: 'dots', x: IDEAL.map((i) => i.dev + 2400), y: IDEAL.map(() => 2), size: 5, colour: 'var(--c-tools)' },
    ...rows.map((r) => ({ name: '', noLegend: true, kind: 'dots', x: [r.above], y: [1], size: 0, colour: 'var(--c-blog)', label: { text: `${r.name} ${r.hz} Hz`, at: [r.above, 1], dx: 0, dy: 20, anchor: 'middle' } })),
    ...IDEAL.map((i) => ({ name: '', noLegend: true, kind: 'dots', x: [i.dev + 2400], y: [2], size: 0, colour: 'var(--c-tools)', label: { text: i.name, at: [i.dev + 2400, 2], dx: 0, dy: -12, anchor: 'middle' } })),
  ],
  xDomain: [-150, 2550], yDomain: [0.4, 2.6], yTicks: [],
  xTicks: [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2400],
  desc: "Bell SL01's three measured partials (hum 330 Hz, prime 554.5 Hz, tierce 762.5 Hz) placed on a cents scale above the hum, against the true-harmonic set a bell-founder aims at. The measured prime falls about 300 cents short of the octave the ideal wants.",
  height: 250,
});

// Figure 2: the nominal is not printed. Treat it as unknown and see what the paper's own prime range allows.
const NOM = Array.from({ length: 96 }, (_, i) => 940 + i * 5);
const fig2 = chart({
  title: 'What nominal frequency fits the paper’s own numbers', xLabel: 'Assumed nominal for SL01 (Hz)', yLabel: 'Partial below the nominal (cents)',
  series: [
    { name: 'prime, 554.5 Hz', kind: 'line', x: NOM, y: NOM.map((n) => +cents(PRIME / n).toFixed(2)) },
    { name: 'hum, 330 Hz', kind: 'line', x: NOM, y: NOM.map((n) => +cents(HUM / n).toFixed(2)), colour: 'var(--c-tools)' },
  ],
  xDomain: [940, 1420], yDomain: [-2600, -950],
  hlines: [{ y: -1024, text: "paper's flattest prime, −1024" }, { y: -1525, text: "paper's deepest prime, −1525" }, { y: -2400, text: 'two octaves, −2400' }],
  vlines: [{ x: 1320, text: '1320 Hz', left: true }],
  desc: "The cents by which SL01's measured prime and hum sit below an assumed nominal, swept from 940 to 1420 Hz. The paper states that primes across its bells run from 1024 to 1525 cents below the nominal; a nominal of 1320 Hz puts the hum exactly two octaves down and the prime 1502 cents down, at the deep end of that range.",
  height: 300,
});

const out = {
  rows, intervals, humNames,
  nominalWindow: [1024, 1525].map((d) => ({ dev: -d, nominal: +(PRIME * ratioOf(d)).toFixed(1), name: nameOf(PRIME * ratioOf(d)) })),
  twoOctave: { nominal: 4 * HUM, name: nameOf(4 * HUM), primeDev: +cents(PRIME / (4 * HUM)).toFixed(1), tierceDev: +cents(TIERCE / (4 * HUM)).toFixed(1) },
  idealFrom1320: IDEAL.map((i) => ({ name: i.name, hz: +(1320 * ratioOf(i.dev)).toFixed(2) })),
  primeOctaveNominal: { nominal: +(2 * PRIME).toFixed(1), name: nameOf(2 * PRIME) },
  justMinorThird: +cents(6 / 5).toFixed(2),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'partials', figure(fig1, "Figure 1. Bell SL01's three partials as the paper's text gives them, placed by the Tuning calculator's cents arithmetic on a scale measured up from the hum, against the true-harmonic set a founder aims at (anchored on the same hum, so only the intervals are being compared). The prime is 301 cents short of the octave it should sit at, and the tierce is a semitone and a half above where a minor third above that prime would put it."));
  md = inject(md, 'nominal', figure(fig2, "Figure 2. The paper never prints SL01's nominal, but it constrains it twice over. Sweeping the nominal across the plausible range shows where the measured prime falls inside the paper's stated 1024-to-1525-cent band, and where the hum sits exactly two octaves below. Both point at about 1320 Hz."));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
