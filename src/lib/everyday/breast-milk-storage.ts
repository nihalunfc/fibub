// Breast milk storage maths. Plain TypeScript, no DOM. Times follow the CDC's guidance for healthy full-term babies
// (cdc.gov, Breast Milk Storage and Preparation, opened 2026-12-08). An estimate, not medical advice.
export interface Place { id: string; label: string; hours: number; note: string }
/** Freshly expressed milk: how long it keeps from the moment it was pumped. */
export const FRESH: Place[] = [
  { id: 'room', label: 'Room temperature (77°F / 25°C or colder)', hours: 4, note: 'Best used within 4 hours.' },
  { id: 'cooler', label: 'Insulated cooler with frozen ice packs', hours: 24, note: 'Use, refrigerate or freeze when you arrive.' },
  { id: 'fridge', label: 'Fridge', hours: 4 * 24, note: 'Put it at the back, not the door.' },
  { id: 'freezer-best', label: 'Freezer (best quality)', hours: 183 * 24, note: 'About 6 months.' },
  { id: 'freezer-ok', label: 'Freezer (still acceptable)', hours: 365 * 24, note: 'Up to 12 months.' },
];
/** Thawed (or warmed) milk: the clock starts when it is fully thawed. */
export const THAWED: Place[] = [
  { id: 'thaw-fridge', label: 'Thawed in the fridge', hours: 24, note: 'Never refreeze.' },
  { id: 'thaw-room', label: 'At room temperature or warmed', hours: 2, note: 'Use within 2 hours.' },
  { id: 'leftover', label: 'Left over after a feed started', hours: 2, note: 'Use within 2 hours of the feed starting, then throw it away.' },
];
export const useBy = (startMs: number, hours: number) => (Number.isFinite(startMs) ? new Date(startMs + hours * 3600_000) : null);
export const lines = (startMs: number, list: Place[]) => list.map((p) => ({ ...p, by: useBy(startMs, p.hours) as Date }));
/** Hours left (can be negative) until a use-by time. */
export const hoursLeft = (by: Date, nowMs: number) => (by.getTime() - nowMs) / 3600_000;
export function leftText(h: number): string {
  if (h <= 0) return 'time is up';
  if (h < 1) return `${Math.round(h * 60)} min left`;
  if (h < 48) return `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min left`.replace(' 0 min', '');
  return `${Math.floor(h / 24)} days left`;
}
