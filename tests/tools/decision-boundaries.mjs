// #T1954 Decision boundaries
export const path = '/science/decision-boundaries/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/decision-boundaries/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const fact = async (name) => page.$$eval('.db-facts div', (ds, n) => { const d = ds.find((x) => x.querySelector('dt').textContent === n); return d ? d.querySelector('dd').textContent : null; }, name);
  const acc = async (n) => parseFloat((await fact(n)) || 'NaN');
  check((await acc('Training accuracy')) === 100, `decision-boundaries: logistic line separates two blobs (${await fact('Training accuracy')})`);
  check((await fact('Test accuracy'))?.startsWith('100.0%') && (await fact('Test accuracy')).includes('30 held-back'), `decision-boundaries: 30% held back for testing (${await fact('Test accuracy')})`);
  // XOR defeats a line
  await page.selectOption('.db-exs', 'xor'); await page.waitForTimeout(1200);
  const xa = await acc('Training accuracy');
  check(xa <= 75 && (await txt('.db-over')).includes('straight line'), `decision-boundaries: XOR with a line stays at or under 75% and says so (${xa}%)`);
  // degree 2 solves it
  await page.fill('.db-degree', '2'); await page.dispatchEvent('.db-degree', 'input'); await page.waitForTimeout(1500);
  check((await acc('Training accuracy')) >= 97, `decision-boundaries: degree 2 solves XOR (${await fact('Training accuracy')})`);
  // k-NN k = 1 memorises
  await page.selectOption('.db-exs', 'k1'); await page.waitForTimeout(1200);
  check((await acc('Training accuracy')) === 100 && (await acc('Test accuracy')) < 100, `decision-boundaries: k = 1 gets 100% training and less on test (${await fact('Test accuracy')})`);
  check((await txt('.db-over')).includes('Overfitting'), 'decision-boundaries: overfitting warning appears');
  // RBF huge gamma
  await page.selectOption('.db-exs', 'gamma'); await page.waitForTimeout(2500);
  check((await acc('Training accuracy')) === 100 && (await fact('Model'))?.includes('support vectors'), `decision-boundaries: huge gamma memorises (${await fact('Training accuracy')}, ${await fact('Model')})`);
  // tree depth
  await page.selectOption('.db-exs', 'tree'); await page.waitForTimeout(1200);
  check((await fact('Model'))?.includes('leaves'), `decision-boundaries: tree reports leaves (${await fact('Model')})`);
  // neural net trains
  await page.selectOption('.db-exs', 'net'); await page.waitForTimeout(4000);
  check((await acc('Training accuracy')) >= 85, `decision-boundaries: neural net learns moons (${await fact('Training accuracy')}, round ${await fact('Training round')})`);
  await page.click('.db-train'); // pause
  // my points: empty then add points
  await page.selectOption('.db-ds', 'mine'); await page.waitForTimeout(500);
  check(await page.locator('.db-msg').isVisible(), 'decision-boundaries: empty canvas asks for points of two classes');
  await page.click('.db-model [data-m=knn]'); await page.fill('.db-k', '1'); await page.dispatchEvent('.db-k', 'input');
  const tapAt = async (fx) => { await page.locator('.db-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.db-cv').boundingBox(); await page.mouse.click(b.x + b.width * fx, b.y + b.height * 0.5); await page.waitForTimeout(200); };
  await page.click('.db-tap [data-t="0"]'); await tapAt(0.25);
  await page.click('.db-tap [data-t="1"]'); await tapAt(0.75); await page.waitForTimeout(300);
  await page.click('.db-split'); await page.waitForTimeout(300);
  check(!(await page.locator('.db-msg').isVisible()) && (await acc('Training accuracy')) === 100, 'decision-boundaries: two tapped points make a model');
  await page.click('.db-tap [data-t=read]'); await tapAt(0.3);
  check((await txt('.db-read')).includes('class 1 100%'), `decision-boundaries: reading near class 1 gives class 1 (${(await txt('.db-read')).slice(0, 70)})`);
  await page.locator('.db-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'decision-boundaries-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.db-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'decision-boundaries: points CSV downloads');
};
