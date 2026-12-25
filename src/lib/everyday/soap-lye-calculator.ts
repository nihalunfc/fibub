// Cold-process soap lye maths. Plain TypeScript, no DOM. Weights share one unit (g or oz); SAP values are g of lye per g of oil.
export const KOH_PER_NAOH = 56.1056 / 39.9971; // molar masses: KOH / NaOH

/**
 * Example saponification (SAP) values, g of NaOH per g of oil. They are typical published figures (the SoapCalc-style
 * tables used by soap makers) and vary by batch and supplier, so the page lets you edit every one. KOH is NaOH x 1.403.
 */
export const OILS: { name: string; naoh: number }[] = [
  { name: 'Olive oil', naoh: 0.134 }, { name: 'Coconut oil (76 deg)', naoh: 0.183 }, { name: 'Castor oil', naoh: 0.128 },
  { name: 'Shea butter', naoh: 0.128 }, { name: 'Sweet almond oil', naoh: 0.136 }, { name: 'Sunflower oil', naoh: 0.134 },
  { name: 'Avocado oil', naoh: 0.133 }, { name: 'Cocoa butter', naoh: 0.137 }, { name: 'Canola (rapeseed) oil', naoh: 0.133 },
  { name: 'Rice bran oil', naoh: 0.128 }, { name: 'Palm oil', naoh: 0.141 }, { name: 'Lard', naoh: 0.138 }, { name: 'Tallow (beef)', naoh: 0.14 },
  { name: 'Babassu oil', naoh: 0.175 }, { name: 'Palm kernel oil', naoh: 0.178 },
];
export const koh = (naoh: number) => +(naoh * KOH_PER_NAOH).toFixed(3);

export interface Row { name: string; grams: number; naoh: number; koh: number }
export interface SoapIn { rows: Row[]; lye: 'NaOH' | 'KOH'; superfat: number; purity: number; conc: number }
export interface Soap { oilTotal: number; pureLye: number; lyeWeigh: number; water: number; waterPctOil: number; superfat: number; ratio: number; pcts: number[]; fullLye: number; batch: number }

/** Lye for the oils: sum(oil x SAP), reduced by the superfat, divided by the lye's purity. Water follows from the lye concentration (lye / (lye + water)). */
export function soap(s: SoapIn): Soap | null {
  const rows = s.rows.filter((r) => Number.isFinite(r.grams) && r.grams > 0);
  if (!rows.length || !(s.superfat >= 0 && s.superfat < 100) || !(s.purity > 0 && s.purity <= 100) || !(s.conc > 0 && s.conc < 100)) return null;
  if (rows.some((r) => !(r[s.lye === 'NaOH' ? 'naoh' : 'koh'] > 0))) return null;
  const key = s.lye === 'NaOH' ? 'naoh' : 'koh';
  const oilTotal = rows.reduce((a, r) => a + r.grams, 0);
  const fullLye = rows.reduce((a, r) => a + r.grams * r[key], 0);
  const pureLye = fullLye * (1 - s.superfat / 100);
  const lyeWeigh = pureLye / (s.purity / 100);
  const water = lyeWeigh * (100 - s.conc) / s.conc;
  return { oilTotal, pureLye, lyeWeigh, water, waterPctOil: water / oilTotal * 100, superfat: s.superfat, ratio: water / lyeWeigh, pcts: s.rows.map((r) => (r.grams > 0 ? r.grams / oilTotal * 100 : 0)), fullLye, batch: oilTotal + lyeWeigh + water };
}
