// Calories burned from MET values. Pure logic, no DOM.
// MET values are typical figures from the Compendium of Physical Activities (Herrmann et al., 2024 update),
// typed from memory as round values: treat them as typical, not exact. Check the official source for a specific code.
export type Activity = { id: string; name: string; group: string; met: number };

const g = (group: string, rows: [string, number][]): Activity[] =>
  rows.map(([name, met]) => ({ id: (group + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, group, met }));

export const ACTIVITIES: Activity[] = [
  ...g('Walking and hiking', [
    ['Walking, slow (2 mph, 3.2 km/h)', 2.8], ['Walking, moderate (3 mph, 4.8 km/h)', 3.5], ['Walking, brisk (3.5 mph, 5.6 km/h)', 4.3],
    ['Walking, fast (4 mph, 6.4 km/h)', 5.0], ['Walking, very fast (4.5 mph, 7.2 km/h)', 7.0], ['Walking the dog', 3.0],
    ['Hiking, cross-country', 6.0], ['Backpacking with a load', 7.0], ['Climbing stairs, slow', 4.0], ['Climbing stairs, fast', 8.8],
  ]),
  ...g('Running', [
    ['Running, 4 mph (6.4 km/h) jog', 6.0], ['Running, 5 mph (8 km/h)', 8.3], ['Running, 6 mph (9.7 km/h)', 9.8], ['Running, 7 mph (11.3 km/h)', 11.0],
    ['Running, 8 mph (12.9 km/h)', 11.8], ['Running, 10 mph (16 km/h)', 14.5], ['Trail or cross-country running', 9.0], ['Running on a treadmill, general', 9.0],
  ]),
  ...g('Cycling', [
    ['Cycling, leisure (under 10 mph)', 4.0], ['Cycling, 10 to 12 mph (16 to 19 km/h)', 6.8], ['Cycling, 12 to 14 mph (19 to 22 km/h)', 8.0],
    ['Cycling, 14 to 16 mph (22 to 26 km/h)', 10.0], ['Cycling, 16 to 19 mph (26 to 30 km/h)', 12.0], ['Mountain biking', 8.5],
    ['Stationary bike, light', 3.5], ['Stationary bike, moderate', 6.8], ['Stationary bike, vigorous', 8.8],
  ]),
  ...g('Swimming and water', [
    ['Swimming, leisurely', 6.0], ['Swimming, freestyle, light', 5.8], ['Swimming, freestyle, fast', 9.8], ['Swimming, backstroke', 4.8],
    ['Swimming, breaststroke', 10.3], ['Swimming, butterfly', 13.8], ['Water aerobics', 5.5], ['Stand-up paddleboarding', 6.0],
    ['Kayaking or canoeing, moderate', 5.0], ['Rowing outdoors, moderate', 4.8], ['Surfing', 3.0],
  ]),
  ...g('Gym and fitness', [
    ['Weight training, light or moderate', 3.5], ['Weight training, vigorous', 6.0], ['Circuit training', 8.0], ['Elliptical trainer', 5.0],
    ['Rowing machine, moderate', 7.0], ['Rowing machine, vigorous', 8.5], ['Calisthenics, light', 3.8], ['Calisthenics, vigorous', 8.0],
    ['Jumping rope', 11.8], ['Aerobics, general', 7.3], ['Step aerobics', 8.5], ['Yoga, hatha', 2.5], ['Yoga, power', 4.0], ['Pilates', 3.0],
    ['Stretching', 2.3], ['Dancing, general', 4.8], ['Dancing, fast or aerobic', 7.3],
  ]),
  ...g('Sports', [
    ['Basketball, game', 8.0], ['Basketball, shooting hoops', 4.5], ['Football (soccer), casual', 7.0], ['Football (soccer), competitive', 10.0],
    ['Tennis, singles', 8.0], ['Tennis, doubles', 6.0], ['Badminton, social', 5.5], ['Badminton, competitive', 7.0], ['Table tennis', 4.0],
    ['Volleyball, casual', 3.0], ['Volleyball, beach', 8.0], ['Cricket, batting or bowling', 4.8], ['American football, touch', 8.0],
    ['Baseball or softball', 5.0], ['Golf, walking and carrying clubs', 4.3], ['Golf, using a cart', 3.5], ['Skateboarding', 5.0],
    ['Downhill skiing, moderate', 5.3], ['Cross-country skiing', 7.0], ['Ice skating', 7.0], ['Roller skating or rollerblading', 7.0],
    ['Martial arts (judo, karate, kickboxing)', 10.3], ['Boxing, punching bag', 5.5], ['Boxing, sparring', 7.8], ['Rock climbing', 8.0],
    ['Horse riding, general', 5.5], ['Squash', 12.0], ['Racquetball', 7.0], ['Field hockey', 7.8], ['Rugby', 8.3], ['Throwing a frisbee', 3.0], ['Bowling', 3.0],
  ]),
  ...g('Home and garden', [
    ['Light housework (dusting, tidying)', 2.3], ['General cleaning', 3.3], ['Vacuuming', 3.3], ['Mopping or scrubbing floors', 3.5], ['Washing dishes', 1.8],
    ['Cooking', 1.8], ['Ironing', 1.8], ['Gardening, general', 3.8], ['Mowing the lawn, push mower', 5.5], ['Raking leaves', 4.0], ['Digging or shovelling', 5.0],
    ['Carrying groceries or boxes upstairs', 7.5], ['Painting walls', 3.3], ['Carpentry, general', 3.6], ['Playing with children, moderate effort', 4.0],
  ]),
  ...g('Sitting and rest', [
    ['Sleeping', 0.95], ['Sitting quietly, watching TV', 1.3], ['Sitting at a desk, office work', 1.5], ['Standing at a desk', 1.8], ['Driving a car', 2.5],
  ]),
];

export const KCAL_PER_FACTOR = 3.5 / 200; // kcal per minute per kg per MET
export const lbToKg = (lb: number) => lb * 0.45359237;

/** Gross kcal per minute: MET x 3.5 x kg / 200. */
export const kcalPerMin = (met: number, kg: number) => met * 3.5 * kg / 200;
/** Gross kcal for a session (includes the calories you would burn at rest anyway). */
export const gross = (met: number, kg: number, minutes: number) => kcalPerMin(met, kg) * minutes;
/** Net kcal: the extra calories above resting (1 MET). Never below 0. */
export const net = (met: number, kg: number, minutes: number) => kcalPerMin(Math.max(0, met - 1), kg) * minutes;

export type Entry = { met: number; minutes: number };
export function total(entries: Entry[], kg: number) {
  let g_ = 0, n = 0, min = 0;
  for (const e of entries) { if (!(e.minutes > 0)) continue; g_ += gross(e.met, kg, e.minutes); n += net(e.met, kg, e.minutes); min += e.minutes; }
  return { gross: g_, net: n, minutes: min };
}
/** Rough fat-free guide: about 7700 kcal is one kilogram of body fat (a rule of thumb only). */
export const KCAL_PER_KG_FAT = 7700;
