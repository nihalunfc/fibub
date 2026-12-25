// #T1680 3D rotations
export const path = '/science/rotations-3d/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/rotations-3d/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.r3 ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.r3 .r3-ex', { label }); await page.waitForTimeout(500); };
  // Default: quarter turn about y. q = (0.7071, 0, 0.7071, 0)
  let facts = await txt('.r3-facts');
  check(facts.includes('0.7071, 0.0000, 0.7071, 0.0000') && facts.includes('90.00° about (0.000, 1.000, 0.000)'), 'rotations-3d: quarter turn about y is q = (0.7071, 0, 0.7071, 0)');
  check((await txt('.r3-mat')).includes('0.0000') && (await txt('.r3-mat')).includes('1.0000'), 'rotations-3d: matrix is shown');
  // 120 degrees about the cube diagonal
  await ex('One third of a turn about the cube diagonal (1,1,1)');
  facts = await txt('.r3-facts'); check(facts.includes('0.5000, 0.5000, 0.5000, 0.5000') && facts.includes('120.00°'), 'rotations-3d: 120 degrees about (1,1,1) is q = (0.5, 0.5, 0.5, 0.5)');
  // Euler order matters: 40, 50, 60 in XYZ then ZYX gives different matrices
  await ex('Same angles, different order: 40°, 50°, 60° in XYZ');
  const m1 = await txt('.r3-mat'); check(m1.includes('0.3214') && m1.includes('0.7660') && m1.includes('-0.5567'), 'rotations-3d: XYZ 40,50,60 has first row 0.3214, -0.5567, 0.7660');
  await page.selectOption('.r3 .r3-order', 'ZYX'); await page.waitForTimeout(300);
  // switching the order keeps the rotation (angles are recomputed)
  check((await txt('.r3-mat')) === m1, 'rotations-3d: changing the Euler order keeps the same rotation and matrix');
  await page.locator('.r3 .r3-s0').fill('40'); await page.locator('.r3 .r3-s1').fill('50'); await page.locator('.r3 .r3-s2').fill('60'); await page.waitForTimeout(300);
  const m2 = await txt('.r3-mat'); check(m2.includes('0.4924') && m2.includes('0.8501'), 'rotations-3d: ZYX 40,50,60 gives a different first row (0.4924, 0.1868, 0.8501)');
  // Gimbal lock
  await ex('Broken: gimbal lock at pitch 90° (XYZ)');
  check((await txt('.r3-lockmsg')).includes('Gimbal lock') && (await txt('.r3-lockmsg')).includes('unchanged'), 'rotations-3d: pitch 90 in XYZ reports gimbal lock with a checked demo');
  await page.click('.r3 .r3-reset'); await page.waitForTimeout(200);
  check((await txt('.r3-lockmsg')).includes('Free'), 'rotations-3d: reset is not locked');
  await page.click('.r3 .r3-lock'); await page.waitForTimeout(200);
  check((await txt('.r3-lockmsg')).includes('Gimbal lock'), 'rotations-3d: the lock button reaches gimbal lock');
  await ex('Broken: lock of proper Euler angles (ZXZ at 0°)');
  check((await txt('.r3-lockmsg')).includes('Gimbal lock'), 'rotations-3d: ZXZ locks at 0');
  // Order matters
  await ex('Order matters: 90° about x then 90° about y');
  check((await txt('.r3-ordermsg')).includes('120.0°'), 'rotations-3d: two quarter turns in two orders end 120 degrees apart');
  await page.fill('.r3 .r3-bn', '0'); await page.waitForTimeout(300);
  check((await txt('.r3-ordermsg')).includes('Same result'), 'rotations-3d: a zero turn commutes');
  // SLERP vs Euler: the long way round
  await ex('Broken: Euler angles in a line take the long way round');
  const sf = await txt('.r3-sfacts'); check(sf.includes('340.0°') && sf.includes('20.0°'), 'rotations-3d: Euler line turns 340 degrees against a shortest turn of 20');
  await ex('Broken: SLERP the long way (end given as −q, no sign flip)');
  const sf2 = await txt('.r3-sfacts'); check(sf2.includes('320.0°'), 'rotations-3d: SLERP without the sign flip turns 320 degrees instead of 40');
  await page.check('.r3 .r3-short'); await page.waitForTimeout(300);
  check((await txt('.r3-sfacts')).includes('40.0°'), 'rotations-3d: with the short way ticked SLERP turns 40 degrees');
  // Belt trick: at 360 the quaternion is -1, at 720 it is +1
  await ex('The belt trick: 720° undoes the twist');
  check((await txt('.r3-bfacts')).includes('-1.000') && (await txt('.r3-beltmsg')).includes('twisted once'), 'rotations-3d: belt at 360 degrees has quaternion w = -1 and is twisted once');
  await page.locator('.r3 .r3-t').fill('720'); await page.waitForTimeout(300);
  check((await txt('.r3-bfacts')).includes('1.000, 0.000, 0.000, 0.000') && (await txt('.r3-beltmsg')).includes('quaternion is +1'), 'rotations-3d: belt at 720 degrees has quaternion +1');
  // Typed rotation: zero quaternion gives a friendly message
  await ex('A quarter turn about the vertical (y) axis');
  await page.click('.r3 .r3-type summary'); for (const c of ['w', 'x', 'y', 'z']) await page.fill(`.r3 .r3-q${c}`, '0'); await page.click('.r3 .r3-qapply'); await page.waitForTimeout(200);
  check((await txt('.r3-terr')).includes('length 0') && !(await page.textContent('.r3')).includes('NaN'), 'rotations-3d: zero quaternion gives a friendly message, no NaN');
  await page.fill('.r3 .r3-qw', '1'); await page.fill('.r3 .r3-qz', '1'); await page.click('.r3 .r3-qapply'); await page.waitForTimeout(200);
  check((await txt('.r3-facts')).includes('90.00°'), 'rotations-3d: quaternion (1,0,0,1) is a 90 degree turn about z');
  // Dragging turns the object
  await ex('A quarter turn about the vertical (y) axis');
  await page.locator('.r3 .r3-cv').scrollIntoViewIfNeeded();
  const b = await page.locator('.r3 .r3-cv').boundingBox(); const q0 = await page.evaluate(() => JSON.stringify(window.__r3.q));
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2 + 60, b.y + b.height / 2 + 20, { steps: 5 }); await page.mouse.up();
  check(q0 !== (await page.evaluate(() => JSON.stringify(window.__r3.q))), 'rotations-3d: dragging the object changes the rotation');
};
