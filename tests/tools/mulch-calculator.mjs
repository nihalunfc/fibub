// #T1211 Mulch calculator
export const path = '/everyday/mulch-calculator/';
export default async ({ page, check, BASE }) => {
  // the maths on its own, copied from Tool.astro calc() (metric): Fontana et al. (2026) bark mulch (blog: bark-mulch-300-cubic-metres-a-hectare-is-3-cm-deep-weed-seedlings-down-40-percent)
  const ml = (beds, cm, ex) => { const d = cm * 0.01; const areas = beds.map((b) => (b.s === 'r' ? b.a * b.b : b.s === 'c' ? Math.PI * (b.a / 2) ** 2 : (b.a * b.b) / 2)); const area = areas.reduce((x, y) => x + y, 0), v = area * d * (1 + ex / 100); return { v, bags: Math.ceil(v * 1000 / 50 - 1e-9), t: v * 0.30, warn: d < 0.03 }; };
  const near = (a, b, t) => Math.abs(a - b) <= t;
  check(near(ml([{ s: 'r', a: 100, b: 100 }], 3, 0).v, 300, 1e-9) && near(ml([{ s: 'r', a: 100, b: 100 }], 6, 0).v, 600, 1e-9), 'mulch-calculator: one hectare at 3 cm = 300 m3, at 6 cm = 600 m3 (the paper\'s 300 and 600 m3/ha)');
  check(near(ml([{ s: 'c', a: 0.15 }], 3, 0).v * 1e6, 530.1, 0.05) && near(ml([{ s: 'c', a: 0.15 }], 6, 0).v * 1e6, 1060.3, 0.05), 'mulch-calculator: a 15 cm pot at 3 and 6 cm holds 530 and 1060 cm3, as the paper prints');
  const pl = ml([{ s: 'r', a: 8, b: 8 }], 3, 0);
  check(near(pl.v, 1.92, 1e-9) && pl.bags === 39 && !pl.warn && ml([{ s: 'r', a: 8, b: 8 }], 2.9, 0).warn, 'mulch-calculator: 8 x 8 m plot at 3 cm = 1.92 m3, 39 bags of 50 L; the under-3 cm warning is off at 3 cm, on at 2.9');
  if (!page) return;
  await page.goto(`${BASE}/everyday/mulch-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ml .${s}`)).trim();
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  check((await t('ml-vol')) === '0.585 m³ (0.765 cubic yards)', 'mulch-calculator: 8 + pi m2 x 5 cm x 1.05 = 0.585 m3 = 0.765 yd3');
  check((await t('ml-vol2')).startsWith('20.7 cubic feet · 585 litres') && (await t('ml-bags')) === 'Bags: 12 (each 50 L)', 'mulch-calculator: 20.7 cu ft, 585 L, 12 bags of 50 L');
  check((await t('ml-wt')).startsWith('Weight: about 0.18 tonnes (0.19 US tons) at 0.3 t/m³'), 'mulch-calculator: mulch 0.30 t/m3 -> 0.18 t');
  await page.selectOption('.ml [data-k="mat"]', '1.20');
  check((await t('ml-wt')).includes('0.70 tonnes') || (await t('ml-wt')).includes('0.7 tonnes'), 'mulch-calculator: topsoil 1.2 t/m3 -> 0.70 t');
  await page.selectOption('.ml [data-k="bag"]', '56.634');
  check((await t('ml-bags')).startsWith('Bags: 11 '), 'mulch-calculator: 2 cu ft bags (56.6 L) -> 585/56.6 = 11 bags');
  await page.fill('.ml [data-k="pb"]', '5'); await page.fill('.ml [data-k="pm"]', '40');
  check((await t('ml-cost')).includes('In bags: 55') && (await t('ml-cost')).includes('Bulk: 23.4') && (await t('ml-cost')).includes('Bulk is cheaper'), 'mulch-calculator: 11 x 5 = 55 vs 0.585 x 40 = 23.4');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ml .ml-csv')]);
  check(dl.suggestedFilename() === 'mulch.csv', 'mulch-calculator: Download CSV saves mulch.csv (button no longer shares a class with the depth label)');
  await page.selectOption('.ml [data-k="u"]', 'i');
  check((await page.inputValue('.ml [data-k="d"]')) === '1.97' && (await t('ml-vol')).startsWith('0.585 m³'), 'mulch-calculator: switching to imperial keeps the volume (5 cm = 1.97 in)');
  await page.fill('.ml [data-k="d"]', '0');
  check((await t('ml-say')).includes('depth more than 0') && !(await page.textContent('.ml')).includes('NaN'), 'mulch-calculator: zero depth gives a message');
};
