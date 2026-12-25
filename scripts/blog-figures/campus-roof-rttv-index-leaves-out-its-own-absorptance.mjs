// Figures for src/blog/discoveries/campus-roof-rttv-index-leaves-out-its-own-absorptance.md, made with the maths of
// the HVAC load tool (src/lib/sci/hvacload.ts: roomLoad, W_PER_TON).
// Run: node scripts/blog-figures/campus-roof-rttv-index-leaves-out-its-own-absorptance.mjs
import fs from 'node:fs';
import { roomLoad, W_PER_TON } from '../../src/lib/sci/hvacload.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/campus-roof-rttv-index-leaves-out-its-own-absorptance.md', import.meta.url);

// Printed by the paper: Halim, Yusoff and Sharif Ali (2025), ETASR 15(4): 25895-25901, doi:10.48084/etasr.10859 (CC BY 4.0).
const U_ROOF = 3.18, DT_ROOF = 20, A_ROOF = 0.26;   // W/m2K, K, solar absorptance
const U_WALL = 3.58, DT_WALL = 10, A_WALL = 0.86;
const AREA_OEED = 495, AREA_OMED = 550.44;          // m2 of roof
const RTTV_PRINTED = 63.6, OTTV_OEED = 61.51, SNI = 45; // W/m2
const WALL_NO_WINDOWS = 23.81;                      // W/m2, the two OEED facades with WWR = 0.00
const HVAC_KW = 25.97;                              // Table VII, OEED air-conditioned HVAC

// One envelope surface, no outdoor air and no internal gains, with the whole temperature difference carried by
// extraDT so that the tool's fabric term is exactly U x A x dTeq -- what OTTV and RTTV are per square metre.
const surface = (area, U, dTeq) => roomLoad({
  elements: [{ name: 'Surface', area, U, extraDT: dTeq }],
  volume: 0, ach: 0, ventLps: 0, p: 101325,
  tiH: 28.8, toH: 28.8, rhoH: 0.5, tiC: 28.8, rhiC: 0.5, toC: 28.8, rhoC: 0.5,
  people: 0, perSens: 0, perLat: 0, lightW: 0, equipW: 0, creditHeating: false, margin: 0,
});
const index = (U, dTeq) => surface(1, U, dTeq).sens; // W per m2

// --- Figure 1: the roof index against U-value, with and without the printed absorptance.
const us = Array.from({ length: 81 }, (_, k) => k * 0.05); // 0 to 4 W/m2K
const fig1 = chart({
  title: 'Roof heat-gain index against roof U-value', xLabel: 'Roof U-value (W/m²·K)', yLabel: 'Index at ΔTeq = 20 K (W/m²)',
  series: [
    { name: 'U × ΔTeq', kind: 'line', x: us, y: us.map((u) => index(u, DT_ROOF)) },
    { name: 'α × U × ΔTeq (α = 0.26)', kind: 'line', x: us, y: us.map((u) => index(A_ROOF * u, DT_ROOF)) },
  ],
  vlines: [{ x: U_ROOF, text: 'paper: 3.18', left: true }],
  hlines: [{ y: RTTV_PRINTED, text: 'printed RTTV 63.60' }, { y: SNI, text: 'benchmark 45' }],
  xDomain: [0, 4], yDomain: [0, 82],
  desc: 'The roof heat-gain index rises with the roof U-value. At the paper’s 3.18 W per square metre per kelvin the plain product with the 20 kelvin equivalent temperature difference is 63.60 watts per square metre, exactly the printed value, while including the printed solar absorptance of 0.26 gives 16.54, below the 45 watt benchmark.',
  height: 290,
});

// --- Figure 2: whole-roof cooling load against roof area, both conventions, with both campus roofs marked.
const areas = Array.from({ length: 61 }, (_, k) => k * 10); // 0 to 600 m2
const fig2 = chart({
  title: 'Roof solar-and-conduction gain against roof area', xLabel: 'Roof area (m²)', yLabel: 'Peak gain (kW)',
  series: [
    { name: 'U × ΔTeq (as printed)', kind: 'line', x: areas, y: areas.map((a) => surface(a, U_ROOF, DT_ROOF).sens / 1000) },
    { name: 'with α = 0.26', kind: 'line', x: areas, y: areas.map((a) => surface(a, A_ROOF * U_ROOF, DT_ROOF).sens / 1000) },
  ],
  vlines: [{ x: AREA_OEED, text: 'OEED 495 m²', left: true }, { x: AREA_OMED, text: 'OMED 550 m²', dy: 16 }],
  hlines: [{ y: HVAC_KW, text: 'HVAC electrical 25.97 kW' }],
  xDomain: [0, 600], yDomain: [0, 38],
  desc: 'Peak roof gain against roof area. Taken as printed, the 495 square metre roof gains 31.5 kilowatts and the 550 square metre roof 35.0 kilowatts; with the printed absorptance applied the same roofs gain 8.2 and 9.1 kilowatts.',
  height: 290,
});

// --- Figure 3: electricity the roof gain alone would draw, against the coefficient of performance.
const cops = Array.from({ length: 71 }, (_, k) => 1 + k * 0.05); // 1 to 4.5
const kwOf = (u) => surface(AREA_OEED, u, DT_ROOF).sens / 1000;
const fig3 = chart({
  title: 'Electricity to remove the roof gain alone (OEED)', xLabel: 'Coefficient of performance', yLabel: 'Electrical power (kW)',
  series: [
    { name: 'U × ΔTeq (as printed)', kind: 'line', x: cops, y: cops.map((c) => kwOf(U_ROOF) / c) },
    { name: 'with α = 0.26', kind: 'line', x: cops, y: cops.map((c) => kwOf(A_ROOF * U_ROOF) / c) },
  ],
  hlines: [{ y: HVAC_KW, text: 'printed HVAC 25.97 kW' }],
  vlines: [{ x: 3, text: 'COP 3 (our assumption)' }],
  xDomain: [1, 4.5], yDomain: [0, 34],
  desc: 'Electrical power needed to remove the roof gain alone, against the coefficient of performance. At a coefficient of performance of three the printed index needs 10.5 kilowatts, two fifths of the 25.97 kilowatts of air conditioning the paper reports for the whole building.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'roofu', figure(fig1, 'Figure 1. The roof heat-gain index worked out with the HVAC load tool’s fabric term. The printed 63.60 W/m² is exactly the roof U-value times the 20 K equivalent temperature difference; bringing in the paper’s own roof absorptance of 0.26 drops it to 16.54 W/m², from above the 45 W/m² benchmark to well below it.'));
md = inject(md, 'area', figure(fig2, 'Figure 2. The same two readings turned into watts over the two campus roofs. As printed, the roofs gain 31.5 and 35.0 kW at peak; with the absorptance applied, 8.2 and 9.1 kW.'));
md = inject(md, 'cop', figure(fig3, 'Figure 3. What the roof gain alone would cost in electricity, against the coefficient of performance of the air conditioning (our assumption — the paper gives none). The printed HVAC figure for the whole building is drawn for scale.'));
fs.writeFileSync(ART, md);

const tons = (w) => w / W_PER_TON;
console.log({
  rttvPlain: index(U_ROOF, DT_ROOF), rttvWithAlpha: index(A_ROOF * U_ROOF, DT_ROOF),
  ratio: index(U_ROOF, DT_ROOF) / index(A_ROOF * U_ROOF, DT_ROOF),
  wallWithAlpha: index(A_WALL * U_WALL, DT_WALL), wallPlain: index(U_WALL, DT_WALL),
  impliedAlphaU: WALL_NO_WINDOWS / DT_WALL, impliedAlpha: WALL_NO_WINDOWS / DT_WALL / U_WALL, impliedU: WALL_NO_WINDOWS / DT_WALL / A_WALL,
  impliedDTeq: WALL_NO_WINDOWS / (A_WALL * U_WALL),
  oeedRoofW: surface(AREA_OEED, U_ROOF, DT_ROOF).sens, omedRoofW: surface(AREA_OMED, U_ROOF, DT_ROOF).sens,
  oeedRoofAlphaW: surface(AREA_OEED, A_ROOF * U_ROOF, DT_ROOF).sens, omedRoofAlphaW: surface(AREA_OMED, A_ROOF * U_ROOF, DT_ROOF).sens,
  oeedTons: tons(surface(AREA_OEED, U_ROOF, DT_ROOF).sens), oeedTonsAlpha: tons(surface(AREA_OEED, A_ROOF * U_ROOF, DT_ROOF).sens),
  cop3: surface(AREA_OEED, U_ROOF, DT_ROOF).sens / 3000, shareOfHvac: surface(AREA_OEED, U_ROOF, DT_ROOF).sens / 3000 / HVAC_KW,
  ottvOeed: OTTV_OEED,
});
