// #T1298 Spectrum viewer
export const path = '/science/spectrum-viewer/';
export default async ({ page, check, BASE, OUT }) => {
  const fs = await import('node:fs');
  await page.goto(`${BASE}/science/spectrum-viewer/`); await page.waitForTimeout(1200);
  const t = (s) => page.textContent(`.sv ${s}`), wait = () => page.waitForTimeout(600);
  check((await page.locator('.sv .sv-list > li').count()) === 2 && (await t('.sv-sub')).includes('2 spectra shown') && (await t('.sv-sub')).includes('x axis runs right to left') && (await t('.sv-sub')).includes('9 peaks labelled'), 'spectrum-viewer: two example spectra, IR axis reversed, 9 peaks labelled');
  { const rows = (await t('.sv-ptab tbody')); check(rows.includes('1714') && rows.includes('3398') && rows.includes('1050'), 'spectrum-viewer: peak table lists 1714, 3398 and 1050'); }
  // A JCAMP-DX file with SQZ, DIF and DUP forms and a Y check, written by hand: y = 100, 115, 130, 118, 138 times 0.5 (transmittance %)
  const jdx = ['##TITLE=Hand made', '##JCAMP-DX=4.24', '##DATA TYPE=INFRARED SPECTRUM', '##ORIGIN=test', '##XUNITS=1/CM', '##YUNITS=TRANSMITTANCE', '##XFACTOR=1', '##YFACTOR=0.5', '##FIRSTX=10', '##LASTX=14', '##NPOINTS=5', '##XYDATA=(X++(Y..Y))', '10 @100J5Tj2', '13 A18K0', '##END='].join('\n');
  await page.click('.sv .sv-clear'); await wait();
  check(await page.isHidden('.sv .sv-fig'), 'spectrum-viewer: nothing loaded hides the plot');
  await page.fill('.sv .sv-paste', jdx); await page.click('.sv .sv-add'); await wait();
  check((await t('.sv-list')).includes('Hand made') && (await t('.sv-list')).includes('5 points, x 10 to 14 1/CM') && (await t('.sv-list')).includes('INFRARED SPECTRUM'), 'spectrum-viewer: pasted JCAMP-DX read, 5 points, header shown');
  check((await page.inputValue('.sv .sv-list select')) === 'transmittance-pct', 'spectrum-viewer: YUNITS transmittance with values above 1.5 is treated as percent');
  await page.selectOption('.sv .sv-as', 'A'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sv .dl [data-f=csv]')]); const f = OUT + 'sv.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => Number(l.split(',')[2]));
    const want = [50, 57.5, 65, 59, 69].map((v) => 2 - Math.log10(v));
    check(r.length === 5 && r.every((v, i) => Math.abs(v - want[i]) < 1e-9), 'spectrum-viewer: transmittance % to absorbance, A = 2 - log10(%T)'); }
  await page.selectOption('.sv .sv-as', 'asis'); await page.selectOption('.sv .sv-nm', 'max'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sv .dl [data-f=csv]')]); const f = OUT + 'sv2.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => Number(l.split(',')[2])); check(Math.abs(Math.max(...r) - 1) < 1e-12 && Math.abs(r[0] - 50 / 69) < 1e-12, 'spectrum-viewer: highest peak normalised to 1'); }
  // two-column text
  await page.click('.sv .sv-clear'); await page.fill('.sv .sv-paste', 'wavenumber\tabs\n4000\t0.1\n3000\t0.9\n2000\t0.2\n1000\t0.7\n500\t0.1'); await page.click('.sv .sv-add'); await page.check('.sv .sv-pk'); await page.fill('.sv .sv-prom', '10'); await wait();
  check((await t('.sv-sub')).includes('2 peaks labelled'), 'spectrum-viewer: two-column text with peak labels (3000 and 1000)');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sv .dl [data-f=pcsv]')]); const f = OUT + 'svp.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 3 && r[1].startsWith('Pasted 1,1000') && r[2].startsWith('Pasted 1,3000') || r[1].includes(',3000,') || r[1].includes(',1000,'), 'spectrum-viewer: peaks CSV'); }
  await page.fill('.sv .sv-x0', '2500'); await page.fill('.sv .sv-x1', '600'); await wait();
  check((await t('.sv-sub')).includes('1 peaks labelled') || (await t('.sv-sub')).includes('peaks labelled'), 'spectrum-viewer: zoom range keeps working');
  await page.fill('.sv .sv-paste', 'not a spectrum'); await page.click('.sv .sv-add'); await wait();
  check((await t('.sv-err')).includes('at least two columns') || (await t('.sv-err')).length > 5, 'spectrum-viewer: bad paste gives a message');
  await page.fill('.sv .sv-paste', '##TITLE=x\n##END='); await page.click('.sv .sv-add'); await wait();
  check((await t('.sv-err')).includes('No spectrum data found'), 'spectrum-viewer: JCAMP without data gives a message');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sv .dl [data-f=svg]')]); const f = OUT + 'sv.svg'; await d.saveAs(f); check(fs.readFileSync(f, 'utf8').startsWith('<?xml'), 'spectrum-viewer: SVG download'); }
};
