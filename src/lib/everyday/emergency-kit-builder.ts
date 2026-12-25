// Pure maths and checklist for the emergency kit builder (#T2244). No DOM.
// Water rules as published (opened 2026-12-08):
//  Canada, Get Prepared (canada.ca emergency kits): at least 72 hours; about 4 litres per person per day.
//  US, Ready.gov (Build a kit): one gallon per person per day for several days, for drinking and sanitation.
//  UK, Be Ready (beready.campaign.gov.uk): bottled water for 3 days, 3 litres per person per day for drinking; more for cooking and washing.

export type Region = 'ca' | 'us' | 'uk';
export const GALLON_L = 3.785411784; // US liquid gallon
export const GUIDES: Record<Region, { name: string; source: string; url: string; litres: number; days: number; rule: string }> = {
  ca: { name: 'Canada (Get Prepared)', source: 'Government of Canada, Get Prepared: Emergency kits', url: 'https://www.canada.ca/en/services/policing/emergencies/preparedness/get-prepared/emergency-kits.html', litres: 4, days: 3, rule: 'at least 72 hours; about 4 litres of water per person per day' },
  us: { name: 'United States (Ready.gov)', source: 'Ready.gov (FEMA): Build a kit', url: 'https://www.ready.gov/kit', litres: GALLON_L, days: 3, rule: 'one gallon of water per person per day for several days, for drinking and sanitation' },
  uk: { name: 'United Kingdom (Be Ready, gov.uk)', source: 'UK Government, Be Ready for emergencies', url: 'https://beready.campaign.gov.uk/be-ready-for-emergencies/', litres: 3, days: 3, rule: 'bottled water for 3 days, 3 litres per person per day for drinking (more for cooking and washing)' },
};

export type Household = { adults: number; children: number; infants: number; pets: number; days: number; litresPerPerson: number; litresPerPet: number; nappiesPerDay: number };
export type Totals = { people: number; waterPeople: number; waterPets: number; water: number; gallons: number; meals: number; nappies: number; petDays: number };

/** Totals for the household. Every person (adults, children, infants) counts for water, as the guidance says "per person". */
export function totals(h: Household): Totals {
  const people = h.adults + h.children + h.infants;
  const waterPeople = people * h.litresPerPerson * h.days;
  const waterPets = h.pets * h.litresPerPet * h.days;
  const water = waterPeople + waterPets;
  return {
    people, waterPeople, waterPets, water, gallons: water / GALLON_L,
    meals: (h.adults + h.children) * h.days * 3,
    nappies: Math.ceil(h.infants * h.days * h.nappiesPerDay),
    petDays: h.pets * h.days,
  };
}

/** Check the inputs; returns a friendly message or null. */
export function problem(h: Household): string | null {
  const whole = (v: number) => Number.isInteger(v) && v >= 0;
  if (![h.adults, h.children, h.infants, h.pets].every(whole)) return 'Use whole numbers of 0 or more for people and pets.';
  if (h.adults + h.children + h.infants === 0) return 'Add at least one person in the household.';
  if (h.adults + h.children + h.infants > 50 || h.pets > 50) return 'That is a very large household: the list is made for a home, up to 50 people.';
  if (!(h.days >= 1) || !(h.days <= 30)) return 'Days must be from 1 to 30 (guidance asks for at least 3 days, 72 hours).';
  if (!(h.litresPerPerson > 0) || h.litresPerPerson > 20) return 'Water per person per day must be more than 0 and at most 20 litres.';
  if (!(h.litresPerPet >= 0) || h.litresPerPet > 20) return 'Water per pet per day must be from 0 to 20 litres.';
  if (!(h.nappiesPerDay >= 0) || h.nappiesPerDay > 20) return 'Nappies per day must be from 0 to 20.';
  return null;
}

export type KitItem = { group: string; name: string; qty?: string; from: Region[] };
const ALL: Region[] = ['ca', 'us', 'uk'];

/** The checklist: items named in the public guidance (which ones list it in `from`), with the household's amounts filled in. */
export function checklist(h: Household, t: Totals): KitItem[] {
  const L: KitItem[] = [
    { group: 'Water and food', name: 'Drinking water in sealed bottles', qty: `${round1(t.water)} L (${round1(t.gallons)} US gal)`, from: ALL },
    { group: 'Water and food', name: 'Non-perishable food that needs no cooking or fridge', qty: `${t.meals} meals`, from: ALL },
    { group: 'Water and food', name: 'Manual can opener', from: ['ca', 'us'] },
    { group: 'Light, power and news', name: 'Torch (flashlight) and spare batteries', from: ALL },
    { group: 'Light, power and news', name: 'Battery or wind-up radio', from: ALL },
    { group: 'Light, power and news', name: 'Phone chargers and a charged power bank', from: ALL },
    { group: 'First aid and health', name: 'First aid kit (plasters, bandages, antiseptic, gloves)', from: ALL },
    { group: 'First aid and health', name: 'Prescription medicines', qty: 'a couple of weeks (Canada)', from: ALL },
    { group: 'First aid and health', name: 'Pain relievers and other everyday medicines', from: ['ca', 'us'] },
    { group: 'First aid and health', name: 'Glasses, contact lens solution, hearing aid batteries', from: ['us'] },
    { group: 'First aid and health', name: 'Written list of medicines and doses', from: ['uk'] },
    { group: 'Documents and money', name: 'Copies of ID, birth certificates and passports (waterproof bag)', from: ALL },
    { group: 'Documents and money', name: 'Copies of insurance policies and bank details', from: ['ca', 'us', 'uk'] },
    { group: 'Documents and money', name: 'Cash in small notes and coins', from: ALL },
    { group: 'Documents and money', name: 'Emergency plan and phone numbers on paper', from: ['ca', 'uk'] },
    { group: 'Hygiene', name: 'Wet wipes, hand sanitiser, soap', from: ['us', 'uk'] },
    { group: 'Hygiene', name: 'Rubbish bags and ties', from: ['us'] },
    { group: 'Hygiene', name: 'Toilet paper and period products', from: ['us', 'uk'] },
    { group: 'Warmth and shelter', name: 'Blanket or sleeping bag per person', qty: `${t.people}`, from: ['us', 'uk'] },
    { group: 'Warmth and shelter', name: 'Change of clothes and sturdy shoes', from: ['us', 'uk'] },
    { group: 'Tools', name: 'Whistle to signal for help', from: ['us'] },
    { group: 'Tools', name: 'Dust masks', from: ['us', 'ca'] },
    { group: 'Tools', name: 'Plastic sheeting, scissors and duct tape', from: ['us'] },
    { group: 'Tools', name: 'Wrench or pliers to turn off utilities', from: ['us'] },
    { group: 'Tools', name: 'Local paper map', from: ['us'] },
  ];
  if (h.infants > 0) L.push(
    { group: 'Baby', name: 'Ready-to-feed formula, bottles (if not breastfeeding)', qty: `${h.infants * h.days} baby-days`, from: ALL },
    { group: 'Baby', name: 'Nappies (diapers)', qty: `${t.nappies}`, from: ALL },
    { group: 'Baby', name: 'Baby wipes and nappy rash cream', from: ['us', 'uk'] },
  );
  if (h.pets > 0) L.push(
    { group: 'Pets', name: 'Pet food', qty: `${t.petDays} pet-days`, from: ALL },
    { group: 'Pets', name: 'Extra water for pets (included in the water total)', qty: `${round1(t.waterPets)} L`, from: ['us', 'uk'] },
  );
  return L;
}

export function round1(v: number): number { return Math.round(v * 10) / 10; }

export function listText(h: Household, t: Totals, items: KitItem[], region: Region): string {
  const lines = [`Emergency kit for ${t.people} people${h.pets ? ` and ${h.pets} pet${h.pets > 1 ? 's' : ''}` : ''}, ${h.days} days`, `Guidance: ${GUIDES[region].source}. Check the official source.`, ''];
  let g = '';
  for (const i of items) { if (i.group !== g) { g = i.group; lines.push(g + ':'); } lines.push(`  [ ] ${i.name}${i.qty ? ` (${i.qty})` : ''}`); }
  return lines.join('\n');
}
