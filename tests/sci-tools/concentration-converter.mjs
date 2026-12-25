// #517 Concentration converter: every unit to every other, liquid and ideal-gas.
// The fixture comes from an independent Python reference (pint quantities for a physical sample, scipy brentq for
// the inverse; scratch script ref.py). Offline, 1000 random cases (176,400 + 264,600 pair conversions) agreed to 4e-15.
import * as C from '../../src/lib/sci/concconv.ts';

const FIX = [{"phase":"liquid","p":{"M":231.66598121981113,"rho":1.4277041019046446,"Ms":185.60001096450858,"rhoS":1.6641251752494333,"z":2,"T":236.93206877097532,"P":177.97715976045137,"Mg":63.728506581246585},"frm":"mgkg","v":8167.780525108665,"out":{"molL":0.05033615077083789,"mmolL":50.33615077083789,"umolL":50336.15077083789,"nmolL":50336150.77083789,"molkg":0.035547051413730976,"mmolkg":35.547051413730976,"gL":11.661173759154513,"mgL":11661.173759154513,"ugL":11661173.759154513,"mgkg":8167.780525108665,"pww":0.8167780525108664,"pwv":1.1661173759154515,"pvv":0.7007389788094899,"ppm":8167.780525108665,"ppb":8167780.525108664,"ppt":8167780525.1086645,"x":0.006554290980244541,"molpct":0.655429098024454,"N":0.10067230154167578,"w":0.008167780525108664,"meqL":100.67230154167578}},{"phase":"gas","p":{"M":228.83064485092922,"rho":0.884333668037293,"Ms":112.35176662975891,"rhoS":2.7259512300312236,"z":1,"T":319.08730116813393,"P":149.0399941145587,"Mg":46.39349682691997},"frm":"x","v":0.0023588396517802085,"out":{"ppmv":2358.8396517802084,"ppbv":2358839.6517802086,"pptv":2358839651.7802086,"pvv":0.23588396517802085,"molL":0.000132512710836721,"mmolL":0.132512710836721,"umolL":132.512710836721,"nmolL":132512.710836721,"gL":0.030322969071711583,"mgL":30.322969071711583,"ugL":30322.969071711585,"mgm3":30322.969071711577,"ugm3":30322969.071711577,"pww":1.1527778060080454,"mgkg":11527.778060080453,"ppm":11527.778060080453,"ppb":11527778.060080454,"ppt":11527778060.080454,"molpct":0.23588396517802085,"x":0.0023588396517802085,"w":0.011527778060080453}},{"phase":"liquid","p":{"M":87.17210661867959,"rho":0.7195009580344863,"Ms":110.39244057239097,"rhoS":0.6488777629221374,"z":2,"T":375.9129945068702,"P":199.90452123821262,"Mg":78.25462384123784},"frm":"w","v":1.8016270174871537e-7,"out":{"molL":0.0000014870265448248911,"mmolL":0.0014870265448248912,"umolL":1.4870265448248912,"nmolL":1487.026544824891,"molkg":0.0000020667475089871733,"mmolkg":0.002066747508987173,"gL":0.00012962723651028217,"mgL":0.12962723651028216,"ugL":129.62723651028216,"mgkg":0.18016270174871538,"pww":0.000018016270174871538,"pwv":0.000012962723651028219,"pvv":0.000019977142678849494,"ppm":0.18016270174871538,"ppb":180.16270174871536,"ppt":180162.70174871536,"x":2.2815324951008644e-7,"molpct":0.000022815324951008644,"N":0.0000029740530896497823,"w":1.8016270174871537e-7,"meqL":0.0029740530896497823}},{"phase":"gas","p":{"M":422.78929297408064,"rho":1.3748613491932997,"Ms":131.65542450464363,"rhoS":1.749432880516979,"z":1,"T":291.46597631991153,"P":119.54072491597147,"Mg":99.77030764538226},"frm":"mgkg","v":963144.7903708952,"out":{"ppmv":860470.5213743754,"ppbv":860470521.3743755,"pptv":860470521374.3754,"pvv":86.04705213743755,"molL":0.042445321848640326,"mmolL":42.445321848640326,"umolL":42445.32184864033,"nmolL":42445321.84864032,"gL":17.945427614443943,"mgL":17945.427614443943,"ugL":17945427.614443943,"mgm3":17945427.61444394,"ugm3":17945427614.44394,"pww":96.31447903708951,"mgkg":963144.7903708952,"ppm":963144.7903708952,"ppb":963144790.3708951,"ppt":963144790370.8951,"molpct":86.04705213743755,"x":0.8604705213743754,"w":0.9631447903708952}},{"phase":"liquid","p":{"M":356.82671453399524,"rho":1.1098603821202149,"Ms":53.63652130550206,"rhoS":1.2225998682855053,"z":1,"T":312.6284521315811,"P":76.98172889724337,"Mg":12.564704306164344},"frm":"mgL","v":0.08867822931752095,"out":{"molL":2.4851903096249956e-7,"mmolL":0.00024851903096249954,"umolL":0.24851903096249953,"nmolL":248.5190309624995,"molkg":2.2391920175085537e-7,"mmolkg":0.00022391920175085538,"gL":0.00008867822931752095,"mgL":0.08867822931752095,"ugL":88.67822931752096,"mgkg":0.07990034669776665,"pww":0.000007990034669776666,"pwv":0.000008867822931752097,"pvv":0.000007253250357525192,"ppm":0.07990034669776665,"ppb":79.90034669776665,"ppt":79900.34669776665,"x":1.2010246891174735e-8,"molpct":0.0000012010246891174734,"N":2.4851903096249956e-7,"w":7.990034669776665e-8,"meqL":0.00024851903096249954}},{"phase":"gas","p":{"M":479.4407678267086,"rho":1.8015027052936459,"Ms":10.103538040558387,"rhoS":1.0242935368240278,"z":1,"T":293.99745520273325,"P":295.089735293573,"Mg":40.94759003176955},"frm":"x","v":5.354962173018227e-10,"out":{"ppmv":0.0005354962173018227,"ppbv":0.5354962173018227,"pptv":535.4962173018228,"pvv":5.354962173018227e-8,"molL":6.464467462526332e-11,"mmolL":6.464467462526333e-8,"umolL":0.00006464467462526333,"nmolL":0.06464467462526333,"gL":3.0993292438244e-8,"mgL":0.000030993292438243996,"ugL":0.030993292438243995,"mgm3":0.03099329243824399,"ugm3":30.99329243824399,"pww":6.269934712153719e-7,"mgkg":0.006269934712153719,"ppm":0.006269934712153719,"ppb":6.269934712153719,"ppt":6269.934712153719,"molpct":5.354962173018227e-8,"x":5.354962173018227e-10,"w":6.269934712153719e-9}}];

export default async (check) => {
  const rel = (a, b, t = 1e-12) => (b === 0 ? Math.abs(a) <= t : Math.abs(a / b - 1) <= t);
  // Every pair of units on the fixture cases.
  let n = 0, bad = 0;
  for (const c of FIX) {
    const ids = C.units(c.phase).map((u) => u.id);
    if (ids.length !== Object.keys(c.out).length || !ids.every((k) => k in c.out)) bad++;
    for (const a of ids) for (const b of ids) { n++; if (!rel(C.convert(c.phase, a, b, c.out[a], c.p), c.out[b])) bad++; }
    for (const r of C.convertAll(c.phase, c.frm, c.v, c.p).rows) { n++; if (!rel(r.value, c.out[r.id])) bad++; }
  }
  check(`conc: ${n} pair conversions on 6 random liquid and gas cases match pint + brentq to 1e-12 (${bad} off)`, bad === 0 && n > 2000);
  // Worked example: 0.5 mol/L NaCl, made-up density 1.02 g/mL, water.
  const nacl = C.readMolarMass('NaCl'), water = C.readMolarMass('H2O');
  check('conc: molar masses from the formula parser: NaCl 58.44, H2O 18.015, CuSO4·5H2O 249.677; numbers and "air" also read', rel(nacl.M, 58.44, 1e-12) && rel(water.M, 18.015, 1e-12) && rel(C.readMolarMass('CuSO4·5H2O').M, 249.677, 1e-9) && C.readMolarMass(' 98.08 ').M === 98.08 && C.readMolarMass('Air').M === C.AIR && nacl.formula && !C.readMolarMass('12').formula);
  check('conc: bad molar masses give messages', typeof C.readMolarMass('Xq2') === 'string' && typeof C.readMolarMass('-5') === 'string' && C.readMolarMass('  ') === 'empty');
  const p = { M: nacl.M, rho: 1.02, Ms: water.M, rhoS: 2.16, z: 1 };
  const all = C.convertAll('liquid', 'molL', 0.5, p), v = (id) => all.rows.find((r) => r.id === id).value;
  check('conc: 0.5 M NaCl at 1.02 g/mL: w = 0.5·58.44/1020, 29.22 g/L, 2.922 % w/v, molality 0.5/(1.02 − 0.02922) mol/kg', rel(all.base, 0.5 * 58.44 / 1020, 1e-14) && rel(v('gL'), 29.22, 1e-14) && rel(v('pwv'), 2.922, 1e-14) && rel(v('molkg'), 0.5 / (1.02 - 0.02922), 1e-13));
  check('conc: mole fraction = n/(n + n_water) per litre: 0.5 / (0.5 + 990.78/18.015)', rel(v('x'), 0.5 / (0.5 + 990.78 / 18.015), 1e-13) && rel(v('molpct'), 100 * v('x'), 1e-14));
  check('conc: ppm (mass) = mg/kg = 10⁴ × % w/w; ppb = 1000 ppm; ppt = 1000 ppb', rel(v('ppm'), v('mgkg'), 1e-15) && rel(v('ppm'), 1e4 * v('pww'), 1e-14) && rel(v('ppb'), 1e3 * v('ppm'), 1e-14) && rel(v('ppt'), 1e3 * v('ppb'), 1e-14));
  check('conc: % v/v = 100 · (mass per mL / ρs): 2.922 g/100 mL ÷ 2.16 g/mL', rel(v('pvv'), 2.922 / 2.16, 1e-13));
  check('conc: normality = z × molarity (H2SO4-like, z = 2)', rel(C.convert('liquid', 'molL', 'N', 0.25, { ...p, z: 2 }), 0.5, 1e-14) && rel(C.convert('liquid', 'N', 'molL', 0.5, { ...p, z: 2 }), 0.25, 1e-14));
  check('conc: the chain names the base step and the formula with numbers', all.into === 'w = c·M / (1000·ρ) = 0.5 × 58.44 / (1000 × 1.02) = 0.0286471' && all.rows.find((r) => r.id === 'mmolL').chain[1].endsWith('× 1000 = 500 mmol/L') && all.rows.find((r) => r.id === 'molL').chain[0] === '0.5 mol/L (as typed)');
  // Missing values: rows that need them are left empty; reading a unit that needs them throws.
  const noRho = C.convertAll('liquid', 'pww', 5, { M: 58.44, Ms: 18.015 });
  check('conc: without a density, mass-based units still convert and volume-based ones say what they need', noRho.rows.find((r) => r.id === 'molkg').value > 0 && noRho.rows.find((r) => r.id === 'molL').value === null && noRho.rows.find((r) => r.id === 'molL').missing.join() === 'rho' && noRho.rows.find((r) => r.id === 'pvv').missing.join() === 'rho,rhoS' && noRho.rows.find((r) => r.id === 'N').missing.join() === 'rho,z');
  const thrown = (fn) => { try { fn(); return ''; } catch (e) { return e instanceof C.ConcError ? e.message : 'other'; } };
  check('conc: impossible or incomplete inputs throw clear errors', thrown(() => C.toBase('liquid', 'molL', 1, { M: 58.44 })).includes('solution’s density') && thrown(() => C.toBase('liquid', 'gL', 2000, { rho: 1 })).includes('more than pure solute') && thrown(() => C.toBase('liquid', 'pww', -1, {})).includes('0 or more') && thrown(() => C.toBase('gas', 'ppmv', 2e6, {})).includes('more than pure solute'));
  check('conc: zero converts to zero everywhere; 100 % w/w is pure solute (molality infinite)', C.convertAll('liquid', 'mgL', 0, p).rows.every((r) => r.value === 0) && C.convert('liquid', 'pww', 'x', 100, p) === 1 && C.convert('liquid', 'pww', 'molkg', 100, p) === Infinity);
  // Gas: 400 ppmv CO2 in air at 25 °C and 1 atm.
  const co2 = C.readMolarMass('CO2').M, g = { M: co2, T: 298.15, P: 101.325, Mg: C.AIR };
  check('conc: ideal-gas molar volume 22.41397 L/mol at 0 °C, 1 atm and 24.46536 L/mol at 25 °C', rel(1 / C.convert('gas', 'x', 'molL', 1, { T: 273.15, P: 101.325 }), 22.413969545014137, 1e-12) && rel(1 / C.convert('gas', 'x', 'molL', 1, { T: 298.15, P: 101.325 }), 24.465403697038, 1e-12));
  check('conc: 400 ppmv CO2 at 25 °C, 1 atm = 400 × 44.009 / 24.4654 = 719.53 mg/m³; ppm by mass 400 × 44.009/28.9647', rel(C.convert('gas', 'ppmv', 'mgm3', 400, g), 400 * 44.009 / 24.465403697038, 1e-12) && rel(C.convert('gas', 'ppmv', 'ppm', 400, g), 400 * 44.009 / (4e-4 * 44.009 + (1 - 4e-4) * 28.9647), 1e-12));
  check('conc: gas % v/v = mol % = 100 x; mg/m³ = µg/L', rel(C.convert('gas', 'ppmv', 'pvv', 400, g), 0.04, 1e-14) && rel(C.convert('gas', 'ppmv', 'molpct', 400, g), 0.04, 1e-14) && rel(C.convert('gas', 'ppmv', 'mgm3', 400, g), C.convert('gas', 'ppmv', 'ugL', 400, g), 1e-14));
  check('conc: liquid (21) and gas (21) unit lists and the 6-figure formatter', C.units('liquid').length === 21 && C.units('gas').length === 21 && C.f(0.5000004) === '0.5' && C.f(28647058.8) === '2.86471 × 10⁷' && C.f(0) === '0');

  // --- New with the article telangana-groundwater-meq-charge-balance-sar-check (2026-11-30).
  // Chandragiri et al. (2026), Front. Environ. Sci. 14: 1882612 (CC BY), Table 1 means in mg/L, converted to
  // milliequivalents per litre at a solution density of 1.000 g/mL, then charge-balanced.
  {
    const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute: several of these are near zero
    const ions = [['Ca', 2, +1, 61.84], ['Mg', 2, +1, 25.99], ['Na', 1, +1, 255.34], ['K', 1, +1, 8.50],
      ['HCO3', 1, -1, 270.44], ['Cl', 1, -1, 205.37], ['SO4', 2, -1, 134.22], ['NO3', 1, -1, 3.52]];
    const q = {};
    for (const [id, z, , mgL] of ions) q[id] = C.convert('liquid', 'mgL', 'N', mgL, { M: C.readMolarMass(id).M, rho: 1, z }) * 1000;
    const want = { Ca: 3.08598, Mg: 2.13865, Na: 11.1066, K: 0.217402, HCO3: 4.43228, Cl: 5.79323, SO4: 2.79462, NO3: 0.0567705 };
    check('conc: the eight Telangana ion means convert to the expected meq/L', Object.entries(want).every(([k, v]) => abs(q[k], v, 1e-4)));
    const cat = q.Ca + q.Mg + q.Na + q.K, an = q.HCO3 + q.Cl + q.SO4 + q.NO3;
    check('conc: cations 16.5486 and anions 13.0769 meq/L give a charge-balance error of +11.719 %',
      abs(cat, 16.5486, 1e-3) && abs(an, 13.0769, 1e-3) && abs((100 * (cat - an)) / (cat + an), 11.719, 2e-3));
    check('conc: the sodium adsorption ratio of the means is 6.872, within 1.5 % of the paper’s 6.97',
      abs(q.Na / Math.sqrt((q.Ca + q.Mg) / 2), 6.872, 1e-3) && Math.abs(q.Na / Math.sqrt((q.Ca + q.Mg) / 2) / 6.97 - 1) < 0.015);
    const naBal = an - q.Ca - q.Mg - q.K;
    check('conc: balancing the charges would need 175.5 mg/L of sodium, not the printed 255.34',
      abs(naBal, 7.6353, 1e-3) && abs(naBal * C.readMolarMass('Na').M, 175.52, 0.05));
    check('conc: the missing 3.472 meq/L of anion is 211.8 mg/L of bicarbonate or 123.1 of chloride',
      abs((cat - an) * C.readMolarMass('HCO3').M, 211.83, 0.05) && abs((cat - an) * C.readMolarMass('Cl').M, 123.07, 0.05));
    check('conc: the printed ions sum to 965.22 mg/L, 1.51 times the printed TDS of 638.23',
      abs(ions.reduce((a, [, , , m]) => a + m, 0), 965.22, 1e-9) && abs(965.22 / 638.23, 1.5123, 1e-3));
    check('conc: the solution density cancels out of mg/L to eq/L, so 1.0004 g/mL gives the same balance', (() => {
      const q2 = {}; for (const [id, z, , mgL] of ions) q2[id] = C.convert('liquid', 'mgL', 'N', mgL, { M: C.readMolarMass(id).M, rho: 1.0004, z }) * 1000;
      const c2 = q2.Ca + q2.Mg + q2.Na + q2.K, a2 = q2.HCO3 + q2.Cl + q2.SO4 + q2.NO3;
      return abs((100 * (c2 - a2)) / (c2 + a2), (100 * (cat - an)) / (cat + an), 1e-9);
    })());
  }
  // meq/L is the working unit of water chemistry: milliequivalents, so exactly 1000 x normality.
  check('conc: meq/L is 1000 x eq/L, so 0.5 M NaCl at z = 1 is 500 meq/L', rel(v('meqL'), 1e3 * v('N'), 1e-14) && rel(C.convert('liquid', 'molL', 'meqL', 0.5, p), 500, 1e-12) && rel(C.convert('liquid', 'meqL', 'molL', 500, { ...p, z: 2 }), 0.25, 1e-12));

};
