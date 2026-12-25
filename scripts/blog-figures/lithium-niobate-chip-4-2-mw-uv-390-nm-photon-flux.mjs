// Figures for src/blog/discoveries/lithium-niobate-chip-4-2-mw-uv-390-nm-photon-flux.md, made with the maths of the
// Electromagnetic spectrum explorer (src/lib/sci/em-spectrum.ts and its "Solve my numbers" card, src/lib/learn/phys-b.ts EMSPEC)
// and the Fibre optic calculator's power budget (src/lib/sci/phfibre.ts).
// Run: node scripts/blog-figures/lithium-niobate-chip-4-2-mw-uv-390-nm-photon-flux.mjs
import fs from 'node:fs';
import * as S from '../../src/lib/sci/em-spectrum.ts';
import { linkBudget } from '../../src/lib/sci/phfibre.ts';
import { chart, figure, inject } from './svg.mjs';
import { register } from 'node:module';
// phys-b.ts uses extensionless relative imports; this hook resolves them to .ts files.
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
const { EMSPEC } = await import('../../src/lib/learn/phys-b.ts');

const ART = new URL('../../src/blog/discoveries/lithium-niobate-chip-4-2-mw-uv-390-nm-photon-flux.md', import.meta.url);

// From the abstract (Franken et al. 2026, Nat Commun, doi:10.1038/s41467-026-68524-y, CC BY 4.0):
// 4.2 mW generated on chip at 390 nm; propagation loss 2.3 dB/cm; normalised efficiency 5050 %/W/cm^2; "two orders of magnitude" more UV power.
const P_UV = 4.2e-3, LAM_UV = 390e-9, LOSS = 2.3;
// Our assumption: the UV is the second harmonic of a 780 nm pump (390 nm × 2).
const LAM_P = 2 * LAM_UV;
const uv = S.photon(LAM_UV), pump = S.photon(LAM_P);
const rate = EMSPEC.probs.find((p) => p.id === 'rate');
const solved = rate.solve({ P: P_UV, l: LAM_UV }), nUV = P_UV / uv.E;
const before = P_UV / 100, nBefore = before / uv.E; // two orders of magnitude lower
const keep = (cm) => linkBudget({ txDbm: 10 * Math.log10(P_UV / 1e-3), rxDbm: -100, attDbPerKm: LOSS * 1e5, Lkm: cm * 1e-5, nConn: 0, connDb: 0, nSplice: 0, spliceDb: 0, marginDb: 0 });
const res = { uv: { f: uv.f.toPrecision(4), eV: uv.eV.toFixed(3), band: S.bandOf(LAM_UV).name }, pump: { eV: pump.eV.toFixed(3), band: S.bandOf(LAM_P).name }, ratio: (uv.eV / pump.eV).toFixed(3),
  tool: solved.ans, nUV: nUV.toPrecision(4), nPump: (2 * nUV).toPrecision(4), before_uW: before * 1e6, nBefore: nBefore.toPrecision(3), dBm: (10 * Math.log10(P_UV / 1e-3)).toFixed(2), gainDb: 20,
  kept1cm: keep(1).keptPct.toFixed(1), kept05: keep(0.5).keptPct.toFixed(1), kept2: keep(2).keptPct.toFixed(1), rx1cm: keep(1).rx.toFixed(2), halfAt: (10 * Math.log10(2) / LOSS).toFixed(2), etaPerW: 5050 / 100 };
console.log(JSON.stringify(res, null, 1));

// Figure 1: photon energy against wavelength from the tool's photon(), with the pump and its second harmonic.
const ls = Array.from({ length: 121 }, (_, i) => 300 + i * 5);
const fig1 = chart({
  title: 'Halving the wavelength doubles the photon energy', xLabel: 'Wavelength (nm)', yLabel: 'Photon energy (eV)',
  series: [
    { name: 'E = hc / λ', kind: 'line', x: ls, y: ls.map((l) => S.photon(l * 1e-9).eV), noLegend: true },
    { name: 'points', kind: 'dots', size: 5, x: [390, 780], y: [uv.eV, pump.eV], colour: 'var(--c-tools)', noLegend: true },
  ],
  xDomain: [300, 900], yDomain: [1, 4.5], yTicks: [1, 2, 3, 4],
  bands: [{ x0: 300, x1: 400, text: 'UV' }], vlines: [{ x: 390, text: `390 nm: ${uv.eV.toFixed(2)} eV`, dy: 40 }, { x: 780, text: `780 nm: ${pump.eV.toFixed(2)} eV`, left: true, dy: 120 }],
  desc: `Photon energy against wavelength from 300 to 900 nanometres. A 780 nanometre pump photon carries ${pump.eV.toFixed(2)} electronvolts; its second harmonic at 390 nanometres, just inside the ultraviolet, carries ${uv.eV.toFixed(2)}.`,
  height: 270,
});
// Figure 2: share of the UV kept along the waveguide at 2.3 dB/cm, from the Fibre optic calculator's budget.
const Ls = Array.from({ length: 81 }, (_, i) => i * 0.025);
const fig2 = chart({
  title: 'What 2.3 dB/cm leaves after each centimetre', xLabel: 'Length of waveguide (cm)', yLabel: 'Light kept (%)',
  series: [{ name: 'kept', kind: 'line', x: Ls, y: Ls.map((L) => keep(L).keptPct) }],
  xDomain: [0, 2], yDomain: [0, 100], yTicks: [0, 25, 50, 75, 100],
  hlines: [{ y: 50, text: 'half' }], vlines: [{ x: 1, text: `1 cm: ${keep(1).keptPct.toFixed(1)} %` }, { x: +res.halfAt, text: `${res.halfAt} cm`, dy: 100 }],
  desc: `Fraction of guided light that survives along a waveguide with 2.3 decibels per centimetre of loss: ${keep(1).keptPct.toFixed(1)} percent after 1 centimetre, half after ${res.halfAt} centimetres and ${keep(2).keptPct.toFixed(1)} percent after 2.`,
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'photon', figure(fig1, `Figure 1. From the Electromagnetic spectrum explorer's E = hc/λ with exact SI constants: two 780 nm photons (${pump.eV.toFixed(3)} eV each) carry the energy of one 390 nm photon (${uv.eV.toFixed(3)} eV). The 780 nm pump is our assumption.`));
  md = inject(md, 'loss', figure(fig2, `Figure 2. From the Fibre optic calculator's dB power budget: at the paper's 2.3 dB/cm, ${keep(1).keptPct.toFixed(1)} % of the light is left after one centimetre and half after ${res.halfAt} cm.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
