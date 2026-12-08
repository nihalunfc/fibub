// How to write a postal address for common destination countries. Plain TypeScript, no DOM.
// Sources: UPU (Universal Postal Union) address information and national postal operators, checked 2026-12-07.
// Postal rules change, so check with the postal service before sending anything important.
export interface Country {
  code: string; name: string;
  lines: string[];            // line templates with {name} {street} {number} {unit} {city} {region} {postcode} {pobox}
  postcode: string | null;    // validator regex (matched against the trimmed, upper-case value), null = no postcode system in common use
  example: string;            // example postcode (or '' if none)
  regionLabel: string;        // what the region box means here, '' if the template has no region
  capsCity?: boolean;         // post town is written in capitals
  tips: string;
}
const c = (code: string, name: string, lines: string[], postcode: string | null, example: string, regionLabel: string, tips: string, capsCity = false): Country =>
  ({ code, name, lines, postcode, example, regionLabel, tips, capsCity });
const STD = ['{name}', '{unit}'];
const A = (...mid: string[]) => [...STD, ...mid];

export const COUNTRIES: Country[] = [
  c('US', 'United States', A('{number} {street}', '{city} {region} {postcode}'), '^\\d{5}(-\\d{4})?$', '94105', 'State (2 letters)', 'Write the state as its 2-letter code (CA, NY). There is no comma between the state and the ZIP code. ZIP+4 (94105-1804) is optional. Apartment or suite goes on its own line or after the street.'),
  c('CA', 'Canada', A('{number} {street}', '{city} {region} {postcode}'), '^[ABCEGHJ-NPRSTVXY]\\d[ABCEGHJ-NPRSTV-Z] ?\\d[ABCEGHJ-NPRSTV-Z]\\d$', 'K1A 0B1', 'Province (2 letters)', 'The postal code alternates letter, digit, letter, space, digit, letter, digit. Province is a 2-letter code (ON, BC). A flat number may come first: 4-123 Main St.'),
  c('GB', 'United Kingdom', ['{name}', '{unit}', '{number} {street}', '{city}', '{region}', '{postcode}'], '^[A-Z]{1,2}\\d[A-Z\\d]? ?\\d[A-Z]{2}$', 'SW1A 1AA', 'County (optional)', 'The postcode goes on its own last line, and the post town is in capitals. The county is optional. The outward and inward parts of the postcode are separated by one space.', true),
  c('IE', 'Ireland', ['{name}', '{unit}', '{number} {street}', '{city}', '{region}', '{postcode}'], '^[ACDEFHKNPRTVWXY]\\d{2} ?[0-9ACDEFHKNPRTVWXY]{4}$', 'D02 AF30', 'County', 'The Eircode has 7 characters and identifies one address. Counties are written as Co. Cork or just the name. Dublin uses district numbers such as Dublin 2.'),
  c('AU', 'Australia', A('{number} {street}', '{city} {region} {postcode}'), '^\\d{4}$', '2000', 'State (NSW, VIC...)', 'State or territory is written in capitals (NSW, VIC, QLD, WA, SA, TAS, ACT, NT). Postcodes have 4 digits. A unit goes before the number: Unit 5/12 Smith St.'),
  c('NZ', 'New Zealand', A('{number} {street}', '{city} {postcode}'), '^\\d{4}$', '6011', '', 'Postcodes have 4 digits and follow the city. Rural addresses use RD numbers and a rural delivery postcode.'),
  c('IN', 'India', A('{number} {street}', '{city} {postcode}', '{region}'), '^[1-9]\\d{5}$', '110001', 'State', 'The PIN code has 6 digits and never starts with 0. Add a landmark in the address line, as it helps local delivery. The city and PIN are commonly written together, with the state below.'),
  c('PK', 'Pakistan', A('{number} {street}', '{city} {postcode}'), '^\\d{5}$', '44000', '', 'Postal codes have 5 digits. Add the area or sector, for example F-7, Islamabad.'),
  c('BD', 'Bangladesh', A('{number} {street}', '{city}-{postcode}'), '^\\d{4}$', '1205', '', 'Postcodes have 4 digits and are often written after a dash following the city (Dhaka-1205). Add the thana or area name in the street line.'),
  c('LK', 'Sri Lanka', A('{number} {street}', '{city} {postcode}'), '^\\d{5}$', '00100', '', 'Postal codes have 5 digits and can start with 0 (Colombo 1 is 00100), so keep it as text.'),
  c('NP', 'Nepal', A('{number} {street}', '{city} {postcode}'), '^\\d{5}$', '44600', '', 'Postal codes have 5 digits. Many addresses use a ward number and a tole (area) name rather than street numbers.'),
  c('AE', 'United Arab Emirates', ['{name}', '{unit}', '{number} {street}', 'P.O. Box {pobox}', '{city}', '{region}'], null, '', 'Emirate', 'Most of the UAE does not use postcodes. Mail normally goes to a PO Box, or a courier uses a building name, street and landmark. Add the emirate (Dubai, Abu Dhabi, Sharjah) under the city.'),
  c('SA', 'Saudi Arabia', A('{number} {street}', '{city} {postcode}'), '^\\d{5}(-\\d{4})?$', '12271', '', 'The postcode has 5 digits, and the national short address (4 letters and 4 digits, from Saudi Post) is the fastest way to be found. Write the district after the street.'),
  c('QA', 'Qatar', ['{name}', '{unit}', '{number} {street}', 'P.O. Box {pobox}', '{city}'], null, '', '', 'Qatar has no postcodes. Mail goes to a PO Box in Doha, and couriers use the zone, street and building numbers from the national address system.'),
  c('KW', 'Kuwait', A('{number} {street}', '{postcode} {city}'), '^\\d{5}$', '13001', '', 'The postcode has 5 digits and comes before the city. Give the block, street and building number. Many people also use a PO Box.'),
  c('BH', 'Bahrain', A('{number} {street}', '{city} {postcode}'), '^\\d{3,4}$', '317', '', 'Addresses use building, road and block numbers. The block number works as the postcode (3 or 4 digits). Most of the country uses PO Boxes for mail.'),
  c('OM', 'Oman', ['{name}', '{unit}', '{number} {street}', 'P.O. Box {pobox}', '{city} {postcode}'], '^\\d{3}$', '112', '', 'The postal code has 3 digits and goes with a PO Box. Home delivery is limited, so most mail goes to PO Boxes.'),
  c('DE', 'Germany', A('{street} {number}', '{postcode} {city}'), '^\\d{5}$', '10115', '', 'The street name comes before the house number. The 5-digit postcode comes before the city on the same line. No comma between them.'),
  c('FR', 'France', A('{number} {street}', '{postcode} {city}'), '^\\d{5}$', '75001', '', 'The number comes before the street, and the 5-digit postcode comes before the city, which is often written in capitals. Apartment, floor and building go on the line above the street.', true),
  c('IT', 'Italy', A('{street} {number}', '{postcode} {city} {region}'), '^\\d{5}$', '00184', 'Province (2 letters)', 'The street comes before the number. The province is a 2-letter code, such as RM for Rome, at the end of the last line.'),
  c('ES', 'Spain', A('{street}, {number}', '{postcode} {city}', '{region}'), '^\\d{5}$', '28013', 'Province', 'The street comes first, then a comma and the number. Floor and door can be added like 3o B. The first two digits of the postcode are the province.'),
  c('NL', 'Netherlands', A('{street} {number}', '{postcode} {city}'), '^\\d{4} ?[A-Z]{2}$', '1012 AB', '', 'The postcode is 4 digits and 2 letters with a space (1012 AB), and the 2 letters are capitals. Add the house number and any letter or addition after the street.'),
  c('BE', 'Belgium', A('{street} {number}', '{postcode} {city}'), '^\\d{4}$', '1000', '', 'The street comes before the number, and the 4-digit postcode before the city. Both Dutch and French names exist for many places, so use the one on the local sign.'),
  c('AT', 'Austria', A('{street} {number}', '{postcode} {city}'), '^\\d{4}$', '1010', '', 'The street comes before the number, and the 4-digit postcode before the city. Vienna districts are in the postcode: 1010 is the first district.'),
  c('CH', 'Switzerland', A('{street} {number}', '{postcode} {city}'), '^\\d{4}$', '8001', '', 'The street comes before the number, and the 4-digit postcode before the city. From abroad, a CH- prefix before the postcode is accepted.'),
  c('SE', 'Sweden', A('{street} {number}', '{postcode} {city}'), '^\\d{3} ?\\d{2}$', '114 55', '', 'The postcode has 5 digits, usually written 3 + 2 with a space. The street comes before the number.'),
  c('NO', 'Norway', A('{street} {number}', '{postcode} {city}'), '^\\d{4}$', '0150', '', 'The postcode has 4 digits and can start with 0. The street comes before the number.'),
  c('DK', 'Denmark', A('{street} {number}', '{postcode} {city}'), '^\\d{4}$', '1050', '', 'The street comes before the number. Floor and side can follow, like 3. th. (third floor, right).'),
  c('FI', 'Finland', A('{street} {number}', '{postcode} {city}'), '^\\d{5}$', '00100', '', 'The postcode has 5 digits and can start with 0. The city is written in capitals on the same line as the postcode.', true),
  c('PL', 'Poland', A('{street} {number}', '{postcode} {city}'), '^\\d{2}-\\d{3}$', '00-950', '', 'The postcode is 2 digits, a hyphen, then 3 digits. Write ul. before the street name, and use a slash for the flat: ul. Prosta 5/12.'),
  c('PT', 'Portugal', A('{street} {number}', '{postcode} {city}'), '^\\d{4}-\\d{3}$', '1000-001', '', 'The postcode is 4 digits, a hyphen, then 3 digits (1000-001). The floor and door follow the number, for example 2o Esq.'),
  c('GR', 'Greece', A('{street} {number}', '{postcode} {city}'), '^\\d{3} ?\\d{2}$', '105 57', '', 'The postcode has 5 digits, written 3 + 2 with a space. The street comes before the number.'),
  c('CZ', 'Czechia', A('{street} {number}', '{postcode} {city}'), '^\\d{3} ?\\d{2}$', '110 00', '', 'The postcode is 5 digits, written 3 + 2 with a space. The street comes before the number, and the house number is sometimes two numbers split by a slash.'),
  c('HU', 'Hungary', ['{name}', '{unit}', '{city}', '{street} {number}', '{postcode}'], '^\\d{4}$', '1051', '', 'The order is largest first: city, then street and number, then the 4-digit postcode on its own line. The street is written with its type, like utca (street).'),
  c('RO', 'Romania', A('{street} {number}', '{city}', '{region}', '{postcode}'), '^\\d{6}$', '010011', 'County', 'The postcode has 6 digits. Write Str. (street) before the name, then the number, block, staircase and flat.'),
  c('RU', 'Russia', A('{street} {number}', '{city}', '{region}', '{postcode}'), '^\\d{6}$', '101000', 'Region', 'Inside Russia the address runs from the country down to the person, which is the reverse of this. For international mail, write in Latin letters in this order. The 6-digit postcode is on the last line.'),
  c('TR', 'Turkey', A('{street} {number}', '{postcode} {city}'), '^\\d{5}$', '34000', '', 'Add the neighbourhood (Mah.) and district name in the street line. The 5-digit postcode comes before the city.'),
  c('CN', 'China', A('{number} {street}', '{city}', '{region} {postcode}'), '^\\d{6}$', '100000', 'Province', 'When written in Chinese, the order runs from big to small: province, city, district, street, number, then the person. In Latin letters use this order. Add the Chinese address if you can, since local couriers need it.'),
  c('JP', 'Japan', A('{number} {street}', '{city}', '{region} {postcode}'), '^\\d{3}-?\\d{4}$', '100-0001', 'Prefecture', 'Written in Japanese, the order runs from big to small: postcode, prefecture, city, ward, block, number, building, then the person. The 7-digit postcode is written 3-4 with a hyphen, often after the sign.'),
  c('KR', 'South Korea', A('{number} {street}', '{city}', '{region} {postcode}'), '^\\d{5}$', '04524', 'Province or metro city', 'The postcode has 5 digits. Written in Korean, the order runs from big to small. Use the road-name address, which is the official one.'),
  c('SG', 'Singapore', ['{name}', '{unit}', '{number} {street}', 'Singapore {postcode}'], '^\\d{6}$', '238823', '', 'The postcode has 6 digits and identifies a building. The unit goes as #floor-unit, for example #05-01. There is no separate city or state.'),
  c('MY', 'Malaysia', A('{number} {street}', '{postcode} {city}', '{region}'), '^\\d{5}$', '50450', 'State', 'The 5-digit postcode comes before the city, and the state goes below it. Add the taman (garden or estate) or jalan (road) name in the street line.'),
  c('TH', 'Thailand', A('{number} {street}', '{city}', '{region} {postcode}'), '^\\d{5}$', '10110', 'Province', 'The postcode has 5 digits and follows the province. Include the sub-district (tambon or khwaeng) and district (amphoe or khet) in the street line.'),
  c('ID', 'Indonesia', A('{street} {number}', '{city}', '{region} {postcode}'), '^\\d{5}$', '10110', 'Province', 'The postcode has 5 digits. Write Jl. before street names, and add the kelurahan and kecamatan (ward and sub-district) in the street line.'),
  c('PH', 'Philippines', A('{number} {street}', '{city} {postcode}', '{region}'), '^\\d{4}$', '1226', 'Province or region', 'The postcode has 4 digits and follows the city or municipality. Add the barangay in the second line. Metro Manila is written as the region.'),
  c('VN', 'Vietnam', A('{number} {street}', '{city}', '{postcode}'), '^\\d{5,6}$', '100000', '', 'Add the ward and district in the street line. Postcodes have 5 or 6 digits, and many people omit them.'),
  c('HK', 'Hong Kong', ['{name}', '{unit}', '{number} {street}', '{city}'], null, '', '', 'Hong Kong has no postcodes. Write the district and, for islands, the region (Hong Kong Island, Kowloon, New Territories) as the last line before the country.'),
  c('TW', 'Taiwan', A('{number} {street}', '{city}', '{region} {postcode}'), '^\\d{3}(\\d{2,3})?$', '100', 'County or city', 'Postcodes have 3 digits, or 5 to 6 with the longer form. In Chinese, the order runs from big to small. Add the Chinese address when you can.'),
  c('NG', 'Nigeria', A('{number} {street}', '{city} {postcode}', '{region}'), '^\\d{6}$', '100001', 'State', 'The postcode has 6 digits. Include the area or district, and write the state under the city. Landmarks help.'),
  c('KE', 'Kenya', ['{name}', '{unit}', '{number} {street}', 'P.O. Box {pobox}', '{postcode} {city}'], '^\\d{5}$', '00100', '', 'Most mail goes to a PO Box. The postal code has 5 digits and follows the box number. The 00100 code is Nairobi.'),
  c('ZA', 'South Africa', A('{number} {street}', '{city}', '{postcode}'), '^\\d{4}$', '0001', '', 'The postcode has 4 digits and can start with 0. Write the suburb in the street line. Street and PO Box codes differ, so use the right one.'),
  c('EG', 'Egypt', A('{number} {street}', '{city}', '{region} {postcode}'), '^\\d{5}$', '11511', 'Governorate', 'The postal code has 5 digits. Add the district and a landmark, as many streets are known by their landmarks.'),
  c('GH', 'Ghana', A('{number} {street}', '{city} {postcode}'), '^[A-Z]{2}-\\d{3,4}-\\d{4}$', 'GA-543-1234', '', 'The postcode is the GhanaPostGPS digital address: 2 letters, 3 or 4 digits, then 4 digits, joined with hyphens. It points at a specific building.'),
  c('TZ', 'Tanzania', ['{name}', '{unit}', '{number} {street}', 'P.O. Box {pobox}', '{postcode} {city}'], '^\\d{5}$', '11101', '', 'Many addresses are PO Boxes. The postcode has 5 digits and follows the box.'),
  c('ET', 'Ethiopia', ['{name}', '{unit}', '{number} {street}', 'P.O. Box {pobox}', '{postcode} {city}'], '^\\d{4}$', '1000', '', 'Most mail goes to PO Boxes. The postcode has 4 digits, and 1000 is Addis Ababa.'),
  c('MX', 'Mexico', A('{street} {number}', '{postcode} {city} {region}'), '^\\d{5}$', '06600', 'State', 'Add the colonia (neighbourhood) in the second line. The 5-digit postcode comes before the city. The state name or short form follows the city.'),
  c('BR', 'Brazil', A('{street}, {number}', '{city} - {region}', '{postcode}'), '^\\d{5}-?\\d{3}$', '01310-100', 'State (2 letters)', 'The street comes first, then a comma and the number. The postcode (CEP) is 5 digits, a hyphen, then 3 digits. The state is a 2-letter code.'),
  c('AR', 'Argentina', A('{street} {number}', '{postcode} {city}', '{region}'), '^[A-Z]?\\d{4}([A-Z]{3})?$', 'C1002AAA', 'Province', 'The old 4-digit postcode and the newer CPA (a letter, 4 digits and 3 letters, like C1002AAA) are both accepted. The street comes before the number.'),
  c('CL', 'Chile', A('{street} {number}', '{postcode} {city}', '{region}'), '^\\d{7}$', '8320000', 'Region', 'The postcode has 7 digits. The street comes before the number. Add the comuna (district) with the city.'),
  c('CO', 'Colombia', A('{street} {number}', '{city}', '{region} {postcode}'), '^\\d{6}$', '110111', 'Department', 'The postcode has 6 digits. Street numbers follow a grid, such as Calle 72 No. 10-34.'),
  c('IL', 'Israel', A('{street} {number}', '{city} {postcode}'), '^\\d{7}$', '9195001', '', 'The postcode has 7 digits. The street comes before the number. Add the apartment and entrance if the building has several.'),
  c('JO', 'Jordan', A('{number} {street}', '{city} {postcode}'), '^\\d{5}$', '11118', '', 'The postcode has 5 digits. Mail goes to a PO Box or a street address with a building number.'),
  c('MA', 'Morocco', A('{number} {street}', '{postcode} {city}'), '^\\d{5}$', '20000', '', 'The 5-digit postcode comes before the city. Many addresses are PO Boxes or use the building and street name.'),
];

export const byCode = (code: string): Country | undefined => COUNTRIES.find((x) => x.code === code);

export interface Fields { name?: string; street?: string; number?: string; unit?: string; city?: string; region?: string; postcode?: string; pobox?: string }
export const clean = (s: string): string =>
  s.replace(/\s+/g, ' ').replace(/(^|\s)([,\-]\s*)+(?=[,\-]|$)/g, '$1').replace(/\s+,/g, ',').replace(/^[\s,\-]+|[\s,\-]+$/g, '').trim();

/** The label as lines, in the order that country uses. `fromAbroad` adds the country name in capitals at the end. */
export function formatAddress(co: Country, f: Fields, fromAbroad = true): string[] {
  const val = (k: string): string => {
    let v = ((f as Record<string, string | undefined>)[k] ?? '').trim();
    if (k === 'postcode') v = v.toUpperCase();
    if (k === 'city' && co.capsCity) v = v.toUpperCase();
    return v;
  };
  const out: string[] = [];
  for (const t of co.lines) {
    const toks = [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    // a line with a fixed word (like "P.O. Box") only shows when its value is filled in
    if (toks.length === 1 && t !== '{' + toks[0] + '}' && !val(toks[0])) continue;
    const line = clean(t.replace(/\{(\w+)\}/g, (_, k) => val(k)));
    if (line) out.push(line);
  }
  if (fromAbroad) out.push(co.name.toUpperCase());
  return out;
}
/** null = fine or empty, otherwise a plain-English problem. */
export function checkPostcode(co: Country, raw: string): { ok: boolean; message: string } {
  const v = raw.trim().toUpperCase();
  if (!co.postcode) return { ok: true, message: co.name + ' does not use postcodes in most addresses.' };
  if (!v) return { ok: true, message: 'Example: ' + co.example };
  return new RegExp(co.postcode).test(v) ? { ok: true, message: 'Looks like a valid ' + co.name + ' postcode format.' } : { ok: false, message: 'Does not match the ' + co.name + ' postcode format. Example: ' + co.example };
}
export const fieldsUsed = (co: Country): string[] => {
  const s = new Set<string>();
  for (const t of co.lines) for (const m of t.matchAll(/\{(\w+)\}/g)) s.add(m[1]);
  return [...s];
};
