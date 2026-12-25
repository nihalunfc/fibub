// Breast Cancer Risk Assessment Tool (the Gail model, as the US National Cancer Institute runs it at
// https://bcrisktool.cancer.gov/). Rates, log relative risks and attributable risks are the NCI's published
// constants (Gail et al. 1989 J Natl Cancer Inst 81:1879; Gail et al. 2007 JNCI 99:1782 for Black women (CARE);
// Banegas et al. 2017 JNCI 109 for Hispanic women; Matsuno et al. 2011 JNCI 103:951 for Asian and Pacific Islander
// women), as distributed with the NCI's BCRA R package. The code is fibub's own and was checked against that
// package's results (tests/sci-tools/breast-cancer-risk.mjs).

/** Race and ethnicity codes as the NCI tool numbers them. */
export const RACES: { id: number; name: string }[] = [
  { id: 1, name: 'White' },
  { id: 2, name: 'Black or African American' },
  { id: 3, name: 'Hispanic or Latina, born in the US' },
  { id: 5, name: 'Hispanic or Latina, born outside the US' },
  { id: 6, name: 'Chinese' },
  { id: 7, name: 'Japanese' },
  { id: 8, name: 'Filipino' },
  { id: 9, name: 'Native Hawaiian' },
  { id: 10, name: 'Other Pacific Islander' },
  { id: 11, name: 'Other Asian (including South Asian)' },
  { id: 4, name: 'American Indian, Alaska Native, other or unknown' },
];

// Per 5-year age band 20-24 ... 85-89: breast cancer incidence (lambda1) and death from other causes (lambda2).
const T = {
  White_lambda1: [1e-05, 7.6e-05, 0.000266, 0.000661, 0.001265, 0.001866, 0.002211, 0.002721, 0.003348, 0.003923, 0.004178, 0.004439, 0.004421, 0.004109],
  White_lambda1Avg: [1.22e-05, 7.41e-05, 0.0002297, 0.0005649, 0.0011645, 0.0019525, 0.0026154, 0.0030279, 0.0036757, 0.0042029, 0.0047308, 0.0049425, 0.0047976, 0.0040106],
  Black_lambda1: [2.696e-05, 0.00011295, 0.00031094, 0.00067639, 0.00119444, 0.00187394, 0.00241504, 0.00291112, 0.00310127, 0.0036656, 0.00393132, 0.00408951, 0.00396793, 0.00363712],
  Hspnc_lambda1: [1.66e-05, 7.41e-05, 0.000274, 0.0006099, 0.0012225, 0.0019027, 0.0023142, 0.0028357, 0.0031144, 0.0030794, 0.0033344, 0.0035082, 0.0025308, 0.0020414],
  FHspnc_lambda1: [1.02e-05, 5.31e-05, 0.0001578, 0.0003602, 0.0007617, 0.0011599, 0.0014111, 0.0017245, 0.0020619, 0.0023603, 0.0025575, 0.0028227, 0.0028295, 0.0025868],
  Chnes_lambda1: [4.059636e-06, 4.5944465e-05, 0.000188279352, 0.000492930493, 0.000913603501, 0.001471537353, 0.001421275482, 0.001970946494, 0.001674745804, 0.001821581075, 0.001834477198, 0.001919911972, 0.002233371071, 0.002247315779],
  Japns_lambda1: [1e-12, 9.9483924e-05, 0.000287041681, 0.000545285759, 0.001152211095, 0.001859245108, 0.002606291272, 0.003221751682, 0.004006961859, 0.003521715275, 0.003593038294, 0.003589303081, 0.003538507159, 0.002051572909],
  Filip_lambda1: [7.500161e-06, 8.1073945e-05, 0.000227492565, 0.000549786433, 0.001129400541, 0.001813873795, 0.002223665639, 0.002680309266, 0.00289121923, 0.002534421279, 0.002457159409, 0.00228661692, 0.001814802825, 0.00175087913],
  Hawai_lambda1: [4.5080582e-05, 9.8570724e-05, 0.00033997086, 0.000852591429, 0.001668562761, 0.002552703284, 0.003321774046, 0.005373001776, 0.005237808549, 0.005581732512, 0.005677419355, 0.006513409962, 0.003889457523, 0.002949061662],
  OtrPI_lambda1: [1e-12, 7.1525212e-05, 0.000288799028, 0.000602250698, 0.000755579402, 0.000766406354, 0.001893124938, 0.002365580107, 0.00284393307, 0.002920921732, 0.002330395655, 0.002036291235, 0.001482683983, 0.001012248203],
  OtrAs_lambda1: [1.2355409e-05, 5.9526456e-05, 0.000184320831, 0.000454677273, 0.000791265338, 0.001048462801, 0.001372467817, 0.001495473711, 0.001646746198, 0.001478363563, 0.001216010125, 0.0010676637, 0.001376104012, 0.000661576644],
  White_lambda2: [0.000493, 0.000531, 0.000625, 0.000825, 0.001307, 0.002181, 0.003655, 0.005852, 0.009439, 0.015028, 0.023839, 0.038832, 0.066828, 0.144908],
  White_lambda2Avg: [0.0004412, 0.0005254, 0.0006746, 0.0009092, 0.0012534, 0.001957, 0.0032984, 0.0054622, 0.0091035, 0.0141854, 0.0225935, 0.0361146, 0.0613626, 0.1420663],
  Black_lambda2: [0.00074354, 0.00101698, 0.00145937, 0.00215933, 0.00315077, 0.00448779, 0.00632281, 0.00963037, 0.01471818, 0.02116304, 0.03266035, 0.04564087, 0.06835185, 0.13271262],
  Hspnc_lambda2: [0.0003561, 0.0004038, 0.0005281, 0.0008875, 0.0013987, 0.0020769, 0.0030912, 0.004696, 0.007605, 0.0120555, 0.0193805, 0.0288386, 0.0429634, 0.0740349],
  FHspnc_lambda2: [0.0003129, 0.0002908, 0.0003515, 0.0004943, 0.0007807, 0.001284, 0.0020325, 0.0034533, 0.0058674, 0.0096888, 0.0154429, 0.0254675, 0.0448037, 0.1125678],
  Chnes_lambda2: [0.000210649076, 0.000192644865, 0.000244435215, 0.000317895949, 0.000473261994, 0.00080027138, 0.001217480226, 0.002099836508, 0.003436889186, 0.006097405623, 0.010664526765, 0.020148678452, 0.03799079659, 0.098333900733],
  Japns_lambda2: [0.000173593803, 0.000295805882, 0.000228322534, 0.000363242389, 0.000590633044, 0.001086079485, 0.001859999966, 0.003216600974, 0.004719402141, 0.008535331402, 0.012433511681, 0.020230197885, 0.037725498348, 0.106149118663],
  Filip_lambda2: [0.000229120979, 0.000262988494, 0.00031484409, 0.000394471908, 0.00064762261, 0.001170202327, 0.001809380379, 0.002614170568, 0.004483330681, 0.007393665092, 0.012233059675, 0.021127058106, 0.037936954809, 0.085138518334],
  Hawai_lambda2: [0.000563507269, 0.000369640217, 0.001019912579, 0.001234013911, 0.002098344078, 0.002982934175, 0.005402445702, 0.009591474245, 0.016315472607, 0.020152229069, 0.02735483871, 0.050446998723, 0.072262026612, 0.145844504021],
  OtrPI_lambda2: [0.000465500812, 0.00060046692, 0.000851057138, 0.001478265376, 0.001931486788, 0.003866623959, 0.004924932309, 0.008177071806, 0.00863820289, 0.018974658371, 0.029257567105, 0.038408980974, 0.052869579345, 0.074745721133],
  OtrAs_lambda2: [0.000212632332, 0.000242170741, 0.000301552711, 0.000369053354, 0.000543002943, 0.000893862331, 0.001515172239, 0.002574669551, 0.004324370426, 0.007419621918, 0.01325176513, 0.02229142749, 0.041746550635, 0.087485802065],};

const L1: Record<number, number[]> = { 1: T.White_lambda1, 2: T.Black_lambda1, 3: T.Hspnc_lambda1, 4: T.White_lambda1, 5: T.FHspnc_lambda1, 6: T.Chnes_lambda1, 7: T.Japns_lambda1, 8: T.Filip_lambda1, 9: T.Hawai_lambda1, 10: T.OtrPI_lambda1, 11: T.OtrAs_lambda1 };
const L2: Record<number, number[]> = { 1: T.White_lambda2, 2: T.Black_lambda2, 3: T.Hspnc_lambda2, 4: T.White_lambda2, 5: T.FHspnc_lambda2, 6: T.Chnes_lambda2, 7: T.Japns_lambda2, 8: T.Filip_lambda2, 9: T.Hawai_lambda2, 10: T.OtrPI_lambda2, 11: T.OtrAs_lambda2 };
// 1 - attributable risk, under 50 and 50 or over.
const ASIAN_AR = [0.47519806426735, 0.50316401683903];
const AR: Record<number, number[]> = { 1: [0.5788413, 0.5788413], 2: [0.7294988, 0.74397137], 3: [0.749294788397, 0.778215491668], 4: [0.5788413, 0.5788413], 5: [0.428864989813, 0.450352338746] };
// Log relative risks: biopsies, age at first period, age at first birth, relatives, biopsies x age 50+, first birth x relatives.
const ASIAN_B = [0.55263612260619, 0.07499257592975, 0.27638268294593, 0.79185633720481, 0, 0];
const WHITE_B = [0.5292641686, 0.0940103059, 0.2186262218, 0.9583027845, -0.288042483, -0.1908113865];
const BETA: Record<number, number[]> = { 1: WHITE_B, 2: [0.1822121131, 0.2672530336, 0, 0.4757242578, -0.1119411682, 0], 3: [0.0970783641, 0, 0.2318368334, 0.166685441, 0, 0], 4: WHITE_B, 5: [0.4798624017, 0.2593922322, 0.4669246218, 0.9076679727, 0, 0] };
const beta = (r: number) => BETA[r] ?? ASIAN_B;
const ar = (r: number) => AR[r] ?? ASIAN_AR;

/**
 * Inputs as the NCI tool asks them. Unknown answers: biopsies, menarche and first birth use 99; hyperplasia 99.
 * firstBirth 98 = no live births. hyperplasia: 0 no, 1 yes, 99 unknown (only asked when biopsies > 0).
 */
export type GailInput = { age: number; to: number; race: number; biopsies: number; hyperplasia: 0 | 1 | 99; menarche: number; firstBirth: number; relatives: number };
export type Coded = { nb: number; am: number; af: number; nr: number; rHyp: number };

/** Recode the answers into the model's categories, with the same rules and checks as the NCI code. */
export function recode(d: GailInput): Coded | string {
  const { age, to, race } = d;
  if (!RACES.some((r) => r.id === race)) return 'Choose a race or ethnicity.';
  if (!(age >= 20 && age < 90) || !(to > age && to <= 90)) return 'Age must be from 20 to 89 and the end age after it, up to 90.';
  const B = d.biopsies, H = d.hyperplasia;
  if ((B === 0 || B === 99) && H !== 99) return 'Atypical hyperplasia can only be answered when there was a biopsy.';
  let nb = B === 0 || B === 99 ? 0 : B === 1 ? 1 : B >= 2 ? 2 : NaN;
  if (!Number.isFinite(nb)) return 'Number of biopsies must be 0 or more.';
  let am = NaN; const M = d.menarche;
  if ((M >= 14 && M <= age) || M === 99) am = 0; else if (M >= 12 && M < 14) am = 1; else if (M > 0 && M < 12) am = 2;
  if (M > age && M !== 99) return 'Age at first period cannot be after current age.';
  if (!Number.isFinite(am)) return 'Give the age at first period.';
  let af = NaN; const F = d.firstBirth;
  if (F < 20 || F === 99) af = 0; else if (F >= 20 && F < 25) af = 1; else if ((F >= 25 && F < 30) || F === 98) af = 2; else if (F >= 30 && F < 98) af = 3;
  if (F < M && M !== 99) return 'Age at first birth cannot be before the first period.';
  if (F > age && F < 98) return 'Age at first birth cannot be after current age.';
  if (!Number.isFinite(af)) return 'Give the age at first birth.';
  const R = d.relatives;
  let nr = R === 0 || R === 99 ? 0 : R === 1 ? 1 : R >= 2 ? 2 : NaN;
  if (!Number.isFinite(nr)) return 'Number of relatives must be 0 or more.';
  const rHyp = nb === 0 ? 1 : H === 0 ? 0.93 : H === 1 ? 1.82 : 1;
  // Model-specific groupings.
  if (race === 2) { af = 0; if (am === 2) am = 1; }
  if (race === 3 || race === 5) { if (nb === 2) nb = 1; if (af === 2 && F !== 98) af = 1; if (af === 3) af = 2; if (nr === 2) nr = 1; }
  if (race === 3) am = 0;
  if (race >= 6 && race <= 11 && nr === 2) nr = 1;
  return { nb, am, af, nr, rHyp };
}

/** Relative risk under 50 and at 50 or over. */
export function relativeRisk(race: number, c: Coded): [number, number] {
  const b = beta(race);
  const lp1 = c.nb * b[0] + c.am * b[1] + c.af * b[2] + c.nr * b[3] + c.af * c.nr * b[5] + Math.log(c.rHyp);
  return [Math.exp(lp1), Math.exp(lp1 + c.nb * b[4])];
}

/** Absolute risk (0-1) of invasive breast cancer from age to `to`, allowing for death from other causes. */
export function absoluteRisk(d: GailInput, average = false): number {
  const c = recode(d);
  if (typeof c === 'string') return NaN;
  const [rr1, rr2] = relativeRisk(d.race, c), a = ar(d.race);
  const white = d.race === 1 || d.race === 4;
  const l1band = average && white ? T.White_lambda1Avg : L1[d.race], l2band = average && white ? T.White_lambda2Avg : L2[d.race];
  // One value per year of age from 20 to 89.
  const at = (band: number[], i: number) => band[Math.floor(i / 5)];
  const k = (i: number) => (average ? 1 : i < 30 ? a[0] * rr1 : a[1] * rr2);
  const t1 = d.age, t2 = d.to;
  const start = Math.floor(t1) - 20, n = Math.ceil(t2) - Math.floor(t1);
  let risk = 0, cum = 0;
  for (let j = 0; j < n; j++) {
    const i = start + j;
    let len = 1;
    if (n === 1) len = t2 - t1;
    else if (j === 0) len = 1 - (t1 - Math.floor(t1));
    else if (j === n - 1) len = t2 > Math.floor(t2) ? t2 - Math.floor(t2) : 1;
    const h1 = at(l1band, i) * k(i), lam = h1 + at(l2band, i);
    risk += (h1 / lam) * Math.exp(-cum) * (1 - Math.exp(-lam * len));
    cum += lam * len;
  }
  return risk;
}

export type GailResult = { five: number; fiveAvg: number; life: number; lifeAvg: number; rr: [number, number]; coded: Coded };
/** 5-year and lifetime (to 90) risk for the woman and for an average woman of the same age and group. */
export function gail(d: Omit<GailInput, 'to'>): GailResult | string {
  const five = { ...d, to: Math.min(90, d.age + 5) }, life = { ...d, to: 90 };
  const c = recode(five);
  if (typeof c === 'string') return c;
  return { five: absoluteRisk(five), fiveAvg: absoluteRisk(five, true), life: absoluteRisk(life), lifeAvg: absoluteRisk(life, true), rr: relativeRisk(d.race, c), coded: c };
}
