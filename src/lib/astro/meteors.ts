// Meteor rates you can expect to see: the shower's ZHR corrected for the radiant's altitude and the
// sky's limiting magnitude (IMO): HR = ZHR × sin(h) / r^(6.5 − LM).
import { SHOWERS, showerPeak, night, observer, altAzJ2000, altAzBody, times, type Night } from './sky';
import { type Place } from './place';

export type Shower = (typeof SHOWERS)[number];
import { hourlyRate } from '../sci/meteorrate';
export { hourlyRate };

export type MeteorHour = { time: Date; radiantAlt: number; moonAlt: number; dark: boolean; rate: number };

/** Rates through one night (evening of `iso`), every 30 minutes from dusk to dawn. */
export function meteorNight(place: Place, iso: string, sh: Shower, lm: number) {
  const n: Night = night(place, iso), obs = observer(place);
  const [a, b] = [n.sunset ?? n.window[0], n.sunrise ?? n.window[1]];
  const hours: MeteorHour[] = times(a, b, 30).map((time) => {
    const radiantAlt = altAzJ2000(sh.radiant[0], sh.radiant[1], time, obs).alt, moonAlt = altAzBody('Moon', time, obs).alt;
    const sun = altAzBody('Sun', time, obs).alt, dark = sun < -12;
    return { time, radiantAlt, moonAlt, dark, rate: dark ? hourlyRate(sh.zhr, sh.r, lm, radiantAlt) : 0 };
  });
  const best = hours.reduce((x, y) => (y.rate > x.rate ? y : x), hours[0]);
  return { night: n, hours, best };
}

/** The next peak on or after `from`: the moment the Sun reaches the shower's solar longitude. */
export function nextPeak(sh: Shower, from: Date) {
  const y = from.getUTCFullYear(), p = showerPeak(sh, y);
  return p.getTime() >= from.getTime() ? p : showerPeak(sh, y + 1);
}
/** Evening date (at the place) of the night the peak falls in: the noon-to-noon day that holds the peak. */
export const peakNight = (peak: Date, lon: number) => isoDay(peak.getTime() + (lon / 15 - 12) * 3600e3);
export const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10);
