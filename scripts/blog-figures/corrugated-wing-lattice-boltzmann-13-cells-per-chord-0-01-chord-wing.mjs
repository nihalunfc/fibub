// Figures for src/blog/discoveries/corrugated-wing-lattice-boltzmann-13-cells-per-chord-0-01-chord-wing.md,
// made with the maths of the Wind tunnel (src/lib/sci/phlbm.ts: the Lbm D2Q9 solver with halfway bounce-back and
// momentum-exchange forces, tauFor() for the relaxation time, and setSolid() to draw the wing the paper describes).
// Run: node scripts/blog-figures/corrugated-wing-lattice-boltzmann-13-cells-per-chord-0-01-chord-wing.mjs
// Takes a few minutes: each force point is a steady lattice Boltzmann run.
import fs from 'node:fs';
import { Lbm, tauFor } from '../../src/lib/sci/phlbm.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/corrugated-wing-lattice-boltzmann-13-cells-per-chord-0-01-chord-wing.md', import.meta.url);

// --- From the paper (Singh et al. 2024, E3S Web of Conferences 477: 00099, CC BY 4.0) ---
const DOMAIN = [29.5, 9.0, 9.0]; // control volume, units not stated
const NY = 120;                  // "grid resolution is 120 in the y-direction"
const CELLS = 5.53e6;            // "5.53 million allocated cells"
const CHORD_MM = 3.0;            // chord c ~ 3.0 mm
const T_OVER_C = 0.01;           // wing thickness, 0.01c
const U_LAT = 0.04;              // "lattice velocity was set to 0.04"
const U_PHYS = 0.1;              // inlet velocity 0.1 m/s
const CS = 0.14;                 // Smagorinsky constant

// --- Our readings and assumptions ---
const NU_AIR = 1.516e-5;         // m2/s, air at 20 C
const NU_WATER = 1.004e-6;       // m2/s, water at 20 C
const ALPHA = 5;                 // angle of attack, degrees (the extracted table is garbled)

// Two independent routes to the grid spacing, in cells per unit of the stated domain.
const perUnitFromNy = NY / DOMAIN[1];
const perUnitFromCells = Math.cbrt(CELLS / (DOMAIN[0] * DOMAIN[1] * DOMAIN[2]));
const N_CHORD = perUnitFromCells;                      // cells per chord, taking the domain in chords
const RE_AIR = (U_PHYS * CHORD_MM * 1e-3) / NU_AIR;
const RE_WATER = (U_PHYS * CHORD_MM * 1e-3) / NU_WATER;

// --- A flat wing of chord c and thickness t cells, at angle of attack alpha, drawn into the solid mask -------------
function wing(s, cx, cy, c, t, alphaDeg) {
  const a = (alphaDeg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  let n = 0;
  for (let y = 0; y < s.ny; y++) for (let x = 0; x < s.nx; x++) {
    const dx = x - cx, dy = y - cy, bx = dx * ca + dy * sa, by = -dx * sa + dy * ca;
    if (Math.abs(bx) <= c / 2 && Math.abs(by) <= t / 2) { s.setSolid(x, y, true); n++; }
  }
  return n;
}

/** The thickness the lattice really carries, in cells: the largest number of solid cells in any column.
 *  `onRow` puts the chord line exactly on a row of cells; false puts it half a cell off. */
function realisedThickness(c, tAsked, onRow = true) {
  const nx = Math.max(16, Math.round(c + 8)), ny = Math.max(16, Math.round(c + 8));
  const s = new Lbm(nx, ny, 1, 0.01, 'tunnel');
  wing(s, Math.round(nx / 2), onRow ? Math.round(ny / 2) : Math.round(ny / 2) + 0.5, c, tAsked, 0);
  let worst = 0;
  for (let x = 0; x < nx; x++) { let k = 0; for (let y = 0; y < ny; y++) if (s.solid[y * nx + x]) k++; worst = Math.max(worst, k); }
  return worst;
}

/** One steady run: chord c cells, thickness t cells, angle alpha, Reynolds number Re. Returns Cd and Cl. */
function force(c, t, alpha, Re, { fx = 8, fy = 6, steps = 9000, U = 0.1 } = {}) {
  const nx = Math.round(fx * c), ny = Math.round(fy * c);
  const s = new Lbm(nx, ny, tauFor(Re, U, c), U, 'tunnel');
  const cells = wing(s, Math.round(2.5 * c), Math.round(ny / 2), c, t, alpha);
  const q = 0.5 * U * U * c;
  let last = 0, drift = 0;
  for (let i = 0; i < steps; i++) {
    s.step();
    if (i === steps - 2001) last = s.fx / q;
    if (i === steps - 1) drift = Math.abs(s.fx / q - last);
  }
  return { c, t, alpha, Re, nx, ny, cells, tau: s.tau, Cd: s.fx / q, Cl: s.fy / q, drift };
}

// --- Figure 1: the thickness the grid can hold -------------------------------------------------------
const NS = [];
for (let n = 4; n <= 200; n += 2) NS.push(n);
const held = NS.map((n) => ({ n, real: realisedThickness(n, 1) / n }));
const fig1 = figure(
  chart({
    title: 'Thinnest wing a lattice of N cells per chord can hold',
    xLabel: 'Cells per chord',
    yLabel: 'Thickness / chord',
    xDomain: [0, 200],
    yDomain: [0, 0.14],
    hlines: [{ y: T_OVER_C, text: 'asked for: 0.01c' }],
    vlines: [{ x: N_CHORD, text: 'the paper: 13.2' }, { x: 1 / T_OVER_C, text: '100 cells per chord', dy: 16 }],
    series: [
      { name: 'one cell of solid mask', x: held.map((r) => r.n), y: held.map((r) => r.real) },
      { name: 'asked for', x: [0, 200], y: [T_OVER_C, T_OVER_C], colour: 'var(--muted)', dash: '4 4' },
    ],
    desc: 'Thickness over chord of a one-cell-thick wing against cells per chord, measured from the solver solid mask. It follows one over the number of cells and reaches the asked-for 0.01 only at 100 cells per chord.',
  }),
  `A bounce-back wall cannot be thinner than one cell, so a lattice of N cells per chord cannot carry a wing thinner than 1/N of the chord. Each point is measured from the solver's own solid mask. The two lines cross at 100 cells per chord; at the paper's ${N_CHORD.toFixed(1)} the floor is ${(1 / N_CHORD).toFixed(4)}c, ${(1 / N_CHORD / T_OVER_C).toFixed(1)} times the stated geometry.`,
);

// --- Figure 2: what the thickness does to the forces -------------------------------------------------
const TS = [1, 2, 3, 4, 6];
const thick = TS.map((t) => force(32, t, -ALPHA, RE_AIR));
const fig2 = figure(
  chart({
    title: `Forces on a ${ALPHA}° flat wing at Re = ${RE_AIR.toFixed(0)}, 32 cells per chord`,
    xLabel: 'Wing thickness / chord',
    yLabel: 'Force coefficient',
    yDomain: [0, 1.6],
    vlines: [{ x: 1 / 32, text: '1 cell' }],
    series: [
      { name: 'drag Cd', x: thick.map((r) => r.t / 32), y: thick.map((r) => r.Cd), kind: 'dots', size: 3 },
      { name: 'lift Cl', x: thick.map((r) => r.t / 32), y: thick.map((r) => r.Cl), kind: 'dots', size: 3, colour: 'var(--c-tools)' },
    ],
    desc: 'Drag and lift coefficients against thickness over chord for a flat wing at five degrees and Reynolds number 20, measured by the lattice Boltzmann solver at 32 cells per chord. Both rise with thickness, lift much faster than drag.',
  }),
  `Each point is one steady D2Q9 run in an 8c × 6c tunnel, 9,000 steps, forces by momentum exchange. Going from one cell to two — still far thicker than 0.01c — moves the drag by ${(100 * (thick[1].Cd / thick[0].Cd - 1)).toFixed(1)} per cent and the lift by ${(100 * (thick[1].Cl / thick[0].Cl - 1)).toFixed(1)} per cent.`,
);

// --- Figure 3: which fluid keeps the simulation stable ------------------------------------------------
const RES = [];
for (let i = 0; i <= 160; i++) RES.push(5 * Math.pow(2000 / 5, i / 160));
const taus = RES.map((Re) => ({ Re, tau: tauFor(Re, U_LAT, N_CHORD) }));
const fig3 = figure(
  chart({
    title: 'Relaxation time the paper’s lattice settings imply',
    xLabel: 'Reynolds number (log scale)',
    yLabel: 'Relaxation time τ',
    yDomain: [0.49, 0.75],
    xTicks: [Math.log10(5), 1, Math.log10(20), 2, Math.log10(300), 3],
    xFmt: (v) => String(Math.round(10 ** v)),
    hlines: [{ y: 0.5, text: 'τ = 0.5: no viscosity, no stability' }, { y: 0.51, text: 'τ = 0.51' }],
    vlines: [{ x: Math.log10(RE_AIR), text: 'air: Re 20' }, { x: Math.log10(RE_WATER), text: 'water: Re 299', dy: 16 }],
    series: [{ name: 'τ = 3 u L / Re + ½', x: taus.map((r) => Math.log10(r.Re)), y: taus.map((r) => r.tau) }],
    desc: 'Relaxation time against Reynolds number on a log scale for a lattice velocity of 0.04 and 13.2 cells per chord. At Reynolds number 20 the relaxation time is 0.58; at 299 it is 0.505, right against the stability floor of 0.5.',
  }),
  `With the paper's lattice velocity of 0.04 and ${N_CHORD.toFixed(1)} cells per chord, the relaxation time is fixed by the Reynolds number alone. Air at 3 mm and 0.1 m/s gives Re ${RE_AIR.toFixed(1)} and τ = ${tauFor(RE_AIR, U_LAT, N_CHORD).toFixed(4)}; water gives Re ${RE_WATER.toFixed(0)} and τ = ${tauFor(RE_WATER, U_LAT, N_CHORD).toFixed(5)}, which no BGK solver would survive for long.`,
);

// --- Write the figures in ----------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'held', fig1);
md = inject(md, 'forces', fig2);
md = inject(md, 'tau', fig3);
fs.writeFileSync(ART, md);

// --- Report -------------------------------------------------------------------------------------------
const f = (v, n = 4) => (+v).toFixed(n);
console.log('cells per unit from 120/9.0      ', f(perUnitFromNy, 3));
console.log('cells per unit from the cell count', f(perUnitFromCells, 3), ' (difference', f(100 * (perUnitFromNy / perUnitFromCells - 1), 2), '%)');
console.log('cells if 120/9 is right          ', f(Math.round(perUnitFromNy * DOMAIN[0]) * NY * NY / 1e6, 3), 'million against 5.53');
console.log('chord in cells                   ', f(N_CHORD, 2), ' -> 0.01c =', f(T_OVER_C * N_CHORD, 4), 'cells');
console.log('cell size                        ', f((CHORD_MM / N_CHORD), 4), 'mm');
console.log('one lattice step                 ', f((CHORD_MM / N_CHORD) * 1e-3 * U_LAT / U_PHYS * 1e6, 2), 'us; domain crossing', f(DOMAIN[0] * N_CHORD / U_LAT, 0), 'steps');
console.log('cells needed for 0.01c = 1 cell  ', f((DOMAIN[0] * DOMAIN[1] * DOMAIN[2]) * (1 / T_OVER_C) ** 3 / 1e9, 2), 'billion (x', f((1 / T_OVER_C / N_CHORD) ** 3, 0), ')');
console.log('Re air                           ', f(RE_AIR, 2), ' tau', f(tauFor(RE_AIR, U_LAT, N_CHORD), 5), ' nu_lat', f(U_LAT * N_CHORD / RE_AIR, 6));
console.log('Re water                         ', f(RE_WATER, 1), ' tau', f(tauFor(RE_WATER, U_LAT, N_CHORD), 6), ' nu_lat', f(U_LAT * N_CHORD / RE_WATER, 6));
const sRate = U_LAT / N_CHORD;
console.log('Smagorinsky nu_t at |S| = u/L    ', f(CS * CS * sRate, 8), ' =', f(100 * CS * CS * sRate / (U_LAT * N_CHORD / RE_AIR), 3), '% of nu_lat (air)');
console.log('--- the asked-for 0.01c wing, drawn into the mask ---');
for (const n of [13.22, 20, 32, 50, 100, 150]) console.log(` N=${f(n, 2)} asked ${f(T_OVER_C * n, 3)} cells: on a row of cells -> ${realisedThickness(n, T_OVER_C * n, true)} cells; half a cell off the row -> ${realisedThickness(n, T_OVER_C * n, false)} cells; one-cell floor = ${f(realisedThickness(n, 1) / n, 4)}c`);
console.log('--- thickness sweep, c = 32, Re air, alpha 5 deg ---');
for (const r of thick) console.log(` t=${r.t} cells (t/c ${f(r.t / 32, 4)}) solid ${r.cells} Cd ${f(r.Cd)} Cl ${f(r.Cl)} drift ${f(r.drift, 6)}`);
console.log('--- resolution sweep at fixed t/c = 1/8 ---');
for (const [c, t] of [[8, 1], [16, 2], [32, 4]]) { const r = force(c, t, -ALPHA, RE_AIR, { steps: Math.max(3000, 300 * c) }); console.log(` c=${c} t=${t} Cd ${f(r.Cd)} Cl ${f(r.Cl)} tau ${f(r.tau, 4)} drift ${f(r.drift, 6)}`); }
