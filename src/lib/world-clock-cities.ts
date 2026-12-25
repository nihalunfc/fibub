// About 150 cities for the World clock (#T1253), written for fibub: name, country, IANA time zone.
// Zones follow the IANA database in the visitor's browser, so daylight-saving changes are automatic.
const RAW = `Toronto|Canada|America/Toronto
Vancouver|Canada|America/Vancouver
Calgary|Canada|America/Edmonton
Edmonton|Canada|America/Edmonton
Winnipeg|Canada|America/Winnipeg
Montreal|Canada|America/Toronto
Ottawa|Canada|America/Toronto
Halifax|Canada|America/Halifax
St. John's|Canada|America/St_Johns
Regina|Canada|America/Regina
New York|USA|America/New_York
Washington DC|USA|America/New_York
Boston|USA|America/New_York
Atlanta|USA|America/New_York
Miami|USA|America/New_York
Chicago|USA|America/Chicago
Houston|USA|America/Chicago
Dallas|USA|America/Chicago
Denver|USA|America/Denver
Phoenix|USA|America/Phoenix
Los Angeles|USA|America/Los_Angeles
San Francisco|USA|America/Los_Angeles
Seattle|USA|America/Los_Angeles
Las Vegas|USA|America/Los_Angeles
Anchorage|USA|America/Anchorage
Honolulu|USA|Pacific/Honolulu
Mexico City|Mexico|America/Mexico_City
Havana|Cuba|America/Havana
Panama City|Panama|America/Panama
Bogota|Colombia|America/Bogota
Lima|Peru|America/Lima
Santiago|Chile|America/Santiago
Buenos Aires|Argentina|America/Argentina/Buenos_Aires
Sao Paulo|Brazil|America/Sao_Paulo
Caracas|Venezuela|America/Caracas
La Paz|Bolivia|America/La_Paz
Montevideo|Uruguay|America/Montevideo
London|UK|Europe/London
Manchester|UK|Europe/London
Edinburgh|UK|Europe/London
Cardiff|UK|Europe/London
Belfast|UK|Europe/London
Dublin|Ireland|Europe/Dublin
Lisbon|Portugal|Europe/Lisbon
Madrid|Spain|Europe/Madrid
Barcelona|Spain|Europe/Madrid
Paris|France|Europe/Paris
Brussels|Belgium|Europe/Brussels
Amsterdam|Netherlands|Europe/Amsterdam
Berlin|Germany|Europe/Berlin
Frankfurt|Germany|Europe/Berlin
Zurich|Switzerland|Europe/Zurich
Rome|Italy|Europe/Rome
Vienna|Austria|Europe/Vienna
Prague|Czechia|Europe/Prague
Warsaw|Poland|Europe/Warsaw
Stockholm|Sweden|Europe/Stockholm
Oslo|Norway|Europe/Oslo
Copenhagen|Denmark|Europe/Copenhagen
Helsinki|Finland|Europe/Helsinki
Reykjavik|Iceland|Atlantic/Reykjavik
Athens|Greece|Europe/Athens
Istanbul|Turkey|Europe/Istanbul
Kyiv|Ukraine|Europe/Kyiv
Moscow|Russia|Europe/Moscow
Cairo|Egypt|Africa/Cairo
Lagos|Nigeria|Africa/Lagos
Accra|Ghana|Africa/Accra
Casablanca|Morocco|Africa/Casablanca
Algiers|Algeria|Africa/Algiers
Tunis|Tunisia|Africa/Tunis
Nairobi|Kenya|Africa/Nairobi
Addis Ababa|Ethiopia|Africa/Addis_Ababa
Dar es Salaam|Tanzania|Africa/Dar_es_Salaam
Kampala|Uganda|Africa/Kampala
Johannesburg|South Africa|Africa/Johannesburg
Cape Town|South Africa|Africa/Johannesburg
Harare|Zimbabwe|Africa/Harare
Kinshasa|DR Congo|Africa/Kinshasa
Dakar|Senegal|Africa/Dakar
Khartoum|Sudan|Africa/Khartoum
Port Louis|Mauritius|Indian/Mauritius
Dubai|UAE|Asia/Dubai
Abu Dhabi|UAE|Asia/Dubai
Sharjah|UAE|Asia/Dubai
Riyadh|Saudi Arabia|Asia/Riyadh
Jeddah|Saudi Arabia|Asia/Riyadh
Mecca|Saudi Arabia|Asia/Riyadh
Doha|Qatar|Asia/Qatar
Kuwait City|Kuwait|Asia/Kuwait
Manama|Bahrain|Asia/Bahrain
Muscat|Oman|Asia/Muscat
Baghdad|Iraq|Asia/Baghdad
Tehran|Iran|Asia/Tehran
Amman|Jordan|Asia/Amman
Beirut|Lebanon|Asia/Beirut
Jerusalem|Israel|Asia/Jerusalem
Tel Aviv|Israel|Asia/Jerusalem
Tashkent|Uzbekistan|Asia/Tashkent
Baku|Azerbaijan|Asia/Baku
Kabul|Afghanistan|Asia/Kabul
Karachi|Pakistan|Asia/Karachi
Lahore|Pakistan|Asia/Karachi
Islamabad|Pakistan|Asia/Karachi
Mumbai|India|Asia/Kolkata
Delhi|India|Asia/Kolkata
Bengaluru|India|Asia/Kolkata
Chennai|India|Asia/Kolkata
Hyderabad|India|Asia/Kolkata
Kolkata|India|Asia/Kolkata
Pune|India|Asia/Kolkata
Ahmedabad|India|Asia/Kolkata
Kochi|India|Asia/Kolkata
Thiruvananthapuram|India|Asia/Kolkata
Kozhikode|India|Asia/Kolkata
Jaipur|India|Asia/Kolkata
Colombo|Sri Lanka|Asia/Colombo
Kathmandu|Nepal|Asia/Kathmandu
Dhaka|Bangladesh|Asia/Dhaka
Yangon|Myanmar|Asia/Yangon
Bangkok|Thailand|Asia/Bangkok
Hanoi|Vietnam|Asia/Ho_Chi_Minh
Ho Chi Minh City|Vietnam|Asia/Ho_Chi_Minh
Jakarta|Indonesia|Asia/Jakarta
Kuala Lumpur|Malaysia|Asia/Kuala_Lumpur
Singapore|Singapore|Asia/Singapore
Manila|Philippines|Asia/Manila
Hong Kong|China|Asia/Hong_Kong
Shanghai|China|Asia/Shanghai
Beijing|China|Asia/Shanghai
Taipei|Taiwan|Asia/Taipei
Seoul|South Korea|Asia/Seoul
Tokyo|Japan|Asia/Tokyo
Osaka|Japan|Asia/Tokyo
Ulaanbaatar|Mongolia|Asia/Ulaanbaatar
Perth|Australia|Australia/Perth
Adelaide|Australia|Australia/Adelaide
Darwin|Australia|Australia/Darwin
Brisbane|Australia|Australia/Brisbane
Sydney|Australia|Australia/Sydney
Melbourne|Australia|Australia/Melbourne
Hobart|Australia|Australia/Hobart
Auckland|New Zealand|Pacific/Auckland
Wellington|New Zealand|Pacific/Auckland
Fiji|Fiji|Pacific/Fiji
Port Moresby|Papua New Guinea|Pacific/Port_Moresby
Guam|Guam|Pacific/Guam
Apia|Samoa|Pacific/Apia
Nuuk|Greenland|America/Nuuk
Ponta Delgada|Portugal (Azores)|Atlantic/Azores
UTC|Universal time|UTC`;
export type City = { id: string; name: string; country: string; tz: string };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const CITIES: City[] = RAW.split('\n').map((l) => { const [name, country, tz] = l.split('|'); return { id: slug(name), name, country, tz }; });
export const byId = (id: string) => CITIES.find((c) => c.id === id);
/** Offset of a zone from UTC, in minutes, at a given instant. */
export function offsetMin(tz: string, at: Date): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(at);
  const g = (t: string) => +p.find((x) => x.type === t)!.value;
  return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - Math.floor(at.getTime() / 1000) * 1000) / 60000);
}
/** The instant when a wall clock in `tz` reads y-m-d h:min. Two passes cover daylight-saving changes. */
export function zonedToUtc(tz: string, y: number, mo: number, d: number, h: number, mi: number): Date {
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  let t = wall - offsetMin(tz, new Date(wall)) * 60000;
  t = wall - offsetMin(tz, new Date(t)) * 60000;
  return new Date(t);
}
export const fmtOffset = (m: number) => `UTC${m < 0 ? '−' : '+'}${String(Math.floor(Math.abs(m) / 60)).padStart(2, '0')}:${String(Math.abs(m) % 60).padStart(2, '0')}`;
/** "3 hours ahead of you", "5 hours 30 minutes behind you" or "same time as you". */
export function relative(diffMin: number): string {
  if (!diffMin) return 'same time as you';
  const a = Math.abs(diffMin), h = Math.floor(a / 60), m = a % 60;
  const parts = [h ? `${h} ${h === 1 ? 'hour' : 'hours'}` : '', m ? `${m} minutes` : ''].filter(Boolean).join(' ');
  return `${parts} ${diffMin > 0 ? 'ahead of' : 'behind'} you`;
}
/** Day, evening or night from the local hour (6 to 18 day, 18 to 21 evening, otherwise night). */
export const dayPart = (h: number) => (h >= 6 && h < 18 ? 'Day' : h >= 18 && h < 21 ? 'Evening' : 'Night');
/** How good a local hour is for a meeting. */
export const meetingFit = (h: number) => (h >= 9 && h < 17 ? 'Working hours' : (h >= 7 && h < 9) || (h >= 17 && h < 21) ? 'Early or late' : 'Night');
