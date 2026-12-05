// #T1127 Meta tag maker
export const path = '/everyday/meta-tag-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/meta-tag-maker/`); await page.waitForTimeout(400);
  const out = async () => (await page.textContent('.mt .out'));
  const f = (k) => `.mt .f[data-k="${k}"]`;
  let o = await out();
  check(o.split('\n').length === 14 && o.includes('<title>Free online tools for documents, money and data | fibub</title>') && o.includes('<meta name="robots" content="index, follow, max-image-preview:large">'), 'meta-tag-maker: example gives 14 lines with title and robots');
  check((await page.textContent('.mt [data-t="title"]')).startsWith('55 characters') && (await page.textContent('.mt [data-t="desc"]')).includes('119 characters') && (await page.textContent('.mt [data-t="desc"]')).includes('a good length'), 'meta-tag-maker: meters show 55 and 119 characters, good');
  check((await page.textContent('.mt .s-url')) === 'example.com › tools' && (await page.textContent('.mt .c-host')) === 'example.com', 'meta-tag-maker: previews show host and path');
  await page.fill(f('image'), 'https://example.com/share.png');
  o = await out();
  check(o.includes('<meta property="og:image" content="https://example.com/share.png">') && o.includes('twitter:card" content="summary_large_image"'), 'meta-tag-maker: image adds og:image and big card');
  await page.fill(f('title'), 'Tom & "Jerry" <b>'); o = await out();
  check(o.includes('<title>Tom &amp; &quot;Jerry&quot; &lt;b&gt;</title>'), 'meta-tag-maker: quotes and ampersands escaped');
  await page.fill(f('title'), 'x'.repeat(80));
  check((await page.textContent('.mt [data-t="title"]')).includes('cut off') && (await page.textContent('.mt .s-title')).endsWith('...'), 'meta-tag-maker: 80-character title flagged and cut in preview');
  await page.evaluate(() => document.querySelectorAll('.mt details').forEach((d) => (d.open = true)));
  await page.selectOption(f('robots'), 'noindex'); o = await out();
  check(o.includes('<meta name="robots" content="noindex, follow">') && (await page.textContent('.mt .say')).includes('leave it out'), 'meta-tag-maker: noindex written and warned');
  await page.fill(f('title'), ''); await page.fill(f('desc'), '');
  check((await page.textContent('.mt .say')).includes('Add a page title') && !(await page.textContent('.mt')).includes('NaN'), 'meta-tag-maker: blank gives a friendly message');
};
