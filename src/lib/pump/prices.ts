// Pump prices (#T2386): turns the two station feeds into one shape, and the sums around them. No DOM.
//   UK: Fuel Finder prices (Open Government Licence) from the public API of FuelCosts.co.uk, one square at a time.
//   Quebec: the Régie de l'énergie's station file, the whole province in one go.
// Both come through fibub's Worker (/api/fuel/...), so neither service sees the visitor.
export type Region = 'uk' | 'qc';
export type Price = { p: number; at?: string };
export type Station = {
  id: string; name: string; brand: string; addr: string; code: string; lat: number; lon: number;
  prices: Record<string, Price>; tags: string[];
};
export const FUELS: Record<Region, { id: string; name: string }[]> = {
  uk: [
    { id: 'E10', name: 'Unleaded (E10)' }, { id: 'B7_STANDARD', name: 'Diesel (B7)' },
    { id: 'E5', name: 'Super unleaded (E5)' }, { id: 'B7_PREMIUM', name: 'Premium diesel' },
    { id: 'B10', name: 'Diesel B10' }, { id: 'HVO', name: 'HVO renewable diesel' },
  ],
  qc: [{ id: 'reg', name: 'Regular' }, { id: 'sup', name: 'Super' }, { id: 'die', name: 'Diesel' }],
};

// The UK is cut into squares of 0.2 degrees north-south by 0.3 east-west. Only the square's number leaves the phone.
export const LAT_STEP = 0.2, LON_STEP = 0.3;
export const UK = { a0: 249, a1: 304, b0: -29, b1: 6 };
const cell = (v: number, step: number) => Math.floor(v / step + 1e-9);

export function regionAt(lat: number, lon: number): Region | null {
  if (lat >= 49.8 && lat <= 60.95 && lon >= -8.7 && lon <= 1.9) return 'uk';
  if (lat >= 44.9 && lat <= 62.6 && lon >= -79.9 && lon <= -57) return 'qc';
  return null;
}
/** The squares a circle of `km` around a point touches. */
export function squares(lat: number, lon: number, km: number): string[] {
  const dLat = km / 111.32, dLon = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  const out: string[] = [];
  for (let a = cell(lat - dLat, LAT_STEP); a <= cell(lat + dLat, LAT_STEP); a++)
    for (let b = cell(lon - dLon, LON_STEP); b <= cell(lon + dLon, LON_STEP); b++)
      if (a >= UK.a0 && a <= UK.a1 && b >= UK.b0 && b <= UK.b1) out.push(`${a}_${b}`);
  return out;
}

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
// "MFG NEWINGTON ROAD" reads better as "MFG Newington Road"; short all-capital words stay as they are.
export const tidy = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s\-/(&.])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Bp|Mfg|Uk|Jet|Mrh|Eg)\b/g, (w) => w.toUpperCase()) : s);
// A price outside this range is a typing slip at the station (1.339 or 1339 for 133.9), so it is left out, not guessed.
const sane = (p: number) => Number.isFinite(p) && p >= 80 && p <= 400;

export function parseUK(j: any): { stations: Station[]; synced: string } {
  const stations: Station[] = [];
  for (const s of Array.isArray(j?.stations) ? j.stations : []) {
    const l = s.location ?? {}, lat = Number(l.latitude), lon = Number(l.longitude);
    if (!s.node_id || !lat || !Number.isFinite(lat) || !Number.isFinite(lon) || s.is_permanently_closed) continue;
    const prices: Station['prices'] = {};
    for (const p of s.prices ?? []) if (sane(Number(p.price))) prices[text(p.fuel_type)] = { p: Number(p.price), at: text(p.price_last_updated) || undefined };
    const brand = tidy(text(s.brand_name)), tags: string[] = [];
    if (s.is_temporarily_closed) tags.push('Temporarily closed');
    if (/costco/i.test(brand + s.trading_name)) tags.push('Members only');
    if (s.is_motorway) tags.push('Motorway services');
    if (s.is_supermarket) tags.push('Supermarket');
    if ((s.amenities ?? []).includes('twenty_four_hour_fuel')) tags.push('24-hour fuel');
    stations.push({ id: String(s.node_id), name: tidy(text(s.trading_name)) || brand, brand, addr: [l.address_line_1, l.address_line_2, l.city].map((x) => tidy(text(x))).filter(Boolean).join(', '), code: text(l.postcode).toUpperCase(), lat, lon, prices, tags });
  }
  return { stations, synced: text(j?.meta?.lastUpdated?.prices) };
}

const QC_FUEL: Record<string, string> = { 'Régulier': 'reg', Super: 'sup', Diesel: 'die' };
export function parseQC(j: any): { stations: Station[]; synced: string } {
  const stations: Station[] = [];
  for (const f of Array.isArray(j?.features) ? j.features : []) {
    const [lon, lat] = f.geometry?.coordinates ?? [], q = f.properties ?? {};
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const prices: Station['prices'] = {};
    for (const p of q.Prices ?? []) {
      const n = parseFloat(String(p.Price ?? '').replace(',', '.')), id = QC_FUEL[p.GasType];
      if (id && p.IsAvailable && sane(n)) prices[id] = { p: n };
    }
    const brand = /^(aucun|indépendant)$/i.test(text(q.brand)) ? '' : text(q.brand), tags: string[] = [];
    if (text(q.Status) && q.Status !== 'En opération') tags.push('May be closed');
    if (/costco/i.test(brand)) tags.push('Members only');
    stations.push({ id: `${lat},${lon},${text(q.Name)}`, name: brand || text(q.Name), brand, addr: text(q.Address), code: text(q.PostalCode), lat, lon, prices, tags });
  }
  return { stations, synced: text(j?.metadata?.generated_at) };
}

/** What a fill really costs: the fuel, plus the fuel burned going there and back (roads are about 1.3 times the straight line). */
export const ROAD = 1.3;
export function fillCost(price: number, litres: number, km: number, per100: number) {
  const drive = (2 * km * ROAD * per100) / 100;
  return { fill: (price * litres) / 100, drive: (price * drive) / 100, total: (price * (litres + drive)) / 100 };
}
/** UK miles per gallon to litres per 100 km. */
export const mpgToL100 = (mpg: number) => (4.54609 * 100) / (mpg * 1.609344);

/** The part of a typed postcode the place list knows: "SW1A 1AA" -> "SW1A", "H2X 1Y4" -> "H2X". */
export function outcode(s: string): string | null {
  const t = s.toUpperCase().replace(/\s+/g, '');
  const ca = t.match(/^([GHJK]\d[A-Z])(\d[A-Z]\d)?$/);
  if (ca) return ca[1];
  return t.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})?$/)?.[1] ?? null;
}
/** "3 hours ago", "5 days ago". */
export function ago(iso: string | undefined, now = Date.now()): string {
  const m = iso ? Math.round((now - Date.parse(iso)) / 60000) : NaN;
  if (!Number.isFinite(m)) return '';
  if (m < 2) return 'just now';
  if (m < 60) return `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 36) return `${h} hour${h === 1 ? '' : 's'} ago`;
  return `${Math.round(h / 24)} days ago`;
}
