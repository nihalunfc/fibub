import { int, choose, fmt, numOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n, k) => fact(n) / (fact(k) * fact(n - k));
const P = (n, k) => fact(n) / fact(n - k);
export default {
  topic: 'counting',
  items: [
    { id: 'co-001', type: 'mcq', level: 1, exams: E, sub: 'multiply',
      q: '<p>A café offers 4 sandwiches, 3 drinks and 2 desserts. How many different meals of one sandwich, one drink and one dessert are possible?</p>', options: ['9', '12', '18', '24', '36'], answer: 3,
      sol: '<p>Each choice multiplies the options: 4 × 3 × 2 = 24.</p>', trap: 'Adding (4 + 3 + 2 = 9) counts single items, not meals.' },
    { id: 'co-002', type: 'mcq', level: 2, exams: E, sub: 'repeated letters',
      q: '<p>How many different arrangements are there of the letters in the word LEVEL?</p>', options: ['20', '30', '60', '120', '240'], answer: 1,
      sol: '<p>5 letters give 5! = 120 orders, but the two Ls can swap and the two Es can swap without making a new word: 120 ÷ (2! × 2!) = 30.</p>' },
    { id: 'co-003', type: 'mcq', level: 3, exams: E, sub: 'restrictions',
      q: '<p>In how many ways can 5 people sit in a row if two of them, Ali and Bea, must sit next to each other?</p>', options: ['24', '36', '48', '96', '120'], answer: 2,
      sol: '<p>Glue Ali and Bea into one block: 4 units to arrange in 4! = 24 ways. Inside the block they can sit in 2 orders. 24 × 2 = 48.</p>', trap: 'Forgetting that Ali-Bea and Bea-Ali are different gives 24.' },
    {id: "co-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "permutations",q: "<p>How many different three-letter arrangements, with no letter used twice, can be made from the letters of the word PLANET?</p>",options: ["60","120","216","720","134"],answer: 1,sol: "<p>There are 6 choices for the first letter, 5 for the second and 4 for the third: 6 × 5 × 4 = 120. Order matters, so this is a permutation.</p>",trap: "216 allows repeated letters; 20 is the number of selections (6C3)."},
    {id: "co-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "combinations",q: "<p>In how many ways can a committee of 3 people be chosen from 8 people?</p>",options: ["35","42","49","24","56"],answer: 4,sol: "<p>Order does not matter: 8C3 = (8 × 7 × 6) ÷ (3 × 2 × 1) = 336 ÷ 6 = 56.</p>",trap: "336 is the number of ordered arrangements."},
    {id: "co-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "repeated letters",q: "<p>How many distinct arrangements are there of the letters in the word BANANA?</p>",options: ["60","120","360","720","67"],answer: 0,sol: "<p>Six letters give 6! = 720 arrangements, but the three A's can be swapped in 3! ways and the two N's in 2! ways without making a new word: 720 ÷ (6 × 2) = 60.</p>",trap: "Dividing only by 3! gives 120."},
    {id: "co-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "restricted digits",q: "<p>How many even four-digit numbers can be formed using the digits 1, 2, 3, 4, 5 and 6, if no digit is used more than once?</p>",answer: 180,tol: 0,calc: () => 3 * 5 * 4 * 3,sol: "<p>The last digit must be 2, 4 or 6: 3 choices. The first digit can then be any of the remaining 5, the second any of 4 and the third any of 3. Total 3 × 5 × 4 × 3 = <b>180</b>.</p>",trap: "Counting all 4-digit numbers (360) without the even restriction."},
    {id: "co-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "restrictions",q: "<p>In how many ways can five people sit in a row of five chairs if two particular people, Ana and Ben, must not sit next to each other?</p>",options: ["24","48","72","96","120"],answer: 2,sol: "<p>All arrangements: 5! = 120. Arrangements with Ana and Ben together: treat them as one block, giving 4! = 24 arrangements of 4 items, times 2 orders inside the block = 48. Not together: 120 − 48 = 72.</p>",trap: "48 is the number of arrangements where they ARE together."},
    {"id":"co-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"multiplication principle","q":"<p>A code has two letters (A to Z) followed by three digits (0 to 9). Letters and digits may repeat. How many different codes are possible?</p>","options":["67,600","175,760","676,000","716,000","1,000,000"],"answer":2,"sol":"<p>Two letters: 26 × 26 = 676. Three digits: 10 × 10 × 10 = 1,000. Total = 676 × 1,000 = 676,000.</p>","trap":"Using 26 × 25 for letters (the question allows repeats)."},
    {"id":"co-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"combinations","q":"<p>A committee of 4 is chosen from 6 men and 5 women. In how many ways can it include exactly 2 women?</p>","options":["66","100","110","130","150"],"answer":4,"sol":"<p>Choose 2 of the 5 women: C(5, 2) = 10. Choose the other 2 members from the 6 men: C(6, 2) = 15. Total = 10 × 15 = 150.</p>","trap":"Adding the two counts (25) instead of multiplying."},
    {"id":"co-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"repeated letters","q":"<p>How many different arrangements are there of the letters of the word MISSISSIPPI?</p>","options":["17,325","34,650","35,650","36,650","39,916,800"],"answer":1,"sol":"<p>11 letters, with I repeated 4 times, S 4 times and P 2 times (M once). Arrangements = 11! ÷ (4! × 4! × 2!) = 39,916,800 ÷ 1,152 = 34,650.</p>","trap":"Dividing by only some of the repeats."},
    {"id":"co-012","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"digits","q":"<p>How many four-digit positive integers have four different digits and are divisible by 5?</p>","options":["504","852","896","952","1,008"],"answer":3,"sol":"<p>Last digit 0: the other three digits come from 1–9 in order, 9 × 8 × 7 = 504. Last digit 5: the first digit is not 0 or 5 (8 choices), then the next two digits come from what is left (8 then 7): 8 × 8 × 7 = 448. Total = 504 + 448 = 952.</p>","trap":"Using 9 choices for the first digit when the last digit is 5 (it cannot be 0 or 5)."},
    {"id":"co-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"circular arrangements","q":"<p>Seven people sit around a circular table. Two of them, Dev and Sana, refuse to sit next to each other. In how many different seating arrangements can the seven sit? (Rotations of the same arrangement count as one.)</p>","options":["480","580","600","680","720"],"answer":0,"sol":"<p>All circular arrangements: 6! = 720. Arrangements with Dev and Sana together: treat them as one unit, 5! circular arrangements of 6 units, times 2 for their order = 240. Not together = 720 − 240 = 480.</p>","trap":"Using 7! − 2 × 6! (a straight-line count) or forgetting the factor 2."},
    {"id":"co-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"combinations","q":"<p>In a row of 10 seats, in how many ways can 3 people choose seats so that no two of them sit in adjacent seats? (People are not distinguished: only the set of occupied seats counts.)</p>","answer":56,"tol":0,calc: () => 8 * 7 * 6 / 6,"sol":"<p>Place the 7 empty seats in a row; the 3 people go into gaps between and around them, at most one per gap. There are 8 gaps, so the number of ways is C(8, 3) = 56 = <b>56</b>.</p>","trap":"Counting all choices C(10, 3) = 120 and not removing adjacent ones."},
  ],
  gens: [
    { id: 'co-g01', type: 'mcq', level: 2, exams: E, sub: 'combinations', title: 'choose a committee',
      make(r) {
        const n = int(r, 6, 12), k = int(r, 2, 4), value = C(n, k);
        return { q: `<p>A team of ${k} is to be chosen from ${n} volunteers. How many different teams are possible? (The order of choosing does not matter.)</p>`, ...numOpts(r, value, [P(n, k), n * k, C(n, k - 1)]), value, n, k,
          hint: 'Order does not matter, so use combinations: n! ÷ (k!(n − k)!).',
          sol: steps(`Ordered choices: ${Array.from({ length: k }, (_, i) => n - i).join(' × ')} = ${P(n, k)}.`, `Each team is counted ${k}! = ${fact(k)} times (once per order).`, `${P(n, k)} ÷ ${fact(k)} = <b>${value}</b>.`), trap: `Not dividing by ${k}! counts the same team many times (${P(n, k)}).` };
      }, check: (p) => C(p.n, p.k) },
    { id: 'co-g02', type: 'mcq', level: 2, exams: E, sub: 'permutations', title: 'award prizes in order',
      make(r) {
        const n = int(r, 5, 12), k = choose(r, [2, 3]), value = P(n, k);
        return { q: `<p>${n} runners finish a race. In how many different ways can the ${k === 2 ? 'gold and silver' : 'gold, silver and bronze'} medals be awarded? (No ties.)</p>`, ...numOpts(r, value, [C(n, k), n ** k, n * k]), value, n, k,
          hint: 'Order matters: count choices for gold, then silver, then bronze.',
          sol: steps(`Gold: ${n} choices; silver: ${n - 1}${k === 3 ? `; bronze: ${n - 2}` : ''}.`, `Multiply: ${Array.from({ length: k }, (_, i) => n - i).join(' × ')}.`, `= <b>${value}</b>.`) };
      }, check: (p) => P(p.n, p.k) },
    { id: 'co-g03', type: 'mcq', level: 3, exams: E, sub: 'groups', title: 'choose from two groups',
      make(r) {
        const m = int(r, 4, 8), w = int(r, 4, 8), km = choose(r, [1, 2, 3]), kw = choose(r, [1, 2]), value = C(m, km) * C(w, kw);
        return { q: `<p>A panel needs ${km} manager${km > 1 ? 's' : ''} chosen from ${m} and ${kw} engineer${kw > 1 ? 's' : ''} chosen from ${w}. How many different panels are possible?</p>`, ...numOpts(r, value, [C(m, km) + C(w, kw), C(m + w, km + kw), P(m, km) * P(w, kw)]), value, m, w, km, kw,
          hint: 'Count each group separately, then multiply (choose managers AND engineers).',
          sol: steps(`Managers: C(${m}, ${km}) = ${C(m, km)}.`, `Engineers: C(${w}, ${kw}) = ${C(w, kw)}.`, `Panels: ${C(m, km)} × ${C(w, kw)} = <b>${value}</b>.`), trap: 'Adding the two counts, or choosing from everyone at once.' };
      }, check: (p) => C(p.m, p.km) * C(p.w, p.kw) },
    { id: 'co-g04', type: 'mcq', level: 3, exams: E, sub: 'restrictions', title: 'codes with a rule',
      make(r) {
        const L = choose(r, [3, 4]), digits = 10, noRepeat = r() < 0.5, firstNonZero = r() < 0.5;
        const value = noRepeat ? (firstNonZero ? 9 * P(9, L - 1) : P(10, L)) : (firstNonZero ? 9 * 10 ** (L - 1) : 10 ** L);
        return { q: `<p>How many ${L}-digit codes can be made from the digits 0 to 9 if ${noRepeat ? 'no digit may be used twice' : 'digits may repeat'}${firstNonZero ? ' and the first digit cannot be 0' : ''}?</p>`, ...numOpts(r, value, [noRepeat ? 10 ** L : P(10, L), firstNonZero ? (noRepeat ? P(10, L) : 10 ** L) : 9 * 10 ** (L - 1), C(10, L)].filter((x) => x !== value)), value, L, noRepeat, firstNonZero,
          hint: 'Fill the places one at a time and multiply the number of choices for each.',
          sol: steps(`First place: ${firstNonZero ? 9 : 10} choices${firstNonZero ? ' (1 to 9)' : ''}.`, `Then ${noRepeat ? `${firstNonZero ? 9 : 9}, ${firstNonZero ? 8 : 8}${L === 4 ? ', 7' : ''}` : Array(L - 1).fill(10).join(', ')} choices for the other places${noRepeat ? ' (one fewer each time)' : ''}.`, `Total: <b>${fmt(value)}</b>.`) };
      }, check: (p) => { let c = 0; for (let x = 0; x < 10 ** p.L; x++) { const s = String(x).padStart(p.L, '0'); if (p.firstNonZero && s[0] === '0') continue; if (p.noRepeat && new Set(s).size < p.L) continue; c++; } return c; } },
  ],
};
