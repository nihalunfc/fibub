// #T1687 Rotating frames
export const path = '/science/rotating-frames/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/rotating-frames/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.rf ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.rf .rf-ex', { label }); await page.waitForTimeout(700); };
  // turntable default: omega 1, speed 1.5, R 1: 0.923 s to cross
  check((await txt('.rf-facts')).includes('0.923 s') && (await txt('.rf-status')).includes('anticlockwise'), 'rotating-frames: turntable crossing time 0.923 s');
  await ex('Turntable: not turning at all');
  check((await txt('.rf-status')).includes('Turntable still'), 'rotating-frames: a still turntable gives a straight line');
  // Foucault Paris
  await ex('Foucault pendulum in Paris (48.85 N)');
  check((await txt('.rf-facts')).includes('271') && (await txt('.rf-facts')).includes('11.3') && (await txt('.rf-facts')).includes('31.79'), 'rotating-frames: Paris 271 degrees a day, 11.3 an hour, 31.79 hours');
  check((await txt('.rf-status')).includes('clockwise'), 'rotating-frames: northern plane turns clockwise');
  await ex('Foucault pendulum at the North Pole'); check((await txt('.rf-facts')).includes('360'), 'rotating-frames: pole 360 degrees a day');
  await ex('Foucault pendulum in Sydney (34 S): anticlockwise'); check((await txt('.rf-status')).includes('anticlockwise'), 'rotating-frames: southern plane turns anticlockwise');
  // broken equator
  await ex('Broken: at the equator Foucault does not precess');
  check((await txt('.rf-status')).includes('No precession') && (await txt('.rf-why')).includes('sin(0)') && (await txt('.rf-facts')).includes('never'), 'rotating-frames: equator has no precession, with the reason');
  await ex('Broken: Foucault in real time shows nothing'); check((await txt('.rf-why')).includes('0.05 degrees'), 'rotating-frames: real time turning is tiny');
  // ocean
  await ex('Ocean: an inertial circle at 45 N');
  check((await txt('.rf-facts')).includes('4.85 km') && (await txt('.rf-facts')).includes('16.92 h'), 'rotating-frames: inertial circle 4.85 km and 16.92 h at 45 N, 0.5 m/s');
  await ex('Broken: ocean circles at the equator never close'); check((await txt('.rf-facts')).includes('infinite'), 'rotating-frames: equator circle has infinite radius');
  // cyclones
  await ex('Cyclone in the north (40 N): anticlockwise'); check((await txt('.rf-status')).includes('Anticlockwise'), 'rotating-frames: northern cyclone anticlockwise');
  await ex('Cyclone in the south (40 S): clockwise'); check((await txt('.rf-status')).includes('Clockwise'), 'rotating-frames: southern cyclone clockwise');
  await ex('Broken: no cyclone near the equator'); check((await txt('.rf-status')).includes('No spin'), 'rotating-frames: no spin at the equator');
  // bad latitude
  await page.fill('.rf .rf-lat', '200');
  check((await txt('.rf-err')).includes('Latitude runs') && !(await page.textContent('.rf')).includes('NaN'), 'rotating-frames: latitude 200 gives a friendly message');
  await page.fill('.rf .rf-lat', ''); check((await txt('.rf-err')).includes('Type a latitude'), 'rotating-frames: blank latitude gives a friendly message');
};
