// Calling codes and the "how to dial from X to Y" logic. Plain TypeScript, no DOM.
// Compiled 2026-12-07 from the ITU-T E.164 list of assigned country calling codes (itu.int, "List of ITU-T Recommendation E.164 assigned country codes")
// and the open numbering-plan metadata of Google's libphonenumber (Apache License 2.0), checked against each other.
// Row: [ISO 3166 code, name, calling code (digits), international exit prefix (IDD), trunk prefix (''), area codes for shared +1 codes, 1 if other exit codes exist (carrier codes)]
// Numbering plans change, so always check the official source (the country's telecom regulator) for a number that matters.
export type Row = [string, string, string, string, string, string, number];
export const DATA_DATE = '2026-12-07';
export const DATA: Row[] = [
  ["AF", "Afghanistan", "93", "00", "0", "", 0],
  ["AX", "Aland Islands", "358", "00", "0", "", 1],
  ["AL", "Albania", "355", "00", "0", "", 0],
  ["DZ", "Algeria", "213", "00", "0", "", 0],
  ["AS", "American Samoa", "1", "011", "1", "684", 0],
  ["AD", "Andorra", "376", "00", "", "", 0],
  ["AO", "Angola", "244", "00", "", "", 0],
  ["AI", "Anguilla", "1", "011", "1", "264", 0],
  ["AG", "Antigua and Barbuda", "1", "011", "1", "268", 0],
  ["AR", "Argentina", "54", "00", "0", "", 0],
  ["AM", "Armenia", "374", "00", "0", "", 0],
  ["AW", "Aruba", "297", "00", "", "", 0],
  ["AC", "Ascension Island", "247", "00", "", "", 0],
  ["AU", "Australia", "61", "0011", "0", "", 1],
  ["AT", "Austria", "43", "00", "0", "", 0],
  ["AZ", "Azerbaijan", "994", "00", "0", "", 0],
  ["BS", "Bahamas", "1", "011", "1", "242", 0],
  ["BH", "Bahrain", "973", "00", "", "", 0],
  ["BD", "Bangladesh", "880", "00", "0", "", 0],
  ["BB", "Barbados", "1", "011", "1", "246", 0],
  ["BY", "Belarus", "375", "810", "8", "", 0],
  ["BE", "Belgium", "32", "00", "0", "", 0],
  ["BZ", "Belize", "501", "00", "", "", 0],
  ["BJ", "Benin", "229", "00", "", "", 0],
  ["BM", "Bermuda", "1", "011", "1", "441", 0],
  ["BT", "Bhutan", "975", "00", "", "", 0],
  ["BO", "Bolivia", "591", "00", "0", "", 1],
  ["BA", "Bosnia and Herzegovina", "387", "00", "0", "", 0],
  ["BW", "Botswana", "267", "00", "", "", 0],
  ["BR", "Brazil", "55", "00", "0", "", 1],
  ["IO", "British Indian Ocean Territory", "246", "00", "", "", 0],
  ["VG", "British Virgin Islands", "1", "011", "1", "284", 0],
  ["BN", "Brunei", "673", "00", "", "", 0],
  ["BG", "Bulgaria", "359", "00", "0", "", 0],
  ["BF", "Burkina Faso", "226", "00", "", "", 0],
  ["BI", "Burundi", "257", "00", "", "", 0],
  ["KH", "Cambodia", "855", "001", "0", "", 1],
  ["CM", "Cameroon", "237", "00", "", "", 0],
  ["CA", "Canada", "1", "011", "1", "", 0],
  ["CV", "Cape Verde (Cabo Verde)", "238", "0", "", "", 0],
  ["BQ", "Caribbean Netherlands", "599", "00", "", "", 0],
  ["KY", "Cayman Islands", "1", "011", "1", "345", 0],
  ["CF", "Central African Republic", "236", "00", "", "", 0],
  ["TD", "Chad", "235", "00", "", "", 1],
  ["CL", "Chile", "56", "00", "", "", 1],
  ["CN", "China", "86", "00", "0", "", 1],
  ["CX", "Christmas Island", "61", "0011", "0", "", 1],
  ["CC", "Cocos (Keeling) Islands", "61", "0011", "0", "", 1],
  ["CO", "Colombia", "57", "00", "0", "", 1],
  ["KM", "Comoros", "269", "00", "", "", 0],
  ["CD", "Congo (Democratic Republic)", "243", "00", "0", "", 0],
  ["CG", "Congo (Republic)", "242", "00", "", "", 0],
  ["CK", "Cook Islands", "682", "00", "", "", 0],
  ["CR", "Costa Rica", "506", "00", "", "", 0],
  ["HR", "Croatia", "385", "00", "0", "", 0],
  ["CU", "Cuba", "53", "119", "0", "", 0],
  ["CW", "Curacao", "599", "00", "", "", 0],
  ["CY", "Cyprus", "357", "00", "", "", 0],
  ["CZ", "Czechia (Czech Republic)", "420", "00", "", "", 0],
  ["DK", "Denmark", "45", "00", "", "", 0],
  ["DJ", "Djibouti", "253", "00", "", "", 0],
  ["DM", "Dominica", "1", "011", "1", "767", 0],
  ["DO", "Dominican Republic", "1", "011", "1", "809, 829, 849", 0],
  ["EC", "Ecuador", "593", "00", "0", "", 0],
  ["EG", "Egypt", "20", "00", "0", "", 0],
  ["SV", "El Salvador", "503", "00", "", "", 0],
  ["GQ", "Equatorial Guinea", "240", "00", "", "", 0],
  ["ER", "Eritrea", "291", "00", "0", "", 0],
  ["EE", "Estonia", "372", "00", "", "", 0],
  ["SZ", "Eswatini (Swaziland)", "268", "00", "", "", 0],
  ["ET", "Ethiopia", "251", "00", "0", "", 0],
  ["FK", "Falkland Islands", "500", "00", "", "", 0],
  ["FO", "Faroe Islands", "298", "00", "", "", 0],
  ["FJ", "Fiji", "679", "00", "", "", 1],
  ["FI", "Finland", "358", "00", "0", "", 1],
  ["FR", "France", "33", "00", "0", "", 0],
  ["GF", "French Guiana", "594", "00", "0", "", 0],
  ["PF", "French Polynesia", "689", "00", "", "", 0],
  ["GA", "Gabon", "241", "00", "", "", 0],
  ["GM", "Gambia", "220", "00", "", "", 0],
  ["GE", "Georgia", "995", "00", "0", "", 0],
  ["DE", "Germany", "49", "00", "0", "", 0],
  ["GH", "Ghana", "233", "00", "0", "", 0],
  ["GI", "Gibraltar", "350", "00", "", "", 0],
  ["GR", "Greece", "30", "00", "", "", 0],
  ["GL", "Greenland", "299", "00", "", "", 0],
  ["GD", "Grenada", "1", "011", "1", "473", 0],
  ["GP", "Guadeloupe", "590", "00", "0", "", 0],
  ["GU", "Guam", "1", "011", "1", "671", 0],
  ["GT", "Guatemala", "502", "00", "", "", 0],
  ["GG", "Guernsey", "44", "00", "0", "", 0],
  ["GN", "Guinea", "224", "00", "", "", 0],
  ["GW", "Guinea-Bissau", "245", "00", "", "", 0],
  ["GY", "Guyana", "592", "001", "", "", 0],
  ["HT", "Haiti", "509", "00", "", "", 0],
  ["HN", "Honduras", "504", "00", "", "", 0],
  ["HK", "Hong Kong", "852", "001", "", "", 1],
  ["HU", "Hungary", "36", "00", "06", "", 0],
  ["IS", "Iceland", "354", "00", "", "", 1],
  ["IN", "India", "91", "00", "0", "", 0],
  ["ID", "Indonesia", "62", "001", "0", "", 1],
  ["IR", "Iran", "98", "00", "0", "", 0],
  ["IQ", "Iraq", "964", "00", "0", "", 0],
  ["IE", "Ireland", "353", "00", "0", "", 0],
  ["IM", "Isle of Man", "44", "00", "0", "", 0],
  ["IL", "Israel", "972", "00", "0", "", 1],
  ["IT", "Italy", "39", "00", "", "", 0],
  ["CI", "Ivory Coast", "225", "00", "", "", 0],
  ["JM", "Jamaica", "1", "011", "1", "876, 658", 0],
  ["JP", "Japan", "81", "010", "0", "", 0],
  ["JE", "Jersey", "44", "00", "0", "", 0],
  ["JO", "Jordan", "962", "00", "0", "", 0],
  ["KZ", "Kazakhstan", "7", "810", "8", "", 0],
  ["KE", "Kenya", "254", "000", "0", "", 0],
  ["KI", "Kiribati", "686", "00", "0", "", 0],
  ["XK", "Kosovo", "383", "00", "0", "", 0],
  ["KW", "Kuwait", "965", "00", "", "", 0],
  ["KG", "Kyrgyzstan", "996", "00", "0", "", 0],
  ["LA", "Laos", "856", "00", "0", "", 0],
  ["LV", "Latvia", "371", "00", "", "", 0],
  ["LB", "Lebanon", "961", "00", "0", "", 0],
  ["LS", "Lesotho", "266", "00", "", "", 0],
  ["LR", "Liberia", "231", "00", "0", "", 0],
  ["LY", "Libya", "218", "00", "0", "", 0],
  ["LI", "Liechtenstein", "423", "00", "0", "", 0],
  ["LT", "Lithuania", "370", "00", "0", "", 0],
  ["LU", "Luxembourg", "352", "00", "", "", 0],
  ["MO", "Macao", "853", "00", "", "", 0],
  ["MG", "Madagascar", "261", "00", "0", "", 0],
  ["MW", "Malawi", "265", "00", "0", "", 0],
  ["MY", "Malaysia", "60", "00", "0", "", 0],
  ["MV", "Maldives", "960", "00", "", "", 1],
  ["ML", "Mali", "223", "00", "", "", 0],
  ["MT", "Malta", "356", "00", "", "", 0],
  ["MH", "Marshall Islands", "692", "011", "1", "", 0],
  ["MQ", "Martinique", "596", "00", "0", "", 0],
  ["MR", "Mauritania", "222", "00", "", "", 0],
  ["MU", "Mauritius", "230", "00", "", "", 1],
  ["YT", "Mayotte", "262", "00", "0", "", 0],
  ["MX", "Mexico", "52", "00", "", "", 1],
  ["FM", "Micronesia", "691", "00", "", "", 0],
  ["MD", "Moldova", "373", "00", "0", "", 0],
  ["MC", "Monaco", "377", "00", "0", "", 0],
  ["MN", "Mongolia", "976", "001", "0", "", 0],
  ["ME", "Montenegro", "382", "00", "0", "", 0],
  ["MS", "Montserrat", "1", "011", "1", "664", 0],
  ["MA", "Morocco", "212", "00", "0", "", 0],
  ["MZ", "Mozambique", "258", "00", "", "", 0],
  ["MM", "Myanmar (Burma)", "95", "00", "0", "", 0],
  ["NA", "Namibia", "264", "00", "0", "", 0],
  ["NR", "Nauru", "674", "00", "", "", 0],
  ["NP", "Nepal", "977", "00", "0", "", 0],
  ["NL", "Netherlands", "31", "00", "0", "", 0],
  ["NC", "New Caledonia", "687", "00", "", "", 0],
  ["NZ", "New Zealand", "64", "00", "0", "", 1],
  ["NI", "Nicaragua", "505", "00", "", "", 0],
  ["NE", "Niger", "227", "00", "", "", 0],
  ["NG", "Nigeria", "234", "009", "0", "", 0],
  ["NU", "Niue", "683", "00", "", "", 0],
  ["NF", "Norfolk Island", "672", "00", "", "", 0],
  ["KP", "North Korea", "850", "00", "0", "", 1],
  ["MK", "North Macedonia", "389", "00", "0", "", 0],
  ["MP", "Northern Mariana Islands", "1", "011", "1", "670", 0],
  ["NO", "Norway", "47", "00", "", "", 0],
  ["OM", "Oman", "968", "00", "", "", 0],
  ["PK", "Pakistan", "92", "00", "0", "", 0],
  ["PW", "Palau", "680", "011", "", "", 0],
  ["PS", "Palestine", "970", "00", "0", "", 0],
  ["PA", "Panama", "507", "00", "", "", 0],
  ["PG", "Papua New Guinea", "675", "00", "", "", 1],
  ["PY", "Paraguay", "595", "00", "0", "", 0],
  ["PE", "Peru", "51", "00", "0", "", 1],
  ["PH", "Philippines", "63", "00", "0", "", 0],
  ["PL", "Poland", "48", "00", "", "", 0],
  ["PT", "Portugal", "351", "00", "", "", 0],
  ["PR", "Puerto Rico", "1", "011", "1", "787, 939", 0],
  ["QA", "Qatar", "974", "00", "", "", 0],
  ["RE", "Reunion", "262", "00", "0", "", 0],
  ["RO", "Romania", "40", "00", "0", "", 0],
  ["RU", "Russia", "7", "810", "8", "", 0],
  ["RW", "Rwanda", "250", "00", "0", "", 0],
  ["BL", "Saint Barthelemy", "590", "00", "0", "", 0],
  ["SH", "Saint Helena", "290", "00", "", "", 0],
  ["KN", "Saint Kitts and Nevis", "1", "011", "1", "869", 0],
  ["LC", "Saint Lucia", "1", "011", "1", "758", 0],
  ["MF", "Saint Martin (France)", "590", "00", "0", "", 0],
  ["PM", "Saint Pierre and Miquelon", "508", "00", "0", "", 0],
  ["VC", "Saint Vincent and the Grenadines", "1", "011", "1", "784", 0],
  ["WS", "Samoa", "685", "0", "", "", 0],
  ["SM", "San Marino", "378", "00", "", "", 0],
  ["ST", "Sao Tome and Principe", "239", "00", "", "", 0],
  ["SA", "Saudi Arabia", "966", "00", "0", "", 0],
  ["SN", "Senegal", "221", "00", "", "", 0],
  ["RS", "Serbia", "381", "00", "0", "", 0],
  ["SC", "Seychelles", "248", "00", "", "", 1],
  ["SL", "Sierra Leone", "232", "00", "0", "", 0],
  ["SG", "Singapore", "65", "001", "", "", 1],
  ["SX", "Sint Maarten", "1", "011", "1", "721", 0],
  ["SK", "Slovakia", "421", "00", "0", "", 0],
  ["SI", "Slovenia", "386", "00", "0", "", 1],
  ["SB", "Solomon Islands", "677", "00", "", "", 1],
  ["SO", "Somalia", "252", "00", "0", "", 0],
  ["ZA", "South Africa", "27", "00", "0", "", 0],
  ["KR", "South Korea", "82", "001", "0", "", 1],
  ["SS", "South Sudan", "211", "00", "0", "", 0],
  ["ES", "Spain", "34", "00", "", "", 0],
  ["LK", "Sri Lanka", "94", "00", "0", "", 0],
  ["SD", "Sudan", "249", "00", "0", "", 0],
  ["SR", "Suriname", "597", "00", "", "", 0],
  ["SJ", "Svalbard and Jan Mayen", "47", "00", "", "", 0],
  ["SE", "Sweden", "46", "00", "0", "", 0],
  ["CH", "Switzerland", "41", "00", "0", "", 0],
  ["SY", "Syria", "963", "00", "0", "", 0],
  ["TW", "Taiwan", "886", "002", "0", "", 1],
  ["TJ", "Tajikistan", "992", "810", "", "", 0],
  ["TZ", "Tanzania", "255", "000", "0", "", 1],
  ["TH", "Thailand", "66", "001", "0", "", 1],
  ["TL", "Timor-Leste (East Timor)", "670", "00", "", "", 0],
  ["TG", "Togo", "228", "00", "", "", 0],
  ["TK", "Tokelau", "690", "00", "", "", 0],
  ["TO", "Tonga", "676", "00", "", "", 0],
  ["TT", "Trinidad and Tobago", "1", "011", "1", "868", 0],
  ["TA", "Tristan da Cunha", "290", "00", "", "", 0],
  ["TN", "Tunisia", "216", "00", "", "", 0],
  ["TR", "Turkey", "90", "00", "0", "", 0],
  ["TM", "Turkmenistan", "993", "810", "8", "", 0],
  ["TC", "Turks and Caicos Islands", "1", "011", "1", "649", 0],
  ["TV", "Tuvalu", "688", "00", "", "", 0],
  ["UG", "Uganda", "256", "000", "0", "", 1],
  ["UA", "Ukraine", "380", "00", "0", "", 0],
  ["AE", "United Arab Emirates", "971", "00", "0", "", 0],
  ["GB", "United Kingdom", "44", "00", "0", "", 0],
  ["US", "United States", "1", "011", "1", "", 0],
  ["UY", "Uruguay", "598", "00", "0", "", 1],
  ["VI", "US Virgin Islands", "1", "011", "1", "340", 0],
  ["UZ", "Uzbekistan", "998", "00", "", "", 0],
  ["VU", "Vanuatu", "678", "00", "", "", 0],
  ["VA", "Vatican City", "39", "00", "", "", 0],
  ["VE", "Venezuela", "58", "00", "0", "", 0],
  ["VN", "Vietnam", "84", "00", "0", "", 0],
  ["WF", "Wallis and Futuna", "681", "00", "", "", 0],
  ["EH", "Western Sahara", "212", "00", "0", "", 0],
  ["YE", "Yemen", "967", "00", "0", "", 0],
  ["ZM", "Zambia", "260", "00", "0", "", 0],
  ["ZW", "Zimbabwe", "263", "00", "0", "", 0],
];

export interface Country { iso: string; name: string; cc: string; idd: string; trunk: string; area: string; carriers: boolean }
export const COUNTRIES: Country[] = DATA.map(([iso, name, cc, idd, trunk, area, c]) => ({ iso, name, cc, idd, trunk, area, carriers: c === 1 }));
export const byIso = (iso: string): Country | undefined => COUNTRIES.find((c) => c.iso === iso);
const ALIASES: Record<string, string> = { USA: 'US', America: 'US', UK: 'GB', Britain: 'GB', England: 'GB', Scotland: 'GB', Wales: 'GB', UAE: 'AE', Emirates: 'AE', Dubai: 'AE', Holland: 'NL', Burma: 'MM', Swaziland: 'SZ', Czech: 'CZ', Macedonia: 'MK', Turkiye: 'TR', 'South Korea': 'KR', Korea: 'KR', Russia: 'RU', Vatican: 'VA' };

/** Case-insensitive search by name, ISO code, calling code ("91", "+91", "+1 876") or a common nickname such as UK or UAE. */
export function search(query: string, list: Country[] = COUNTRIES): Country[] {
  const q = query.trim().toLowerCase().replace(/^\+/, '');
  if (!q) return list;
  const alias = Object.entries(ALIASES).filter(([k]) => k.toLowerCase().includes(q)).map(([, v]) => v);
  const digits = q.replace(/[^\d]/g, '');
  return list.filter((c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q || alias.includes(c.iso) || (/^\d/.test(q) && (c.cc.startsWith(digits) || (c.area && c.area.split(', ').some((a) => (c.cc + a).startsWith(digits) || (digits.length >= 3 && a.startsWith(digits))))))
  );
}
/** Calling code as people write it: +44, or +1 876 for a shared +1 territory. */
export const plusCode = (c: Country): string => '+' + c.cc + (c.area ? ' ' + c.area.replace(/, /g, ' / ') : '');

export interface Dial { ok: boolean; national: string; plus: string; dial: string; domestic: string; steps: string[]; notes: string[] }
/** Digits of the number with the destination's trunk prefix removed (a leading 0 in the UK, 8 in Russia, 1 in the US and Canada). */
export function nationalDigits(input: string, to: Country): { digits: string; stripped: boolean } {
  let d = input.replace(/[^\d]/g, '');
  if (to.trunk && d.startsWith(to.trunk) && (to.cc !== '1' || d.length === 11)) return { digits: d.slice(to.trunk.length), stripped: true };
  return { digits: d, stripped: false };
}
/**
 * How to dial a number written in the destination country's style, from a phone in `from`.
 * The input may include the trunk prefix (07911 123456); it is removed for international calls.
 * A number already in international form (starting with + or the destination's calling code) is left alone and reported in notes.
 */
export function buildDial(from: Country, to: Country, input: string): Dial {
  const notes: string[] = [], steps: string[] = [], raw = input.trim();
  const empty: Dial = { ok: false, national: '', plus: '', dial: '', domestic: '', steps, notes };
  if (!/\d/.test(raw)) return empty;
  let text = raw;
  if (raw.startsWith('+')) {
    if (raw.replace(/[^\d]/g, '').startsWith(to.cc)) { text = raw.replace(/[^\d]/g, '').slice(to.cc.length); notes.push(`The +${to.cc} at the start was taken as the country code, so it is not added twice.`); }
    else notes.push('This number starts with + and a different country code from the one chosen. Check the country.');
  }
  const { digits, stripped } = nationalDigits(text, to);
  if (digits.length < 4) { notes.push('That is very short for a phone number.'); }
  if (digits.length > 12) notes.push('That is very long. Phone numbers have 15 digits at most including the country code.');
  const plus = '+' + to.cc + digits, domestic = (to.trunk && !(to.cc === '1') ? to.trunk : '') + digits;
  let dial: string;
  if (from.iso === to.iso || (from.cc === to.cc && from.cc !== '1' && !from.area && !to.area)) {
    dial = domestic;
    steps.push(from.iso === to.iso ? 'Same country: dial the number the way people at home do.' : `Both countries use +${to.cc}: dial the number the way people there do.`);
    if (to.trunk && to.cc !== '1') steps.push(`Start with the trunk prefix ${to.trunk}.`);
    if (to.cc === '1') { dial = digits; steps.push('Dial all 10 digits (area code and number). Some places also need a 1 first.'); }
  } else if (from.cc === '1' && to.cc === '1') {
    dial = '1' + digits; steps.push('Both are in the +1 plan: dial 1, then the 10 digits (area code and number). No exit code is needed.', 'Calls between some +1 countries are charged as international, so check your rates.');
  } else {
    dial = from.idd + to.cc + digits;
    steps.push(`Dial the exit code ${from.idd} (or hold 0 to type +; most mobile phones accept +).`, `Then the country code ${to.cc}.`);
    if (stripped) steps.push(`Leave out the trunk prefix ${to.trunk} of the number.`);
    steps.push(`Then ${digits}.`);
    if (from.carriers) notes.push(`${from.name} also has other exit codes tied to phone companies. ${from.idd} is the main one.`);
  }
  if (to.area) notes.push(`${to.name} shares +${to.cc}. Its area codes: ${to.area}.`);
  if (!to.trunk && to.cc !== '1') notes.push(`${to.name} has no trunk prefix, so nothing is removed.`);
  return { ok: true, national: digits, plus, dial, domestic, steps, notes };
}
