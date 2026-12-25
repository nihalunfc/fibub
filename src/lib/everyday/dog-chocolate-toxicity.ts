// Dog chocolate dose helper. Plain TypeScript, no DOM. #T1849
// Methylxanthines (theobromine plus caffeine, combined) per ounce, as in the Merck Veterinary Manual
// "Chocolate Toxicosis in Animals" (merckvetmanual.com, read 2026-12-08). Real products vary a lot with cocoa content.
export const OZ = 28.349523;
export const LB = 0.45359237;
export const TYPES = [
  { id: 'white', name: 'White chocolate', mgPerOz: 1.1 },
  { id: 'milk', name: 'Milk chocolate', mgPerOz: 64 },
  { id: 'dark', name: 'Dark or semisweet chocolate', mgPerOz: 160 },
  { id: 'baking', name: 'Unsweetened baking chocolate', mgPerOz: 440 },
  { id: 'cocoa', name: 'Cocoa powder', mgPerOz: 807 },
  { id: 'hulls', name: 'Cocoa bean hull mulch', mgPerOz: 255 },
] as const;
export const type = (id: string) => TYPES.find((t) => t.id === id) ?? TYPES[1];
/** Total methylxanthine dose in mg per kg of dog. grams of chocolate, kg of dog, mg per ounce (editable). */
export const dose = (grams: number, kg: number, mgPerOz: number) => (grams >= 0 && kg > 0 && mgPerOz >= 0 ? (grams / OZ) * mgPerOz / kg : NaN);
/** Total methylxanthine in mg. */
export const totalMg = (grams: number, mgPerOz: number) => (grams / OZ) * mgPerOz;
/** Bands from the Merck manual's dose figures: about 20 mg/kg mild signs, 40 to 50 heart effects, 60 or more seizures, LD50 100 to 200. Never a safe level. */
export const BANDS = [
  { min: 0, id: 'low', level: 0, label: 'Below the first reported level', text: 'Under about 20 mg/kg is below the dose where mild signs (vomiting, diarrhoea, thirst) are first reported. Dogs differ, and the amount in real chocolate varies, so this is not a safe level.' },
  { min: 20, id: 'mild', level: 1, label: 'Mild signs possible', text: 'About 20 mg/kg and up: vomiting, diarrhoea, thirst, restlessness are reported.' },
  { min: 40, id: 'heart', level: 2, label: 'Heart effects possible', text: 'About 40 to 50 mg/kg and up: fast or irregular heartbeat and other heart effects are reported. This needs a vet.' },
  { min: 60, id: 'seizure', level: 3, label: 'Seizures possible', text: '60 mg/kg and up: tremors and seizures are reported. This is an emergency.' },
  { min: 100, id: 'fatal', level: 4, label: 'Potentially life-threatening', text: '100 to 200 mg/kg is the reported lethal dose for half of dogs, and serious signs can happen at lower doses. This is an emergency.' },
] as const;
export const band = (mgPerKg: number) => { let b: (typeof BANDS)[number] = BANDS[0]; for (const x of BANDS) if (mgPerKg >= x.min) b = x; return b; };
