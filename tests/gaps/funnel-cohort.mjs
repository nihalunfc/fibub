// #T1450 funnel-cohort
import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/funnel-cohort.ts';

const steps = L.parseSteps('Visited site, 1,000\nSigned up: 300\nStarted trial\t120\nPaid  36\nnot a step');
eq(steps, [{ name: 'Visited site', count: 1000 }, { name: 'Signed up', count: 300 }, { name: 'Started trial', count: 120 }, { name: 'Paid', count: 36 }], 'parse steps');
const f = L.funnel(steps);
near(f[1].step, 0.3, 1e-9, 'signup step conversion 30%');
near(f[2].step, 0.4, 1e-9, 'trial step conversion 40%');
near(f[3].overall, 0.036, 1e-9, 'overall conversion 3.6%');
eq([f[1].drop, f[3].drop], [700, 84], 'drop-off counts');
near(f[1].dropPct, 0.7, 1e-9, 'drop-off 70%');
eq(L.biggestDrop(f).name, 'Signed up', 'biggest drop is at sign up');
ok(L.funnel([{ name: 'a', count: 10 }, { name: 'b', count: 12 }])[1].warn, 'warns when a step is bigger than the one before');
const ev = [['u1', 'visit'], ['u2', 'visit'], ['u3', 'visit'], ['u1', 'signup'], ['u2', 'signup'], ['u3', 'pay'], ['u1', 'pay']];
eq(L.fromEvents(ev, 0, 1), [{ name: 'visit', count: 3 }, { name: 'signup', count: 2 }, { name: 'pay', count: 1 }], 'events strict: u3 paid without signing up so does not count');
eq(L.fromEvents(ev, 0, 1, undefined, false)[2].count, 2, 'events loose: both payers count');
// cohorts
eq(L.toDay('1970-01-02'), 1, 'day number');
eq(L.toDay('31/01/2026'), L.toDay('2026-01-31'), 'dmy equals iso');
eq(L.toDay('2026-02-30'), null, 'bad date');
eq(L.periodLabel(L.periodOf(L.toDay('2026-01-05'), 'week'), 'week'), '2026-01-05', 'week starts Monday 5 Jan 2026');
eq(L.periodLabel(L.periodOf(L.toDay('2026-01-11'), 'week'), 'week'), '2026-01-05', 'Sunday belongs to the Monday before');
const rows = [
  ['u1', '2026-01-05', '2026-01-05'], ['u1', '2026-01-05', '2026-02-10'], ['u2', '2026-01-20', '2026-03-01'],
  ['u3', '2026-02-02', '2026-02-02'], ['u3', '2026-02-02', '2026-03-05'], ['u4', '2026-02-15', '2026-02-20'],
];
const c = L.cohorts(rows, 0, 1, 2, 'month');
eq(c.labels, ['2026-01', '2026-02'], 'two cohorts');
eq(c.size, [2, 2], 'cohort sizes');
eq(c.counts, [[2, 1, 1], [2, 1, null]], 'retention counts, future period is null');
near(c.pct[0][1], 0.5, 1e-9, 'Jan cohort month 1 retention 50%');
eq(L.pc(c.pct[0][1]), '50%', 'percent text');
eq(L.cohorts(rows, 0, 1, 2, 'week').labels[0], '2026-01-05', 'weekly cohort label');
eq(L.cohorts([['u1', 'x', 'y']], 0, 1, 2).skipped, 1, 'bad rows are counted');
