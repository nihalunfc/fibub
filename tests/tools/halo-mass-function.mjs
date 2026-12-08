// #T1745 Halo mass function
export const path = '/science/halo-mass-function/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/halo-mass-function/`); await page.waitForTimeout(1500);
  const one = () => page.textContent('.hmf .hm-one'), wait = () => page.waitForTimeout(700);
  { const t = await one(); check(t.includes('0.9323') && t.includes('1.808') && t.includes('4.848e-5') && t.includes('Tinker 08'), 'halo-mass-function: default Planck-like halo (sigma, nu, Tinker dn/dlnM)'); }
  check(await page.isVisible('.hmf .hm-f1') && await page.isVisible('.hmf .hm-f5') && (await page.textContent('.hmf .hm-cfacts')).includes('Expected haloes'), 'halo-mass-function: figures and cluster counts show');
  await page.selectOption('.hmf .hm-pre', 'mill'); await wait();
  { const t = await one(); check(!t.includes('0.9323') && /σ\(M, z\)\d\.\d+/.test(t) && (await page.inputValue('.hmf .hm-sigma8')) === '0.9', 'halo-mass-function: preset changes sigma8 and the numbers'); }
  await page.selectOption('.hmf .hm-def', '200c'); await page.selectOption('.hmf .hm-pre', 'planck'); await wait();
  check((await page.textContent('.hmf .hm-conv')).includes('200c (input)') && (await page.textContent('.hmf .hm-conv')).includes('500c'), 'halo-mass-function: conversion between mass definitions');
  await page.fill('.hmf .hm-z', '30'); await wait();
  check((await page.textContent('.hmf .hm-err')).includes('between 0 and 10'), 'halo-mass-function: redshift out of range message');
  await page.fill('.hmf .hm-z', '1'); await page.fill('.hmf .hm-M', '1e30'); await wait();
  check((await page.textContent('.hmf .hm-err')).includes('halo mass must be between'), 'halo-mass-function: mass out of range message');
  await page.fill('.hmf .hm-M', '1e14'); await page.selectOption('.hmf .hm-def', '500m'); await page.selectOption('.hmf .hm-model', 'st'); await wait();
  check(!(await page.isVisible('.hmf .hm-err')) && (await one()).includes('Sheth-Tormen'), 'halo-mass-function: another definition and mass function');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.hmf .hm-csvm')]); const f = OUT + 'hmf.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 71 && r[0].startsWith('M_Msun_per_h,sigma,nu'), 'halo-mass-function: CSV of the mass function'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.hmf .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'halo-mass-function.pdf', 'halo-mass-function: PDF report'); }
};
