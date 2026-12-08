// #T1546 Pace band
import { splits, fmt } from '../../src/lib/everyday/pace-band.ts';
import { cumTime } from '../../src/lib/everyday/body.ts';
export const path = '/everyday/pace-band/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Dong and Li (2026), Boston Marathon pacing clusters (blog: boston-marathon-pacing-clusters-mild-positive-split-24-seconds-a-km-slower)
  const D = 42.195, T = 60 * (216.9 + 17.4), sh = (60 * 16.7) / D; // mild positive-split cluster: 3:54:18, halves 16.7 min apart
  const sp = splits(D, T, 'neg', sh);
  check(sp.length === 43 && fmt(sp[42].total) === '3:54:18' && fmt(cumTime(D / 2, D, T / D, sh)) === '2:05:30' && fmt(cumTime(D / 2, D, T / D, -sh)) === '1:48:48' && fmt(T / D - sh) === '5:09' && fmt(T / D + sh) === '5:57', 'pace-band: 3:54:18 marathon, 23.75 s/km shift -> halves 2:05:30 / 1:48:48 (either way round), paces 5:57 and 5:09, finish 3:54:18');
  const h = D / 2, rWall = (1.2 * h) / (35 - 1.2 * (35 - h)), wall = (r) => (35 * r) / (h + (35 - h) * r);
  check(Math.abs(1 / rWall - 0.7235) < 5e-5 && Math.abs(wall(rWall) - 1.2) < 1e-12 && wall((T / D + sh) / (T / D - sh)) < 1.09, 'pace-band: two even halves reach the 20 % wall (pace after 35 km vs mean to 35 km) only below R_half 0.7235; the mild cluster gives 1.087');
  if (!page) return;
  await page.goto(`${BASE}/everyday/pace-band/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pb ${s}`)).trim();
  const rows = async () => (await page.locator('.pb .pb-tbl tbody tr').allTextContents());
  check((await t('.pb-big')) === '5:00 per km on average' && (await rows()).length === 10, 'pace-band: 10 km in 50:00 -> 5:00 per km, 10 rows');
  check((await rows())[9] === '105:0050:00', 'pace-band: last row km 10, split 5:00, total 50:00');
  await page.selectOption('.pb [data-k="plan"]', 'neg'); await page.fill('.pb [data-k="shift"]', '10');
  const r = await rows();
  check(r[0] === '15:105:10', 'pace-band: negative split first km 5:10');
  check(r[9].endsWith('50:00') && r[5].includes('4:50'), 'pace-band: second half km at 4:50, still finishes 50:00');
  await page.fill('.pb [data-k="time"]', '0');
  check((await t('.pb-say')).includes('goal time') && !(await page.textContent('.pb')).includes('NaN'), 'pace-band: zero time gives a message');
  await page.fill('.pb [data-k="time"]', '50:00'); await page.fill('.pb [data-k="shift"]', '400');
  check((await t('.pb-say')).includes('bigger than the pace'), 'pace-band: shift larger than the pace gives a message');
  await page.click('.pb-reset'); await page.click('.pb-quick [data-d="42.195"]'); await page.fill('.pb [data-k="time"]', '3:30:00');
  const m = await rows();
  check(m.length === 43 && m[42].startsWith('42.2') && m[42].endsWith('3:30:00'), 'pace-band: marathon 3:30:00 gives 43 rows ending 3:30:00');
};
