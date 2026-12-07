// #T1092 Subnet calculator
export const path = '/everyday/subnet-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/subnet-calculator/`); await page.waitForTimeout(400);
  const dl = async () => await page.textContent('.sn .sn-dl');
  const say = async () => (await page.textContent('.sn .sn-say')).trim();
  const set = async (v) => { await page.fill('.sn .sn-in', v); };
  const d = await dl();
  check(d.includes('192.168.1.128/26') && d.includes('255.255.255.192') && d.includes('0.0.0.63') && d.includes('192.168.1.191') && d.includes('192.168.1.129') && d.includes('192.168.1.190') && d.includes('62') && d.includes('Private'), 'subnet-calculator: 192.168.1.130/26 network, broadcast, hosts, masks');
  check((await page.textContent('.sn .sn-bin')).includes('11111111.11111111.11111111.11000000'), 'subnet-calculator: binary mask shown');
  check((await page.locator('.sn .sn-tbl tbody tr').count()) === 4 && (await page.textContent('.sn .sn-tbl tbody')).includes('192.168.1.176/28'), 'subnet-calculator: /26 splits by default into /28, 4 subnets');
  await set('192.168.1.0/24'); await page.selectOption('.sn .sn-np', '26');
  check((await page.locator('.sn .sn-tbl tbody tr').count()) === 4 && (await page.textContent('.sn .sn-tbl tbody')).includes('192.168.1.192/26'), 'subnet-calculator: /24 into /26 gives 4 subnets ending .192/26');
  await set('10.0.0.0/8'); check((await dl()).includes('16,777,214'), 'subnet-calculator: /8 has 16,777,214 hosts');
  await set('10.0.0.0/31'); check((await dl()).includes('none for /31') && (await say()).includes('2 usable hosts'), 'subnet-calculator: /31 has 2 hosts and no broadcast');
  await set('1.2.3.4 255.255.255.0'); check((await dl()).includes('1.2.3.0/24'), 'subnet-calculator: address plus mask');
  await set('2001:db8:abcd::1/48'); check((await dl()).includes('65,536') && (await dl()).includes('2001:db8:abcd:ffff:ffff:ffff:ffff:ffff') && (await dl()).includes('Documentation'), 'subnet-calculator: IPv6 /48 holds 65,536 /64 networks');
  await set('300.1.1.1/24'); check((await say()).includes('not an IPv4 address'), 'subnet-calculator: 300.1.1.1 rejected');
  await set('1.1.1.1/33'); check((await say()).includes('between 0 and 32'), 'subnet-calculator: /33 rejected');
  await set(''); check((await say()).includes('Type an address') && !(await page.textContent('.sn')).includes('NaN'), 'subnet-calculator: blank is friendly');
};
