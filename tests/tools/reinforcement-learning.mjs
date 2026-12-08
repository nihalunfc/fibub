// #T1952 Reinforcement learning
export const path = '/science/reinforcement-learning/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/reinforcement-learning/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  check((await txt('.rl-status')).includes('start at 0'), `reinforcement-learning: starts at zero (${(await txt('.rl-status')).slice(0, 60)})`);
  await page.click('.rl-conv'); await page.waitForTimeout(200);
  check((await txt('.rl-status')).includes('Settled after'), `reinforcement-learning: AIMA world settles (${(await txt('.rl-status')).slice(0, 70)})`);
  // inspect the cell left of the pit... start cell (0,2): value 0.745 (AIMA utility 0.705 plus the 0.04 step cost)
  await page.locator('.rl-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.rl-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.125, b.y + b.height * 0.83); await page.waitForTimeout(200);
  check((await txt('.rl-read')).includes('Cell (0, 2): value 0.745'), `reinforcement-learning: start cell value 0.745 (${(await txt('.rl-read')).slice(0, 80)})`);
  // policy iteration
  await page.click('.rl-mode [data-m=pi]'); await page.waitForTimeout(300); await page.click('.rl-pistab'); await page.waitForTimeout(200);
  check((await txt('.rl-status')).includes('Stable after'), `reinforcement-learning: policy iteration stabilises (${(await txt('.rl-status')).slice(0, 70)})`);
  // broken gamma = 1 no end state
  await page.selectOption('.rl-exs', 'bad1'); await page.waitForTimeout(400); await page.click('.rl-conv'); await page.waitForTimeout(200);
  check((await txt('.rl-status')).includes('never settle') && !(await txt('.rl')).includes('NaN'), `reinforcement-learning: gamma 1 with no end state is flagged (${(await txt('.rl-status')).slice(0, 60)})`);
  // cliff: run learning
  await page.selectOption('.rl-exs', 'cliff'); await page.waitForTimeout(500);
  check(await page.locator('.rl-curvecard').isVisible(), 'reinforcement-learning: learning curve card shows for Q-learning');
  await page.click('.rl-100'); await page.click('.rl-100'); await page.waitForTimeout(200);
  check((await txt('.rl-status')).includes('Episodes 200'), `reinforcement-learning: 200 episodes done (${(await txt('.rl-status')).slice(0, 50)})`);
  await page.click('.rl-run'); await page.waitForTimeout(1500); await page.click('.rl-run');
  check(/Episodes \d{4,}/.test(await txt('.rl-status')), `reinforcement-learning: running adds many episodes (${(await txt('.rl-status')).slice(0, 40)})`);
  await page.click('.rl-mode [data-m=sarsa]'); await page.waitForTimeout(300);
  check((await txt('.rl-status')).includes('SARSA agent'), 'reinforcement-learning: SARSA view');
  // painting a wall
  await page.click('.rl-brush [data-b="#"]'); await page.locator('.rl-cv').scrollIntoViewIfNeeded(); const c = await page.locator('.rl-cv').boundingBox();
  await page.mouse.click(c.x + c.width * 0.5, c.y + c.height * 0.1); await page.waitForTimeout(200);
  check((await page.inputValue('.rl-txt')).split('\n')[0].includes('#'), 'reinforcement-learning: tapping paints a wall into the grid text');
  // typed bad text
  await page.click('.rl-det summary'); await page.fill('.rl-txt', '???'); await page.waitForTimeout(100);
  check(await page.locator('.rl-err').isVisible(), 'reinforcement-learning: empty grid text gives a message');
  // bandits
  await page.click('.rl-mode [data-m=bandit]'); await page.waitForTimeout(4000);
  const tab = await txt('.rl-btab');
  check(tab.includes('UCB1') && tab.includes('Thompson') && !tab.includes('NaN'), 'reinforcement-learning: bandit table has the four strategies');
  const regs = await page.$$eval('.rl-btab tr', (rs) => rs.map((r) => Array.from(r.children).map((c) => c.textContent)));
  const r = (n) => Number(regs.find((x) => x[0].startsWith(n))[1]);
  check(r('UCB1') < r('ε-greedy') && r('Thompson') < r('ε-greedy'), `reinforcement-learning: UCB1 and Thompson beat epsilon-greedy (${r('UCB1')}, ${r('Thompson')}, ${r('ε-greedy')})`);
  await page.fill('.rl-means', '1.5, 0.2'); await page.click('.rl-brun'); await page.waitForTimeout(300);
  check(await page.locator('.rl-berr').isVisible(), 'reinforcement-learning: chance above 1 gives a message');
  await page.fill('.rl-means', '0.3, 0.7'); await page.click('.rl-brun'); await page.waitForTimeout(3500);
  await page.locator('.rl-cv3').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'reinforcement-learning-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rl-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'reinforcement-learning: PNG downloads');
};
