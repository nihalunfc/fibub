// Breast cancer scores and classifications from published rules. Plain maths, no DOM.
// Sources: Haybittle et al. 1982 (Br J Cancer 45:361) and Galea et al. 1992 for the Nottingham Prognostic Index;
// Dowsett et al. 2018 (J Clin Oncol 36:1941) for CTS5; AJCC Cancer Staging Manual, 8th edition (2017), breast
// chapter, anatomic stage groups; Wolff et al. 2018 and 2023 ASCO/CAP HER2 guideline; Allison et al. 2020 ASCO/CAP
// ER/PR guideline; Goldhirsch et al. 2013 (St Gallen, Ann Oncol 24:2206) for the surrogate subtypes; Elston and
// Ellis 1991 (Histopathology 19:403) for the Nottingham grade.

// ---------- Nottingham Prognostic Index ----------
export type NpiGroup = { id: string; name: string; lo: number; hi: number };
/** Five groups as used by the Nottingham group (Blamey et al. 1996; Rakha et al. 2010). */
export const NPI_GROUPS: NpiGroup[] = [
  { id: 'EPG', name: 'Excellent', lo: -Infinity, hi: 2.4 },
  { id: 'GPG', name: 'Good', lo: 2.4, hi: 3.4 },
  { id: 'MPG1', name: 'Moderate I', lo: 3.4, hi: 4.4 },
  { id: 'MPG2', name: 'Moderate II', lo: 4.4, hi: 5.4 },
  { id: 'PPG', name: 'Poor', lo: 5.4, hi: Infinity },
];
export const nodeScore = (positive: number) => (positive <= 0 ? 1 : positive <= 3 ? 2 : 3);
/** NPI = 0.2 x invasive size (cm) + grade (1-3) + node score (1: none, 2: 1-3, 3: 4 or more). */
export function npi(sizeMm: number, grade: number, positiveNodes: number) {
  const n = nodeScore(positiveNodes), score = 0.2 * (sizeMm / 10) + grade + n;
  const r = Math.round(score * 1000) / 1000;
  const group = NPI_GROUPS.find((g) => r > g.lo && r <= g.hi)!;
  return { score, nodeScore: n, group };
}

// ---------- CTS5 ----------
export const nodeGroupCts5 = (positive: number) => (positive <= 0 ? 0 : positive === 1 ? 1 : positive <= 3 ? 2 : positive <= 9 ? 3 : 4);
/**
 * Baseline for turning CTS5 into a 5-10 year distant recurrence risk: risk = 1 - B^exp(CTS5). Dowsett et al. give the
 * method but not B; 0.99777 reproduces every anchor in the paper (the 3.13 and 3.86 cut-offs at 5 % and 10 %, and
 * the worked example of 2.61 at 3 %) to within 0.2 percentage points.
 */
export const CTS5_BASE = 0.99777;
/** Dowsett et al. capped tumour size at 30 mm, where risk levelled off; without the cap the quadratic size term turns
 * down above 46.5 mm and would score a very large tumour lower than a small one. */
export const CTS5_SIZE_CAP = 30;
export function cts5(age: number, sizeMm: number, grade: number, positiveNodes: number) {
  const nodes = nodeGroupCts5(positiveNodes), size = Math.min(sizeMm, CTS5_SIZE_CAP);
  const score = 0.438 * nodes + 0.988 * (0.093 * size - 0.001 * size * size + 0.375 * grade + 0.017 * age);
  const risk = 1 - CTS5_BASE ** Math.exp(score);
  const group = score < 3.13 ? 'low' : score <= 3.86 ? 'intermediate' : 'high';
  return { score, risk, group, nodes, capped: sizeMm > CTS5_SIZE_CAP };
}

// ---------- Nottingham grade ----------
export function nottinghamGrade(tubules: number, pleomorphism: number, mitoses: number) {
  const s = tubules + pleomorphism + mitoses;
  return { score: s, grade: s <= 5 ? 1 : s <= 7 ? 2 : 3 };
}

// ---------- Allred score ----------
/** Proportion score 0-5 from the % of cells staining; total = proportion + intensity (0-3). */
export const allredProportion = (pct: number) => (pct <= 0 ? 0 : pct < 1 ? 1 : pct <= 10 ? 2 : pct <= 33 ? 3 : pct <= 66 ? 4 : 5);

// ---------- Hormone receptors ----------
export type Receptor = 'positive' | 'low' | 'negative';
/** ER: 1-10 % is "ER low positive" (ASCO/CAP 2020). PR has no low category. */
export const erStatus = (pct: number): Receptor => (pct < 1 ? 'negative' : pct <= 10 ? 'low' : 'positive');
export const prStatus = (pct: number): Receptor => (pct < 1 ? 'negative' : 'positive');

// ---------- HER2 ----------
export type Ihc = '0' | 'ultralow' | '1+' | '2+' | '3+';
export type Her2 = { status: 'positive' | 'negative' | 'equivocal'; low: 'HER2-low' | 'HER2-ultralow' | 'HER2-0' | ''; ishGroup?: number; why: string };
/** ISH groups 1-5 of the 2018 ASCO/CAP update, from the HER2/CEP17 ratio and the mean HER2 copies per cell. */
export function ishGroup(ratio: number, copies: number) {
  if (ratio >= 2) return copies >= 4 ? 1 : 2;
  return copies >= 6 ? 3 : copies >= 4 ? 4 : 5;
}
/** HER2 status from IHC, with an ISH result when there is one (ASCO/CAP 2018, with the 2023 note on HER2-low). */
export function her2(ihc: Ihc, ish?: { ratio: number; copies: number }): Her2 {
  if (ihc === '3+') return { status: 'positive', low: '', why: 'IHC 3+: strong complete staining in more than 10 % of cells.' };
  if (!ish) {
    if (ihc === '2+') return { status: 'equivocal', low: '', why: 'IHC 2+ is equivocal: an ISH test (FISH or similar) decides.' };
    if (ihc === '1+') return { status: 'negative', low: 'HER2-low', why: 'IHC 1+: HER2-negative, and in the HER2-low group.' };
    if (ihc === 'ultralow') return { status: 'negative', low: 'HER2-ultralow', why: 'IHC 0 with faint, barely seen staining in up to 10 % of cells: HER2-negative, called HER2-ultralow.' };
    return { status: 'negative', low: 'HER2-0', why: 'IHC 0 with no staining: HER2-negative (HER2-0).' };
  }
  const g = ishGroup(ish.ratio, ish.copies);
  const neg = (why: string): Her2 => ({ status: 'negative', low: ihc === '1+' || ihc === '2+' ? 'HER2-low' : ihc === 'ultralow' ? 'HER2-ultralow' : 'HER2-0', ishGroup: g, why });
  if (g === 1) return { status: 'positive', low: '', ishGroup: g, why: 'ISH group 1: ratio 2.0 or more and 4 or more copies per cell, so HER2-positive.' };
  if (g === 5) return neg('ISH group 5: ratio under 2.0 and fewer than 4 copies per cell, so HER2-negative.');
  // Groups 2-4 are read together with IHC.
  if (g === 3) return ihc === '2+' ? { status: 'positive', low: '', ishGroup: g, why: 'ISH group 3 with IHC 2+: positive if the recount in the IHC-marked area agrees (ASCO/CAP 2018).' } : neg('ISH group 3 with IHC 0 or 1+: HER2-negative (ASCO/CAP 2018).');
  if (g === 2) return ihc === '2+' ? neg('ISH group 2 with IHC 2+: HER2-negative after the recount the guideline asks for, with a comment.') : neg('ISH group 2 with IHC 0 or 1+: HER2-negative, with a comment.');
  return neg('ISH group 4: HER2-negative, with a comment that the evidence is limited.');
}

// ---------- Surrogate subtype ----------
export type Subtype = { id: string; name: string; plain: string };
/**
 * St Gallen 2013 surrogate definitions: Luminal A-like needs ER+, HER2-, PR 20 % or more and low Ki-67; the Ki-67
 * cut-off varies by lab (St Gallen gave 20 %; the International Ki67 Working Group calls 5 % or less low and 30 %
 * or more high).
 */
export function subtype(er: number, pr: number, h2: Her2['status'], ki67: number | null, kiCut = 20): Subtype {
  const erPos = er >= 1, prPos = pr >= 1;
  if (h2 === 'equivocal') return { id: 'pending', name: 'Waiting for the HER2 ISH result', plain: 'HER2 is equivocal (IHC 2+). The subtype depends on the ISH test.' };
  if (h2 === 'positive') return erPos || prPos
    ? { id: 'lumb-her2', name: 'Luminal B-like (HER2-positive)', plain: 'Hormone receptor positive and HER2-positive. Usually treated with HER2-targeted drugs, chemotherapy and hormone therapy.' }
    : { id: 'her2', name: 'HER2-positive (non-luminal)', plain: 'HER2-positive with no hormone receptors. Usually treated with HER2-targeted drugs and chemotherapy.' };
  if (!erPos && !prPos) return { id: 'tn', name: 'Triple negative', plain: 'No oestrogen or progesterone receptors and HER2-negative. Hormone therapy and HER2 drugs do not apply; chemotherapy and, in some cases, immunotherapy are used.' };
  if (er >= 1 && er <= 10) return { id: 'erlow', name: 'ER-low positive, HER2-negative', plain: 'Only 1 to 10 % of cells have oestrogen receptors. These tumours often behave more like triple negative ones; ask how this changes the plan.' };
  if (!erPos && prPos) return { id: 'pr-only', name: 'PR-positive, ER-negative, HER2-negative', plain: 'Rare. Some labs repeat the test; treatment is discussed case by case.' };
  if (ki67 === null) return { id: 'luminal', name: 'Luminal (HER2-negative), A or B not decided', plain: 'Hormone receptor positive and HER2-negative. Ki-67 (or a gene test) is needed to split Luminal A-like from B-like.' };
  if (pr >= 20 && ki67 < kiCut) return { id: 'luma', name: 'Luminal A-like', plain: 'Hormone receptor positive, HER2-negative, growing slowly. Hormone therapy is the main treatment; chemotherapy is often not needed.' };
  return { id: 'lumb', name: 'Luminal B-like (HER2-negative)', plain: 'Hormone receptor positive and HER2-negative, but faster growing or with fewer progesterone receptors. Hormone therapy, sometimes with chemotherapy.' };
}

// ---------- AJCC 8th edition anatomic stage ----------
export type TCat = 'Tis' | 'T0' | 'T1mi' | 'T1a' | 'T1b' | 'T1c' | 'T2' | 'T3' | 'T4a' | 'T4b' | 'T4c' | 'T4d';
export type NCat = 'N0' | 'N0(i+)' | 'N1mi' | 'N1' | 'N2' | 'N3';
/** T from the invasive size in mm and what the tumour reaches. */
export function tCategory(sizeMm: number, opts: { insitu?: boolean; chestWall?: boolean; skin?: boolean; inflammatory?: boolean } = {}): TCat {
  if (opts.inflammatory) return 'T4d';
  if (opts.chestWall && opts.skin) return 'T4c';
  if (opts.chestWall) return 'T4a';
  if (opts.skin) return 'T4b';
  if (opts.insitu && !(sizeMm > 0)) return 'Tis';
  if (!(sizeMm > 0)) return 'T0';
  // AJCC rounds to the nearest whole mm, except that anything from 1.0 up to 1.5 mm rounds to 2 mm so it is not T1mi.
  const s = sizeMm > 1 && sizeMm < 2 ? 2 : sizeMm <= 1 ? sizeMm : Math.round(sizeMm);
  return s <= 1 ? 'T1mi' : s <= 5 ? 'T1a' : s <= 10 ? 'T1b' : s <= 20 ? 'T1c' : s <= 50 ? 'T2' : 'T3';
}
export type NodeInput = { axillary: number; largestMm: number; internalMammary: 'none' | 'sentinel' | 'clinical'; infraclavicular: boolean; supraclavicular: boolean };
/** Pathological N (pN) from the number of positive axillary nodes, the largest deposit and other node groups. */
export function pnCategory(n: NodeInput): { cat: NCat; sub: string } {
  const ax = n.axillary;
  if (n.supraclavicular) return { cat: 'N3', sub: 'pN3c' };
  // The largest deposit decides the size class when it is given (0 or blank = not given, counted as a macrometastasis).
  // Isolated tumour cells (0.2 mm or less) do not make a node positive: pN0(i+). If no deposit is over 2 mm, the nodes
  // hold only micrometastases: pN1mi, however many there are (AJCC 8th edition).
  const other = n.internalMammary !== 'none' || n.infraclavicular;
  if (!other && n.largestMm > 0 && n.largestMm <= 0.2) return { cat: 'N0(i+)', sub: 'pN0(i+)' };
  if (!other && ax >= 1 && n.largestMm > 0.2 && n.largestMm <= 2) return { cat: 'N1mi', sub: 'pN1mi' };
  if (ax >= 10 || n.infraclavicular) return { cat: 'N3', sub: 'pN3a' };
  if (n.internalMammary !== 'none' && ax >= 1 && (n.internalMammary === 'clinical' || ax >= 4)) return { cat: 'N3', sub: 'pN3b' };
  if (ax >= 4) return { cat: 'N2', sub: 'pN2a' };
  if (n.internalMammary === 'clinical') return { cat: 'N2', sub: 'pN2b' };
  if (ax === 0 && n.internalMammary === 'none') return { cat: 'N0', sub: 'pN0' };
  if (n.internalMammary === 'sentinel') return { cat: 'N1', sub: ax >= 1 ? 'pN1c' : 'pN1b' };
  return { cat: 'N1', sub: 'pN1a' };
}
export const CLINICAL_N: { id: string; cat: NCat; text: string }[] = [
  { id: 'cN0', cat: 'N0', text: 'No spread to nearby lymph nodes found' },
  { id: 'cN1', cat: 'N1', text: 'Movable nodes in the armpit on the same side (level I or II)' },
  { id: 'cN2a', cat: 'N2', text: 'Armpit nodes fixed to each other or to other structures' },
  { id: 'cN2b', cat: 'N2', text: 'Internal mammary nodes only, with no armpit nodes' },
  { id: 'cN3a', cat: 'N3', text: 'Nodes below the collarbone (infraclavicular, level III)' },
  { id: 'cN3b', cat: 'N3', text: 'Internal mammary and armpit nodes together' },
  { id: 'cN3c', cat: 'N3', text: 'Nodes above the collarbone (supraclavicular)' },
];
/** Anatomic stage group (AJCC 8th edition, Table "Anatomic Stage Groups"). */
export function anatomicStage(t: TCat, n: NCat, m1: boolean): string {
  if (m1) return 'IV';
  const N = n === 'N0(i+)' ? 'N0' : n;
  if (N === 'N3') return 'IIIC';
  if (t.startsWith('T4')) return 'IIIB';
  // In situ disease with node spread is staged as T0 (the invasive part was not found).
  const T = t === 'Tis' ? (N === 'N0' ? 'Tis' : 'T0') : t === 'T0' ? 'T0' : t.startsWith('T1') ? 'T1' : t;
  if (T === 'Tis') return '0';
  if (N === 'N2') return 'IIIA';
  if (T === 'T3') return N === 'N0' ? 'IIB' : 'IIIA';
  if (T === 'T2') return N === 'N0' ? 'IIA' : 'IIB';
  // T0 or T1
  if (N === 'N0') return T === 'T0' ? 'no tumour found' : 'IA';
  if (N === 'N1mi') return 'IB';
  return 'IIA';
}
export const STAGE_TEXT: Record<string, string> = {
  '0': 'Non-invasive (in situ) cancer: the cells have not grown through the wall of the duct.',
  IA: 'Small invasive tumour (2 cm or less) with no spread to lymph nodes.',
  IB: 'Small tumour (or none found in the breast) with only tiny clusters of cancer cells (micrometastases) in lymph nodes.',
  IIA: 'Either a tumour up to 2 cm with spread to 1 to 3 armpit nodes, or a tumour of 2 to 5 cm with no node spread.',
  IIB: 'A tumour of 2 to 5 cm with spread to 1 to 3 armpit nodes, or a tumour over 5 cm with no node spread.',
  IIIA: 'Locally advanced: spread to 4 to 9 armpit nodes, or a large tumour with some node spread.',
  IIIB: 'Locally advanced: the tumour has reached the chest wall or skin, or is inflammatory.',
  IIIC: 'Locally advanced: spread to 10 or more armpit nodes, or to nodes near the collarbone.',
  IV: 'Metastatic: spread to distant organs such as bone, liver, lung or brain.',
};
