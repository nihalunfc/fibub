// Places for fibub's home screen widgets (#T2250 clock, #T2251 weather): name, region, latitude and
// longitude to 0.01° (about 1 km), and IANA time zone. Written for fibub from public gazetteer values.
// The clock also accepts any time zone the browser knows; the weather also accepts typed coordinates.
export type Place = { id: string; name: string; region: string; lat: number; lon: number; tz: string };

const RAW = `Waterloo|Ontario, Canada|43.46|-80.52|America/Toronto
Kitchener|Ontario, Canada|43.45|-80.49|America/Toronto
Listowel|Ontario, Canada|43.73|-80.95|America/Toronto
Cambridge|Ontario, Canada|43.36|-80.31|America/Toronto
Guelph|Ontario, Canada|43.54|-80.25|America/Toronto
Toronto|Ontario, Canada|43.65|-79.38|America/Toronto
Mississauga|Ontario, Canada|43.59|-79.64|America/Toronto
Brampton|Ontario, Canada|43.73|-79.76|America/Toronto
Hamilton|Ontario, Canada|43.26|-79.87|America/Toronto
Niagara Falls|Ontario, Canada|43.09|-79.08|America/Toronto
St. Catharines|Ontario, Canada|43.16|-79.24|America/Toronto
London|Ontario, Canada|42.98|-81.25|America/Toronto
Windsor|Ontario, Canada|42.31|-83.04|America/Toronto
Barrie|Ontario, Canada|44.39|-79.69|America/Toronto
Kingston|Ontario, Canada|44.23|-76.49|America/Toronto
Ottawa|Ontario, Canada|45.42|-75.70|America/Toronto
Sudbury|Ontario, Canada|46.49|-80.99|America/Toronto
Thunder Bay|Ontario, Canada|48.38|-89.25|America/Toronto
Montreal|Quebec, Canada|45.50|-73.57|America/Toronto
Quebec City|Quebec, Canada|46.81|-71.21|America/Toronto
Halifax|Nova Scotia, Canada|44.65|-63.57|America/Halifax
St. John's|Newfoundland, Canada|47.56|-52.71|America/St_Johns
Winnipeg|Manitoba, Canada|49.90|-97.14|America/Winnipeg
Regina|Saskatchewan, Canada|50.45|-104.61|America/Regina
Saskatoon|Saskatchewan, Canada|52.13|-106.67|America/Regina
Calgary|Alberta, Canada|51.05|-114.07|America/Edmonton
Edmonton|Alberta, Canada|53.55|-113.49|America/Edmonton
Vancouver|British Columbia, Canada|49.28|-123.12|America/Vancouver
Victoria|British Columbia, Canada|48.43|-123.37|America/Vancouver
Whitehorse|Yukon, Canada|60.72|-135.06|America/Whitehorse
New York|USA|40.71|-74.01|America/New_York
Boston|USA|42.36|-71.06|America/New_York
Buffalo|USA|42.89|-78.88|America/New_York
Washington DC|USA|38.91|-77.04|America/New_York
Atlanta|USA|33.75|-84.39|America/New_York
Miami|USA|25.76|-80.19|America/New_York
Detroit|USA|42.33|-83.05|America/Detroit
Chicago|USA|41.88|-87.63|America/Chicago
Dallas|USA|32.78|-96.80|America/Chicago
Houston|USA|29.76|-95.37|America/Chicago
Denver|USA|39.74|-104.99|America/Denver
Phoenix|USA|33.45|-112.07|America/Phoenix
Los Angeles|USA|34.05|-118.24|America/Los_Angeles
San Francisco|USA|37.77|-122.42|America/Los_Angeles
Seattle|USA|47.61|-122.33|America/Los_Angeles
Anchorage|USA|61.22|-149.90|America/Anchorage
Honolulu|USA|21.31|-157.86|Pacific/Honolulu
Mexico City|Mexico|19.43|-99.13|America/Mexico_City
Sao Paulo|Brazil|-23.55|-46.63|America/Sao_Paulo
Buenos Aires|Argentina|-34.60|-58.38|America/Argentina/Buenos_Aires
London|UK|51.51|-0.13|Europe/London
Manchester|UK|53.48|-2.24|Europe/London
Birmingham|UK|52.49|-1.89|Europe/London
Edinburgh|UK|55.95|-3.19|Europe/London
Glasgow|UK|55.86|-4.25|Europe/London
Dublin|Ireland|53.35|-6.26|Europe/Dublin
Paris|France|48.86|2.35|Europe/Paris
Berlin|Germany|52.52|13.40|Europe/Berlin
Amsterdam|Netherlands|52.37|4.90|Europe/Amsterdam
Madrid|Spain|40.42|-3.70|Europe/Madrid
Rome|Italy|41.90|12.50|Europe/Rome
Zurich|Switzerland|47.38|8.54|Europe/Zurich
Stockholm|Sweden|59.33|18.07|Europe/Stockholm
Moscow|Russia|55.76|37.62|Europe/Moscow
Istanbul|Turkey|41.01|28.98|Europe/Istanbul
Cairo|Egypt|30.04|31.24|Africa/Cairo
Lagos|Nigeria|6.52|3.38|Africa/Lagos
Nairobi|Kenya|-1.29|36.82|Africa/Nairobi
Johannesburg|South Africa|-26.20|28.05|Africa/Johannesburg
Dubai|UAE|25.20|55.27|Asia/Dubai
Abu Dhabi|UAE|24.45|54.38|Asia/Dubai
Sharjah|UAE|25.35|55.42|Asia/Dubai
Doha|Qatar|25.29|51.53|Asia/Qatar
Riyadh|Saudi Arabia|24.71|46.68|Asia/Riyadh
Jeddah|Saudi Arabia|21.49|39.19|Asia/Riyadh
Dammam|Saudi Arabia|26.43|50.10|Asia/Riyadh
Kuwait City|Kuwait|29.38|47.99|Asia/Kuwait
Muscat|Oman|23.59|58.41|Asia/Muscat
Manama|Bahrain|26.23|50.59|Asia/Bahrain
Karachi|Pakistan|24.86|67.01|Asia/Karachi
Palakkad|Kerala, India|10.78|76.65|Asia/Kolkata
Thrissur|Kerala, India|10.53|76.21|Asia/Kolkata
Kochi|Kerala, India|9.93|76.27|Asia/Kolkata
Kozhikode|Kerala, India|11.26|75.78|Asia/Kolkata
Malappuram|Kerala, India|11.05|76.07|Asia/Kolkata
Kannur|Kerala, India|11.87|75.37|Asia/Kolkata
Kottayam|Kerala, India|9.59|76.52|Asia/Kolkata
Kollam|Kerala, India|8.89|76.61|Asia/Kolkata
Thiruvananthapuram|Kerala, India|8.52|76.94|Asia/Kolkata
Coimbatore|Tamil Nadu, India|11.02|76.96|Asia/Kolkata
Chennai|Tamil Nadu, India|13.08|80.27|Asia/Kolkata
Madurai|Tamil Nadu, India|9.93|78.12|Asia/Kolkata
Bengaluru|Karnataka, India|12.97|77.59|Asia/Kolkata
Mangaluru|Karnataka, India|12.91|74.86|Asia/Kolkata
Mysuru|Karnataka, India|12.30|76.64|Asia/Kolkata
Hyderabad|Telangana, India|17.39|78.49|Asia/Kolkata
Mumbai|Maharashtra, India|19.08|72.88|Asia/Kolkata
Pune|Maharashtra, India|18.52|73.86|Asia/Kolkata
Ahmedabad|Gujarat, India|23.02|72.57|Asia/Kolkata
Delhi|India|28.61|77.21|Asia/Kolkata
Jaipur|Rajasthan, India|26.91|75.79|Asia/Kolkata
Lucknow|Uttar Pradesh, India|26.85|80.95|Asia/Kolkata
Kolkata|West Bengal, India|22.57|88.36|Asia/Kolkata
Goa (Panaji)|Goa, India|15.49|73.83|Asia/Kolkata
Srinagar|Jammu and Kashmir, India|34.08|74.80|Asia/Kolkata
Shimla|Himachal Pradesh, India|31.10|77.17|Asia/Kolkata
Manali|Himachal Pradesh, India|32.24|77.19|Asia/Kolkata
Leh|Ladakh, India|34.15|77.58|Asia/Kolkata
Kathmandu|Nepal|27.72|85.32|Asia/Kathmandu
Colombo|Sri Lanka|6.93|79.86|Asia/Colombo
Dhaka|Bangladesh|23.81|90.41|Asia/Dhaka
Singapore|Singapore|1.35|103.82|Asia/Singapore
Kuala Lumpur|Malaysia|3.14|101.69|Asia/Kuala_Lumpur
Bangkok|Thailand|13.76|100.50|Asia/Bangkok
Manila|Philippines|14.60|120.98|Asia/Manila
Hong Kong|China|22.32|114.17|Asia/Hong_Kong
Beijing|China|39.90|116.40|Asia/Shanghai
Shanghai|China|31.23|121.47|Asia/Shanghai
Seoul|South Korea|37.57|126.98|Asia/Seoul
Tokyo|Japan|35.68|139.69|Asia/Tokyo
Sydney|Australia|-33.87|151.21|Australia/Sydney
Melbourne|Australia|-37.81|144.96|Australia/Melbourne
Perth|Australia|-31.95|115.86|Australia/Perth
Auckland|New Zealand|-36.85|174.76|Pacific/Auckland`;

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const PLACES: Place[] = RAW.split('\n').map((l) => {
  const [name, region, lat, lon, tz] = l.split('|');
  const country = region.split(', ').pop()!;
  return { id: slug(name + (name === 'London' && country === 'Canada' ? '-on' : '')), name, region, lat: +lat, lon: +lon, tz };
});
export const placeById = (id: string) => PLACES.find((p) => p.id === id);

/** Places whose name or region starts a word with what was typed (at most `n`). */
export function findPlaces(q: string, n = 8): Place[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const hit = (p: Place) => (p.name + ' ' + p.region).toLowerCase().split(/[^a-z0-9]+/).some((w) => w.startsWith(s)) || (p.name + ', ' + p.region).toLowerCase().startsWith(s);
  return PLACES.filter(hit).slice(0, n);
}

/** Every time zone the browser knows (falls back to the zones in the place list). */
export function allZones(): string[] {
  try { const z = (Intl as any).supportedValuesOf?.('timeZone'); if (z?.length) return z; } catch { /* old browser */ }
  return [...new Set(PLACES.map((p) => p.tz))].sort();
}
export const validZone = (tz: string) => { try { new Intl.DateTimeFormat('en', { timeZone: tz }); return true; } catch { return false; } };

/** Great-circle distance in km and compass bearing in degrees from a to b. */
export function distBearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = Math.PI / 180, R = 6371.0088;
  const dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
  const km = 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  const y = Math.sin(dLon) * Math.cos(lat2 * r), x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos(dLon);
  const deg = ((Math.atan2(y, x) / r) + 360) % 360;
  return { km, deg };
}
export const compass = (deg: number) => ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'][Math.round(deg / 22.5) % 16];
