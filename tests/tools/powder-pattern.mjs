// #T1665 Powder pattern
export const path = '/science/powder-pattern/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/powder-pattern/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.ppn ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  const tab = async () => (await t('.pp-tab')).replace(/\s+/g, ' ');
  check((await t('.pp-facts')).includes('Si8') && (await tab()).includes('1 1 1') && (await tab()).includes('28.4419') && (await tab()).includes('100'), 'powder: default silicon shows Si8, the 111 line at 28.4419° and 100');
  check((await tab()).includes('3.13553') && !(await tab()).includes(' 2 0 0 ') && !(await tab()).includes(' 2 2 2 '), 'powder: silicon has no 200 or 222 (diamond absences)');
  await page.selectOption('.ppn .pp-pre', 'nacl'); await wait();
  check((await tab()).includes('2 0 0') && (await tab()).includes('100'), 'powder: NaCl shows the 200 line');
  await page.selectOption('.ppn .pp-pre', 'fe'); await wait();
  check(!(await tab()).includes(' 1 0 0 ') && (await tab()).includes('1 1 0') && (await t('.pp-facts')).includes('Fe2'), 'powder: bcc iron has 110 and no 100');
  await page.selectOption('.ppn .pp-pre', 'corundum'); await wait();
  check((await t('.pp-facts')).includes('Al12') && (await t('.pp-facts')).includes('O18') && (await tab()).includes('3.4'), 'powder: corundum has Al12O18 in the hexagonal cell');
  await page.selectOption('.ppn .pp-rad', 'mo'); await wait();
  check((await t('.pp-lam')) !== null && (await page.inputValue('.ppn .pp-lam')) === '0.7093', 'powder: Mo radiation sets 0.7093 Å');
  await page.selectOption('.ppn .pp-rad', 'cu');
  writeFileSync(OUT + 'pp.cif', `data_NaCl\n_cell_length_a 5.64\n_cell_length_b 5.64\n_cell_length_c 5.64\n_cell_angle_alpha 90\n_cell_angle_beta 90\n_cell_angle_gamma 90\nloop_\n_symmetry_equiv_pos_as_xyz\n'x,y,z'\n'x,y+1/2,z+1/2'\n'x+1/2,y,z+1/2'\n'x+1/2,y+1/2,z'\nloop_\n_atom_site_label\n_atom_site_type_symbol\n_atom_site_fract_x\n_atom_site_fract_y\n_atom_site_fract_z\nNa1 Na 0 0 0\nCl1 Cl 0.5 0.5 0.5\n`);
  await page.setInputFiles('.ppn .pp-file', OUT + 'pp.cif'); await wait(900);
  check((await t('.pp-cifmsg')).includes('2 sites') && (await t('.pp-facts')).includes('Na4Cl4') || (await t('.pp-facts')).includes('Cl4'), 'powder: a CIF is read locally and fills the form');
  await page.click('.ppn .pp-mex'); await wait(900);
  check((await t('.pp-measmsg')).includes('measured points drawn'), 'powder: measured pattern overlay');
  await page.fill('.ppn .pp-atoms', 'Qq 0 0 0'); await wait();
  check((await t('.pp-err')).includes('element symbol'), 'powder: unknown element gives a friendly message');
  await page.selectOption('.ppn .pp-pre', 'si'); await wait();
  await page.fill('.ppn .pp-from', '100'); await page.fill('.ppn .pp-to', '90'); await wait(500);
  check((await t('.pp-err')).includes('2θ range'), 'powder: bad range message');
  await page.fill('.ppn .pp-from', '20'); await page.fill('.ppn .pp-to', '90'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ppn .pp-pcsv')]); const f = OUT + 'pp.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 7 && r[0].startsWith('h,k,l'), 'powder: peak list CSV download (6 Si lines)'); }
};
