// Grocery list maker: split typed text into items, pick out a quantity, and sort each item into a shop aisle by keyword.
export const AISLES = ['Produce', 'Bakery', 'Dairy and eggs', 'Meat and fish', 'Frozen', 'Pantry', 'Snacks and drinks', 'Household', 'Personal care', 'Other'] as const;
export type Aisle = (typeof AISLES)[number];

const KW: Record<Exclude<Aisle, 'Other'>, string> = {
  'Produce': 'apple banana orange lemon lime grape berry strawberry blueberry mango melon watermelon pear peach plum pineapple avocado tomato onion garlic potato carrot cucumber lettuce spinach cabbage broccoli cauliflower pepper capsicum chilli ginger coriander cilantro parsley mint basil mushroom corn pumpkin squash zucchini courgette celery beetroot radish okra eggplant aubergine peas beans salad herbs fruit vegetables veg kale papaya guava pomegranate banana',
  'Bakery': 'bread bun buns roll rolls bagel bagels baguette croissant naan pita roti chapati tortilla wrap wraps cake muffin donut doughnut pastry loaf toast',
  'Dairy and eggs': 'milk cheese butter yogurt yoghurt curd cream egg eggs paneer ghee margarine custard',
  'Meat and fish': 'chicken beef pork lamb mutton turkey bacon sausage sausages ham mince steak fish salmon tuna prawn prawns shrimp meat',
  'Frozen': 'frozen icecream ice-cream pizza fries nuggets',
  'Pantry': 'rice pasta noodles flour sugar salt oil sauce ketchup mayo mustard vinegar spice spices masala cumin turmeric lentils dal daal beans chickpeas oats cereal honey jam peanut tin tins soup stock sugar cornflakes semolina atta besan',
  'Snacks and drinks': 'chips crisps biscuit biscuits cookies cookie chocolate candy sweets nuts popcorn crackers juice soda cola water tea coffee wine beer squash drink drinks',
  'Household': 'soap detergent bleach sponge sponges foil bags bin tissue tissues napkins towel towels batteries bulb bulbs cleaner dishwasher laundry paper candles trash garbage',
  'Personal care': 'shampoo conditioner toothpaste toothbrush deodorant razor lotion sunscreen tampons pads diapers nappies wipes mouthwash floss',
};
const MAP = new Map<string, Aisle>();
(Object.keys(KW) as Exclude<Aisle, 'Other'>[]).forEach((a) => KW[a].split(/\s+/).forEach((w) => { if (!MAP.has(w)) MAP.set(w, a); }));
// "ice cream", "toilet paper": phrases checked before single words.
const PHRASE: [string, Aisle][] = [['ice cream', 'Frozen'], ['toilet paper', 'Household'], ['paper towel', 'Household'], ['peanut butter', 'Pantry'], ['coconut milk', 'Pantry'], ['soy sauce', 'Pantry'], ['baking soda', 'Pantry'], ['baking powder', 'Pantry'], ['dish soap', 'Household'], ['garbage bag', 'Household'], ['cream cheese', 'Dairy and eggs'], ['hot dog', 'Meat and fish'], ['orange juice', 'Snacks and drinks'], ['apple juice', 'Snacks and drinks']];

export function aisleOf(name: string): Aisle {
  const s = name.toLowerCase();
  for (const [p, a] of PHRASE) if (s.includes(p)) return a;
  const ws = s.split(/[^a-z-]+/).filter(Boolean);
  for (const w of ws) { const a = MAP.get(w) ?? MAP.get(w.replace(/s$/, '')) ?? MAP.get(w.replace(/es$/, '')); if (a) return a; }
  return 'Other';
}

export type Item = { id: number; name: string; qty: string; aisle: Aisle; done: boolean };

/** One item per line or comma. "2 milk", "milk x2", "milk, 2 kg rice" give a quantity and a name. */
export function parseItems(text: string): { name: string; qty: string }[] {
  const out: { name: string; qty: string }[] = [];
  for (let part of text.split(/[\n,;]+/)) {
    part = part.replace(/^[\s\-*••☐\[\]x✓]+(?=\S)/i, (m) => (/^\s*[-*••]/.test(m) || /\[/.test(m) ? '' : m)).trim();
    if (!part) continue;
    let qty = '', name = part;
    let m = /^(\d+(?:[.,]\d+)?)\s*(kg|g|lb|lbs|oz|l|ml|pack|packs|pcs|dozen|tins?|bottles?|bags?|x)?\.?\s+(?:of\s+)?(.+)$/i.exec(part);
    if (m) { qty = (m[1] + (m[2] && m[2].toLowerCase() !== 'x' ? ' ' + m[2] : '')).trim(); name = m[3]; }
    else { m = /^(.+?)\s*(?:x|×)\s*(\d+)$/i.exec(part); if (m) { qty = m[2]; name = m[1]; } }
    name = name.trim();
    if (name) out.push({ name: name.charAt(0).toUpperCase() + name.slice(1), qty });
  }
  return out;
}

export function toText(items: Item[], ticked = true): string {
  const lines: string[] = [];
  for (const a of AISLES) {
    const list = items.filter((i) => i.aisle === a && (ticked || !i.done));
    if (!list.length) continue;
    lines.push(a.toUpperCase());
    list.forEach((i) => lines.push(`${i.done ? '[x]' : '[ ]'} ${i.qty ? i.qty + ' ' : ''}${i.name}`));
    lines.push('');
  }
  return lines.join('\n').trim();
}
