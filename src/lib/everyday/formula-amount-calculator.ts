// Formula amount maths. Plain TypeScript, no DOM. Rule of thumb from the American Academy of Pediatrics
// (healthychildren.org, "Amount and schedule of baby formula feedings", opened 2026-12-08): about 2.5 fl oz per pound of
// body weight per day, usually no more than about 32 fl oz a day. An estimate, not medical advice.
export const OZ_PER_LB = 2.5;
export const MAX_OZ = 32;
export const ML_PER_OZ = 29.5735;
export const KG_TO_LB = 2.20462;
export interface Feeds { upTo: number; feeds: number; label: string }
/** Typical number of feeds in 24 hours by age in months (fibub's reading of the AAP page; the user can change it). */
export const FEEDS: Feeds[] = [
  { upTo: 1, feeds: 8, label: 'about every 3 hours' },
  { upTo: 2, feeds: 7, label: 'every 3 to 4 hours' },
  { upTo: 4, feeds: 6, label: 'every 3 to 4 hours' },
  { upTo: 6, feeds: 5, label: 'every 4 hours or so' },
  { upTo: 24, feeds: 4, label: '4 or 5 feeds' },
];
export const feedsFor = (months: number) => (FEEDS.find((f) => months < f.upTo) ?? FEEDS[FEEDS.length - 1]);
export interface Input { weightLb: number; months: number; feeds?: number; ozPerLb?: number }
export function formula(i: Input) {
  if (!(i.weightLb > 0) || !(i.months >= 0)) return null;
  const rate = i.ozPerLb && i.ozPerLb > 0 ? i.ozPerLb : OZ_PER_LB;
  const raw = i.weightLb * rate;
  const capped = raw > MAX_OZ;
  const dailyOz = Math.min(raw, MAX_OZ);
  const fb = feedsFor(i.months);
  const feeds = i.feeds && i.feeds > 0 ? Math.round(i.feeds) : fb.feeds;
  const perOz = dailyOz / feeds;
  return { rawOz: raw, dailyOz, capped, feeds, feedLabel: fb.label, perFeedOz: perOz, dailyMl: dailyOz * ML_PER_OZ, perFeedMl: perOz * ML_PER_OZ };
}
