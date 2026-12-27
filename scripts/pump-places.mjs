// Place names and postcode areas for Pump prices (#T2386): public/pump/places.json, so nothing typed goes to a
// search company. Source: GeoNames (CC BY 4.0). Run by .github/workflows/pump-places.yml, which downloads the files:
//   node scripts/pump-places.mjs <folder with GB.txt, CA.txt (postcodes) and cities500.txt>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const dir = process.argv[2];
const rows = (f) => readFileSync(`${dir}/${f}`, 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t'));
// Crown dependencies and bases abroad are not in Fuel Finder.
const inside = (lat, lon) => (lat >= 49.8 && lat <= 60.95 && lon >= -8.7 && lon <= 1.9) || (lat >= 44.9 && lat <= 62.6 && lon >= -79.9 && lon <= -57);
const r3 = (n) => Math.round(n * 1000) / 1000;
const codes = new Map();
for (const [f, keep] of [['GB.txt', () => true], ['CA.txt', (r) => r[4] === 'QC']]) {
  for (const r of rows(f)) {
    const c = r[1].split(' ')[0], lat = +r[9], lon = +r[10];
    if (!keep(r) || !c || !inside(lat, lon)) continue;
    const e = codes.get(c) ?? [0, 0, 0];
    codes.set(c, [e[0] + lat, e[1] + lon, e[2] + 1]);
  }
}
const towns = rows('cities500.txt')
  .filter((r) => (r[8] === 'GB' || (r[8] === 'CA' && r[10] === '10')) && r[6] === 'P' && inside(+r[4], +r[5]))
  .map((r) => ({ n: r[1], lat: r3(+r[4]), lon: r3(+r[5]), pop: +r[14], c: r[8] === 'GB' ? 'uk' : 'qc' }))
  .sort((a, b) => b.pop - a.pop);
if (codes.size < 2500 || towns.length < 3000) throw new Error(`Too little data: ${codes.size} codes, ${towns.length} towns`);
mkdirSync('public/pump', { recursive: true });
writeFileSync('public/pump/places.json', JSON.stringify({
  codes: Object.fromEntries([...codes].sort().map(([c, [a, b, n]]) => [c, [r3(a / n), r3(b / n)]])),
  towns: towns.map((t) => [t.n, t.lat, t.lon, t.c]),
}));
console.log(`${codes.size} postcode areas, ${towns.length} towns`);
