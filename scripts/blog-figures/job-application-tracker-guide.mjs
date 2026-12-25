// Chart for src/blog/guides/job-application-tracker.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/job-application-tracker-guide.mjs
import { summarise } from '../../src/lib/everyday/job-application-tracker.ts';
import { range, writeChart } from './list-r.mjs';
const day = (n) => new Date(Date.UTC(2026, 11, 25) - n * 864e5).toISOString().slice(0, 10);
const ages = [2, 3, 5, 6, 8, 9, 11, 12, 15, 18, 22, 27];
const A = [...ages.map((n, i) => ({ company: 'C' + i, role: 'r', applied: day(n), stage: 'Applied', interviewed: false, next: '', note: '' })), ...[['Interview', true], ['Rejected', true], ['Rejected', false], ['Rejected', false], ['No reply', false], ['No reply', false], ['Replied', false], ['No reply', false]].map(([stage, interviewed], i) => ({ company: 'D' + i, role: 'r', applied: day(30 + i), stage, interviewed, next: '', note: '' }))];
const r = summarise(A, '2026-12-25', 10); console.log(r.total, r.sent, r.replied, r.interviews, r.replyPct, r.interviewPct, r.todo, r.week);
const X = range(3, 28), y = X.map((w) => summarise(A, '2026-12-25', w).todo); console.log(y);
writeChart('job-application-tracker', 'wait', { title: 'How the follow-up setting fills your day', xLabel: 'Follow up after this many quiet days', yLabel: 'Things to do now', xDomain: [3, 28], yDomain: [0, 12], series: [{ x: X, y, kind: 'step' }], desc: 'With a 3-day wait 11 of the 12 quiet applications need a message, with 10 days 6, and with 21 days 2.' }, 'summarise() in src/lib/everyday/job-application-tracker.ts for the 20 applications in this guide.');
