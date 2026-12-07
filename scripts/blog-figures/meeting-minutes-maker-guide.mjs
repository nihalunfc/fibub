// Figure for src/blog/guides/meeting-minutes-maker.md, made with the tool's own functions
// (src/lib/docs/minutes.ts: stats, toText, isOverdue).
// Run: node --experimental-transform-types scripts/blog-figures/meeting-minutes-maker-guide.mjs
import fs from 'node:fs';
import { blank, stats, toText, isOverdue } from '../../src/lib/docs/minutes.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/meeting-minutes-maker.md', import.meta.url);
const ex = {
  ...blank(), title: 'Spring fair planning', date: '2027-02-09', start: '18:30', end: '19:45', location: 'School library', chair: 'R. Okafor', notetaker: 'J. Patel',
  attendees: 'R. Okafor\nJ. Patel\nM. Silva\nD. Chen\nA. Novak', apologies: 'L. Brown',
  agenda: [
    { title: 'Date and stalls', notes: 'Two dates suggested. The hall is free on 25 April.', decision: 'Hold the fair on Saturday 25 April.' },
    { title: 'Budget', notes: 'Last year tables and signs cost 640.', decision: 'Cap spending at 700.' },
    { title: 'Volunteers', notes: 'Need 12 helpers. 7 named so far.', decision: '' },
  ],
  actions: [
    { task: 'Book the hall', owner: 'M. Silva', due: '2027-02-12', status: 'Done' },
    { task: 'Send volunteer form | sign-up', owner: 'D. Chen', due: '2027-02-16', status: 'In progress' },
    { task: 'Get two quotes for tables', owner: 'A. Novak', due: '2027-02-23', status: 'Open' },
  ],
  next: 'Tuesday 9 March, 18:30',
};
const words = (m) => toText(m).split(/\s+/).filter(Boolean).length;
const s = stats(ex);
console.log(s, 'overdue on 20 Feb:', ex.actions.map((a) => isOverdue(a.due, a.status, '2027-02-20')), 'words:', words(ex));
const ks = Array.from({ length: 11 }, (_, i) => i);
const act = { task: 'Ask the council about parking', owner: 'D. Chen', due: '2027-03-01', status: 'Open' };
const item = { title: 'Raffle prizes', notes: 'Three local shops offered prizes. We need a licence check first.', decision: 'Accept the prizes if the licence allows it.' };
const wA = ks.map((k) => words({ ...ex, actions: [...ex.actions, ...Array(k).fill(act)] }));
const wI = ks.map((k) => words({ ...ex, agenda: [...ex.agenda, ...Array(k).fill(item)] }));
console.log({ perAction: (wA[10] - wA[0]) / 10, perItem: (wI[10] - wI[0]) / 10 });
const svg = chart({
  title: 'How long the minutes get', xLabel: 'Extra items added to the example', yLabel: 'Words in the text copy',
  series: [{ name: 'Agenda items (note + decision)', kind: 'line', x: ks, y: wI }, { name: 'Action items', kind: 'line', x: ks, y: wA, dash: '5 4' }],
  xDomain: [0, 10], height: 260,
  desc: `The example minutes are ${wA[0]} words. Each extra action adds about ${Math.round((wA[10] - wA[0]) / 10)} words; each extra agenda item with a note and a decision adds about ${Math.round((wI[10] - wI[0]) / 10)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'length', figure(svg, `Words in the plain-text minutes for the spring fair example (${wA[0]} words), adding up to 10 more agenda items or action items, counted from the tool's own text output.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
