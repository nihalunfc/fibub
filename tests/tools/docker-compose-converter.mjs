// #T1466 Docker Compose maker
export const path = '/everyday/docker-compose-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/docker-compose-converter/`); await page.waitForTimeout(300);
  const out = () => page.inputValue('.dc .dc-out');
  const y = await out();
  check(y.startsWith('services:\n  web:\n    image: nginx:1.27') && y.includes('- "8080:80"') && y.includes('restart: unless-stopped'), 'docker-compose: sample command becomes a service');
  check(y.includes('volumes:\n  site:'), 'docker-compose: named volume listed at top level');
  await page.fill('.dc .dc-in', 'docker run --rm -p 3000:3000 -e A=1 \\\n  node:22 node server.js');
  const y2 = await out();
  check(y2.includes('command: ["node", "server.js"]') && y2.includes('image: node:22'), 'docker-compose: line continuation and command');
  check((await page.textContent('.dc .dc-warn')).includes('--rm'), 'docker-compose: --rm warning shown');
  await page.click('.dc .dc-keep');
  await page.fill('.dc .dc-f-name', 'db'); await page.fill('.dc .dc-f-image', 'postgres:16'); await page.fill('.dc .dc-f-ports', '5432:5432');
  await page.click('.dc .dc-add');
  const y3 = await out();
  check(y3.includes('  node:') && y3.includes('  db:') && y3.includes('- "5432:5432"'), 'docker-compose: two services after adding from the form');
};
