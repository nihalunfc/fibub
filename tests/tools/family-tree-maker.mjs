// #T1720 Family tree maker
export const path = '/documents/family-tree-maker/';
export default async ({ page, check, BASE }) => {
  const lib = await import('../../src/lib/everyday/family-tree-maker.ts');
  const T = lib.parseTree('Anna Lee, 1930-2010, f\nRaj Rao, 1928-2001, m\nAnna Lee + Raj Rao = Meera Rao, Dev Rao\nMeera Rao + Tom Becker = Sara Becker\nDev Rao (1960)');
  check(T.people.length === 6 && T.fams.length === 2 && Math.max(...lib.generations(T)) === 2, 'family-tree-maker: 6 people, 2 families, 3 generations (lib)');
  check(T.people.find((p) => p.name === 'Dev Rao').birth === '1960', 'family-tree-maker: "(1960)" read as birth year (lib)');
  const G = lib.fromGedcom(lib.toGedcom(T));
  check(G.people.length === 6 && G.fams.length === 2 && G.people[0].birth === '1930' && G.people[0].sex === 'F', 'family-tree-maker: GEDCOM round trip keeps people, families, year, sex (lib)');
  check(lib.toGedcom(T).startsWith('0 HEAD') && lib.toGedcom(T).includes('2 VERS 5.5.1') && lib.toGedcom(T).trim().endsWith('0 TRLR') && lib.toGedcom(T).includes('1 NAME Anna /Lee/'), 'family-tree-maker: GEDCOM has header, 5.5.1, name slashes, trailer (lib)');
  const loop = lib.parseTree('A = B\nB = A');
  check(loop.warnings.some((w) => w.includes('own ancestor')) && Number.isFinite(lib.layout(loop).width), 'family-tree-maker: a loop is cut with a message, still draws (lib)');
  check(lib.parseTree('').error.includes('at least one'), 'family-tree-maker: empty gives a message (lib)');
  await page.goto(`${BASE}/documents/family-tree-maker/`); await page.waitForTimeout(400);
  const say = async () => (await page.textContent('.ftm .ftm-say')).trim();
  check((await say()).startsWith('9 people, 3 families, 3 generations') && (await page.locator('.ftm .ftm-chart g.node').count()) === 9, 'family-tree-maker: example draws 9 boxes, 3 generations');
  await page.fill('.ftm [data-k="t"]', 'Solo Person');
  check((await say()).startsWith('1 person, 0 families, 1 generation'), 'family-tree-maker: one person');
  await page.fill('.ftm [data-k="t"]', '');
  check((await say()).includes('at least one') && !(await page.textContent('.ftm')).includes('NaN'), 'family-tree-maker: blank gives a message');
  await page.fill('.ftm [data-k="t"]', 'A + B = C');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ftm [data-a="ged"]')]);
  const chunks = []; for await (const c of await d.createReadStream()) chunks.push(c);
  check(Buffer.concat(chunks).toString().includes('1 CHIL @I3@'), 'family-tree-maker: GEDCOM download lists the child');
  check(!(await page.isChecked('.ftm [data-k="keep"]')) && (await page.evaluate(() => localStorage.getItem('fibub-family-tree-v1'))) === null, 'family-tree-maker: nothing stored unless ticked');
};
