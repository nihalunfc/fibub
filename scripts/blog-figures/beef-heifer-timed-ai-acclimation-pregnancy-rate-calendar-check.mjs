// Figures for src/blog/discoveries/beef-heifer-timed-ai-acclimation-pregnancy-rate-calendar-check.md, made with the maths of
// the Breeding calendar (src/lib/sci/breeding.ts) and the 2 x 2 maths of the epidemiology tools (src/lib/sci/epistat.ts).
// Run: node scripts/blog-figures/beef-heifer-timed-ai-acclimation-pregnancy-rate-calendar-check.mjs
import fs from 'node:fs';
import { SPECIES, plan, dayOf, iso } from '../../src/lib/sci/breeding.ts';
import { wilson, table2x2, chi2x2 } from '../../src/lib/sci/epistat.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/beef-heifer-timed-ai-acclimation-pregnancy-rate-calendar-check.md', import.meta.url);

// Values stated in Flax et al. (2026), Animals 16(13): 1953, doi:10.3390/ani16131953 (CC BY 4.0): 7-day CO-Synch + CIDR; CIDR in on day 0, out and prostaglandin on day 7,
// timed AI 54 +- 2 h after CIDR removal (the paper calls it day 10); enrolled 307 acclimated and 315 control heifers; pregnancy rate to timed AI 54.5 % against 45.2 % (p = 0.018);
// bulls turned out 7 to 15 days after timed AI; pregnancy diagnosis 40 to 91 days after timed AI.
const N = [307, 315], P = [0.545, 0.452];
// The percentages are least-squares means and the paper does not print the counts, so we turn them into whole animals (OUR ASSUMPTION).
const x = N.map((n, i) => Math.round(n * P[i]));
const ci = x.map((v, i) => wilson(v, N[i]));
const t = table2x2(x[0], N[0] - x[0], x[1], N[1] - x[1]);
const c2 = chi2x2(x[0], N[0] - x[0], x[1], N[1] - x[1]);
const c2y = chi2x2(x[0], N[0] - x[0], x[1], N[1] - x[1], true);
// Number needed: how many heifers to inseminate for one extra pregnancy.
const nnt = 1 / (P[0] - P[1]);
// Calendar for an example group whose CIDR goes in on 2026-05-04 (OUR ASSUMPTION).
const d0 = dayOf('2026-05-04'), tai = d0 + 10;
const cow = SPECIES.find((s) => s.id === 'cow');
const pl = plan('Heifers', tai, cow, 2);
const days = { cidrIn: d0, cidrOut: d0 + 7, taiPlain: d0 + 7 + 54 / 24, tai, bullIn: [tai + 7, tai + 15], dxFirst: tai + 40, dxLast: tai + 91 };
const cal = { cidrIn: iso(days.cidrIn), cidrOut: iso(days.cidrOut), tai: iso(tai), bull: days.bullIn.map(iso), heat1: iso(pl.heats[0]), heat2: iso(pl.heats[1]), check35: iso(pl.check), dx: [iso(days.dxFirst), iso(days.dxLast)],
  early: iso(pl.early), due: iso(pl.due), late: iso(pl.late), daysTaiToDue: pl.due - tai, bullGest: [91 - 7, 91 - 15] };
console.log(JSON.stringify({ x, ci: ci.map((c) => c.map((v) => +(100 * v).toFixed(1))), rd: +(100 * t.rd).toFixed(1), rdCI: t.rdCI.map((v) => +(100 * v).toFixed(1)), rr: +t.rr.toFixed(3), or: +t.or.toFixed(3), orCI: t.orCI.map((v) => +v.toFixed(3)),
  chi2: +c2.chi2.toFixed(3), p: +c2.p.toFixed(4), pYates: +c2y.p.toFixed(4), nnt: +nnt.toFixed(1), taiHours: 7 * 24 + 54, dayOfTai: +(days.taiPlain - d0).toFixed(2), cal }));

const fig1 = chart({
  title: 'Pregnancy rate to timed AI, with 95 % intervals', xLabel: 'Group (0 control, 1 acclimated)', yLabel: 'Pregnant (%)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: [0, 1], y: [P[1] * 100, P[0] * 100], size: 5, errors: [ (ci[1][1] - ci[1][0]) * 50, (ci[0][1] - ci[0][0]) * 50 ] }],
  xDomain: [-0.5, 1.5], yDomain: [30, 70], xTicks: [0, 1],
  desc: `Pregnancy rates of ${(P[1] * 100).toFixed(1)} per cent for control heifers and ${(P[0] * 100).toFixed(1)} per cent for acclimated heifers, each with a 95 per cent Wilson interval. The intervals overlap a little, but the difference of ${(100 * t.rd).toFixed(1)} points is significant on a two-group test.`, height: 260,
});
// Timeline in days after CIDR insertion: key events and the window in which bull-bred pregnancies can start.
const ev = [[0, 'CIDR in'], [7, 'CIDR out'], [10, 'timed AI'], [17, 'bulls in (earliest)'], [25, 'bulls in (latest)'], [31, 'heat returns (21 d)'], [50, 'first diagnosis'], [101, 'last diagnosis']];
const fig2 = chart({
  title: 'Timed-AI programme and what follows (days from CIDR in)', xLabel: 'Days after the CIDR goes in (day 0)', yLabel: '',
  series: [{ name: '', noLegend: true, kind: 'dots', x: ev.map((e) => e[0]), y: ev.map(() => 1), size: 5 }],
  xDomain: [-5, 110], yDomain: [0, 2], yTicks: [], vlines: ev.map((e, i) => ({ x: e[0], text: e[0] + '', dy: (i % 2) * 14 })), bands: [{ x0: 17, x1: 25, text: 'bulls in' }],
  desc: 'Days of the timed-AI programme from CIDR insertion on day 0, CIDR removal on day 7 and timed insemination on day 10, then bull turn-out between days 17 and 25, the next heat 21 days after insemination, and pregnancy diagnosis from day 50 to day 101.', height: 220,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rates', figure(fig1, 'Figure 1. Pregnancy rates from the paper with 95 % Wilson intervals worked out by the tool from counts we reconstructed (our assumption).'));
  md = inject(md, 'timeline', figure(fig2, 'Figure 2. The programme\'s days, counted from CIDR insertion, The marked days are 0 CIDR in, 7 CIDR out, 10 timed AI, 17 and 25 the earliest and latest bull turn-out, 31 the next heat if she did not conceive, and 50 and 101 the first and last pregnancy diagnosis.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
