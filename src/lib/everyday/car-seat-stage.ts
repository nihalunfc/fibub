// Car seat stage by country. Plain TypeScript, no DOM. A guide to the official wording, not legal advice:
// follow your seat's labels and check local law.
export type Country = 'ca' | 'us' | 'uk' | 'in';
export type Stage = 'rear' | 'forward' | 'booster' | 'belt';
export const STAGE_NAME: Record<Stage, string> = { rear: 'Rear-facing seat', forward: 'Forward-facing seat with harness', booster: 'Booster seat', belt: 'Adult seat belt' };
export const COUNTRIES: Record<Country, { name: string; source: string; url: string; checked: string; rule: string }> = {
  ca: { name: 'Canada', source: 'Transport Canada, Choosing a child car seat or booster seat', url: 'https://tc.canada.ca/en/road-transportation/child-car-seat-safety/choosing-child-car-seat-booster-seat', checked: 'checked 2026-12-08',
    rule: 'Rear-facing until the seat\'s weight or height limit; forward-facing seat at least 10 kg (22 lb); booster at least 18 kg (40 lb); seat-belt age, weight and height minimums vary by province.' },
  us: { name: 'United States', source: 'NHTSA, Car seats and booster seats', url: 'https://www.nhtsa.gov/vehicle-safety/car-seats-and-booster-seats', checked: 'checked 2026-12-08',
    rule: 'Birth to 12 months rear-facing; 1 to 3 years rear-facing as long as possible; 4 to 7 years forward-facing with harness and tether; 8 to 12 years booster until the belt fits; back seat through age 12. State laws differ; the AAP page was not re-opened.' },
  uk: { name: 'United Kingdom', source: 'GOV.UK, Child car seats: the rules', url: 'https://www.gov.uk/child-car-seats-the-rules', checked: 'checked 2026-12-08',
    rule: 'A car seat is needed until age 12 or 135 cm, whichever comes first. Height-based (R129) seats stay rear-facing until the child is over 15 months. Weight-based (R44) groups: 0 to 10 kg, 0+ to 13 kg, 1 is 9 to 18 kg, 2 is 15 to 25 kg, 3 is 22 to 36 kg.' },
  in: { name: 'India', source: 'Ministry of Road Transport and Highways (MoRTH), child restraint rules under the Motor Vehicles Act', url: 'https://morth.nic.in/', checked: 'not re-opened',
    rule: 'India\'s official child-restraint rule (including any 2024 MoRTH change for young children) could not be confirmed from an official page. fibub shows the general international stages below. Check the official source.' },
};
export interface Input { country: Country; ageMonths: number; kg: number; cm: number }
export interface Result { stage: Stage; headline: string; why: string[]; notes: string[]; warn: string[] }
const BELT_CM = 145; // common guidance for belt fit (about 4 ft 9 in); the official pages opened did not state it.
export function stageFor(i: Input): Result | null {
  const { country: c, ageMonths: a, kg, cm } = i;
  if (!(a >= 0 && a <= 18 * 12) || !(kg > 0 && kg <= 120) || !(cm > 0 && cm <= 220)) return null;
  const why: string[] = [], notes: string[] = [], warn: string[] = [];
  let stage: Stage;
  const beltFit = cm >= BELT_CM;
  if (c === 'uk') {
    if (a < 15) { stage = 'rear'; why.push('UK: height-based (R129) seats must be rear-facing until the child is over 15 months.'); }
    else if (a >= 12 * 12 || cm >= 135) { stage = 'belt'; why.push('UK: a car seat is needed until 12 years or 135 cm, whichever comes first. After that, a seat belt.'); }
    else if (kg < 15) { stage = 'forward'; why.push('UK: under 15 kg, use a harness seat (weight groups 0+ and 1 go to 13 and 18 kg).'); notes.push('Rear-facing is safer for longer where the seat allows it; the law only requires it to 15 months.'); }
    else { stage = 'booster'; why.push('UK: from 15 kg, weight groups 2 and 3 (15 to 36 kg) use a booster or high-backed booster with the seat belt.'); if (kg <= 18) notes.push('At 15 to 18 kg a group 1 harness seat is also allowed.'); }
  } else if (c === 'ca') {
    if (kg < 10) { stage = 'rear'; why.push('Canada: forward-facing needs at least 10 kg (22 lb); keep rear-facing until the seat\'s limit.'); }
    else if (a < 24) { stage = 'rear'; why.push('Keep rear-facing until the seat\'s weight or height limit; at 10 kg or more forward-facing is allowed but rear-facing is safer for longer.'); notes.push('Under 2 years, many experts and the usual advice is to stay rear-facing as long as the seat allows.'); }
    else if (kg < 18) { stage = 'forward'; why.push('Canada: forward-facing seat from at least 10 kg; booster only from at least 18 kg (40 lb).'); }
    else if (!beltFit && a < 12 * 12) { stage = 'booster'; why.push('Canada: booster seat from at least 18 kg (40 lb), until the belt fits.'); }
    else { stage = 'belt'; why.push('The belt can be used once it fits; minimum age, weight and height vary by province.'); }
  } else if (c === 'us') {
    if (a < 12) { stage = 'rear'; why.push('NHTSA: birth to 12 months, always rear-facing.'); }
    else if (a < 48) { stage = 'rear'; why.push('NHTSA: 1 to 3 years, rear-facing as long as possible, up to the seat\'s top height or weight limit.'); notes.push('Only when the child outgrows the rear-facing limit move to forward-facing with a harness and tether.'); }
    else if (a < 96) { stage = 'forward'; why.push('NHTSA: 4 to 7 years, forward-facing with a harness and tether until the seat\'s top limit, then a booster.'); }
    else if (!beltFit && a < 13 * 12) { stage = 'booster'; why.push('NHTSA: 8 to 12 years, a booster until the adult belt fits properly.'); }
    else { stage = 'belt'; why.push('NHTSA: the child can use the seat belt once it fits properly; stay in the back seat at least through age 12.'); }
  } else {
    if (a < 15) { stage = 'rear'; why.push('General international stages: rear-facing for infants and young toddlers.'); }
    else if (a < 48 || kg < 18) { stage = a < 24 ? 'rear' : 'forward'; why.push(a < 24 ? 'Rear-facing is safest for as long as the seat allows.' : 'Forward-facing harness seat until the seat\'s limit.'); }
    else if (!beltFit && a < 13 * 12) { stage = 'booster'; why.push('Booster until the adult belt fits across the chest and upper thighs.'); }
    else { stage = 'belt'; why.push('The adult belt can be used once it fits properly.'); }
  }
  if (stage === 'belt' && !beltFit && c !== 'uk') warn.push(`Under about ${BELT_CM} cm the belt often sits on the neck and tummy: a booster may still be better.`);
  if (stage === 'belt' && a < 12 * 12) notes.push('Keep children in the back seat while they are young.');
  if (stage === 'booster') notes.push('Belt fit check: lap belt low across the upper thighs, shoulder belt across the middle of the chest and shoulder, not the neck.');
  return { stage, headline: STAGE_NAME[stage], why, notes, warn };
}
