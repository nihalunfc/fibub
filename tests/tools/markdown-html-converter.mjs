// #T1465 Markdown to HTML
export const path = '/everyday/markdown-html-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/markdown-html-converter/`); await page.waitForTimeout(300);
  const out = () => page.inputValue('.mh .mh-out');
  check((await out()).includes('<h1>Hello</h1>') && (await out()).includes('<table>'), 'markdown-html: sample gives h1 and table');
  await page.fill('.mh .mh-in', '## Sub\n\nSome *text* and <script>alert(1)</script>');
  check((await out()).includes('<h2>Sub</h2>') && (await out()).includes('<em>text</em>') && (await out()).includes('&lt;script&gt;'), 'markdown-html: heading, em, script escaped');
  check(!(await page.innerHTML('.mh .mh-pv')).includes('<script'), 'markdown-html: preview has no script');
  await page.check('.mh .mh-page');
  check((await out()).startsWith('<!DOCTYPE html>'), 'markdown-html: full page option');
  await page.click('.mh [data-dir="h2m"]');
  await page.fill('.mh .mh-in', '<h2>Title</h2><p>Hi <strong>you</strong></p><ul><li>a</li><li>b</li></ul>');
  check((await out()) === '## Title\n\nHi **you**\n\n- a\n- b\n', 'markdown-html: html to markdown');
};
