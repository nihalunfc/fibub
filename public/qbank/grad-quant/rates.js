import { int, choose, fmt, numOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
export default {
  topic: 'rates',
  items: [
    { id: 'rt-001', type: 'mcq', level: 2, exams: E, sub: 'average speed',
      q: '<p>A driver goes 60 km to a town at 30 km/h and comes back the same way at 60 km/h. What is the average speed for the whole trip?</p>', options: ['40 km/h', '42 km/h', '45 km/h', '48 km/h', '50 km/h'], answer: 0,
      sol: '<p>Average speed = total distance ÷ total time. Going takes 60 ÷ 30 = 2 h, returning 60 ÷ 60 = 1 h. 120 km in 3 h = 40 km/h.</p>', trap: 'The plain average of 30 and 60 is 45, but more time is spent at the slower speed.' },
    { id: 'rt-002', type: 'mcq', level: 2, exams: E, sub: 'work',
      q: '<p>Pipe A fills a tank in 6 hours and pipe B in 3 hours. How long do both together take?</p>', options: ['1.5 h', '2 h', '2.5 h', '4.5 h', '9 h'], answer: 1,
      sol: '<p>Add rates, not times: A fills 1/6 of the tank per hour and B fills 1/3 = 2/6. Together 3/6 = 1/2 per hour, so 2 hours.</p>' },
    { id: 'rt-003', type: 'mcq', level: 3, exams: E, sub: 'relative speed',
      q: '<p>Two trains 300 km apart travel toward each other at 70 km/h and 80 km/h. How long until they meet?</p>', options: ['1.5 h', '2 h', '2.5 h', '3 h', '4 h'], answer: 1,
      sol: '<p>Moving toward each other, the gap closes at 70 + 80 = 150 km/h. 300 ÷ 150 = 2 hours.</p>' },
    {id: "rt-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "average speed",q: "<p>A car travels 60 km at 40 km/h and then another 60 km at 60 km/h. What is its average speed for the whole 120 km?</p>",options: ["45 km/h","48 km/h","50 km/h","52 km/h","55 km/h"],answer: 1,sol: "<p>Times: 60 ÷ 40 = 1.5 hours and 60 ÷ 60 = 1 hour, total 2.5 hours. Average speed = 120 ÷ 2.5 = 48 km/h. The simple average of 40 and 60 (50) is wrong because more time is spent at the slower speed.</p>",trap: "Averaging the two speeds gives 50."},
    {id: "rt-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "combined work",q: "<p>One pump can fill a tank in 6 hours, and a drain can empty a full tank in 10 hours. With both working, how many hours would it take to fill the empty tank?</p>",options: ["13 hours","4 hours","8 hours","15 hours","16 hours"],answer: 3,sol: "<p>Rates: the pump fills 1/6 of the tank per hour; the drain removes 1/10 per hour. Net rate = 1/6 − 1/10 = 5/30 − 3/30 = 1/15 per hour. So it takes 15 hours.</p>",trap: "Adding the rates (1/6 + 1/10) gives 3.75 hours."},
    {id: "rt-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "meeting problems",q: "<p>Cyclist A leaves town P at noon riding at 12 km/h towards town Q, 90 km away. Cyclist B leaves Q at 1 pm riding at 18 km/h towards P. How many hours after noon do the cyclists meet?</p>",options: ["3.4 hours","3.6 hours","3.8 hours","4.2 hours","4.0 hours"],answer: 1,sol: "<p>By 1 pm A has ridden 12 km, so the gap is 90 − 12 = 78 km. They close the gap at 12 + 18 = 30 km/h, which takes 78 ÷ 30 = 2.6 hours. They meet 1 + 2.6 = 3.6 hours after noon.</p>",trap: "Ignoring the head start gives 90 ÷ 30 = 3 hours."},
    {id: "rt-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "combined work",q: "<p>Working together, machines A and B finish a job in 12 hours. Machine A alone would take 20 hours. How many hours would machine B take alone?</p>",answer: 30,tol: 0,calc: () => 1 / (1 / 12 - 1 / 20),unit: "hours",sol: "<p>Together they do 1/12 of the job per hour and A does 1/20, so B does 1/12 − 1/20 = 5/60 − 3/60 = 2/60 = 1/30 per hour. B alone takes <b>30</b> hours.</p>",trap: "Subtracting times (12 − 20) or using 8 hours."},
    {id: "rt-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "trains",q: "<p>A train 150 metres long passes a pole in 10 seconds and passes completely over a platform in 25 seconds. How long is the platform?</p>",options: ["144 metres","171 metres","198 metres","150 metres","225 metres"],answer: 4,sol: "<p>Speed = 150 m ÷ 10 s = 15 m/s. In 25 seconds the train covers 25 × 15 = 375 m, which is its own length plus the platform. Platform = 375 − 150 = 225 m.</p>",trap: "375 m is the distance covered, which includes the train itself."},
    {"id":"rt-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"average speed","q":"<p>A cyclist rides 24 km at 12 km/h and then another 24 km at 8 km/h. What is her average speed for the whole ride, in km/h?</p>","options":["8","9","9.6","10","11"],"answer":2,"sol":"<p>Times: 24 ÷ 12 = 2 hours and 24 ÷ 8 = 3 hours. Total distance 48 km in 5 hours: 48 ÷ 5 = 9.6 km/h. The simple average (10) is wrong because more time is spent at the slower speed.</p>","trap":"Averaging the two speeds (10)."},
    {"id":"rt-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"combined work","q":"<p>Printer A prints 50 pages in 4 minutes and printer B prints 50 pages in 6 minutes. Working together, how many minutes do they need for 250 pages?</p>","options":["4","6","8","10","12"],"answer":4,"sol":"<p>A prints 12.5 pages a minute and B about 8.33. Together: 12.5 + 8.33 = 20.83 pages a minute. 250 ÷ 20.83 = 11.999999999999998 minutes.</p>","trap":"Adding the times (4 + 6) or averaging them (5 minutes per 50 pages = 25)."},
    {"id":"rt-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"streams","q":"<p>A boat goes 36 km downstream in 3 hours and returns the same 36 km upstream in 4.5 hours. What is the boat's speed in still water, in km/h?</p>","options":["8","10","11","12","13"],"answer":1,"sol":"<p>Downstream speed = 36 ÷ 3 = 12 km/h; upstream = 36 ÷ 4.5 = 8 km/h. The still-water speed is the average of the two: (12 + 8) ÷ 2 = 10 km/h (and the current is 2 km/h).</p>","trap":"Giving the downstream speed (12) or the current (2)."},
    {"id":"rt-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"meeting problems","q":"<p>Two runners start at opposite ends of a straight 400-metre path at the same moment and run toward each other at 5 m/s and 3 m/s. How many metres from the slower runner's starting point do they meet?</p>","options":["100","120","135","150","160"],"answer":3,"sol":"<p>They close the gap at 5 + 3 = 8 m/s, so they meet after 400 ÷ 8 = 50 seconds. The slower runner covers 3 × 50 = 150 m.</p>","trap":"Giving the faster runner's distance (250)."},
    {"id":"rt-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"combined work","q":"<p>Pipe A can fill an empty tank in 12 hours and pipe B in 18 hours, while a drain C can empty a full tank in 9 hours. With all three open, how many hours does it take to fill the empty tank?</p>","options":["36","39.6","43.2","46.8","72"],"answer":0,"sol":"<p>Rates per hour: 1/12 + 1/18 − 1/9 = 3/36 + 2/36 − 4/36 = 1/36. So the tank fills in 35.999999999999986 hours.</p>","trap":"Ignoring the drain (7.2 hours)."},
    {"id":"rt-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"catching up","q":"<p>A train leaves a station at 9:00 and travels at 60 km/h. A second train leaves the same station on the same line at 10:30 and travels at 90 km/h. How many kilometres from the station does the second train catch up with the first?</p>","answer":270,"tol":0,calc: () => 90 * (90 / (90 - 60)),"sol":"<p>By 10:30 the first train is 1.5 × 60 = 90 km ahead. The second gains 90 − 60 = 30 km each hour, so it needs 90 ÷ 30 = 3 hours. In 3 hours it travels 90 × 3 = <b>270</b> km. Check: the first train has gone 60 × 4.5 = 270 km by 13:30.</p>","trap":"Giving the head start (90 km) or the gaining time."},
  ],
  gens: [
    { id: 'rt-g01', type: 'mcq', level: 1, exams: E, sub: 'd = rt', title: 'distance, rate and time',
      make(r) {
        const v = choose(r, [36, 45, 48, 54, 60, 72, 75, 80, 90]), mins = choose(r, [20, 25, 40, 45, 50, 75, 80, 90, 100, 140]), value = (v * mins) / 60;
        return { q: `<p>A bus travels at a steady ${v} km/h. How many kilometres does it cover in ${mins} minutes?</p>`, ...numOpts(r, value, [v * mins / 100, v * mins, (v / mins) * 60].map((x) => +x.toFixed(2))), value, v, mins, unit: 'km',
          hint: 'Turn minutes into hours (divide by 60) before multiplying by the speed.',
          sol: steps(`${mins} minutes = ${mins} ÷ 60 = ${fmt(mins / 60)} h.`, `Distance = rate × time = ${v} × ${fmt(mins / 60)}.`, `= <b>${fmt(value)} km</b>.`), trap: 'Treating 90 minutes as 0.9 hours.' };
      }, check: (p) => (p.v * p.mins) / 60 },
    { id: 'rt-g02', type: 'mcq', level: 2, exams: E, sub: 'average speed', title: 'average speed for a round trip',
      make(r) {
        const pairs = [[30, 60], [40, 60], [20, 30], [45, 90], [60, 90], [48, 80], [50, 75], [24, 40]];
        const [a, b] = choose(r, pairs), d = choose(r, [60, 120, 180, 240, 360]), value = (2 * a * b) / (a + b);
        return { q: `<p>A cyclist rides ${d} km at ${a} km/h and returns the same ${d} km at ${b} km/h. What is the average speed for the whole trip, in km/h?</p>`, ...numOpts(r, value, [(a + b) / 2, (a + b) / 2 + 2, Math.sqrt(a * b)].map((x) => +x.toFixed(2))), value, a, b, d, unit: 'km/h',
          hint: 'Average speed = total distance ÷ total time. Never average the two speeds.',
          sol: steps(`Times: ${d} ÷ ${a} = ${fmt(d / a)} h out, ${d} ÷ ${b} = ${fmt(d / b)} h back.`, `Total: ${2 * d} km in ${fmt(d / a + d / b)} h.`, `${2 * d} ÷ ${fmt(d / a + d / b)} = <b>${fmt(value)} km/h</b>.`), trap: `The plain average ${fmt((a + b) / 2)} ignores that more time is spent at the slower speed.` };
      }, check: (p) => (2 * p.d) / (p.d / p.a + p.d / p.b) },
    { id: 'rt-g03', type: 'mcq', level: 2, exams: E, sub: 'work', title: 'two workers together',
      make(r) {
        const pairs = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [6, 3], [5, 20], [9, 18], [8, 24], [20, 30]];
        const [a, b] = choose(r, pairs), value = (a * b) / (a + b);
        return { q: `<p>Ana can paint a fence in ${a} hours and Ben can paint it in ${b} hours. Working together at these rates, how many hours do they take?</p>`, ...numOpts(r, value, [(a + b) / 2, a + b, Math.abs(a - b)].filter((x) => x > 0)), value, a, b, unit: 'h',
          hint: 'Add the rates: each does 1/time of the job per hour.',
          sol: steps(`Rates: 1/${a} and 1/${b} of the fence per hour.`, `Together: 1/${a} + 1/${b} = ${a + b}/${a * b} per hour.`, `Time = ${a * b}/${a + b} = <b>${fmt(value)} h</b>.`), trap: 'Averaging the times; together they must be faster than either alone.' };
      }, check: (p) => 1 / (1 / p.a + 1 / p.b) },
    { id: 'rt-g04', type: 'mcq', level: 3, exams: E, sub: 'relative speed', title: 'catch up',
      make(r) {
        const v1 = choose(r, [40, 50, 60]), v2 = v1 + choose(r, [10, 15, 20, 30]), head = choose(r, [0.5, 1, 1.5, 2]), value = (v1 * head) / (v2 - v1);
        return { q: `<p>A truck leaves a depot at ${v1} km/h. ${fmt(head)} hour${head === 1 ? '' : 's'} later a car leaves the same depot on the same road at ${v2} km/h. How many hours after the car leaves does it catch the truck?</p>`, ...numOpts(r, value, [value + head, (v1 * head) / v2, head * 2]), value, v1, v2, head, unit: 'h',
          hint: 'Find the truck\'s head start in km, then divide by how fast the car closes the gap.',
          sol: steps(`Head start: ${v1} × ${fmt(head)} = ${fmt(v1 * head)} km.`, `The car gains ${v2} − ${v1} = ${v2 - v1} km every hour.`, `${fmt(v1 * head)} ÷ ${v2 - v1} = <b>${fmt(value)} h</b>.`), trap: 'Adding the head start time to the answer; the question counts from when the car leaves.' };
      }, check: (p) => (p.v1 * p.head) / (p.v2 - p.v1) },
  ],
};
