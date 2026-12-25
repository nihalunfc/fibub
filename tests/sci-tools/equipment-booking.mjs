// #812 equipment booking: repeats, clashes, week layout, .ics and CSV.
// PY_OCC: bookings whose repeats were expanded by Python (icalendar + recurring_ical_events reading the .ics this
// library writes; 150 random bookings, 3023 occurrences, all equal, see the worker notes).
import * as B from '../../src/lib/sci/booking.ts';

const PY_OCC = [[{"start":"2026-01-06T19:15","end":"2026-01-07T01:00","repeat":"weekdays","count":8,"until":"","skip":[]},["2026-01-06T19:15","2026-01-07T19:15","2026-01-08T19:15","2026-01-09T19:15","2026-01-12T19:15","2026-01-13T19:15","2026-01-14T19:15","2026-01-15T19:15"]],[{"start":"2026-12-30T18:15","end":"2026-12-31T01:45","repeat":"none","count":8,"until":"","skip":[]},["2026-12-30T18:15"]],[{"start":"2027-10-13T15:30","end":"2027-10-13T21:30","repeat":"fortnightly","count":1,"until":"","skip":[]},["2027-10-13T15:30"]],[{"start":"2027-06-05T16:00","end":"2027-06-05T18:30","repeat":"none","count":21,"until":"2027-09-29","skip":[]},["2027-06-05T16:00"]],[{"start":"2026-11-15T17:30","end":"2026-11-15T17:45","repeat":"fortnightly","count":10,"until":"","skip":["2026-11-29"]},["2026-11-15T17:30","2026-12-13T17:30","2026-12-27T17:30","2027-01-10T17:30","2027-01-24T17:30","2027-02-07T17:30","2027-02-21T17:30","2027-03-07T17:30","2027-03-21T17:30"]],[{"start":"2028-05-19T10:15","end":"2028-05-19T14:30","repeat":"fortnightly","count":27,"until":"2028-11-03","skip":["2028-06-02"]},["2028-05-19T10:15","2028-06-16T10:15","2028-06-30T10:15","2028-07-14T10:15","2028-07-28T10:15","2028-08-11T10:15","2028-08-25T10:15","2028-09-08T10:15","2028-09-22T10:15","2028-10-06T10:15","2028-10-20T10:15","2028-11-03T10:15"]],[{"start":"2027-07-01T07:00","end":"2027-07-01T11:30","repeat":"monthly","count":13,"until":"","skip":["2027-08-01"]},["2027-07-01T07:00","2027-09-01T07:00","2027-10-01T07:00","2027-11-01T07:00","2027-12-01T07:00","2028-01-01T07:00","2028-02-01T07:00","2028-03-01T07:00","2028-04-01T07:00","2028-05-01T07:00","2028-06-01T07:00","2028-07-01T07:00"]],[{"start":"2027-09-29T06:30","end":"2027-09-29T11:45","repeat":"weekdays","count":9,"until":"2027-10-03","skip":[]},["2027-09-29T06:30","2027-09-30T06:30","2027-10-01T06:30"]],[{"start":"2027-10-18T22:45","end":"2027-10-19T03:45","repeat":"weekdays","count":6,"until":"","skip":["2027-10-19"]},["2027-10-18T22:45","2027-10-20T22:45","2027-10-21T22:45","2027-10-22T22:45","2027-10-25T22:45"]],[{"start":"2027-07-09T16:00","end":"2027-07-09T17:45","repeat":"weekly","count":12,"until":"","skip":[]},["2027-07-09T16:00","2027-07-16T16:00","2027-07-23T16:00","2027-07-30T16:00","2027-08-06T16:00","2027-08-13T16:00","2027-08-20T16:00","2027-08-27T16:00","2027-09-03T16:00","2027-09-10T16:00","2027-09-17T16:00","2027-09-24T16:00"]],[{"start":"2027-05-13T16:15","end":"2027-05-14T00:45","repeat":"daily","count":13,"until":"","skip":[]},["2027-05-13T16:15","2027-05-14T16:15","2027-05-15T16:15","2027-05-16T16:15","2027-05-17T16:15","2027-05-18T16:15","2027-05-19T16:15","2027-05-20T16:15","2027-05-21T16:15","2027-05-22T16:15","2027-05-23T16:15","2027-05-24T16:15","2027-05-25T16:15"]],[{"start":"2027-10-02T08:15","end":"2027-10-02T11:30","repeat":"weekly","count":16,"until":"2027-10-10","skip":[]},["2027-10-02T08:15","2027-10-09T08:15"]],[{"start":"2028-04-13T09:15","end":"2028-04-13T10:30","repeat":"monthly","count":16,"until":"2028-10-08","skip":["2028-05-13"]},["2028-04-13T09:15","2028-06-13T09:15","2028-07-13T09:15","2028-08-13T09:15","2028-09-13T09:15"]],[{"start":"2026-11-20T06:30","end":"2026-11-20T08:30","repeat":"fortnightly","count":21,"until":"2027-01-22","skip":[]},["2026-11-20T06:30","2026-12-04T06:30","2026-12-18T06:30","2027-01-01T06:30","2027-01-15T06:30"]],[{"start":"2026-08-29T16:45","end":"2026-08-29T20:15","repeat":"monthly","count":5,"until":"","skip":[]},["2026-08-29T16:45","2026-09-29T16:45","2026-10-29T16:45","2026-11-29T16:45","2026-12-29T16:45"]],[{"start":"2027-06-06T11:30","end":"2027-06-06T20:15","repeat":"weekly","count":20,"until":"2027-09-12","skip":["2027-06-13"]},["2027-06-06T11:30","2027-06-20T11:30","2027-06-27T11:30","2027-07-04T11:30","2027-07-11T11:30","2027-07-18T11:30","2027-07-25T11:30","2027-08-01T11:30","2027-08-08T11:30","2027-08-15T11:30","2027-08-22T11:30","2027-08-29T11:30","2027-09-05T11:30","2027-09-12T11:30"]],[{"start":"2026-07-26T15:15","end":"2026-07-26T16:30","repeat":"weekly","count":4,"until":"","skip":["2026-08-02"]},["2026-07-26T15:15","2026-08-09T15:15","2026-08-16T15:15"]],[{"start":"2026-11-22T20:15","end":"2026-11-23T00:00","repeat":"daily","count":5,"until":"","skip":["2026-11-23"]},["2026-11-22T20:15","2026-11-24T20:15","2026-11-25T20:15","2026-11-26T20:15"]],[{"start":"2026-12-01T11:30","end":"2026-12-01T12:30","repeat":"monthly","count":10,"until":"2027-05-19","skip":[]},["2026-12-01T11:30","2027-01-01T11:30","2027-02-01T11:30","2027-03-01T11:30","2027-04-01T11:30","2027-05-01T11:30"]]];

export default async (check) => {
  const mk = (o) => ({ id: 'x', instrument: 'Confocal', title: '', start: '2026-11-09T09:00', end: '2026-11-09T10:00', repeat: 'none', count: 1, until: '', skip: [], notes: '', ...o });
  check('booking: ' + PY_OCC.length + ' repeat patterns match Python recurring_ical_events', PY_OCC.every(([b, want]) => { const got = B.starts(mk(b)).map(B.fromMin); return got.length === want.length && got.every((g, i) => g === want[i]); }));
  check('booking: monthly on the 31st skips short months (RFC 5545)', B.starts(mk({ start: '2027-01-31T08:00', end: '2027-01-31T09:00', repeat: 'monthly', count: 4 })).map((t) => B.fromMin(t).slice(0, 10)).join() === '2027-01-31,2027-03-31,2027-05-31,2027-07-31');
  check('booking: weekdays skip the weekend', B.starts(mk({ start: '2026-11-12T09:00', repeat: 'weekdays', count: 4, end: '2026-11-12T09:30' })).map((t) => B.fromMin(t).slice(0, 10)).join() === '2026-11-12,2026-11-13,2026-11-16,2026-11-17');
  check('booking: until is inclusive and cancelled dates are left out', B.starts(mk({ repeat: 'weekly', until: '2026-11-30', skip: ['2026-11-16'] })).map((t) => B.fromMin(t).slice(0, 10)).join() === '2026-11-09,2026-11-23,2026-11-30');
  check('booking: wall-clock times stay put across a daylight-saving date', B.starts(mk({ start: '2027-03-12T09:00', end: '2027-03-12T10:00', repeat: 'daily', count: 4 })).every((t) => B.fromMin(t).endsWith('09:00')));
  check('booking: problems in plain words', B.problems(mk({ end: '2026-11-09T09:00' }))[0] === 'The end must be after the start.' && B.problems(mk({ instrument: ' ' }))[0] === 'Name the instrument.' && B.problems(mk({ repeat: 'weekdays', start: '2026-11-14T09:00', end: '2026-11-14T10:00', count: 3 })).includes('A weekday repeat must start on a weekday.') && B.problems(mk({ repeat: 'daily', end: '2026-11-10T10:00', count: 3 })).some((p) => p.includes('longer than the gap')) && B.problems(mk({ repeat: 'weekly', until: '2026-11-01' })).some((p) => p.includes('before the first')) && B.problems(mk({})).length === 0);
  check('booking: 2026-11-09 is a Monday; mondayOf a Sunday', B.weekday(B.dayOf('2026-11-09')) === 0 && B.isoDay(B.mondayOf(B.dayOf('2026-11-15'))) === '2026-11-09' && B.weekday(B.dayOf('1970-01-01')) === 3);
  // Clashes in the example week.
  const mon = B.dayOf('2026-11-09');
  const ex = B.exampleBookings(mon);
  check('booking: example bookings are valid', ex.every((b) => B.problems(b).length === 0));
  const week = B.occurrences(ex, mon * 1440, (mon + 7) * 1440);
  check('booking: example week has 9 bookings', week.length === 9);
  const cl = B.clashes(week);
  check('booking: one instrument clash (confocal 11:00-12:00) and one overlap across instruments', cl.length === 2 && cl.filter((c) => c.kind === 'instrument').length === 1 && B.fromMin(cl.find((c) => c.kind === 'instrument').from) === '2026-11-09T11:00' && B.fromMin(cl.find((c) => c.kind === 'instrument').to) === '2026-11-09T12:00' && cl.some((c) => c.kind === 'you' && c.a.instrument === 'Flow cytometer' && c.b.instrument === 'Plate reader' && B.fromMin(c.from) === '2026-11-10T15:30'));
  check('booking: touching bookings do not clash; instrument names compare without case', B.clashes(B.occurrences([mk({ id: 'a' }), mk({ id: 'b', start: '2026-11-09T10:00', end: '2026-11-09T11:00' })])).length === 0 && B.clashes(B.occurrences([mk({ id: 'a' }), mk({ id: 'b', instrument: 'confocal ', start: '2026-11-09T09:30', end: '2026-11-09T11:00' })]))[0].kind === 'instrument');
  // Week layout.
  const lay = B.weekLayout(week, mon);
  check('booking: overnight run is cut at midnight into two days', lay[3].some((p) => p.instrument === 'qPCR machine' && p.top === 17 * 60 && p.bottom === 1440) && lay[4].some((p) => p.instrument === 'qPCR machine' && p.top === 0 && p.bottom === 9 * 60));
  check('booking: overlapping bookings sit side by side', (() => { const m = lay[0].filter((p) => p.instrument === 'Confocal microscope'); return m.length === 2 && m.every((p) => p.cols === 2) && new Set(m.map((p) => p.col)).size === 2; })());
  check('booking: separate bookings keep the full width', lay[2].length === 1 && lay[2][0].cols === 1 && lay[3].every((p) => p.cols === 1) && lay[1].every((p) => p.cols === 2));
  check('booking: hours per instrument', (() => { const h = Object.fromEntries(B.hoursBy(week)); return h['Confocal microscope'] === 5 && h['qPCR machine'] === 16 && h['Plate reader'] === 1.5 + 1.25 + 0.5 && h['Flow cytometer'] === 2; })());
  // iCalendar text.
  const ics = B.toIcs([mk({ id: 'z', title: 'Run, with; comma', notes: 'a\nb', repeat: 'fortnightly', count: 3, skip: ['2026-11-23'] })], new Date('2026-11-09T12:34:56Z'));
  check('booking: ics has CRLF lines, floating times, RRULE, EXDATE and escaped text', ics.includes('\r\nDTSTART:20261109T090000\r\n') && ics.includes('RRULE:FREQ=WEEKLY;INTERVAL=2;COUNT=3') && ics.includes('EXDATE:20261123T090000') && ics.includes('SUMMARY:Confocal: Run\\, with\\; comma') && ics.includes('DESCRIPTION:a\\nb') && ics.includes('DTSTAMP:20261109T123456Z') && ics.endsWith('END:VCALENDAR\r\n'));
  check('booking: until becomes UNTIL at the start time', B.rrule(mk({ repeat: 'weekdays', until: '2026-12-18' })) === 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=20261218T090000' && B.rrule(mk({ repeat: 'monthly', count: 5 })) === 'FREQ=MONTHLY;COUNT=5' && B.rrule(mk({})) === '');
  check('booking: long lines folded at 75 octets (UTF-8)', (() => { const f = B.fold('SUMMARY:' + 'é'.repeat(80)); return f.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75) && f.split('\r\n ').join('') === 'SUMMARY:' + 'é'.repeat(80); })());
  // CSV and backup.
  const rows = B.csvRows(week, cl);
  check('booking: CSV rows with clash column', rows.length === 10 && rows[0].join() === 'Date,Day,Start,End,Hours,Instrument,Title,Notes,Clash' && rows.filter((r) => r[8] === 'Instrument double-booked').length === 2 && rows.some((r) => r[5] === 'qPCR machine' && r[3] === '2026-11-13 09:00' && r[4] === '16'));
  check('booking: JSON backup round trip', JSON.stringify(B.fromJson(B.toJson(ex))) === JSON.stringify(ex));
  check('booking: wrong JSON refused', (() => { try { B.fromJson('[1'); return false; } catch (e) { return e.message.includes('not valid JSON'); } })());

  // ---- Sitanggang, Rosyidi and Laksono (2023), E3S Web of Conf. 465: 02019, CC BY 4.0: the published
  // operating-room timetable, with each room entered as an instrument.
  // For src/blog/discoveries/operating-room-schedule-hours-and-surgeon-overlap.md.
  {
    const SCHED = [
      [1, 'OR1', 'P9', 'S1', 4], [1, 'OR2', 'P13', 'S3', 5], [1, 'OR3', 'P3', 'S6', 4],
      [2, 'OR1', 'P14', 'S4', 4], [2, 'OR2', 'P4', 'S6', 3], [2, 'OR3', 'P1', 'S2', 3],
      [3, 'OR1', 'P6', 'S2', 2], [3, 'OR2', 'P10', 'S5', 3], [3, 'OR3', 'P2', 'S1', 2],
      [4, 'OR1', 'P5', 'S2', 2], [4, 'OR2', 'P7', 'S2', 3], [4, 'OR3', 'P12', 'S1', 1],
      [5, 'OR1', 'P15', 'S3', 2], [5, 'OR2', 'P11', 'S5', 2], [5, 'OR3', 'P8', 'S4', 1],
    ];
    const BASE = Date.UTC(2023, 0, 2, 8, 0) / 6e4;
    const at = (h) => new Date((BASE + h * 60) * 6e4).toISOString().slice(0, 16);
    const mk = (id, inst, title, s2, e) => ({ id, instrument: inst, title, start: at(s2), end: at(e), repeat: 'none', count: 1, until: '', skip: [], notes: '' });
    // Reading A: the paper's own "5 hours with 5 slot", so block t begins t-1 hours into the day.
    const A = SCHED.map((r, i) => mk('a' + i, r[1], `${r[2]} (${r[3]})`, r[0] - 1, r[0] - 1 + r[4]));
    // Reading B: the blocks run back to back in each room.
    const cur = {};
    const Bk = SCHED.map((r, i) => { const s2 = cur[r[1]] ?? 0; cur[r[1]] = s2 + r[4]; return mk('b' + i, r[1], `${r[2]} (${r[3]})`, s2, s2 + r[4]); });
    const look = (list) => { const occ = B.occurrences(list); return { occ, cl: B.clashes(occ), hours: Object.fromEntries(B.hoursBy(occ)), bad: list.flatMap(B.problems) }; };
    const VA = look(A), VB = look(Bk);
    check('booking: all 15 published cases are valid bookings in both readings', VA.bad.length === 0 && VB.bad.length === 0 && VA.occ.length === 15 && VB.occ.length === 15);
    check('booking: the three rooms carry 14, 16 and 11 hours (41 h in all) in both readings', VA.hours.OR1 === 14 && VA.hours.OR2 === 16 && VA.hours.OR3 === 11 && VB.hours.OR1 === 14 && VB.hours.OR2 === 16 && VB.hours.OR3 === 11);
    check('booking: one-hour blocks give 23 same-room double-bookings, back-to-back blocks give none', VA.cl.filter((c) => c.kind === 'instrument').length === 23 && VB.cl.filter((c) => c.kind === 'instrument').length === 0);
    const surg = (list, s2) => look(SCHED.filter((r) => r[3] === s2).map((r) => list.find((b) => b.title.startsWith(r[2] + ' '))));
    const ids = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
    check('booking: cases per surgeon are 3, 4, 2, 2, 2, 2 against the paper’s limit of three', ids.map((s2) => SCHED.filter((r) => r[3] === s2).length).join(',') === '3,4,2,2,2,2');
    const over = ids.map((s2) => surg(Bk, s2).cl.length);
    check('booking: back to back, only surgeon 2 is in two rooms at once, for one hour', over.join(',') === '0,1,0,0,0,0' && (() => { const c = surg(Bk, 'S2').cl[0]; return c.kind === 'you' && (c.to - c.from) / 60 === 1; })());
    check('booking: with one-hour blocks every surgeon overlaps, surgeon 2 six times', ids.every((s2) => surg(A, s2).cl.length >= 1) && surg(A, 'S2').cl.length === 6);
  }
};
