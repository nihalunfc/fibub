// #T1723 Event ticket maker
export const path = '/documents/event-ticket-maker/';
export default async ({ page, check, BASE }) => {
  const lib = await import('../../src/lib/everyday/event-ticket-maker.ts');
  const G = lib.grid(150, 55, 'a4', 35);
  check(G.cols === 1 && G.rows === 5 && G.per === 5 && Math.abs(G.y0 - 11) < 1e-9, 'event-ticket-maker: 150 x 55 on A4 = 1 x 5 = 5 per page, (297-275)/2 = 11 mm top (lib)');
  check(lib.grid(150, 55, 'a4', 5).error.includes('stub') && lib.grid(150, 55, 'a4', 120).error.includes('stub') && lib.grid(250, 55, 'a4', 35).error.includes('does not fit'), 'event-ticket-maker: stub and size limits give errors (lib)');
  check(lib.numbers(1, 3, 3).join() === '001,002,003' && lib.numbers(98, 4, 2, 'A-').join() === 'A-98,A-99,A-100,A-101', 'event-ticket-maker: numbers pad to 3 digits, prefix, grow past the width (lib)');
  check(lib.numbers(1, 0, 3).length === 0 && lib.numbers(-1, 5, 3).length === 0 && lib.numbers(1, 5000, 3).length === 1000 && lib.autoDigits(1, 25) === 2 && lib.autoDigits(1, 100) === 3, 'event-ticket-maker: zero or negative gives none, capped at 1000, auto digits (lib)');
  const base = { w: 150, h: 55, paper: 'a4', stub: 35, stubSide: 'right', accent: '#1f5fae', font: 'sans', cut: true, event: 'Concert', kind: 'ADMIT ONE', when: 'Sat 7 pm', where: 'Hall', note: 'No refunds', prefix: '', digits: 3, stubText: 'Concert' };
  const r = await lib.ticketsPdf(lib.numbers(1, 12, 3), base);
  check(r.pages === 3, 'event-ticket-maker: 12 tickets at 5 per page = 3 PDF pages (lib)');
  await page.goto(`${BASE}/documents/event-ticket-maker/`); await page.waitForTimeout(500);
  const t = async (s) => (await page.textContent(`.etm ${s}`)).trim();
  check((await t('.etm-line')).startsWith('25 tickets, 001 to 025, 5 per page (1 x 5), so 5 pages.') && (await page.locator('.etm .etm-t').count()) === 5, 'event-ticket-maker: default 25 tickets, 5 per page, 5 pages');
  await page.fill('.etm [data-k="start"]', '98'); await page.fill('.etm [data-k="count"]', '5'); await page.fill('.etm [data-k="digits"]', '2');
  check((await t('.etm-line')).includes('98 to 102') && (await t('.etm-line')).includes('use 3 digits'), 'event-ticket-maker: 98 to 102 with a digits tip');
  await page.fill('.etm [data-k="count"]', '0');
  check((await t('.etm-msg')).includes('at least 1 ticket') && !(await page.textContent('.etm')).includes('NaN'), 'event-ticket-maker: zero tickets gives a message');
  await page.fill('.etm [data-k="count"]', '12'); await page.fill('.etm [data-k="stub"]', '5');
  check((await t('.etm-msg')).includes('stub must be between'), 'event-ticket-maker: stub 5 mm gives a message');
  await page.fill('.etm [data-k="stub"]', '35');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.etm .etm-pdf')]);
  const ch = []; for await (const c of await d.createReadStream()) ch.push(c);
  const { PDFDocument } = await import('pdf-lib'); check((await PDFDocument.load(Buffer.concat(ch))).getPageCount() === 3, 'event-ticket-maker: downloaded PDF has 3 pages');
};
