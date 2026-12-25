// Oven recipe to air fryer: lower the heat and shorten the time. Rules of thumb (fibub's own working, widely quoted
// by air fryer makers; not re-opened on 2026-12-08). Every figure can be changed on the page.
export type Food = { id: string; name: string; dropF: number; timeFactor: number; tip: string };
export const FOODS: Food[] = [
  { id: 'general', name: 'Anything (general rule)', dropF: 25, timeFactor: 0.8, tip: 'A starting point for most oven recipes. Check a few minutes early.' },
  { id: 'frozen', name: 'Frozen chips, nuggets, snacks', dropF: 25, timeFactor: 0.75, tip: 'Shake the basket halfway. Do not stack; one layer crisps best.' },
  { id: 'veg', name: 'Roast vegetables', dropF: 25, timeFactor: 0.7, tip: 'Cut pieces the same size and toss in a little oil. Shake halfway.' },
  { id: 'chicken', name: 'Chicken pieces', dropF: 25, timeFactor: 0.8, tip: 'Cook until the thickest part reaches 165 °F (74 °C) on a thermometer.' },
  { id: 'fish', name: 'Fish fillets', dropF: 25, timeFactor: 0.7, tip: 'Thin fillets cook fast. Check early; fish is done when it flakes.' },
  { id: 'bacon', name: 'Bacon and sausages', dropF: 25, timeFactor: 0.75, tip: 'Fat drips into the drawer; keep the drawer clean to limit smoke.' },
  { id: 'bake', name: 'Small bakes (muffins, cookies)', dropF: 25, timeFactor: 0.85, tip: 'Use a pan that fits the basket and check with a skewer. Cover with foil if the top browns too fast.' },
];
export const byId = (id: string) => FOODS.find((f) => f.id === id) ?? FOODS[0];
export const FAN_EXTRA_F = 15; // a recipe already written for a fan oven needs less of a drop: this many °F less

const f2c = (f: number) => ((f - 32) * 5) / 9;
const c2f = (c: number) => (c * 9) / 5 + 32;
export const roundTo = (x: number, step: number) => Math.round(x / step) * step;
export const clock = (min: number) => { const s = Math.round(min * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export type Result = { error: string } | {
  temp: number; unit: 'C' | 'F'; other: number; minutes: number; checkAt: number; clock: string; dropShown: number; cutPct: number;
  warnHot: string; warnShort: string;
};
export function convert(o: { temp: number; unit: 'C' | 'F'; minutes: number; food: string; fanRecipe?: boolean; dropOverride?: number; cutOverridePct?: number }): Result {
  const { temp, unit, minutes } = o;
  if (!Number.isFinite(temp) || !Number.isFinite(minutes)) return { error: 'Type the oven temperature and the cooking time from the recipe.' };
  if (temp <= 0 || minutes <= 0) return { error: 'Temperature and time must both be more than 0.' };
  const tc = unit === 'C' ? temp : f2c(temp);
  if (tc > 320) return { error: 'No home oven recipe goes that hot. Check the temperature and the scale (°C or °F).' };
  if (tc < 90) return { error: 'That is lower than most oven recipes. Check the temperature and the scale (°C or °F).' };
  if (minutes > 600) return { error: 'That is more than 10 hours. Check the time (in minutes).' };
  const food = byId(o.food);
  // The drop is given in the recipe's own scale: 25 °F or 20 °C (a fan-oven recipe needs 15 °F or 10 °C less).
  const drop = Number.isFinite(o.dropOverride as number) ? (o.dropOverride as number) : Math.max(0, (unit === 'F' ? food.dropF : (food.dropF * 4) / 5) - (o.fanRecipe ? (unit === 'F' ? FAN_EXTRA_F : 10) : 0));
  const factor = Number.isFinite(o.cutOverridePct as number) ? 1 - Math.max(0, Math.min(90, o.cutOverridePct as number)) / 100 : food.timeFactor;
  const dropShown = drop;
  const t = roundTo(temp - drop, 5);
  const m = Math.max(1, Math.round(minutes * factor));
  const newC = unit === 'C' ? t : f2c(t);
  return {
    temp: t, unit, other: unit === 'C' ? roundTo(c2f(t), 5) : roundTo(f2c(t), 5), minutes: m, checkAt: Math.max(1, Math.floor(m * 0.75)), clock: clock(m),
    dropShown: Math.round(dropShown), cutPct: Math.round((1 - factor) * 100),
    warnHot: newC > 230 ? 'Most air fryers top out at about 200 to 230 °C (400 to 450 °F). Set the highest it goes and add a few minutes.' : '',
    warnShort: minutes * factor < 1 ? 'This is a very short time. Check after a minute.' : '',
  };
}
