// #T1408 marketing-metrics

export const path = '/money/marketing-metrics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/marketing-metrics/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.mm ${s}`)).replace(/\s+/g, ' ');
  const fill = (k, v) => page.fill(`.mm [data-k="${k}"]`, v);
  const r = await txt('.mm-rows');
  check(r.includes('CPM 5.00') && r.includes('ROAS 5.00 : 1') && r.includes('ROI 400.00%'), 'marketing-metrics: CPM 5, ROAS 5, ROI 400%');
  await fill('impressions', '');
  check((await txt('.mm-rows')).includes('CPM -') && (await txt('.mm-rows')).includes('CPC 0.25'), 'marketing-metrics: missing impressions blanks CPM but keeps CPC');
  await fill('other', '500');
  check((await txt('.mm-rows')).includes('ROI 150.00%'), 'marketing-metrics: other costs change ROI to 150%');
};
