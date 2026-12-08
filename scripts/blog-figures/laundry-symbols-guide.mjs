// Figure for src/blog/guides/laundry-symbols.md, from src/lib/everyday/laundry-symbols.ts.
// Run: node --experimental-transform-types scripts/blog-figures/laundry-symbols-guide.mjs
import fs from 'node:fs';
import { SYMBOLS } from '../../src/lib/everyday/laundry-symbols.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/laundry-symbols.md', import.meta.url);
const temps = (group, re) => SYMBOLS.filter((s) => s.group === group && re.test(s.id)).map((s) => +s.sentence.match(/(\d+)°C/)[1]);
const wash = temps('wash', /^wash-\d+$/), iron = temps('iron', /^iron-(lo|mid|hi)$/);
console.log(wash.join(), iron.join());
const fig = chart({
  title: 'Hottest temperature each step allows', xLabel: 'Step up the scale (1 = coolest)', yLabel: 'Highest temperature (°C)',
  series: [{ name: 'Wash tub (number)', kind: 'line', x: wash.map((_, i) => i + 1), y: wash }, { name: 'Iron (dots)', kind: 'line', x: iron.map((_, i) => i + 1), y: iron }],
  xDomain: [1, 6], yDomain: [0, 220], xTicks: [1, 2, 3, 4, 5, 6], height: 280,
  desc: `Wash tub numbers rise from ${wash[0]} to ${wash[wash.length - 1]} °C in ${wash.length} steps; the iron has three heat levels, ${iron.join(', ')} °C.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'temps', figure(fig, `From the symbol list in the laundry symbols tool: ${SYMBOLS.length} symbols in 6 groups. The wash tub has ${wash.length} temperature steps (${wash.join(', ')} °C) and the iron has 3 dot levels (${iron.join(', ')} °C). Wash steps are water temperatures; iron steps are sole plate temperatures, so the two lines are not comparable in kind.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
