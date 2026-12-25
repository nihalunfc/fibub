// Checks for the pure code of the list R tools (#T2370-#T2385) and the shared form helper. Run: node tests/everyday-r.mjs
import { leaseBreak } from '../src/lib/everyday/lease-break-calculator.ts';
import { scoreHomes } from '../src/lib/everyday/house-viewing-scorecard.ts';
import { renovation } from '../src/lib/everyday/renovation-budget-planner.ts';
import { repairOrReplace } from '../src/lib/everyday/repair-or-replace-calculator.ts';
import { craftPrice, hourlyAt } from '../src/lib/everyday/craft-pricing-calculator.ts';
import { foreignFees } from '../src/lib/everyday/foreign-transaction-fee-calculator.ts';
import { childcare } from '../src/lib/everyday/childcare-cost-calculator.ts';
import { summarise } from '../src/lib/everyday/job-application-tracker.ts';
import { makeRota, parseDays } from '../src/lib/everyday/care-rota-maker.ts';
import { entryHours, volunteer } from '../src/lib/everyday/volunteer-hours-log.ts';
import { familyFile, risky } from '../src/lib/everyday/family-documents-file.ts';
import { agreement } from '../src/lib/everyday/roommate-agreement-maker.ts';
import { condition } from '../src/lib/everyday/rental-condition-report.ts';
import { makeSchema, validate } from '../src/lib/everyday/json-schema-generator.ts';
import { bytes, pixelDiff, saved, svgFault, svgoConfig } from '../src/lib/everyday/svg-optimiser.ts';
import { COUNTRIES, SITUATIONS, checklist } from '../src/lib/everyday/tax-document-checklist.ts';
import { optimize } from 'svgo/browser';
let bad = 0, n = 0;
const near = (a, b, t, m) => { n++; if (!(Math.abs(a - b) <= t)) { bad++; console.log('FAIL', m, a, 'expected', b); } };
const eq = (a, b, m) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL', m, JSON.stringify(a), 'expected', JSON.stringify(b)); } };
const ok = (v, m) => eq(!!v, true, m);

{ const L = { rent: 1800, left: 7, notice: 1, fee: 3600, empty: 2, reletFee: 500, subRent: 1650, subGap: 1, subFee: 150 }, r = leaseBreak(L);
  eq(r.options.map((o) => [o.id, o.cost]), [['sublet', 2850], ['relet', 4100], ['fee', 5400], ['stay', 12600]], 'lease options');
  near(r.breakEvenMonths, 4900 / 1800, 1e-9, 'relet break-even'); near(r.saving, 9750, 1e-9, 'saving');
  eq(leaseBreak({ ...L, left: 0.5, notice: 2 }).options.find((o) => o.id === 'fee').cost, 4500, 'notice never longer than the lease');
  eq(leaseBreak({ ...L, subRent: 3000 }).options.find((o) => o.id === 'sublet').cost, 150, 'sublet above rent is not negative');
  eq(typeof leaseBreak({ ...L, rent: 0 }), 'string', 'no rent'); eq(typeof leaseBreak({ ...L, fee: NaN }), 'string', 'bad fee'); }
{ const w = { location: 3, condition: 1 }, r = scoreHomes([{ name: 'A', price: 100, size: 0, scores: { location: 5, condition: 1 } }, { name: 'B', price: 100, size: 50, scores: { location: 4, condition: 0 } }, { name: 'C', price: NaN, size: 5, scores: {} }], w);
  eq(r.map((h) => h.name), ['A', 'B', 'C'], 'home order'); near(r[0].score, 80, 1e-9, '(3x5+1)/4/5'); near(r[1].score, 80, 1e-9, 'blank left out'); eq([r[1].missing, r[1].perSize, r[2].score], [1, 2, null], 'missing, per size, none'); eq(r[0].worst, ['Condition and repairs'], 'low scores'); }
{ const r = renovation([{ name: 'a', estimate: 1000, quote: 1200, paid: 200, done: false }, { name: 'b', estimate: 500, quote: 0, paid: 0, done: false }, { name: 'c', estimate: 300, quote: 280, paid: 310, done: true }, { name: 'd', estimate: 100, quote: 0, paid: 150, done: false }], 10, 2500);
  eq([r.forecast, r.paid, r.left, r.contingency, r.total, r.room], [2160, 660, 1500, 150, 2310, 190], 'renovation totals'); eq(typeof renovation([], 101, 0), 'string', 'contingency range'); }
{ const r = repairOrReplace({ repair: 220, extra: 3, oldRun: 60, price: 850, life: 9, newRun: 45 });
  near(r.repairYear, 133.333, 0.001, 'repair/yr'); near(r.replaceYear, 139.444, 0.001, 'replace/yr'); eq(r.choice, 'repair', 'repair wins'); near(r.maxRepair, 238.333, 0.001, 'max repair'); near(r.minYears, 2.769, 0.001, 'min years');
  near(repairOrReplace({ repair: r.maxRepair, extra: 3, oldRun: 60, price: 850, life: 9, newRun: 45 }).saving, 0, 1e-9, 'break-even is level');
  eq(repairOrReplace({ repair: 10, extra: 1, oldRun: 500, price: 500, life: 10, newRun: 20 }).minYears, null, 'old one never pays'); }
{ const C = { materials: [{ name: 'w', price: 9.5, pack: 100, used: 80 }, { name: 'l', price: 12, pack: 50, used: 1 }], minutes: 90, hourly: 18, packaging: 1.2, overheadPct: 10, profitPct: 20, feePct: 9.5, feeFixed: 0.45, wholesalePct: 50 }, r = craftPrice(C);
  near(r.cost, (7.6 + 0.24 + 27) * 1.1 + 1.2, 1e-9, 'craft cost'); near(r.price * 0.905 - 0.45 - r.cost, r.profit, 1e-9, 'price leaves the profit'); near(hourlyAt(r.price, C), (27 + r.profit) / 1.5, 1e-9, 'hourly at price');
  eq(typeof craftPrice({ ...C, feePct: 100 }), 'string', '100% fee'); eq(typeof craftPrice({ ...C, materials: [{ name: 'x', price: 1, pack: 0, used: 1 }] }), 'string', 'zero pack'); }
{ const r = foreignFees({ amount: 1000, rate: 1.6, spread: 0.3, cardFee: 2.5, freeFee: 0, dcc: 5, atmFixed: 8, atmPct: 2.5, withdrawals: 3, desk: 7 }), g = (id) => r.ways.find((w) => w.id === id).cost;
  near(g('card'), 1600 * 1.003 * 1.025, 1e-9, 'card'); near(g('free'), 1604.8, 1e-9, 'free'); near(g('dcc'), 1722, 1e-9, 'dcc keeps the card fee'); near(g('atm'), 1668.92, 1e-9, 'atm'); near(g('desk'), 1712, 1e-9, 'desk'); eq(r.ways[0].id, 'free', 'cheapest first'); }
{ const I = { kids: 2, weeks: 48, dayWeek: 300, sibling: 10, dayHelp: 3000, nannyHour: 22, nannyHours: 40, nannyTax: 8, nannyHelp: 3000, pay: 38000, extras: 3500, saved: 4000 }, r = childcare(I);
  eq(r.map((w) => [w.id, Math.round(w.net * 100) / 100]), [['daycare', 24360], ['home', 37500], ['nanny', 42619.2]], 'childcare'); eq(childcare({ ...I, dayHelp: 1e6 })[0].net, 0, 'help never below zero'); eq(typeof childcare({ ...I, kids: 0 }), 'string', 'no kids'); }
{ const a = (o) => ({ company: 'X', role: '', applied: '2026-12-01', stage: 'Applied', interviewed: false, next: '', note: '', ...o });
  const r = summarise([a({}), a({ stage: 'Interview', next: '2026-12-20' }), a({ stage: 'Rejected', interviewed: true }), a({ stage: 'Saved' }), a({ applied: '2026-12-22' }), { ...a({}), company: '' }], '2026-12-25', 10);
  eq([r.total, r.sent, r.replied, r.interviews, r.week, r.todo], [5, 4, 2, 2, 1, 2], 'job counts'); eq(r.lines[0].due, 'Overdue by 5 days', 'overdue'); eq(r.lines[1].due, 'Follow up: quiet for 24 days', 'follow up'); eq(summarise([], '2026-12-25', 10).replyPct, 0, 'empty tracker'); }
eq(parseDays('Mon-Wed, sat'), ['Mon', 'Tue', 'Wed', 'Sat'], 'range'); eq(parseDays('fri to mon'), ['Mon', 'Fri', 'Sat', 'Sun'], 'wraps'); eq(parseDays('weekends'), ['Sat', 'Sun'], 'weekends'); eq(parseDays('weekdays'), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], 'weekdays'); eq(parseDays('every day').length, 7, 'every day'); eq(parseDays('money'), ['Mon'], 'loose match'); eq(parseDays(''), [], 'blank');
{ const P = [{ name: 'A', off: 'mon-wed', max: 5 }, { name: 'B', off: 'weekends', max: 5 }, { name: 'C', off: 'fri', max: 4 }], V = [{ time: '09:00', task: 'x', days: '' }, { time: '18:00', task: 'y', days: 'mon-fri' }], r = makeRota(P, V);
  eq([r.slots.length, r.gaps], [12, 0], 'rota covered'); ok(r.slots.every((s) => !parseDays(P.find((p) => p.name === s.who).off).includes(s.day)), 'nobody on a day off'); ok(r.load.every(([m, k]) => k <= P.find((p) => p.name === m).max), 'limits kept');
  eq(makeRota([{ name: 'A', off: 'sun', max: 3 }], [V[0]]).gaps, 4, 'gaps shown'); eq(makeRota(P, V, 1).slots.length, 12, 'week 2'); }
{ const e = (o) => ({ date: '2026-12-01', org: 'O', task: '', start: '', end: '', hours: 0, contact: '', ...o });
  eq(entryHours(e({ start: '09:00', end: '12:30' })), 3.5, 'shift'); eq(entryHours(e({ start: '22:00', end: '01:00' })), 3, 'past midnight'); eq(entryHours(e({ start: '09:00', end: '12:00', hours: 2 })), 2, 'typed hours win');
  const r = volunteer([e({ hours: 10 }), e({ org: 'P', hours: 12 }), e({})], 40, '2026-12-25', '2027-01-22'); eq([r.total, r.left, Math.round(r.pct), r.perWeek, r.noHours], [22, 18, 55, 4.5, 1], 'volunteer totals'); }
eq(risky('PIN: 1234'), 'a password or PIN', 'pin'); ok(risky('card 4111 1111 1111 1111'), 'long number'); eq(risky('Spinning wheel, call 555 0123'), null, 'plain text'); eq(risky('The password is in the safe'), null, 'where a password is kept is fine'); ok(risky('Wi-Fi password: hunter'), 'password after a colon');
eq(familyFile([{ kind: 'Insurance', what: 'Home', where: '', contact: '' }, { kind: 'Pets', what: '', where: '', contact: '' }]).missing.length, 8, 'missing kinds');
{ const T = { address: '', start: '', end: '', rent: 2100, dueDay: '1', bills: 'x', guests: '', quiet: '', cleaning: '', food: '', smoking: '', pets: '', notice: '60 days', extra: '' }, m = (name, rent) => ({ name, room: '', rent, deposit: 0 });
  eq(agreement([m('A', 1150), m('B', 950)], T).diff, 0, 'shares match'); eq(agreement([m('A', 1000), m('B', 950)], T).diff, -150, 'shares short'); eq(agreement([m('A', 1), m('B', 1)], T).clauses.map((c) => c[0]), ['Rent', 'Bills', 'Moving out'], 'blank rules left out'); eq(typeof agreement([m('A', 1)], T), 'string', 'one person'); }
{ const i = (a, b) => ({ room: 'R', item: 'I', in: a, out: b, note: '' }); eq(condition([i('Good', 'Damaged'), i('Good', 'Fair'), i('Worn', 'Worn'), i('Not checked', 'Damaged'), i('Damaged', 'Good')]).lines.map((l) => l.change), ['Damage', 'More wear', 'Same or better', '', 'Same or better'], 'condition changes'); }
{ const s = { id: 1, email: 'a@b.co', tags: ['x'], orders: [{ p: 1.5, q: 1 }, { p: 2, note: null }] }, S = makeSchema(s, 'T', { required: true, formats: true });
  eq(S.properties.email, { type: 'string', format: 'email' }, 'email'); eq(S.properties.orders.items.properties.p.type, 'number', 'int + float = number'); eq(S.properties.orders.items.required, ['p'], 'required in all'); eq(validate(S, s).faults, [], 'sample fits its own schema');
  eq(validate(S, { ...s, id: 'x', email: 'no' }).faults.map((f) => f.path), ['$.id', '$.email'], 'finds both faults'); eq(validate(S, { id: 1 }).faults.length, 3, 'missing keys');
  eq(validate({ type: 'integer' }, 2.0).faults.length, 0, '2.0 is an integer'); eq(validate({ enum: [{ a: 1, b: 2 }] }, { b: 2, a: 1 }).faults.length, 0, 'key order does not matter'); eq(validate({ oneOf: [{ type: 'number' }, { minimum: 1 }] }, 5).faults.length, 1, 'oneOf two fits');
  eq(validate({ $defs: { n: { type: 'object', properties: { next: { $ref: '#/$defs/n' } } } }, $ref: '#/$defs/n' }, { next: { next: 3 } }).faults.map((f) => f.path), ['$.next.next'], 'recursive ref'); ok(validate({ $ref: '#' }, 1).faults[0].message.includes('itself'), 'endless ref stops');
  eq(validate({ if: {} }, 1).skipped, ['if'], 'skipped keyword named'); eq(validate({ multipleOf: 0.1 }, 0.3).faults.length, 0, '0.3 is a multiple of 0.1'); eq(validate({ additionalProperties: false, properties: {} }, { a: 1 }).faults[0].path, '$.a', 'extra key');
  const p = JSON.parse('{"__proto__": 1, "constructor": "x"}'), PS = makeSchema(p, '', { required: true }); eq([PS.required, validate(PS, p).faults.length, validate(PS, {}).faults.length], [['__proto__', 'constructor'], 0, 2], 'odd key names'); eq(makeSchema([], '', {}), { $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'array' }, 'empty list'); }
{ const src = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10"><title>T</title><!-- c --><g id="a"><path d="M 1.123456 1.000 L 5.5 5.5"/></g></svg>', o = (x) => optimize(src, svgoConfig({ precision: 2, keepIds: false, keepText: true, dropSize: false, ...x })).data;
  ok(bytes(o({})) < bytes(src) && !o({}).includes('<!--') && o({}).includes('<title>'), 'svg smaller, title kept'); ok(!o({ keepText: false }).includes('<title>'), 'title dropped'); ok(o({ keepIds: true }).includes('id="a"'), 'id kept'); ok(!/ width=/.test(o({ dropSize: true })) && o({ dropSize: true }).includes('viewBox'), 'size dropped, viewBox stays'); ok(o({}).includes('1.12'), 'precision');
  ok(svgFault('<p>') && svgFault('') && !svgFault(src), 'svg faults'); eq(saved(200, 50), 75, 'saved'); eq(pixelDiff([0, 0, 0, 255, 9, 9, 9, 255], [0, 0, 0, 255, 99, 9, 9, 255]), 50, 'pixels'); }
for (const c of Object.keys(COUNTRIES)) { ok(checklist(c, []).length >= 2, c + ' basics'); eq(checklist(c, SITUATIONS.map(([k]) => k)).length, COUNTRIES[c].docs.length, c + ' every item is reachable'); }
console.log(bad ? `${bad} of ${n} failed` : `everyday-r: ${n} checks passed`); process.exit(bad ? 1 : 0);
