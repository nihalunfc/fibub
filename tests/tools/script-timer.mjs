// #T2336 Script timer
export const path = '/everyday/script-timer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/script-timer/`); await page.waitForTimeout(400);
  const R = '.st ';
  const t = async (s) => (await page.textContent(R + s)).trim();
  const words150 = Array.from({ length: 150 }, (_, i) => 'word' + i).join(' ');
  await page.fill(R + '.st-in', words150);
  check((await t('.st-t-normal')) === '1 min 0 s' && (await t('.st-t-slow')) === '1 min 15 s' && (await t('.st-t-fast')) === '50 s', 'script-timer: 150 words = 60 s normal, 75 s slow, 50 s fast');
  check((await t('.st-marks')).includes('15 s: word 38') && (await t('.st-marks')).includes('30 s: word 75') && (await t('.st-marks')).includes('90 s: past the end'), 'script-timer: marks at word 38 (15 s) and 75 (30 s); 90 s is past the end');
  await page.fill(R + '.st-normal', '120');
  check((await t('.st-t-normal')) === '1 min 15 s' && (await t('.st-marks')).includes('15 s: word 30'), 'script-timer: normal 120 wpm gives 75 s, 15 s mark at word 30');
  await page.fill(R + '.st-in', 'Stop scrolling right now! Here is the rest of it.');
  check((await t('.st-hook')).includes('Quick enough') && (await t('.st-hook')).includes('4 words') , `script-timer: short hook is fine (${await t('.st-hook')})`);
  await page.fill(R + '.st-in', 'This is a really quite long opening sentence that keeps going on and on without getting to the point at all. Next.');
  check((await t('.st-hook')).includes('A bit long'), 'script-timer: long hook is flagged');
  await page.fill(R + '.st-in', '');
  check((await t('.st-msg')).includes('Type or paste') && (await t('.st-t-normal')) === '0 s' && !(await page.textContent(R)).includes('NaN'), 'script-timer: empty script gives a message, 0 s, no NaN');
  await page.fill(R + '.st-in', 'a b\n\nc d'); await page.fill(R + '.st-normal', '60'); await page.fill(R + '.st-pause', '0.5');
  check((await t('.st-t-normal')) === '4.5 s', 'script-timer: a blank line adds a 0.5 s pause (4 words at 60 wpm = 4 s + 0.5)');
};
