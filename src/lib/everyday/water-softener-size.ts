// Water softener sizing: grains of hardness to remove per day, the unit size that regenerates about once a week,
// and salt use. Plain TypeScript, no DOM. Rules of thumb are labelled in the tool and can be edited there.

export const GAL_L = 3.785411784; // litres in a US gallon
export const LB_KG = 0.45359237;
/** 1 grain per US gallon of hardness = 17.118 mg/L as calcium carbonate (the usual conversion). */
export const PPM_PER_GPG = 17.118;

export type HardUnit = 'gpg' | 'mgl' | 'dh' | 'fh';
export const HARD_UNITS: { id: HardUnit; name: string; toMgL: number }[] = [
  { id: 'gpg', name: 'grains per gallon (gpg)', toMgL: PPM_PER_GPG },
  { id: 'mgl', name: 'mg/L or ppm as CaCO3', toMgL: 1 },
  { id: 'dh', name: 'German degrees (°dH)', toMgL: 17.848 },
  { id: 'fh', name: 'French degrees (°f)', toMgL: 10 },
];
export const toGpg = (v: number, u: HardUnit) => (v * (HARD_UNITS.find((x) => x.id === u)!.toMgL)) / PPM_PER_GPG;

/** USGS hardness classes (mg/L as CaCO3): soft up to 60, moderately hard 61-120, hard 121-180, very hard over 180. */
export function hardnessClass(gpg: number): string {
  const m = gpg * PPM_PER_GPG;
  return m <= 60 ? 'soft' : m <= 120 ? 'moderately hard' : m <= 180 ? 'hard' : 'very hard';
}

/** Salt settings: pounds of salt per cubic foot of resin and the grains one cubic foot removes at that dose.
 *  Typical figures from softener manufacturers' tables (30,000 grains at 15 lb, 24,000 at 9 lb, 20,000 at 6 lb per cubic foot). Editable on the page. */
export const SALT_SETTINGS = [
  { id: 'eff', name: 'Efficient (6 lb of salt per cubic foot)', lbPerFt3: 6, grainsPerFt3: 20000 },
  { id: 'mid', name: 'Standard (9 lb per cubic foot)', lbPerFt3: 9, grainsPerFt3: 24000 },
  { id: 'max', name: 'Full strength (15 lb per cubic foot)', lbPerFt3: 15, grainsPerFt3: 30000 },
];
/** Marketing sizes: the "grain rating" is the capacity at full salt (30,000 grains per cubic foot). */
export const SIZES = [16000, 24000, 32000, 40000, 48000, 64000, 80000, 96000];
export const RATING_PER_FT3 = 30000;

export type Input = {
  people: number; waterPerPerson: number; /** US gallons per person per day */
  hardness: number; /** gpg */ iron: number; /** ppm, clear-water iron */ ironFactor: number; /** gpg added per ppm of iron */
  setting: string; targetDays: number; saltGrainsPerFt3?: number;
};
export type Option = { rating: number; ft3: number; capacity: number; days: number; saltLbPerRegen: number; saltLbPerMonth: number };
export type Result = {
  ok: boolean; message: string; comp: number; gallonsDay: number; grainsDay: number; grainsWeek: number;
  need: number; pick: Option | null; options: Option[]; cls: string; ironNote: string;
};

export function size(i: Input): Result {
  const bad = (message: string): Result => ({ ok: false, message, comp: 0, gallonsDay: 0, grainsDay: 0, grainsWeek: 0, need: 0, pick: null, options: [], cls: '', ironNote: '' });
  if (!(i.people >= 1)) return bad('Type how many people use the water (1 or more).');
  if (!(i.waterPerPerson > 0)) return bad('Type how much water each person uses a day (more than 0).');
  if (!(i.hardness >= 0) || !Number.isFinite(i.hardness)) return bad('Type your water hardness (0 or more).');
  if (!(i.iron >= 0)) return bad('Iron cannot be negative. Use 0 if you have none.');
  if (!(i.targetDays > 0)) return bad('Type the days between regenerations you want (more than 0).');
  const set = SALT_SETTINGS.find((s) => s.id === i.setting) ?? SALT_SETTINGS[1];
  const gpft = i.saltGrainsPerFt3 && i.saltGrainsPerFt3 > 0 ? i.saltGrainsPerFt3 : set.grainsPerFt3;
  const comp = i.hardness + i.iron * i.ironFactor;
  const gallonsDay = i.people * i.waterPerPerson;
  const grainsDay = gallonsDay * comp;
  const need = grainsDay * i.targetDays;
  const options: Option[] = SIZES.map((rating) => {
    const ft3 = rating / RATING_PER_FT3;
    const capacity = ft3 * gpft;
    const days = grainsDay > 0 ? capacity / grainsDay : Infinity;
    const saltLbPerRegen = ft3 * set.lbPerFt3;
    return { rating, ft3, capacity, days, saltLbPerRegen, saltLbPerMonth: grainsDay > 0 ? saltLbPerRegen * (30 / days) : 0 };
  });
  const pick = options.find((o) => o.capacity >= need) ?? null;
  return {
    ok: true, message: '', comp, gallonsDay, grainsDay, grainsWeek: grainsDay * 7, need, pick, options, cls: hardnessClass(i.hardness),
    ironNote: i.iron > 3 ? 'Iron above about 3 ppm often needs an iron filter ahead of a softener. Check the maker\'s limit and ask a water-treatment professional.' : '',
  };
}
