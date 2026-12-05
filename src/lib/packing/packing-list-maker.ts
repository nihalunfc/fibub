// Packing list rules of thumb: quantities from days, weather and laundry. Plain TypeScript, no DOM.
export type TripType = 'beach' | 'business' | 'winter' | 'camping' | 'baby';
export type Weather = 'hot' | 'mild' | 'cold' | 'rainy';
export type Opts = { types: TripType[]; days: number; weather: Weather; laundry: boolean };
export type Item = { name: string; qty: number };
export type Group = { cat: string; items: Item[] };

export const TYPE_NAMES: Record<TripType, string> = { beach: 'Beach', business: 'Business', winter: 'Winter', camping: 'Camping', baby: 'Travelling with a baby' };

export const MAX_DAYS = 90;
// With laundry on the trip you only need clothes for one week; without it, for every day.
export const clothesDays = (days: number, laundry: boolean) => (laundry ? Math.min(days, 7) : days);

export const build = ({ types, days, weather, laundry }: Opts): Group[] => {
  const cd = clothesDays(days, laundry);
  const half = (n: number) => Math.ceil(n / 2), third = (n: number) => Math.max(1, Math.ceil(n / 3));
  const groups: Group[] = [];
  const g = (cat: string) => { const x: Group = { cat, items: [] }; groups.push(x); return (name: string, qty: number) => { const ex = x.items.find((i) => i.name === name); if (ex) ex.qty = Math.max(ex.qty, qty); else x.items.push({ name, qty }); }; };

  const c = g('Clothes');
  c('Underwear', cd + 1);
  c(weather === 'cold' ? 'Warm socks (pairs)' : 'Socks (pairs)', weather === 'cold' ? cd + 1 : cd);
  c('T-shirts or tops', weather === 'hot' ? cd : Math.max(1, Math.ceil(cd * 0.75)));
  c('Trousers, shorts or skirts', third(cd));
  c('Sleepwear', 1);
  c('Comfortable shoes (pairs)', 1);

  const w = g('For the weather');
  if (weather === 'hot') { w('Sun hat', 1); w('Sunglasses', 1); w('Sunscreen', 1); }
  if (weather === 'mild') w('Light jacket', 1);
  if (weather === 'cold') { w('Warm coat', 1); w('Gloves (pairs)', 1); w('Scarf', 1); w('Warm hat', 1); w('Thermal tops', Math.max(2, half(cd))); }
  if (weather === 'rainy') { w('Umbrella', 1); w('Rain jacket', 1); w('Spare dry socks (pairs)', 2); }

  if (types.includes('beach')) {
    const b = g('Beach');
    b('Swimwear', days > 3 ? 2 : 1); b('Beach towel', 1); b('Flip-flops (pairs)', 1); b('After-sun lotion', 1); b('Beach bag', 1); b('Sunscreen', 1); b('Sun hat', 1);
  }
  if (types.includes('business')) {
    const b = g('Business');
    b('Formal shirts or blouses', Math.max(1, cd)); b('Blazer or suit', days > 5 ? 2 : 1); b('Formal trousers or skirts', Math.max(2, half(cd))); b('Formal shoes (pairs)', 1);
    b('Laptop and charger', 1); b('Notebook and pen', 1); b('Smart outfit for dinners', 1);
  }
  if (types.includes('winter')) {
    const b = g('Winter');
    b('Thermal underwear sets', Math.max(2, half(cd))); b('Warm jumpers', Math.max(2, third(cd))); b('Waterproof boots (pairs)', 1); b('Lip balm', 1); b('Moisturiser', 1);
    b('Warm coat', 1); b('Gloves (pairs)', 1); b('Warm hat', 1);
  }
  if (types.includes('camping')) {
    const b = g('Camping');
    b('Tent', 1); b('Sleeping bag', 1); b('Sleeping mat', 1); b('Torch or headlamp', 1); b('Spare batteries (sets)', 1); b('Camp stove and fuel', 1);
    b('Matches or lighter', 1); b('Pot, plate and cutlery sets', 1); b('Water bottles', 2); b('First-aid kit', 1); b('Insect repellent', 1); b('Rubbish bags', days); b('Quick-dry towel', 1); b('Meals of food', days * 3);
  }
  if (types.includes('baby')) {
    const b = g('Baby');
    b('Nappies', days * 7 + 4); b('Wipes (packs)', Math.max(1, half(days))); b('Bodysuits', cd * 2); b('Sleepsuits', Math.max(2, cd)); b('Muslin cloths or bibs', Math.max(3, cd));
    b('Bottles or feeding kit', 4); b('Milk, formula or baby food (days of feeding)', days); b('Changing mat', 1); b('Baby sun hat or warm hat', 1); b('Nappy disposal bags', days); b('Comforter or favourite toy', 1); b('Baby medicine and thermometer', 1);
  }

  const e = g('Always');
  e('Phone and charger', 1); e('Wallet, cards and some cash', 1); e('Passport or photo ID (if you need one)', 1); e('Keys', 1);
  e('Toothbrush and toothpaste', 1); e('Toiletries bag', 1); e('Medicines you take (days of supply)', days); e('Water bottle', 1); e('Headphones', 1); e('Power bank', 1);
  e(laundry ? 'Laundry detergent sachets' : 'Bag for dirty clothes', laundry ? Math.max(1, Math.ceil(days / 7)) : 1);
  // An item named in two groups (sunscreen, warm coat) is listed once, in the first.
  const seen = new Set<string>();
  for (const x of groups) x.items = x.items.filter((i) => (seen.has(i.name) ? false : (seen.add(i.name), true)));
  return groups.filter((x) => x.items.length);
};
