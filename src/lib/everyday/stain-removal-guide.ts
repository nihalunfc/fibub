// Data and logic for the stain removal guide (#T2233). No DOM.
// Steps follow extension-service guides opened 2026-12-08: Mississippi State University Extension "Stain Removal" (P1400, msu),
// Texas A&M AgriLife "Quick Stain Removal Guide" (tamu), New Mexico State University "Removing Clothing Stains" (C-502, nmsu),
// Iowa State University Extension AnswerLine "Tips for Laundry Stain Removal" (isu), and Washington State Department of Health
// "Dangers of Mixing Bleach with Cleaners" (wadoh). Wording is fibub's own.
export type Stain = { name: string; also: string; group: 'protein' | 'tannin' | 'oily' | 'dye' | 'special'; steps: string[]; never?: string[] };
export const STAINS: Record<string, Stain> = {
  blood: {
    name: 'Blood', also: 'nosebleed, cut, period', group: 'protein',
    steps: ['Fresh: soak in cold water for about 30 minutes.', 'Rub liquid detergent into the stain, then rinse in cold water.', 'Dried: pretreat with a stain remover, or soak in lukewarm water with an enzyme presoak.', 'Wash as the care label says, then check the stain before drying.'],
    never: ['Never use hot water on blood: heat sets the protein.'],
  },
  egg: {
    name: 'Egg, milk, baby formula', also: 'dairy, cream, cheese, ice cream, protein', group: 'protein',
    steps: ['Scrape off what you can and rinse from the back in cold water.', 'Soak in cold water with an enzyme presoak (30 minutes or more; overnight for old stains).', 'Rub in liquid detergent, rinse, and wash as the care label says.'],
    never: ['Never use hot water first: heat sets milk and egg.'],
  },
  coffee: {
    name: 'Coffee or tea', also: 'chai, cola', group: 'tannin',
    steps: ['Flush with cool water from the back, or soak for 30 minutes.', 'Rub in liquid detergent.', 'Wash with a bleach that is safe for the fabric.', 'Coffee with milk or cream: sponge with a dry-cleaning solvent first, then follow the steps above.'],
  },
  wine: {
    name: 'Red wine or fruit juice', also: 'berries, grape juice, soft drinks, fruit', group: 'tannin',
    steps: ['Blot, then soak in cool water.', 'Pretreat with a prewash stain remover or liquid detergent.', 'Wash with a bleach that is safe for the fabric.'],
  },
  tomato: {
    name: 'Tomato, ketchup, pasta sauce', also: 'curry with tomato, salsa', group: 'tannin',
    steps: ['Scrape off what you can and rinse from the back in cold water.', 'Soak in cool water with detergent (about 1/4 cup per gallon, or 60 mL per 4 litres).', 'Spray with a prewash stain remover.', 'Wash with a bleach that is safe for the fabric.'],
  },
  mustard: {
    name: 'Mustard or turmeric', also: 'haldi, curry, yellow food stain', group: 'dye',
    steps: ['Scrape off what you can.', 'Pretreat with a prewash stain remover.', 'Wash with chlorine bleach only if the fabric allows it; otherwise an all-fabric (oxygen) bleach.'],
  },
  grass: {
    name: 'Grass', also: 'plants, leaves, sports', group: 'dye',
    steps: ['Pretreat with a stain stick or an enzyme product.', 'If the dye allows (test a hidden seam), sponge with rubbing alcohol. On acetate, mix 1 part alcohol with 2 parts water.', 'Wash in the hottest water safe for the fabric, with a bleach that is safe for it.'],
  },
  grease: {
    name: 'Grease or oil', also: 'butter, cooking oil, salad dressing, mayonnaise, motor oil, ghee', group: 'oily',
    steps: ['Light stains: work in a prewash spray or liquid detergent and wash in the hottest water safe for the fabric.', 'Heavy stains: lay the stain face down on paper towels, apply cleaning fluid (dry-cleaning solvent) to the back, let it air dry, then wash.', 'Air the item outside if you used a solvent, to clear the fumes.'],
  },
  ink: {
    name: 'Ballpoint ink', also: 'pen, marker, felt tip', group: 'dye',
    steps: ['Lay the stain face down on white paper towels.', 'Sponge the back with rubbing alcohol, a dry-cleaning solvent or liquid detergent; move to clean towels as the ink comes out.', 'Repeat until no more comes out, rinse, and wash.', 'Some inks never come out fully.'],
    never: ['Do not pour milk on ink: it can add a second stain or set the first.'],
  },
  makeup: {
    name: 'Lipstick or makeup', also: 'foundation, mascara, cosmetics', group: 'oily',
    steps: ['Lay the stain face down on paper towels.', 'Sponge the back with a dry-cleaning solvent or prewash stain remover.', 'Rub in a light-duty liquid detergent until the outline is gone.', 'Wash as the care label says.'],
  },
  chocolate: {
    name: 'Chocolate', also: 'cocoa, sweets, candy', group: 'oily',
    steps: ['Scrape off what you can.', 'Treat with a prewash spray or an enzyme product, then wash.', 'If a mark is left, wash again with a bleach that is safe for the fabric.'],
  },
  gum: {
    name: 'Chewing gum or tape', also: 'sticker residue, adhesive', group: 'special',
    steps: ['Harden it with ice cubes in a bag.', 'Scrape off with a dull knife.', 'Soak what is left with a prewash stain remover or cleaning fluid, rinse, and wash.'],
  },
  wax: {
    name: 'Candle wax or crayon', also: 'wax', group: 'oily',
    steps: ['Harden the wax with ice and scrape off what you can.', 'Lay the stain between paper towels and press with a warm iron, moving to clean towels often.', 'Sponge what is left with a prewash stain remover or dry-cleaning fluid, let it dry, and wash.'],
  },
  sweat: {
    name: 'Sweat or deodorant', also: 'yellow underarm, antiperspirant, perspiration', group: 'special',
    steps: ['Light stains: rub liquid detergent into the fabric and wash.', 'Heavy stains: pretreat with a prewash stain remover, wait 5 to 10 minutes, then wash with an all-fabric bleach.', 'For old stains, an overnight soak in an enzyme presoak helps.', 'Aluminium or zinc build-up from antiperspirant may not come out at all.'],
  },
  rust: {
    name: 'Rust', also: 'iron, metal, orange stain', group: 'special',
    steps: ['Use a rust remover made for fabric and follow its directions exactly.', 'Rinse well, then wash.'],
    never: ['Never use chlorine bleach on rust: it makes the stain worse.'],
  },
  mud: {
    name: 'Mud or dirt', also: 'soil, clay, sports kit', group: 'special',
    steps: ['Let it dry, then brush or vacuum off as much as you can.', 'Work in a paste of detergent and a little warm water, or soak in detergent water for at least 30 minutes.', 'Wash in the hottest water safe for the fabric, with a bleach that is safe for it if a mark is left.'],
  },
  urine: {
    name: 'Urine or vomit', also: 'pet accident, baby, sick', group: 'protein',
    steps: ['Rinse from the back in cold water.', 'Treat with a prewash spray or an enzyme product.', 'Wash with a bleach that is safe for the fabric.'],
  },
  nail: {
    name: 'Nail polish', also: 'varnish', group: 'special',
    steps: ['Lay the stain face down on paper towels.', 'Dab nail polish remover on the back, moving to clean towels often, until it is gone.', 'Rinse and wash.'],
    never: ['Check the fabric label first: nail polish remover dissolves acetate and triacetate.'],
  },
  paint: {
    name: 'Paint', also: 'acrylic, emulsion, oil paint', group: 'special',
    steps: ['Act while it is wet: dried paint usually cannot be removed.', 'Water-based (acrylic, emulsion): rinse in warm water, then wash.', 'Oil-based: use the solvent named on the paint can, or turpentine, then rinse and wash.'],
  },
  unknown: {
    name: "Not sure what it is", also: 'unknown, mystery stain', group: 'special',
    steps: ['Blot (do not rub) and rinse from the back in cold water.', 'Work in liquid detergent, wait a few minutes, rinse.', 'If it is still there, soak in cold water with an enzyme presoak.', 'Wash, and look at it before drying.'],
    never: ['Never use hot water on an unknown stain: if it is protein, heat sets it.'],
  },
};
export type StainId = keyof typeof STAINS;

export type Fabric = { name: string; dryClean?: boolean; notes: string[]; noChlorine?: boolean; noAcetone?: boolean; warmOnly?: boolean };
export const FABRICS: Record<string, Fabric> = {
  cotton: { name: 'Cotton, linen, denim (washable)', notes: ['Chlorine bleach only on whites or colourfast fabric, and only if the care label allows it.'] },
  synthetic: { name: 'Polyester, nylon, acrylic (washable)', notes: ['Check the care label for the warmest water allowed.', 'Chlorine bleach only if the care label allows it.'] },
  spandex: { name: 'Stretchy (spandex, elastane, Lycra)', noChlorine: true, notes: ['No chlorine bleach on spandex.'] },
  wool: { name: 'Wool (washable)', noChlorine: true, warmOnly: true, notes: ['No chlorine bleach on wool.', 'Use cool or just-warm water, never hot, and do not rub hard (wool felts).', 'Many enzyme products are not meant for wool: read the product label first.'] },
  silk: { name: 'Silk (washable)', noChlorine: true, warmOnly: true, notes: ['No chlorine bleach on silk.', 'Use cool water and blot gently.', 'Many enzyme products are not meant for silk: read the product label first.'] },
  acetate: { name: 'Acetate or triacetate', noAcetone: true, notes: ['No nail polish remover (acetone): it dissolves acetate.', 'Dilute rubbing alcohol: 1 part alcohol to 2 parts water.'] },
  dryclean: { name: 'Label says dry clean only', dryClean: true, notes: [] },
};
export type FabricId = keyof typeof FABRICS;

export const ALWAYS = [
  'Never mix stain removers, above all chlorine bleach with ammonia (it makes toxic chloramine gas) or bleach with an acid such as vinegar or toilet cleaner (it makes chlorine gas). Rinse well between products.',
  'Never put a stained item in the dryer or iron it until the stain is gone: heat makes stains permanent.',
  'Blot, do not rub, and work from the back of the fabric.',
  'Test any remover on a hidden seam first.',
];

export type Plan = { stain: string; fabric: string; dryClean: boolean; steps: string[]; never: string[]; fabricNotes: string[] };
export function plan(stainId: StainId, fabricId: FabricId): Plan {
  const s = STAINS[stainId], f = FABRICS[fabricId];
  const never = [...(s.never ?? []), ...ALWAYS];
  if (f.dryClean) {
    return {
      stain: s.name, fabric: f.name, dryClean: true,
      steps: ['Lift off anything solid and gently blot with a clean white cloth. Do not add water or a laundry stain remover.', 'Only use a dry-cleaning agent made for home use, and only if its label allows this fabric.', 'Take it to a dry cleaner as soon as you can, point to the stain and say what it is (' + s.name.toLowerCase() + ').'],
      never: ['Do not wash it or soak it.', ...never], fabricNotes: ['Dry clean only: water and laundry products can shrink, fade or mark it.'],
    };
  }
  let steps = [...s.steps];
  if (f.noChlorine) steps = steps.map((x) => x.replace(/with chlorine bleach only if the fabric allows it; otherwise an all-fabric \(oxygen\) bleach/, 'without chlorine bleach (check the label before any bleach)').replace(/with (a|an all-fabric) bleach( that is safe for (the fabric|it))?/g, 'with a bleach that the care label allows (never chlorine bleach on this fabric)'));
  if (f.warmOnly) steps = steps.map((x) => x.replace(/the hottest water safe for the fabric/g, 'cool or just-warm water (not hot)').replace(/warm iron/g, 'cool iron'));
  const acetoneClash = f.noAcetone && stainId === 'nail';
  if (acetoneClash) steps = ['Lay the stain face down on paper towels and blot off what you can while it is wet.', 'Take it to a dry cleaner and say it is nail polish on acetate.'];
  const fnever = acetoneClash ? ['Never use nail polish remover (acetone) on acetate or triacetate: it dissolves the fabric.'] : [];
  return { stain: s.name, fabric: f.name, dryClean: false, steps, never: [...fnever, ...never], fabricNotes: f.notes };
}

/** stain ids that match a search word (name or other words) */
export function search(text: string): StainId[] {
  const t = text.trim().toLowerCase();
  return (Object.keys(STAINS) as StainId[]).filter((k) => !t || (STAINS[k].name + ' ' + STAINS[k].also).toLowerCase().includes(t));
}
