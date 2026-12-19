// #T2225 Censoring simulator
export const path = '/science/censoring-simulator/';
export default async ({ page, check, BASE }) => {
  const R = '.cs ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(800);
  // Study 7 (seeded): 93 events, 92 censored at close, 15 lost; KM 51.3 % at 36 months against a truth of 50.0 %.
  { const f = await txt('.cs-facts'); check(f.includes('True event-free50.0 %') && f.includes('Kaplan-Meier51.3 %') && f.includes('event-free57.5 %') && f.includes('left out31.5 %'), 'censoring: three estimates at 36 months'); }
  check((await txt('.cs-plain')).startsWith('93 of 200 people had the event; 107'), 'censoring: counts sentence');
  check(await page.isVisible(R + '.cs-swim'), 'censoring: swimmer plot');
  await page.click(R + '.cs-new'); await page.waitForTimeout(500);
  check((await txt('.cs-seed')) === 'Study number 8' && !(await txt('.cs-plain')).startsWith('93 of 200'), 'censoring: new random study');
  await page.fill(R + '.cs-drop', '0'); await page.fill(R + '.cs-fu', '400'); await page.waitForTimeout(600);
  { const f = await txt('.cs-facts'); const m = f.match(/Censored when the study closed(\d+)/); check(m && +m[1] <= 2 && f.includes('Lost to follow-up0'), 'censoring: almost no censoring with long follow-up'); }
  await page.fill(R + '.cs-n', '3'); await page.waitForTimeout(500);
  check((await txt('.cs-err')).includes('10 to 5000'), 'censoring: bad size message');
};
