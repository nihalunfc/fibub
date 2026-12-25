// Pure maths and lists for the capsule wardrobe planner (#T2242). No DOM.

export type Counts = { tops: number; bottoms: number; dresses: number; shoes: number; layers: number };

/** Outfits you can make. A top-and-bottom outfit or a dress (one-piece), each with one pair of shoes.
 *  A layer (jacket, cardigan, blazer) is optional, so every outfit can be worn with any layer or with none: x (layers + 1). */
export function outfits(c: Counts, withLayers = true): number {
  const t = Math.max(0, Math.floor(c.tops)), b = Math.max(0, Math.floor(c.bottoms)), d = Math.max(0, Math.floor(c.dresses));
  const s = Math.max(0, Math.floor(c.shoes)), l = Math.max(0, Math.floor(c.layers));
  const base = (t * b + d) * s;
  return withLayers ? base * (l + 1) : base;
}
export function pieces(c: Counts): number { return c.tops + c.bottoms + c.dresses + c.shoes + c.layers; }

/** The split of n pieces into tops, bottoms, shoes and layers (no dresses) that gives the most outfits.
 *  Needs at least one top, one bottom and one pair of shoes. Ties go to fewer shoes and layers (cheaper to own). */
export function bestSplit(n: number): { counts: Counts; outfits: number } | null {
  const N = Math.floor(n);
  if (!(N >= 3) || N > 200) return null;
  let best: { counts: Counts; outfits: number } | null = null;
  for (let s = 1; s <= N - 2; s++) for (let l = 0; l <= N - 2 - s; l++) {
    const rest = N - s - l;
    for (let t = 1; t < rest; t++) {
      const c = { tops: t, bottoms: rest - t, dresses: 0, shoes: s, layers: l };
      const o = outfits(c);
      if (!best || o > best.outfits) best = { counts: c, outfits: o };
    }
  }
  return best;
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: { id: Season; name: string }[] = [
  { id: 'spring', name: 'Spring' }, { id: 'summer', name: 'Summer' }, { id: 'autumn', name: 'Autumn (fall)' }, { id: 'winter', name: 'Winter' },
];
export type Item = { group: 'Tops' | 'Bottoms' | 'Dresses' | 'Shoes' | 'Layers' | 'Extras'; name: string; qty: number };

/** A starter checklist for one season. These are fibub's own suggestions (a common 30-ish piece capsule), not a standard. */
export function starter(season: Season): Item[] {
  const L: Record<Season, Item[]> = {
    spring: [
      { group: 'Tops', name: 'Plain T-shirts', qty: 3 }, { group: 'Tops', name: 'Long-sleeve tops or shirts', qty: 3 }, { group: 'Tops', name: 'Light knit', qty: 1 },
      { group: 'Bottoms', name: 'Jeans', qty: 2 }, { group: 'Bottoms', name: 'Chinos or smart trousers', qty: 1 }, { group: 'Bottoms', name: 'Skirt or light trousers', qty: 1 },
      { group: 'Dresses', name: 'Day dress or jumpsuit (optional)', qty: 1 },
      { group: 'Shoes', name: 'Trainers or sneakers', qty: 1 }, { group: 'Shoes', name: 'Smart flat shoes or loafers', qty: 1 }, { group: 'Shoes', name: 'Ankle boots', qty: 1 },
      { group: 'Layers', name: 'Trench or rain jacket', qty: 1 }, { group: 'Layers', name: 'Cardigan or overshirt', qty: 1 }, { group: 'Layers', name: 'Denim or light jacket', qty: 1 },
      { group: 'Extras', name: 'Scarf', qty: 1 }, { group: 'Extras', name: 'Belt', qty: 1 },
    ],
    summer: [
      { group: 'Tops', name: 'T-shirts or tank tops', qty: 4 }, { group: 'Tops', name: 'Linen or cotton shirts', qty: 2 }, { group: 'Tops', name: 'Light blouse or polo', qty: 1 },
      { group: 'Bottoms', name: 'Shorts', qty: 2 }, { group: 'Bottoms', name: 'Light trousers or linen pants', qty: 1 }, { group: 'Bottoms', name: 'Skirt or light jeans', qty: 1 },
      { group: 'Dresses', name: 'Summer dress or jumpsuit (optional)', qty: 2 },
      { group: 'Shoes', name: 'Sandals', qty: 1 }, { group: 'Shoes', name: 'Trainers or canvas shoes', qty: 1 }, { group: 'Shoes', name: 'Smart flat shoes', qty: 1 },
      { group: 'Layers', name: 'Light cardigan or overshirt', qty: 1 }, { group: 'Layers', name: 'Thin jacket for evenings', qty: 1 },
      { group: 'Extras', name: 'Sun hat', qty: 1 }, { group: 'Extras', name: 'Swimwear', qty: 1 },
    ],
    autumn: [
      { group: 'Tops', name: 'Long-sleeve tops', qty: 3 }, { group: 'Tops', name: 'Shirts', qty: 2 }, { group: 'Tops', name: 'Knit jumpers or sweaters', qty: 2 },
      { group: 'Bottoms', name: 'Jeans', qty: 2 }, { group: 'Bottoms', name: 'Wool or smart trousers', qty: 1 }, { group: 'Bottoms', name: 'Corduroy trousers or skirt', qty: 1 },
      { group: 'Dresses', name: 'Knit or long-sleeve dress (optional)', qty: 1 },
      { group: 'Shoes', name: 'Ankle boots', qty: 1 }, { group: 'Shoes', name: 'Trainers or sneakers', qty: 1 }, { group: 'Shoes', name: 'Smart leather shoes', qty: 1 },
      { group: 'Layers', name: 'Wool coat or field jacket', qty: 1 }, { group: 'Layers', name: 'Cardigan or blazer', qty: 1 }, { group: 'Layers', name: 'Rain jacket', qty: 1 },
      { group: 'Extras', name: 'Scarf', qty: 1 }, { group: 'Extras', name: 'Belt', qty: 1 },
    ],
    winter: [
      { group: 'Tops', name: 'Thermal or base-layer tops', qty: 2 }, { group: 'Tops', name: 'Long-sleeve tops or shirts', qty: 3 }, { group: 'Tops', name: 'Warm jumpers or sweaters', qty: 3 },
      { group: 'Bottoms', name: 'Jeans', qty: 2 }, { group: 'Bottoms', name: 'Wool or lined trousers', qty: 2 },
      { group: 'Dresses', name: 'Knit dress with tights (optional)', qty: 1 },
      { group: 'Shoes', name: 'Waterproof winter boots', qty: 1 }, { group: 'Shoes', name: 'Smart boots or shoes', qty: 1 }, { group: 'Shoes', name: 'Indoor shoes or trainers', qty: 1 },
      { group: 'Layers', name: 'Warm winter coat', qty: 1 }, { group: 'Layers', name: 'Fleece or cardigan', qty: 1 }, { group: 'Layers', name: 'Blazer or overshirt', qty: 1 },
      { group: 'Extras', name: 'Hat, gloves and scarf', qty: 1 }, { group: 'Extras', name: 'Warm socks', qty: 5 },
    ],
  };
  return L[season].map((x) => ({ ...x }));
}

/** Add up a checklist into the counts used for outfits (extras are not counted). */
export function countsFrom(items: Item[]): Counts {
  const sum = (g: Item['group']) => items.filter((i) => i.group === g).reduce((s, i) => s + (i.qty > 0 ? i.qty : 0), 0);
  return { tops: sum('Tops'), bottoms: sum('Bottoms'), dresses: sum('Dresses'), shoes: sum('Shoes'), layers: sum('Layers') };
}

/** Days you could dress without repeating an outfit, and the plain-text list for copying. */
export function listText(title: string, items: Item[], c: Counts): string {
  const lines = [title, `${pieces(c)} pieces (not counting extras), ${outfits(c).toLocaleString('en')} outfits`, ''];
  for (const g of ['Tops', 'Bottoms', 'Dresses', 'Shoes', 'Layers', 'Extras'] as const) {
    const mine = items.filter((i) => i.group === g);
    if (!mine.length) continue;
    lines.push(g + ':');
    for (const i of mine) lines.push(`  [ ] ${i.qty} x ${i.name}`);
  }
  return lines.join('\n');
}
