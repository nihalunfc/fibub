// #T1304 Root locus
export const path = '/science/root-locus/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/root-locus/`, { timeout: 180000 }); await page.waitForSelector('.rlc .rl-out:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(300);
  const t = (c) => page.textContent('.rlc ' + c), wait = () => page.waitForTimeout(350);
  check((await t('.rl-big')).includes('K = 1: stable') && (await t('.rl-pill')).includes('0 ≤ K < 6'), 'root-locus: default example is stable for 0 <= K < 6');
  const f = await t('.rl-facts'); check(f.includes('−0.42265') && f.includes('±1.4142j'), 'root-locus: breakaway point and jw crossing');
  const m = await t('.rl-mfacts'); check(m.includes('6  (15.56 dB)') && m.includes('53.41'), 'root-locus: gain and phase margins');
  check((await t('.rl-tfacts')).includes('14.46'), 'root-locus: overshoot 14.46 %');
  await page.fill('.rlc .rl-k', '10'); await wait();
  check((await t('.rl-big')).includes('unstable') && (await t('.rl-nbig')).includes('Z = N + P = 2'), 'root-locus: K = 10 unstable, Nyquist Z = 2');
  await page.selectOption('.rlc .rl-pre', '2'); await wait();
  check((await t('.rl-pill')).includes('No gain'), 'root-locus: plain inverted pendulum cannot be stabilised');
  await page.selectOption('.rlc .rl-pre', '3'); await wait();
  check((await t('.rl-pill')).includes('0.5'), 'root-locus: pendulum with zero is stable for K > 0.5');
  await page.fill('.rlc .rl-den', 's^^2'); await wait();
  check((await t('.rl-err')).startsWith('Could not read'), 'root-locus: bad polynomial message');
  await page.selectOption('.rlc .rl-pre', '0'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rlc .rl-csv[data-f=bode]')]); const f2 = OUT + 'rl.csv'; await d.saveAs(f2); check(readFileSync(f2, 'utf8').startsWith('omega_rad_s,'), 'root-locus: Bode CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rlc .rl-svg[data-f=locus]')]); check((await d.suggestedFilename()).endsWith('.svg'), 'root-locus: SVG download'); }
  await page.selectOption('.rlc .rl-pre', '8'); await wait();
  check((await t('.rl-big')).includes('K = 1: stable') && (await t('.rl-tfacts')).includes('3.39') && (await t('.rl-tfacts')).includes('11.53'), 'root-locus: PI controller preset settles in 3.39 s with 11.53 % overshoot (Daskin 2025)');
  await page.selectOption('.rlc .rl-pre', '9'); await wait();
  check((await t('.rl-big')).includes('K = 1.2000: stable') && (await t('.rl-pill')).includes('99.9'), 'root-locus: PID locus over kd is stable up to kd = 99.95');
  await page.fill('.rlc .rl-tf', '0'); await wait();
  check((await t('.rl-err')).includes('filter time'), 'root-locus: derivative without a filter gives a plain message');
  await page.fill('.rlc .rl-tf', '0.1'); await page.selectOption('.rlc .rl-vary', 'all'); await wait();
  check((await t('.rl-big')).includes('stable'), 'root-locus: PID with all gains together draws and reads out');
};
