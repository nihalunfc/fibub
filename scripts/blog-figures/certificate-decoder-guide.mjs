// Figure for src/blog/guides/certificate-decoder.md, made with the Certificate decoder's own code (src/lib/net/certificate-decoder.ts: pemBlocks, decodeDer, validityText).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/certificate-decoder-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const { pemBlocks, decodeDer, validityText } = await import('../../src/lib/net/certificate-decoder.ts');

const ART = new URL('../../src/blog/guides/certificate-decoder.md', import.meta.url);
const pem = fs.readFileSync(new URL('../../tests/fixtures/certificate-decoder-sample.pem', import.meta.url), 'utf8');
const d = await decodeDer(pemBlocks(pem)[0].der);
const DAY = 86400000, days = Math.round((d.notAfter - d.notBefore) / DAY);
const from = d.notBefore.toISOString().slice(0, 10), to = d.notAfter.toISOString().slice(0, 10);
console.log(d.subjectText, '|', d.issuerText, '|', from, to, days, 'days', d.key.type, d.key.size, d.key.detail, d.sigAlg, d.selfSigned, d.names.map((n) => n.type + ':' + n.value).join(', '), d.sha256.slice(0, 11));

// Days left, as the tool says it, on each day of the sample certificate's life and a month after it (noon UTC each day).
const xs = [], ys = [], state = [];
for (let t = 0; t <= days + 30; t++) { const now = new Date(d.notBefore.getTime() + t * DAY + DAY / 2); const v = validityText(d, now); const m = /(\d+) days? left/.exec(v.text); xs.push(t); ys.push(m ? +m[1] : null); state.push(v.state); }
const firstSoon = state.indexOf('soon'), firstExpired = state.indexOf('expired');
console.log('soon from day', firstSoon, 'expired from day', firstExpired, 'left at day 0:', ys[0], 'day 100:', ys[100], '|', validityText(d, new Date(d.notAfter.getTime() + 3 * DAY)).text, '|', validityText(d, new Date(d.notAfter.getTime() - 20 * DAY)).text);
const px = xs.filter((_, i) => ys[i] !== null), py = ys.filter((v) => v !== null);
const fig = chart({
  title: 'Days left on a 365-day certificate', xLabel: 'Days since the certificate became valid', yLabel: 'Days left (as the tool says)',
  series: [{ name: 'Days left', kind: 'line', x: px, y: py }], xDomain: [0, days + 30], yDomain: [0, 400],
  bands: [{ x0: firstSoon, x1: days, text: 'soon' }, { x0: days, x1: days + 30, text: 'expired' }], xTicks: [0, 60, 120, 180, 240, 300, 365, 395], height: 280,
  desc: `The sample certificate counts down from ${py[0]} days left to ${py[py.length - 1]} days left; from day ${firstSoon} the tool says "Expires soon", and after day ${days} it says "Expired".`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'countdown', figure(fig, `The sample certificate (valid ${from} to ${to}), read by decodeDer(), then validityText() asked what it would say on every day of its life. The shaded strip on the right of the line is the "Expires soon" warning, which starts at 30 days left; the strip after it is "Expired". Drawn from the real decoder, not by hand.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
