// #T2190 Contact lens converter
import { convertEye, vertexConvert, roundStep } from '../../src/lib/everyday/contact-lens-converter.ts';
export const path = '/everyday/contact-lens-converter/';
export default async ({ page, check, BASE }) => {
  // Browser-free maths first
  check(Math.abs(vertexConvert(-8, 12) - -7.2993) < 1e-3 && roundStep(-7.2993) === -7.25, 'contact-lens-converter: -8.00 at 12 mm -> -7.30 -> -7.25');
  check(convertEye({ sph: 10 }).sphere === 11.25, 'contact-lens-converter: +10.00 -> +11.25');
  check(convertEye({ sph: -3.5 }).converted === false && convertEye({ sph: -3.5 }).sphere === -3.5, 'contact-lens-converter: -3.50 not converted');
  await page.goto(`${BASE}/everyday/contact-lens-converter/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.clc ${s}`)).trim();
  check((await t('.clc-r .clc-big')) === 'Toric -5.50 -1.25 × 180', 'contact-lens-converter: R -6.00 -1.50 x 180 -> toric -5.50 -1.25 x 180');
  check((await t('.clc-l .clc-big')) === 'Sphere -7.25', 'contact-lens-converter: L -8.00 -> sphere -7.25');
  await page.fill('.clc [data-k="rc"]', '-0.50');
  check((await t('.clc-r .clc-big')) === 'Sphere -5.75', 'contact-lens-converter: small cylinder folds into sphere (SE -6.25 -> -5.81 -> -5.75)');
  await page.fill('.clc [data-k="ls"]', '-2.50');
  check((await t('.clc-l .clc-big')) === 'Sphere -2.50', 'contact-lens-converter: -2.50 kept');
  await page.fill('.clc [data-k="ls"]', 'abc');
  check((await t('.clc-l')).includes('numbers') && !(await page.textContent('.clc')).includes('NaN'), 'contact-lens-converter: bad input gives a message, no NaN');
};
