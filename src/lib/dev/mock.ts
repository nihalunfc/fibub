// Seeded fake-data generator. Every name list below is written for this tool and is generic; nothing real is used.
export const FIRST = ['Ava','Noah','Mia','Liam','Zoe','Ethan','Isla','Omar','Priya','Arjun','Sana','Kabir','Leila','Mateo','Yuki','Chen','Amara','Ravi','Nora','Jonas','Fatima','Hugo','Anika','Samir','Elena','Tariq','Maya','Dev','Lucia','Imran','Sofia','Kofi','Aisha','Leo','Meera','Ivan','Rosa','Vikram','Hana','Felix'];
export const LAST = ['Anderson','Bennett','Carter','Dalton','Ellis','Foster','Grant','Hayes','Iyer','Jensen','Khan','Lopez','Mehta','Nolan','Okafor','Patel','Quinn','Reyes','Singh','Turner','Underwood','Varma','Walker','Xu','Young','Zhang','Abbas','Brooks','Chopra','Dixon','Evans','Fischer','Gupta','Hughes','Ibrahim','Joshi','Kaur','Lewis','Murray','Nair'];
export const CITIES: [string, string][] = [['Toronto','Canada'],['Vancouver','Canada'],['Calgary','Canada'],['Mumbai','India'],['Delhi','India'],['Bengaluru','India'],['Kochi','India'],['Chennai','India'],['New York','USA'],['Chicago','USA'],['Austin','USA'],['Seattle','USA'],['London','UK'],['Manchester','UK'],['Leeds','UK'],['Dubai','UAE'],['Abu Dhabi','UAE'],['Doha','Qatar'],['Riyadh','Saudi Arabia'],['Muscat','Oman']];
const CO1 = ['Blue','Green','Red','North','Summit','Harbor','Maple','Cedar','Bright','Swift','Stone','River','Golden','Silver','Clear'];
const CO2 = ['Works','Supplies','Labs','Partners','Traders','Studio','Systems','Foods','Logistics','Services'];
const STATUS = ['active', 'pending', 'closed', 'paused'];
export type Col = { id: string; name: string; on: boolean };
export const COLS: { id: string; name: string; label: string }[] = [
  { id: 'id', name: 'id', label: 'Row number (1, 2, 3...)' }, { id: 'uuid', name: 'uuid', label: 'Random ID (UUID style)' },
  { id: 'first', name: 'first_name', label: 'First name' }, { id: 'last', name: 'last_name', label: 'Last name' }, { id: 'full', name: 'full_name', label: 'Full name' },
  { id: 'email', name: 'email', label: 'Email (example.com)' }, { id: 'phone', name: 'phone', label: 'Phone (555-01xx)' },
  { id: 'city', name: 'city', label: 'City' }, { id: 'country', name: 'country', label: 'Country' }, { id: 'company', name: 'company', label: 'Company' },
  { id: 'date', name: 'date', label: 'Date (in your range)' }, { id: 'int', name: 'quantity', label: 'Whole number (your range)' },
  { id: 'dec', name: 'amount', label: 'Decimal, 2 places (your range)' }, { id: 'bool', name: 'is_active', label: 'Yes/No (true or false)' }, { id: 'status', name: 'status', label: 'Status (active, pending...)' },
];
export function hashSeed(s: string): number { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed: string) { let a = hashSeed(seed) || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export type Opts = { rows: number; seed: string; from: string; to: string; min: number; max: number };
export function generate(cols: Col[], o: Opts): Record<string, string | number | boolean>[] {
  const r = rng(o.seed); const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const t0 = Date.parse(o.from + 'T00:00:00Z'), t1 = Date.parse(o.to + 'T00:00:00Z');
  const out: Record<string, string | number | boolean>[] = [];
  for (let i = 1; i <= o.rows; i++) {
    // draw the same random values for every row whatever columns are chosen, so adding a column keeps the others stable
    const first = pick(FIRST), last = pick(LAST), [city, country] = pick(CITIES), company = pick(CO1) + ' ' + pick(CO2);
    const day = Math.floor(r() * (Math.round((t1 - t0) / 864e5) + 1)), n = o.min + Math.floor(r() * (o.max - o.min + 1)), amt = Math.round((o.min + r() * (o.max - o.min)) * 100) / 100;
    const hex = Array.from({ length: 32 }, () => Math.floor(r() * 16).toString(16)); hex[12] = '4'; hex[16] = '89ab'[Math.floor(r() * 4)];
    const uuid = `${hex.slice(0, 8).join('')}-${hex.slice(8, 12).join('')}-${hex.slice(12, 16).join('')}-${hex.slice(16, 20).join('')}-${hex.slice(20).join('')}`;
    const phone = `555-01${String(Math.floor(r() * 100)).padStart(2, '0')}`, bool = r() < 0.5, status = pick(STATUS);
    const sep = pick(['.', '_', '']), email = `${first}${sep}${last}${Math.floor(r() * 90) + 10}@example.com`.toLowerCase();
    const v: Record<string, string | number | boolean> = { id: i, uuid, first, last, full: `${first} ${last}`, email, phone, city, country, company, date: new Date(t0 + day * 864e5).toISOString().slice(0, 10), int: n, dec: amt, bool, status };
    const row: Record<string, string | number | boolean> = {};
    cols.filter((c) => c.on).forEach((c) => { row[c.name || c.id] = v[c.id]; });
    out.push(row);
  }
  return out;
}
const q = (x: string | number | boolean) => { const s = String(x); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export function toCsv(rows: Record<string, any>[], names: string[]) { return [names.map(q).join(','), ...rows.map((r) => names.map((n) => q(r[n])).join(','))].join('\n'); }
export function toSql(rows: Record<string, any>[], names: string[], table = 'people') {
  const lit = (x: any) => (typeof x === 'number' ? String(x) : typeof x === 'boolean' ? (x ? '1' : '0') : "'" + String(x).replace(/'/g, "''") + "'");
  const cols = names.map((n) => '"' + n.replace(/"/g, '""') + '"').join(', ');
  return rows.map((r) => `INSERT INTO ${table} (${cols}) VALUES (${names.map((n) => lit(r[n])).join(', ')});`).join('\n');
}
