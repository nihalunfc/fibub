// #824 flashcards: SM-2 scheduling, study sessions, statistics and card-list import.
// PY_SM2: 80 of 2000 random grade sequences, with EF, repetitions and interval after every answer from an exact
// Python port (Fractions) of the published SM-2 description; all 2000 match. The supermemo2 package on PyPI
// agrees on 1908 of 2000; the other 92 differ only where its floating-point EF rounds an interval up by a day
// (two of those are checked below). See the worker notes.
import * as S from '../../src/lib/sci/flashcards.ts';

const PY_SM2 = [["40545022524",[[2.5,1,1],[1.7,0,1],[1.8,1,1],[1.8,2,6],[1.9,3,11],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,0,1],[1.3,1,1]]],["345",[[2.36,1,1],[2.36,2,6],[2.46,3,15]]],["555253",[[2.6,1,1],[2.7,2,6],[2.8,3,17],[2.48,0,1],[2.58,1,1],[2.44,2,6]]],["151544454",[[1.96,0,1],[2.06,1,1],[1.52,0,1],[1.62,1,1],[1.62,2,6],[1.62,3,10],[1.62,4,17],[1.72,5,28],[1.72,6,49]]],["445",[[2.5,1,1],[2.5,2,6],[2.6,3,15]]],["1145055",[[1.96,0,1],[1.42,0,1],[1.42,1,1],[1.52,2,6],[1.3,0,1],[1.4,1,1],[1.5,2,6]]],["2",[[2.18,0,1]]],["144",[[1.96,0,1],[1.96,1,1],[1.96,2,6]]],["32223453",[[2.36,1,1],[2.04,0,1],[1.72,0,1],[1.4,0,1],[1.3,1,1],[1.3,2,6],[1.4,3,8],[1.3,4,12]]],["414",[[2.5,1,1],[1.96,0,1],[1.96,1,1]]],["045122244",[[1.7,0,1],[1.7,1,1],[1.8,2,6],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6]]],["5233",[[2.6,1,1],[2.28,0,1],[2.14,1,1],[2,2,6]]],["545242453454",[[2.6,1,1],[2.6,2,6],[2.7,3,16],[2.38,0,1],[2.38,1,1],[2.06,0,1],[2.06,1,1],[2.16,2,6],[2.02,3,13],[2.02,4,27],[2.12,5,55],[2.12,6,117]]],["3",[[2.36,1,1]]],["22355",[[2.18,0,1],[1.86,0,1],[1.72,1,1],[1.82,2,6],[1.92,3,11]]],["4230250020",[[2.5,1,1],[2.18,0,1],[2.04,1,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1]]],["0",[[1.7,0,1]]],["55053005",[[2.6,1,1],[2.7,2,6],[1.9,0,1],[2,1,1],[1.86,2,6],[1.3,0,1],[1.3,0,1],[1.4,1,1]]],["052332521424",[[1.7,0,1],[1.8,1,1],[1.48,0,1],[1.34,1,1],[1.3,2,6],[1.3,0,1],[1.4,1,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,1,1]]],["012203",[[1.7,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1]]],["553544424255",[[2.6,1,1],[2.7,2,6],[2.56,3,17],[2.66,4,44],[2.66,5,118],[2.66,6,314],[2.66,7,836],[2.34,0,1],[2.34,1,1],[2.02,0,1],[2.12,1,1],[2.22,2,6]]],["22331",[[2.18,0,1],[1.86,0,1],[1.72,1,1],[1.58,2,6],[1.3,0,1]]],["4534",[[2.5,1,1],[2.6,2,6],[2.46,3,16],[2.46,4,40]]],["512322",[[2.6,1,1],[2.06,0,1],[1.74,0,1],[1.6,1,1],[1.3,0,1],[1.3,0,1]]],["24324350153012",[[2.18,0,1],[2.18,1,1],[2.04,2,6],[1.72,0,1],[1.72,1,1],[1.58,2,6],[1.68,3,10],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,2,6],[1.3,0,1],[1.3,0,1],[1.3,0,1]]],["55525",[[2.6,1,1],[2.7,2,6],[2.8,3,17],[2.48,0,1],[2.58,1,1]]],["3435434",[[2.36,1,1],[2.36,2,6],[2.22,3,15],[2.32,4,34],[2.32,5,79],[2.18,6,184],[2.18,7,402]]],["45",[[2.5,1,1],[2.6,2,6]]],["5344454",[[2.6,1,1],[2.46,2,6],[2.46,3,15],[2.46,4,37],[2.46,5,92],[2.56,6,227],[2.56,7,582]]],["4",[[2.5,1,1]]],["5323543534",[[2.6,1,1],[2.46,2,6],[2.14,0,1],[2,1,1],[2.1,2,6],[2.1,3,13],[1.96,4,28],[2.06,5,55],[1.92,6,114],[1.92,7,219]]],["115121",[[1.96,0,1],[1.42,0,1],[1.52,1,1],[1.3,0,1],[1.3,0,1],[1.3,0,1]]],["54451104344551",[[2.6,1,1],[2.6,2,6],[2.6,3,16],[2.7,4,42],[2.16,0,1],[1.62,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,3,8],[1.3,4,11],[1.4,5,15],[1.5,6,21],[1.3,0,1]]],["4244524",[[2.5,1,1],[2.18,0,1],[2.18,1,1],[2.18,2,6],[2.28,3,14],[1.96,0,1],[1.96,1,1]]],["3545",[[2.36,1,1],[2.46,2,6],[2.46,3,15],[2.56,4,37]]],["4415442",[[2.5,1,1],[2.5,2,6],[1.96,0,1],[2.06,1,1],[2.06,2,6],[2.06,3,13],[1.74,0,1]]],["54230",[[2.6,1,1],[2.6,2,6],[2.28,0,1],[2.14,1,1],[1.34,0,1]]],["1355445412454",[[1.96,0,1],[1.82,1,1],[1.92,2,6],[2.02,3,12],[2.02,4,25],[2.02,5,51],[2.12,6,104],[2.12,7,221],[1.58,0,1],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.4,3,9]]],["55211244423",[[2.6,1,1],[2.7,2,6],[2.38,0,1],[1.84,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,3,8],[1.3,0,1],[1.3,1,1]]],["4444150123553",[[2.5,1,1],[2.5,2,6],[2.5,3,15],[2.5,4,38],[1.96,0,1],[2.06,1,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.5,3,9],[1.36,4,14]]],["254514013305",[[2.18,0,1],[2.28,1,1],[2.28,2,6],[2.38,3,14],[1.84,0,1],[1.84,1,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,0,1],[1.4,1,1]]],["40114440154514",[[2.5,1,1],[1.7,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,3,8],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.4,2,6],[1.5,3,9],[1.3,0,1],[1.3,1,1]]],["003434145",[[1.7,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,3,8],[1.3,4,11],[1.3,0,1],[1.3,1,1],[1.4,2,6]]],["0244554455",[[1.7,0,1],[1.38,0,1],[1.38,1,1],[1.38,2,6],[1.48,3,9],[1.58,4,14],[1.58,5,23],[1.58,6,37],[1.68,7,59],[1.78,8,100]]],["253535342",[[2.18,0,1],[2.28,1,1],[2.14,2,6],[2.24,3,13],[2.1,4,30],[2.2,5,63],[2.06,6,139],[2.06,7,287],[1.74,0,1]]],["401212102",[[2.5,1,1],[1.7,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1]]],["4445455555455",[[2.5,1,1],[2.5,2,6],[2.5,3,15],[2.6,4,38],[2.6,5,99],[2.7,6,258],[2.8,7,697],[2.9,8,1952],[3,9,5661],[3.1,10,16983],[3.1,11,52648],[3.2,12,163209],[3.3,13,522269]]],["4",[[2.5,1,1]]],["520040330",[[2.6,1,1],[2.28,0,1],[1.48,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,0,1]]],["55554532344522",[[2.6,1,1],[2.7,2,6],[2.8,3,17],[2.9,4,48],[2.9,5,140],[3,6,406],[2.86,7,1218],[2.54,0,1],[2.4,1,1],[2.4,2,6],[2.4,3,15],[2.5,4,36],[2.18,0,1],[1.86,0,1]]],["12005311",[[1.96,0,1],[1.64,0,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,2,6],[1.3,0,1],[1.3,0,1]]],["155410053044",[[1.96,0,1],[2.06,1,1],[2.16,2,6],[2.16,3,13],[1.62,0,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,2,6],[1.3,0,1],[1.3,1,1],[1.3,2,6]]],["045",[[1.7,0,1],[1.7,1,1],[1.8,2,6]]],["54524432552",[[2.6,1,1],[2.6,2,6],[2.7,3,16],[2.38,0,1],[2.38,1,1],[2.38,2,6],[2.24,3,15],[1.92,0,1],[2.02,1,1],[2.12,2,6],[1.8,0,1]]],["43224434422355",[[2.5,1,1],[2.36,2,6],[2.04,0,1],[1.72,0,1],[1.72,1,1],[1.72,2,6],[1.58,3,11],[1.58,4,18],[1.58,5,29],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.5,3,9]]],["2102423422235",[[2.18,0,1],[1.64,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.4,2,6]]],["52204214",[[2.6,1,1],[2.28,0,1],[1.96,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,0,1],[1.3,1,1]]],["104321335",[[1.96,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,2,6],[1.4,3,8]]],["110413045220",[[1.96,0,1],[1.42,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.3,0,1],[1.3,0,1],[1.3,0,1]]],["32235514520151",[[2.36,1,1],[2.04,0,1],[1.72,0,1],[1.58,1,1],[1.68,2,6],[1.78,3,11],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,0,1]]],["304",[[2.36,1,1],[1.56,0,1],[1.56,1,1]]],["5",[[2.6,1,1]]],["254",[[2.18,0,1],[2.28,1,1],[2.28,2,6]]],["3140052515",[[2.36,1,1],[1.82,0,1],[1.82,1,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,0,1],[1.4,1,1],[1.3,0,1],[1.4,1,1]]],["40320420",[[2.5,1,1],[1.7,0,1],[1.56,1,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,0,1]]],["335",[[2.36,1,1],[2.22,2,6],[2.32,3,14]]],["32440400351153",[[2.36,1,1],[2.04,0,1],[2.04,1,1],[2.04,2,6],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.3,2,6]]],["3",[[2.36,1,1]]],["152",[[1.96,0,1],[2.06,1,1],[1.74,0,1]]],["25354443535",[[2.18,0,1],[2.28,1,1],[2.14,2,6],[2.24,3,13],[2.24,4,30],[2.24,5,68],[2.24,6,153],[2.1,7,343],[2.2,8,721],[2.06,9,1587],[2.16,10,3270]]],["5204045",[[2.6,1,1],[2.28,0,1],[1.48,0,1],[1.48,1,1],[1.3,0,1],[1.3,1,1],[1.4,2,6]]],["14515022322",[[1.96,0,1],[1.96,1,1],[2.06,2,6],[1.52,0,1],[1.62,1,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1],[1.3,0,1],[1.3,0,1]]],["45541404451104",[[2.5,1,1],[2.6,2,6],[2.7,3,16],[2.7,4,44],[2.16,0,1],[2.16,1,1],[1.36,0,1],[1.36,1,1],[1.36,2,6],[1.46,3,9],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,1,1]]],["53",[[2.6,1,1],[2.46,2,6]]],["51435",[[2.6,1,1],[2.06,0,1],[2.06,1,1],[1.92,2,6],[2.02,3,12]]],["145",[[1.96,0,1],[1.96,1,1],[2.06,2,6]]],["545543",[[2.6,1,1],[2.6,2,6],[2.7,3,16],[2.8,4,44],[2.8,5,124],[2.66,6,348]]],["32",[[2.36,1,1],[2.04,0,1]]],["15410454012",[[1.96,0,1],[2.06,1,1],[2.06,2,6],[1.52,0,1],[1.3,0,1],[1.3,1,1],[1.4,2,6],[1.4,3,9],[1.3,0,1],[1.3,0,1],[1.3,0,1]]],["02002154",[[1.7,0,1],[1.38,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.3,0,1],[1.4,1,1],[1.4,2,6]]]];

export default async (check, h) => {
  const run = (grades) => { let s = { ef: 2.5, n: 0, interval: 0 }; return [...grades].map((q) => (s = S.sm2(s, Number(q)))); };
  check('flashcards: 80 SM-2 grade sequences match an exact port of the published algorithm', PY_SM2.every(([g, want]) => run(g).every((s, i) => Math.abs(s.ef - want[i][0]) < 1e-9 && s.n === want[i][1] && s.interval === want[i][2])));
  check('flashcards: worked sequence of 5s: 1, 6, 17, 48, 140 days', run('55555').map((s) => s.interval).join() === '1,6,17,48,140' && run('55555').map((s) => s.ef).join() === '2.6,2.7,2.8,2.9,3');
  check('flashcards: worked sequence of 4s keeps EF 2.5: 1, 6, 15, 38, 95', run('44444').map((s) => s.interval).join() === '1,6,15,38,95' && run('44444').every((s) => s.ef === 2.5));
  check('flashcards: EF change per grade (+0.1, 0, −0.14, −0.32, −0.54, −0.8)', [5, 4, 3, 2, 1, 0].map((q) => +S.efDelta(q).toFixed(4)).join() === '0.1,0,-0.14,-0.32,-0.54,-0.8');
  check('flashcards: a lapse restarts at 1 day and keeps the lowered EF', (() => { const r = run('5552'); return r[3].n === 0 && r[3].interval === 1 && Math.abs(r[3].ef - 2.48) < 1e-12 && run('55524')[4].interval === 1 && run('555245')[5].interval === 6; })());
  check('flashcards: EF never below 1.3', run('0000000').every((s) => s.ef >= 1.3) && run('0000000').at(-1).ef === 1.3 && run('3333333333').at(-1).ef === 1.3);
  check('flashcards: whole-number products are not pushed up a day (where float EF does)', run('54451104344551')[12].interval === 21 && run('4445455555455')[9].interval === 16983);
  check('flashcards: bad grades refused', (() => { try { S.sm2({ ef: 2.5, n: 0, interval: 0 }, 6); return false; } catch (e) { return e.message.includes('0 to 5'); } })());

  // Cards, queues and sessions.
  const today = 20000;
  const deck = S.exampleDeck();
  check('flashcards: example deck has 10 new cards', deck.cards.length === 10 && deck.cards.every(S.isNew));
  deck.newPerDay = 4;
  const q1 = S.todayQueue(deck, today);
  check('flashcards: new cards per day limit', q1.length === 4 && q1[0].id === 'ex0');
  const sess = S.startSession(q1);
  const grades = [5, 2, 4, 3, 1, 5, 4];
  for (const g of grades) S.answer(sess, deck, g, today, 2);
  check('flashcards: cards graded below 4 come back until 4 or 5', sess.queue.length === 0 && sess.done === 4 && sess.again === 3);
  const byId = (id) => deck.cards.find((c) => c.id === id);
  check('flashcards: only the first answer of the day sets the schedule', byId('ex0').log.length === 1 && byId('ex1').log.length === 1 && byId('ex1').log[0][1] === 2 && byId('ex1').n === 0 && byId('ex1').due === today + 1 && byId('ex2').interval === 1 && byId('ex3').ef === 2.36);
  check('flashcards: started today counts against the new limit', S.newStartedToday(deck, today) === 4 && S.todayQueue(deck, today, deck.newPerDay - S.newStartedToday(deck, today)).length === 0);
  const q2 = S.todayQueue(deck, today + 1, 0);
  check('flashcards: tomorrow all four are due, lowest EF first', q2.length === 4 && q2[0].id === 'ex1');
  let c = S.newCard('a', 'b'); for (const [d, g] of [[0, 4], [1, 4], [7, 5], [23, 4]]) c = S.grade(c, g, d);
  check('flashcards: due dates follow the intervals (1, 6, 15, 39 days)', c.due === 23 + 39 && c.interval === 39 && c.n === 4 && c.log.length === 4);

  // Statistics.
  const st = S.stats(deck, today);
  check('flashcards: stats today', st.total === 10 && st.fresh === 6 && st.learning === 4 && st.mature === 0 && st.dueToday === 0 && st.dueTomorrow === 4 && st.reviews30 === 4 && st.right30 === 3 && st.forecast[1] === 4 && st.days.length === 30 && st.days[29].n === 4);
  const big = { id: 'b', name: 'b', newPerDay: 20, cards: [c] };
  check('flashcards: mature after 21 days, young from 6', S.stats({ ...big, cards: [{ ...c, interval: 21 }] }, 30).mature === 1 && S.stats({ ...big, cards: [{ ...c, interval: 6 }] }, 30).young === 1 && S.stats(big, 30).mature === 1);

  // Import.
  const anki = '#separator:tab\n#html:true\n#tags column:3\nWhat is <b>ATP</b>?\tAdenosine<br>triphosphate\tbio cell\n"Quoted\ttab"\tyes &amp; no\t\nfront only\t\t\n';
  const a = S.parseCards(anki);
  check('flashcards: Anki plain-text export with HTML, quotes and tags', a.cards.length === 2 && a.cards[0].front === 'What is ATP?' && a.cards[0].back === 'Adenosine\ntriphosphate' && a.cards[0].tags === 'bio cell' && a.cards[1].front === 'Quoted\ttab' && a.cards[1].back === 'yes & no' && a.problems.length === 1 && a.problems[0].startsWith('Row 3'));
  const csvT = 'Question,Answer\n"Capital of France, the city",Paris\nH2O,water\n';
  const b = S.parseCards(csvT);
  check('flashcards: CSV with a header row and a quoted comma', b.header && b.sep === ',' && b.cards.length === 2 && b.cards[0].front === 'Capital of France, the city');
  check('flashcards: swap sides', S.parseCards(csvT, { swap: true }).cards[1].front === 'water');
  check('flashcards: semicolons and plain text with < kept', (() => { const r = S.parseCards('x < y;true\n2 > 1;yes'); return r.sep === ';' && r.cards[0].front === 'x < y'; })());
  check('flashcards: entities', S.stripHtml('a&nbsp;b &lt;c&gt; &#233; &#x3b1;<div>d</div>') === 'a b <c> é α\nd');
  check('flashcards: Anki text export reads back', (() => { const t = S.toAnkiText([S.newCard('one\ttwo', 'line1\nline2', 'tag'), S.newCard('x', '"q"')]); const r = S.parseCards(t); return r.cards.length === 2 && r.cards[0].front === 'one\ttwo' && r.cards[0].back === 'line1\nline2' && r.cards[0].tags === 'tag' && r.cards[1].back === '"q"'; })());
  check('flashcards: schedule CSV rows', (() => { const r = S.scheduleRows([c, S.newCard('n', 'm')]); return r[0][7] === 'Next review' && r[1][3] === '4' && r[1][6] === '39' && r[1][7] === S.isoDay(62) && r[2][7] === 'new'; })());
  check('flashcards: JSON backup round trip', (() => { const back = S.fromJson(S.toJson([deck, big])); return back.length === 2 && JSON.stringify(back[0].cards.map((x) => [x.id, x.ef, x.n, x.interval, x.log])) === JSON.stringify(deck.cards.map((x) => [x.id, x.ef, x.n, x.interval, x.log])) && Number.isNaN(back[0].cards[9].due) && back[1].cards[0].due === 62; })());
  check('flashcards: not a backup', (() => { try { S.fromJson('{"x":1}'); return false; } catch (e) { return e.message.includes('no decks'); } })());

  // --- New with the article /blog/discoveries/spaced-repetition-ease-ceiling-makes-easy-and-good-identical/
  // (Ibrayeva, Temirkhan and Yelubay 2026, Frontiers in Education 11: 1849750). The paper's two reaction-time
  // rules are SM-2's grade 5 and grade 4 deltas; its 2.5 ease ceiling then makes the two grades one schedule.
  h.near('flashcards: grade 5 raises the ease factor by exactly 0.10', S.efDelta(5), 0.1, 1e-12);
  h.near('flashcards: grade 4 leaves the ease factor alone', S.efDelta(4), 0, 1e-12);
  h.near('flashcards: grade 3 is 0.1 - (0.08 + 0.02)*2 - 0.02*2', S.efDelta(3), 0.1 - 2 * (0.08 + 2 * 0.02), 1e-12);
  h.near('flashcards: grade 0 is 0.1 - 5*(0.08 + 5*0.02)', S.efDelta(0), 0.1 - 5 * (0.08 + 5 * 0.02), 1e-12);
  {
    const steps = (q, cap) => { let s = { ef: 2.5, n: 0, interval: 0 }; const out = []; let day = 0;
      for (let i = 0; i < 7; i++) { s = S.sm2(s, q); if (cap) s = { ...s, ef: Math.min(2.5, Math.max(1.3, s.ef)) }; day += s.interval; out.push({ interval: s.interval, ef: s.ef, day }); }
      return out; };
    const easyCap = steps(5, true), good = steps(4, false), easyFree = steps(5, false);
    check('flashcards: the paper\'s capped rule gives 1, 6, 15, 38, 95, 238, 595 days',
      easyCap.map((r) => r.interval).join() === '1,6,15,38,95,238,595' && easyCap.every((r) => r.ef === 2.5));
    check('flashcards: with the ease factor capped at 2.5, Easy and Good are the same schedule',
      easyCap.every((r, i) => r.interval === good[i].interval && r.ef === good[i].ef && r.day === good[i].day));
    check('flashcards: uncapped SM-2 graded Easy reaches 1302 days and ease 3.2 by the seventh review',
      easyFree.map((r) => r.interval).join() === '1,6,17,48,140,420,1302' && Math.abs(easyFree[6].ef - 3.2) < 1e-9);
    check('flashcards: review days 1, 7, 22, 60 place a 28-day delayed test between the third and fourth reviews',
      easyCap.slice(0, 4).map((r) => r.day).join() === '1,7,22,60' && easyCap[2].day < 28 && easyCap[3].day > 28);
    h.rel('flashcards: by the tenth review the cap costs a factor of 5.03', (() => {
      const a = steps(5, false), b = steps(5, true); let sa = { ef: 2.5, n: 0, interval: 0 }, sb = { ef: 2.5, n: 0, interval: 0 };
      for (let i = 0; i < 10; i++) { sa = S.sm2(sa, 5); sb = S.sm2(sb, 5); sb = { ...sb, ef: Math.min(2.5, sb.ef) }; }
      return sa.interval / sb.interval;
    })(), 46757 / 9300, 1e-9);
  }
};
