// #T1407 saas-metrics

export const path = '/money/saas-metrics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/saas-metrics/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.sm ${s}`)).replace(/\s+/g, ' ');
  const fill = (k, v) => page.fill(`.sm [data-k="${k}"]`, v);
  const r = await txt('.sm-rows');
  check(r.includes('10,800.00') && r.includes('129,600.00'), 'saas-metrics: MRR 10,800 and ARR 129,600');
  check(r.includes('3.29 : 1') && r.includes('6.1 months'), 'saas-metrics: LTV:CAC 3.29 and payback 6.1 months');
  await fill('custLost', '10');
  check((await txt('.sm-rows')).includes('10.0%'), 'saas-metrics: more lost customers raises churn to 10%');
  await fill('custLost', '0');
  check((await txt('.sm-rows')).includes('LTV -'), 'saas-metrics: no churn leaves LTV blank');
};
