// Chart for src/blog/guides/volunteer-hours-log.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/volunteer-hours-log-guide.mjs
import { volunteer } from '../../src/lib/everyday/volunteer-hours-log.ts';
import { range, writeChart } from './list-r.mjs';
const e = (date, org, start, end, hours = 0) => ({ date, org, task: '', start, end, hours, contact: '' });
const E1 = [e('2026-09-12', 'Animal shelter', '10:00', '13:00'), e('2026-09-26', 'Animal shelter', '10:00', '13:30'), e('2026-10-10', 'River clean-up', '08:15', '12:00'), e('2026-10-31', 'Community dinner', '', '', 5)];
const r = volunteer(E1, 40, '2026-11-01', '2027-02-21'); console.log(r.total, r.left, r.pct, r.weeks, r.perWeek, r.byOrg);
const X = range(2, 30), due = (w) => new Date(Date.UTC(2026, 10, 1) + w * 6048e5).toISOString().slice(0, 10), y = (l) => X.map((w) => volunteer(l, 40, '2026-11-01', due(w)).perWeek); console.log(y(E1).map((v) => v.toFixed(2)).join(' '));
writeChart('volunteer-hours-log', 'pace', { title: 'Hours a week to reach 40', xLabel: 'Weeks left', yLabel: 'Hours a week', xDomain: [2, 30], yDomain: [0, 21], series: [{ name: 'Starting from zero', x: X, y: y([]) }, { name: 'With 15.25 hours done', x: X, y: y(E1) }], desc: 'From zero it takes 20 hours a week with 2 weeks left, 4 with 10 and 1.3 with 30. With 15.25 hours done it takes 12.4, 2.5 and 0.8.' }, 'volunteer() in src/lib/everyday/volunteer-hours-log.ts for a goal of 40 hours.');
