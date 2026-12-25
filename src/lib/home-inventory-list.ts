// Home inventory list maths: totals by room and the CSV rows. Plain TypeScript, no DOM.
export type Item = { room: string; name: string; bought: string; value: number; serial: string; notes: string };
export const roomOf = (it: Item) => it.room.trim() || 'No room';
const cents = (n: number) => Math.round(n * 100) / 100;
/** A value counts only if it is a finite number of 0 or more. */
export const valid = (n: number) => Number.isFinite(n) && n >= 0;
export function byRoom(items: Item[]) {
  const m = new Map<string, { room: string; count: number; total: number }>();
  for (const it of items) {
    if (!it.name.trim() && !it.value) continue;
    const k = roomOf(it).toLowerCase(), v = valid(it.value) ? it.value : 0;
    const r = m.get(k) ?? { room: roomOf(it), count: 0, total: 0 };
    r.count++; r.total = cents(r.total + v); m.set(k, r);
  }
  return [...m.values()].sort((a, b) => b.total - a.total || a.room.localeCompare(b.room));
}
export const grand = (items: Item[]) => cents(byRoom(items).reduce((a, r) => a + r.total, 0));
/** Items sorted by room then name, for the CSV and PDF. */
export const sorted = (items: Item[]) => items.filter((it) => it.name.trim() || it.value).slice().sort((a, b) => roomOf(a).localeCompare(roomOf(b)) || a.name.localeCompare(b.name));
/** Text that starts with = + - or @ could run as a formula in a spreadsheet, so it gets a leading apostrophe. */
export const safe = (s: string) => (/^[=+\-@]/.test(s) ? "'" + s : s);
export const csvRows = (items: Item[]): (string | number)[][] => [['Room', 'Item', 'Purchase date', 'Value', 'Serial number', 'Notes'], ...sorted(items).map((it) => [safe(roomOf(it)), safe(it.name), it.bought, valid(it.value) ? it.value : 0, safe(it.serial), safe(it.notes)])];
