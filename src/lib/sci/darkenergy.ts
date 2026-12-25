// Dark energy models for the Cosmology calculator: every well-known way of writing the equation of state
// w = p/(rho c^2), kept side by side so the history of the idea stays visible, from Einstein's constant to
// the evolving fits of the 2020s. Each model gives w(a) and ln(rho_DE(a)/rho_DE0), the closed-form
// integral of 3(1 + w)/a from a to 1 (checked against a numerical integral in tests/sci-tools/cosmology-calculator.mjs).
// Parameter values of measured fits are the published best fits (two numbers each), with their sources.

/** A chosen model and its parameter values, in the order the model lists them. */
export type DE = { model: string; p: number[] };
type Bg = { Om: number; OL: number; Or: number };

export type DEParam = { label: string; def: number; min: number; max: number; help: string };
export type DEModel = {
  id: string; name: string; short: string; formula: string;
  /** 'model' is a way of writing w(z); 'fit' is a measured best fit of one of those models. */
  kind: 'model' | 'fit';
  year: number; by: string; history: string; cites: string[];
  params: DEParam[];
  /** Which model's maths a fit uses. */
  uses?: string;
  flatOnly?: boolean;
  /** Equation of state at scale factor a (null where it is worked out from the density). */
  w?: (a: number, p: number[]) => number;
  lnf: (a: number, p: number[], bg: Bg) => number;
};

const W0 = (def: number, help = 'w today (z = 0). −1 is a cosmological constant.'): DEParam => ({ label: 'w0', def, min: -3, max: 1, help });
const WA = (label: string, def: number, help: string): DEParam => ({ label, def, min: -5, max: 5, help });
const ln = Math.log;

const cpl = {
  w: (a: number, [w0, wa]: number[]) => w0 + wa * (1 - a),
  lnf: (a: number, [w0, wa]: number[]) => -3 * (1 + w0 + wa) * ln(a) - 3 * wa * (1 - a),
};
const CPL_PARAMS = (w0: number, wa: number): DEParam[] => [W0(w0), WA('wa', wa, 'How much w changes between today and the early universe: w → w0 + wa at high z.')];

/** Doran & Robbers (2006) early dark energy: Omega_DE(a) directly, flat, with matter = Om + Or so it is exact today. */
function edeOmega(a: number, [w0, Oe]: number[], bg: Bg) {
  const Od0 = bg.OL, Om0 = bg.Om + bg.Or, t = 1 - a ** (-3 * w0);
  return (Od0 - Oe * t) / (Od0 + Om0 * a ** (3 * w0)) + Oe * t;
}

export const DE_MODELS: DEModel[] = [
  {
    id: 'lcdm', name: 'Cosmological constant (ΛCDM)', short: 'ΛCDM', formula: 'w = −1', kind: 'model', year: 1917, by: 'Albert Einstein; revived by the supernova teams in 1998',
    history: 'Einstein added Λ to general relativity in 1917 to hold the universe still, and dropped it once Hubble showed galaxies receding. In 1998 two supernova teams (High-z, led by Riess and Schmidt, and the Supernova Cosmology Project, led by Perlmutter) found distant type Ia supernovae fainter than a slowing universe allows, and Λ came back as dark energy with a density that never changes. It is still the standard model.',
    cites: ['Einstein (1917), Sitzungsberichte der Preussischen Akademie der Wissenschaften, 142.', 'Riess et al. (1998), AJ 116, 1009.', 'Perlmutter et al. (1999), ApJ 517, 565.'],
    params: [], w: () => -1, lnf: () => 0,
  },
  {
    id: 'wcdm', name: 'Constant w (wCDM)', short: 'wCDM', formula: 'w = constant', kind: 'model', year: 1997, by: 'Michael Turner and Martin White',
    history: 'Before the supernova result, Turner and White asked what a "smooth component" with any fixed ratio of pressure to density would do to structure and distances. One number, w, became the first test of whether dark energy is exactly Λ (w = −1), a slowly rolling field (w > −1, "quintessence", named by Caldwell, Dave and Steinhardt in 1998) or "phantom" energy (w < −1, Caldwell 2002).',
    cites: ['Turner & White (1997), Phys. Rev. D 56, R4439.', 'Caldwell, Dave & Steinhardt (1998), Phys. Rev. Lett. 80, 1582.', 'Caldwell (2002), Phys. Lett. B 545, 23.'],
    params: [W0(-0.9, 'The equation of state at every redshift.')],
    w: (_a, [w]) => w, lnf: (a, [w]) => -3 * (1 + w) * ln(a),
  },
  {
    id: 'log', name: 'Logarithmic w(z) (Efstathiou)', short: 'Efstathiou', formula: 'w = w0 + w1 ln(1 + z)', kind: 'model', year: 1999, by: 'George Efstathiou',
    history: 'With the first supernova samples and CMB anisotropies in hand, Efstathiou let w drift with the logarithm of 1 + z, one of the first attempts to ask whether dark energy changes with time. It grows without limit at high redshift, so it is meant for the late universe.',
    cites: ['Efstathiou (1999), MNRAS 310, 842.'],
    params: [W0(-0.9), WA('w1', 0.1, 'Change in w per unit of ln(1 + z).')],
    w: (a, [w0, w1]) => w0 - w1 * ln(a), lnf: (a, [w0, w1]) => -3 * (1 + w0) * ln(a) + 1.5 * w1 * ln(a) ** 2,
  },
  {
    id: 'linear', name: 'Linear in redshift', short: 'Linear z', formula: 'w = w0 + w1 z', kind: 'model', year: 1999, by: 'Asantha Cooray and Dragan Huterer',
    history: 'Cooray and Huterer used the simplest Taylor step, w changing in proportion to z, to forecast what gravitational lensing and supernovae could say about a changing w. It blows up at high redshift (w grows with z without end), which is one reason the CPL form replaced it.',
    cites: ['Cooray & Huterer (1999), ApJ 513, L95.', 'Weller & Albrecht (2002), Phys. Rev. D 65, 103512.'],
    params: [W0(-0.9), WA('w1', 0.1, 'Change in w per unit redshift.')],
    w: (a, [w0, w1]) => w0 + w1 * (1 / a - 1), lnf: (a, [w0, w1]) => -3 * (1 + w0 - w1) * ln(a) + 3 * w1 * (1 / a - 1),
  },
  {
    id: 'cpl', name: 'CPL (w0, wa)', short: 'CPL', formula: 'w = w0 + wa (1 − a) = w0 + wa z/(1 + z)', kind: 'model', year: 2001, by: 'Michel Chevallier and David Polarski; Eric Linder (2003)',
    history: 'Chevallier and Polarski, then Linder, wrote w as a straight line in the scale factor: w0 today, w0 + wa in the early universe, so it stays finite at every redshift. The Dark Energy Task Force adopted it in 2006 for its figure of merit, and it is the form DESI, DES and Euclid report today.',
    cites: ['Chevallier & Polarski (2001), Int. J. Mod. Phys. D 10, 213.', 'Linder (2003), Phys. Rev. Lett. 90, 091301.', 'Albrecht et al. (2006), Report of the Dark Energy Task Force, arXiv:astro-ph/0609591.'],
    params: CPL_PARAMS(-0.9, -0.3), ...cpl,
  },
  {
    id: 'jbp', name: 'Jassal–Bagla–Padmanabhan (JBP)', short: 'JBP', formula: 'w = w0 + wa z/(1 + z)²', kind: 'model', year: 2005, by: 'H. K. Jassal, J. S. Bagla and T. Padmanabhan',
    history: 'Working at the Harish-Chandra Research Institute and IUCAA, Jassal, Bagla and Padmanabhan noticed that supernova data and the CMB pull on w at different redshifts. Their form lets w change at intermediate redshift but return to w0 at early times, so dark energy is the same today and at the CMB.',
    cites: ['Jassal, Bagla & Padmanabhan (2005), MNRAS 356, L11.'],
    params: [W0(-0.9), WA('wa', -0.3, 'Size of the bump in w; it peaks at z = 1 and fades at high z.')],
    w: (a, [w0, wa]) => w0 + wa * a * (1 - a), lnf: (a, [w0, wa]) => -3 * (1 + w0) * ln(a) + 1.5 * wa * (1 - a) ** 2,
  },
  {
    id: 'ede', name: 'Early dark energy (Doran–Robbers)', short: 'Early DE', formula: 'Ω_DE(a) → Ωe at early times', kind: 'model', year: 2006, by: 'Michael Doran and Georg Robbers', flatOnly: true,
    history: 'Doran and Robbers asked whether dark energy could have been a small, steady fraction Ωe of everything even in the early universe, as some scalar-field ("tracker") models predict. Their form sets the dark energy fraction directly; the CMB and early galaxies then limit Ωe to a few per cent. (The "early dark energy" proposed after 2019 to ease the Hubble tension is a different, short-lived burst near z ≈ 3,500.)',
    cites: ['Doran & Robbers (2006), JCAP 06, 026 (arXiv:astro-ph/0601544).'],
    params: [W0(-1, 'w today, before the early fraction takes over.'), { label: 'Ωe', def: 0.02, min: 0, max: 0.2, help: 'The dark energy fraction in the early universe.' }],
    lnf: (a, p, bg) => { const O = edeOmega(a, p, bg); return ln(O / (1 - O)) + ln((bg.Om * a ** -3 + bg.Or * a ** -4) / bg.OL); },
  },
  {
    id: 'ba', name: 'Barboza–Alcaniz (BA)', short: 'BA', formula: 'w = w0 + wa z(1 + z)/(1 + z²)', kind: 'model', year: 2008, by: 'E. M. Barboza Jr. and J. S. Alcaniz',
    history: 'Barboza and Alcaniz in Brazil wanted a w that stays finite in the far future (z → −1) as well as the past, which CPL does not. Their form matches CPL at low z and tends to w0 + wa at high z.',
    cites: ['Barboza & Alcaniz (2008), Phys. Lett. B 666, 415.'],
    params: [W0(-0.9), WA('wa', -0.3, 'w → w0 + wa at high redshift.')],
    w: (a, [w0, wa]) => { const z = 1 / a - 1; return w0 + (wa * z * (1 + z)) / (1 + z * z); },
    lnf: (a, [w0, wa]) => { const z = 1 / a - 1; return -3 * (1 + w0) * ln(a) + 1.5 * wa * ln(1 + z * z); },
  },
  {
    id: 'planck18-w', name: 'Planck 2018 + SNe + BAO, constant w', short: 'Planck 2018 w', formula: 'w = −1.03', kind: 'fit', uses: 'wcdm', year: 2018, by: 'Planck Collaboration',
    history: 'The Planck satellite\'s final results, combined with supernovae and BAO, measured a constant w of −1.03 ± 0.03: Einstein\'s Λ to within a few per cent.',
    cites: ['Planck Collaboration (2020), A&A 641, A6, abstract.'],
    params: [W0(-1.03, 'The best-fit constant w.')], w: (_a, [w]) => w, lnf: (a, [w]) => -3 * (1 + w) * ln(a),
  },
  ...([
    ['desi2-cmb', 'DESI DR2 BAO + CMB', -0.42, -1.75, 'With the microwave background alone, DESI\'s second data release prefers an evolving w at 3.1σ.'],
    ['desi2-pp', 'DESI DR2 + CMB + Pantheon+', -0.838, -0.62, 'Adding the Pantheon+ supernovae.'],
    ['desi2-u3', 'DESI DR2 + CMB + Union3', -0.667, -1.09, 'Adding the Union3 supernovae.'],
    ['desi2-y5', 'DESI DR2 + CMB + DES-SN5YR', -0.752, -0.86, 'Adding the Dark Energy Survey five-year supernovae, the combination with the strongest preference.'],
  ] as const).map(([id, name, w0, wa, extra]): DEModel => ({
    id, name, short: name.replace('DESI DR2 BAO + CMB', 'DESI DR2 + CMB').replace(' + CMB + ', ' + '), formula: `w0 = ${w0}, wa = ${wa}`, kind: 'fit', uses: 'cpl', year: 2025, by: 'DESI Collaboration',
    history: `The Dark Energy Spectroscopic Instrument measured baryon acoustic oscillations in more than 14 million galaxies and quasars. Its 2024 first release hinted that dark energy is weakening (w0 > −1, wa < 0); the 2025 second release strengthened the hint to 2.8σ to 4.2σ depending on the supernova sample: interesting, not yet a discovery. ${extra} The fit also has its own H0 and Ωm; here they follow your values above.`,
    cites: ['DESI Collaboration (2025), Phys. Rev. D 112, 083515 (arXiv:2503.14738), CPL best fit.', 'DESI Collaboration (2025), JCAP 02, 021 (arXiv:2404.03002), the 2024 hint.'],
    params: CPL_PARAMS(w0, wa), ...cpl,
  })),
];

export const DE_BY_ID: Record<string, DEModel> = Object.fromEntries(DE_MODELS.map((m) => [m.id, m]));

/** ln(rho_DE(a)/rho_DE0) for the background's model (0 for a cosmological constant). */
export function deLnF(bg: Bg & { de?: DE }, a: number) {
  if (!bg.de) return 0;
  const m = DE_BY_ID[bg.de.model];
  if (!m) throw new Error(`Unknown dark energy model ${bg.de.model}`);
  return m.lnf(a, bg.de.p, bg);
}

/** Equation of state w at redshift z; from the density slope, w = −1 − (1/3) d ln rho / d ln a, where the model has no closed form. */
export function wAt(bg: Bg & { de?: DE }, z: number) {
  if (!bg.de) return -1;
  const m = DE_BY_ID[bg.de.model], a = 1 / (1 + z);
  if (m.w) return m.w(a, bg.de.p);
  const h = 1e-4, d = (m.lnf(a * Math.exp(h), bg.de.p, bg) - m.lnf(a * Math.exp(-h), bg.de.p, bg)) / (2 * h);
  return -1 - d / 3;
}

/** rho_DE(z)/rho_DE0. */
export const rhoRatio = (bg: Bg & { de?: DE }, z: number) => Math.exp(deLnF(bg, 1 / (1 + z)));

/** Check parameter values; throws a plain-English message. */
export function checkDE(de: DE, flat: boolean) {
  const m = DE_BY_ID[de.model];
  if (!m) throw new Error('Pick a dark energy model');
  m.params.forEach((p, i) => {
    const v = de.p[i];
    if (!(v >= p.min && v <= p.max)) throw new Error(`${p.label} must be between ${p.min} and ${p.max}`);
  });
  if (m.flatOnly && !flat) throw new Error(`${m.short} is written for a flat universe: tick "Flat universe"`);
  if (m.id === 'ede' && !(de.p[0] < -1 / 3)) throw new Error('For early dark energy, w0 must be below −1/3 (it has to accelerate today)');
}
