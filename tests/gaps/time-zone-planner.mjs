// #T1448 time-zone-planner
import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/time-zone-planner.ts';

const P = (tz, name, s = 540, e = 1020) => ({ tz, name, start: s, end: e });
const people = [P('America/Toronto', 'Toronto'), P('Asia/Kolkata', 'Kolkata'), P('Asia/Dubai', 'Dubai'), P('Europe/London', 'London')];
// Wed 9 Dec 2026: Toronto UTC-5, Kolkata +5:30, Dubai +4, London +0
const at = L.zonedToUtc('America/Toronto', 2026, 12, 9, 9, 30);
eq(new Date(at).toISOString(), '2026-12-09T14:30:00.000Z', 'Toronto 9:30 in December is 14:30 UTC');
eq(L.timeIn('Asia/Kolkata', at), '20:00', 'Kolkata shows 20:00');
eq(L.timeIn('Asia/Dubai', at), '18:30', 'Dubai shows 18:30');
eq(L.shareLine(at, people), 'Wed 9 Dec, 9:30 Toronto / 20:00 Kolkata / 18:30 Dubai / 14:30 London', 'share line');
// daylight saving: Toronto in July is UTC-4
eq(L.offsetMin('America/Toronto', new Date('2026-07-01T12:00:00Z')), -240, 'Toronto summer offset');
eq(L.offsetMin('America/Toronto', new Date('2026-12-09T12:00:00Z')), -300, 'Toronto winter offset');
eq(L.zonedToUtc('Asia/Kolkata', 2026, 12, 9, 20, 0), at, 'wall clock to UTC round trip');
// grid
const g = L.grid('2026-12-09', people);
eq(g.length, 48, '48 half-hour slots');
eq(g[19].at, at, 'slot 19 is 9:30 Toronto');
eq(g[19].cells.map((c) => c.work), [true, false, false, true], 'at 9:30 Toronto: only Toronto and London work');
// Toronto + London only: overlap is 9:00-12:00 Toronto (14:00-17:00 London)
const two = [people[0], people[3]];
const runs = L.bestRuns(L.grid('2026-12-09', two), 2);
eq(runs.length, 1, 'one overlap run');
eq([runs[0].from, runs[0].to, runs[0].all], [18, 23, true], 'Toronto 9:00 to 12:00 (slots 18..23), everyone works');
// no overlap at all
eq(L.bestRuns(L.grid('2026-12-09', [P('America/Toronto', 'A'), P('Asia/Kolkata', 'B', 540, 600)]), 2)[0].all, false, 'partial when no common time');
// overnight shift and day offset
ok(L.inHours(22 * 60, 30, 20 * 60, 6 * 60), 'overnight hours include 22:00');
ok(!L.inHours(12 * 60, 30, 20 * 60, 6 * 60), 'overnight hours exclude noon');
const late = L.grid('2026-12-09', [people[0], people[1]]);
eq(late[40].cells[1].day, 1, '20:00 Toronto is already the next day in Kolkata');
// ics
const ic = L.ics(at, 30, 'Team call', 'Toronto 9:30', Date.UTC(2026, 11, 7));
ok(ic.includes('DTSTART:20261209T143000Z') && ic.includes('DTEND:20261209T150000Z') && ic.includes('BEGIN:VEVENT'), 'ics times in UTC');
eq(L.parseDate('2026-02-30'), null, 'bad date rejected');
eq(L.searchZones(['Asia/Kolkata', 'America/Toronto'], 'india')[0], 'Asia/Kolkata', 'search "india" finds Kolkata');
