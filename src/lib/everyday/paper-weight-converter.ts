// Paper weight: gsm (g/m2) to US pound basis weights and back. Pure maths, no DOM.
// A basis weight is the weight in pounds of 500 sheets cut to the type's basic sheet size (in inches).
export const G_PER_LB = 453.59237;
export const IN2_M2 = 0.00064516; // square inch in square metres
export type Basis = { id: string; name: string; w: number; h: number };
export const BASES: Basis[] = [
  { id: 'bond', name: 'Bond (US office paper)', w: 17, h: 22 },
  { id: 'text', name: 'Text / book / offset', w: 25, h: 38 },
  { id: 'cover', name: 'Cover', w: 20, h: 26 },
  { id: 'index', name: 'Index', w: 25.5, h: 30.5 },
  { id: 'bristol', name: 'Bristol', w: 22.5, h: 28.5 },
  { id: 'tag', name: 'Tag', w: 24, h: 36 },
];
export const base = (id: string) => BASES.find((b) => b.id === id);
/** Grams per square metre in one pound of that basis weight. */
export const gsmPerLb = (b: Basis) => G_PER_LB / (500 * b.w * b.h * IN2_M2);
export const gsmToLb = (gsm: number, b: Basis) => (gsm > 0 && Number.isFinite(gsm) ? gsm / gsmPerLb(b) : NaN);
export const lbToGsm = (lb: number, b: Basis) => (lb > 0 && Number.isFinite(lb) ? lb * gsmPerLb(b) : NaN);
/** Rough thickness in micrometres: office paper of 80 gsm is about 100 micrometres, so bulk is taken as 1.25 um per gsm. */
export const BULK = 1.25;
export const caliperUm = (gsm: number, bulk = BULK) => gsm * bulk;
export const caliperMm = (gsm: number, bulk = BULK) => caliperUm(gsm, bulk) / 1000;
export const caliperPt = (gsm: number, bulk = BULK) => caliperUm(gsm, bulk) / 25.4; // thousandths of an inch (points)
/** Weight of one sheet in grams for a sheet size in mm. */
export const sheetGrams = (gsm: number, wMm: number, hMm: number) => (gsm * wMm * hMm) / 1e6;
export const USES: { from: number; to: number; text: string }[] = [
  { from: 40, to: 69, text: 'Newsprint, flyers on thin stock, notepads, cheap photocopies' },
  { from: 70, to: 100, text: 'Everyday office printing and copying; 80 gsm (20 lb bond) is the common ream' },
  { from: 101, to: 139, text: 'Letterheads, brochures, double-sided prints that must not show through' },
  { from: 140, to: 199, text: 'Posters, menus, leaflets, light folders' },
  { from: 200, to: 299, text: 'Postcards, flyers that feel firm, report covers' },
  { from: 300, to: 400, text: 'Business cards, invitations, book covers, tags' },
  { from: 401, to: 600, text: 'Board: packaging, mounting, heavy cards' },
];
export const useFor = (gsm: number) => USES.find((u) => gsm >= u.from && gsm <= u.to)?.text ?? (gsm > 0 && gsm < 40 ? 'Tissue and very thin paper (bible paper, onion skin).' : gsm > 600 ? 'Thick board, beyond normal paper.' : '');
export const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
