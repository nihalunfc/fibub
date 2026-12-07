// Figures and numbers for src/blog/discoveries/critical-swim-speed-evening-higher-50-400-test-recomputed.md,
// made with the Swim pace calculator's own maths (src/lib/everyday/swim.ts: css, paceP100, parseTime, fmt)
// and the Effect size converter's paired() (src/lib/sci/effectsize.ts) for the effect sizes.
// Run: node scripts/blog-figures/critical-swim-speed-evening-higher-50-400-test-recomputed.mjs
import { css, paceP100, parseTime, fmt } from '../../src/lib/everyday/swim.ts';
import { paired } from '../../src/lib/sci/effectsize.ts';
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/critical-swim-speed-evening-higher-50-400-test-recomputed.md', import.meta.url);
// From the paper (Tuna et al. 2026, Life 16(9): 1432, CC BY 4.0), running text, 16 swimmers, mean ± SD:
// 400 m 265.98 ± 6.25 s (09:00) and 264.37 ± 8.07 s (17:00), p = 0.047, d_av = −0.22;
// 50 m 26.20 ± 0.70 s and 26.14 ± 0.52 s, p = 0.380, d_av = −0.10;
// CSS = (D2 − D1)/(T2 − T1) with D1 = 50 m, D2 = 400 m: 1.46 ± 0.03 and 1.47 ± 0.05 m/s, +0.68%, p = 0.045, d_av = 0.24.
const AM = { t400: 265.98, s400: 6.25, t50: 26.20, s50: 0.70, css: 1.46, scss: 0.03 };
const PM = { t400: 264.37, s400: 8.07, t50: 26.14, s50: 0.52, css: 1.47, scss: 0.05 };
const C = (s) => css(s.t400, s.t50, 400, 50);
const am = C(AM), pm = C(PM);
// The tool's on-page CSS box takes a 400 and a 200; with a 200 the same CSS needs this 200 time.
const t200 = (s, c) => s.t400 - 200 / c;
// Solve paired() for the SD of differences that gives a printed two-sided p (bisection), and read the implied r.
const fromP = (o, p) => { let lo = 1e-6, hi = 100; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (paired({ ...o, sdiff: m }).p < p) lo = m; else hi = m; } return paired({ ...o, sdiff: (lo + hi) / 2 }); };
const P = (a, b) => ({ m1: a, m2: b, n: 16 });
const res = {
  cssAm: am.toFixed(4), cssPm: pm.toFixed(4), change: ((pm / am - 1) * 100).toFixed(2),
  paceAm: fmt(100 / am, true), pacePm: fmt(100 / pm, true), paceGain: (100 / am - 100 / pm).toFixed(2),
  pace400Am: fmt(paceP100(400, AM.t400), true), pace400Pm: fmt(paceP100(400, PM.t400), true),
  only400: ((C({ ...AM, t400: PM.t400 }) / am - 1) * 100).toFixed(2), only50: ((C({ ...AM, t50: PM.t50 }) / am - 1) * 100).toFixed(2),
  slope: (css(AM.t400 + 1, AM.t50, 400, 50) - am).toFixed(4),
  t200Am: t200(AM, am).toFixed(2), t200Pm: t200(PM, pm).toFixed(2),
  d400: ((PM.t400 / AM.t400 - 1) * 100).toFixed(2), d50: ((PM.t50 / AM.t50 - 1) * 100).toFixed(2),
  dav: {
    css: paired({ ...P(am, pm), s1: AM.scss, s2: PM.scss, r: 0.5 }).dav.toFixed(3),
    cssPrinted: paired({ ...P(AM.css, PM.css), s1: AM.scss, s2: PM.scss, r: 0.5 }).dav.toFixed(3),
    t400: paired({ ...P(AM.t400, PM.t400), s1: AM.s400, s2: PM.s400, r: 0.5 }).dav.toFixed(3),
    t50: paired({ ...P(AM.t50, PM.t50), s1: AM.s50, s2: PM.s50, r: 0.5 }).dav.toFixed(3),
  },
  fromP: {
    t400: (() => { const x = fromP({ ...P(AM.t400, PM.t400), s1: AM.s400, s2: PM.s400 }, 0.047); return { sdiff: x.sdiff.toFixed(2), r: x.r.toFixed(3), t: x.t.toFixed(2) }; })(),
    t50: (() => { const x = fromP({ ...P(AM.t50, PM.t50), s1: AM.s50, s2: PM.s50 }, 0.380); return { sdiff: x.sdiff.toFixed(3), r: x.r.toFixed(3) }; })(),
    css: (() => { const x = fromP({ ...P(am, pm), s1: AM.scss, s2: PM.scss }, 0.045); return { sdiff: x.sdiff.toFixed(4), r: x.r.toFixed(3), t: x.t.toFixed(2) }; })(),
    // SDs printed to 2 decimals: 0.03 can be up to 0.035 and 0.05 down to 0.045. Our assumption for the rounding check.
    cssRounded: (() => { const x = fromP({ ...P(am, pm), s1: 0.0349, s2: 0.0451 }, 0.045); return { r: x.r.toFixed(3) }; })(),
  },
  cssSdFrom400: [(Math.abs(res0()) * AM.s400).toFixed(3), (Math.abs(res0()) * PM.s400).toFixed(3)],
  ui: { am: fmt(paceP100(350, parseTime('3:59.78'))), amS: (350 / parseTime('3:59.78')).toFixed(2), pm: fmt(paceP100(350, parseTime('3:58.23'))), pmS: (350 / parseTime('3:58.23')).toFixed(2) },
};
function res0() { return css(AM.t400 + 0.001, AM.t50, 400, 50) / 0.001 - am / 0.001; }
console.log(JSON.stringify(res, null, 1));

const ts = Array.from({ length: 101 }, (_, i) => 250 + i * 0.3); // 400 m from 4:10 to 4:40
const fig1 = chart({
  title: 'Critical swim speed from a 50 m and a 400 m swim',
  xLabel: '400 m time (s)', yLabel: 'CSS (m/s)',
  series: [
    { name: '50 m in 26.20 s', kind: 'line', x: ts, y: ts.map((t) => css(t, AM.t50, 400, 50)), colour: 'var(--ink)' },
    { name: '50 m in 26.14 s', kind: 'line', x: ts, y: ts.map((t) => css(t, PM.t50, 400, 50)), colour: 'var(--c-tools)', dash: '6 4' },
    { name: 'Morning mean', kind: 'dots', x: [AM.t400], y: [am], size: 4.5 },
    { name: 'Evening mean', kind: 'dots', x: [PM.t400], y: [pm], size: 4.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [250, 280], yDomain: [1.38, 1.56], xTicks: [250, 255, 260, 265, 270, 275, 280], yTicks: [1.38, 1.41, 1.44, 1.47, 1.5, 1.53, 1.56],
  yFmt: (v) => v.toFixed(2),
  desc: 'CSS = 350 ÷ (400 m time − 50 m time) against the 400 m time, for the morning and evening 50 m means. The two lines almost coincide; the morning mean (265.98 s) gives 1.460 m/s and the evening mean (264.37 s) 1.469 m/s. Each second off the 400 adds about 0.006 m/s.',
  height: 280,
});
const ds = [0, 50, 100, 150, 200, 250, 300, 350, 400];
const fig2 = chart({
  title: 'Why a faster sprint lowers CSS: the distance-time line',
  xLabel: 'Time (s)', yLabel: 'Distance (m)',
  series: [
    { name: 'Line through the 50 and 400 (slope = CSS)', kind: 'line', x: [AM.t50, AM.t400], y: [50, 400], colour: 'var(--ink)' },
    { name: 'Morning 50 m and 400 m means', kind: 'dots', x: [AM.t50, AM.t400], y: [50, 400], size: 4.5 },
    { kind: 'line', x: [0, AM.t400], y: [0, 400], colour: 'var(--muted)', dash: '4 4', noLegend: true },
  ],
  xDomain: [0, 280], yDomain: [0, 420], xTicks: [0, 40, 80, 120, 160, 200, 240, 280], yTicks: ds.filter((d) => d % 100 === 0),
  desc: 'Distance against time for the morning means: 50 m at 26.20 s and 400 m at 265.98 s. The line through them has slope 1.460 m/s, the CSS; the dashed line from the start to the 400 m point is the 400’s average speed, 1.504 m/s. Moving the 50 m point to the left (a faster sprint) makes the CSS line flatter.',
  height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'css', figure(fig1, 'Figure 1. CSS from the Swim pace calculator’s css() with distances 50 m and 400 m, against the 400 m time, for the paper’s morning and evening 50 m means. The dots are the two sessions’ mean times. Recomputed from published means, not from swimmer data.'));
md = inject(md, 'line', figure(fig2, 'Figure 2. The geometry behind CSS: the slope of the straight line through the two test swims on a distance-time plot (morning means). The 50 m point carries a dive start, so its speed is high; a faster 50 shifts that point left and flattens the line.'));
fs.writeFileSync(ART, md);
