// Figure for src/blog/guides/air-fryer-converter.md, made with the tool's own code (src/lib/everyday/air-fryer-converter.ts).
// Run: node --experimental-transform-types scripts/blog-figures/air-fryer-converter-guide.mjs
import fs from 'node:fs';
import { convert } from '../../src/lib/everyday/air-fryer-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/air-fryer-converter.md', import.meta.url);
const c = (o) => convert({ unit: 'C', ...o });
for (const o of [{ temp: 200, minutes: 30, food: 'general' }, { temp: 220, minutes: 20, food: 'frozen' }, { temp: 180, minutes: 40, food: 'veg' }, { temp: 200, minutes: 30, food: 'general', fanRecipe: true }]) { const r = c(o); console.log(JSON.stringify(o), '->', r.temp, '°C', r.minutes, 'min, check', r.checkAt); }
const x = [5, 10, 15, 20, 25, 30, 40, 50, 60];
const line = (food) => x.map((m) => c({ temp: 200, minutes: m, food }).minutes);
const fig = chart({
  title: 'Air fryer minutes for an oven time', xLabel: 'Oven time (minutes)', yLabel: 'Air fryer time (minutes)',
  series: [
    { name: 'Same as oven', kind: 'line', dash: true, x, y: x, colour: 'var(--muted)' },
    { name: 'General rule', kind: 'line', x, y: line('general') },
    { name: 'Roast vegetables', kind: 'line', x, y: line('veg') },
  ],
  xDomain: [0, 60], yDomain: [0, 60], height: 280,
  desc: `A 30 minute oven recipe becomes ${line('general')[5]} minutes with the general rule and ${line('veg')[5]} minutes for roast vegetables; 60 minutes becomes ${line('general')[8]} and ${line('veg')[8]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'time', figure(fig, 'Air fryer time against oven time for the general rule (20% less) and roast vegetables (30% less), from the converter\'s own code. The dashed line is "same as the oven".'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
