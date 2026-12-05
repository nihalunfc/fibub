// #T1152 Markdown to Word
import fs from 'node:fs';
import { createRequire } from 'node:module';
export const path = '/documents/markdown-to-word/';
export default async ({ page, check, BASE }) => {
  const { unzipSync, strFromU8 } = createRequire(process.cwd() + '/package.json')('fflate');
  await page.goto(`${BASE}/documents/markdown-to-word/`); await page.waitForTimeout(500);
  check((await page.textContent('.m2w .m2w-stats')).includes('words'), 'markdown-to-word: stats line shows words');
  check((await page.locator('.m2w-page h1').textContent()) === 'Project update' && (await page.locator('.m2w-page table').count()) === 1, 'markdown-to-word: preview shows heading and table');
  await page.fill('.m2w .m2w-in', '# Hello\n\nA **bold** word and a [link](https://example.com).\n\n- a\n- b\n\n| x | y |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |\n');
  await page.fill('.m2w .m2w-fn', 'test-doc');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.m2w .m2w-docx')]);
  check(dl.suggestedFilename() === 'test-doc.docx', 'markdown-to-word: file name test-doc.docx');
  const z = unzipSync(new Uint8Array(fs.readFileSync(await dl.path())));
  const doc = strFromU8(z['word/document.xml']);
  check(!!z['word/styles.xml'] && !!z['word/numbering.xml'] && !!z['[Content_Types].xml'], 'markdown-to-word: .docx has the required parts');
  check(doc.includes('w:val="Heading1"') && doc.includes('<w:b/>') && (doc.match(/<w:tr[ >]/g) || []).length === 3, 'markdown-to-word: heading, bold and a 3-row table in document.xml');
  check((doc.match(/<w:numPr>/g) || []).length === 2 && strFromU8(z['word/_rels/document.xml.rels']).includes('https://example.com'), 'markdown-to-word: 2 list items and the link target');
  await page.fill('.m2w .m2w-in', '');
  await page.click('.m2w .m2w-docx');
  check((await page.textContent('.m2w .m2w-msg')).includes('first') && (await page.textContent('.m2w .m2w-stats')).includes('Nothing to convert'), 'markdown-to-word: blank input gives a message');
};
