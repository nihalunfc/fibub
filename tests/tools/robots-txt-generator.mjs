// #T1095 Robots txt maker
export const path = '/everyday/robots-txt-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/robots-txt-generator/`); await page.waitForTimeout(400);
  const R = () => page.inputValue('.rb .rb-robots'), S = () => page.inputValue('.rb .rb-sitemap');
  const r = await R();
  check(r === 'User-agent: *\nDisallow: /admin/\nDisallow: /tmp/\n\nSitemap: https://example.com/sitemap.xml\n', 'robots-txt-generator: default robots.txt');
  const s = await S();
  check(s.includes('<loc>https://example.com/about/</loc>') && s.includes('<lastmod>2026-11-15</lastmod>') && s.includes('<priority>0.8</priority>') && (s.match(/<url>/g) || []).length === 3, 'robots-txt-generator: sitemap has 3 pages with date and priority');
  await page.check('.rb [data-k="ai"]'); await page.fill('.rb [data-k="delay"]', '10');
  const r2 = await R();
  check(r2.startsWith('User-agent: GPTBot\n') && r2.includes('User-agent: ClaudeBot\n') && r2.includes('Disallow: /\n\nUser-agent: *') && r2.includes('Crawl-delay: 10'), 'robots-txt-generator: AI blocks and crawl delay');
  await page.check('.rb [data-k="allowAll"]');
  check((await R()).includes('User-agent: *\nDisallow:\n'), 'robots-txt-generator: allow all gives empty Disallow');
  await page.fill('.rb [data-k="urls"]', 'https://a.com/x?a=1&b=2 2026-02-31\nnot a url');
  const s2 = await S();
  check(s2.includes('a=1&amp;b=2') && !s2.includes('<lastmod>') && (await page.textContent('.rb .rb-say2')).includes('Line 1'), 'robots-txt-generator: XML escaped, bad date flagged');
  await page.fill('.rb [data-k="site"]', ''); await page.fill('.rb [data-k="urls"]', '');
  check((await S()).includes('<urlset') && !(await page.textContent('.rb')).includes('NaN') && (await page.textContent('.rb .rb-say2')).includes('Add at least one page'), 'robots-txt-generator: blank site and list handled');
};
