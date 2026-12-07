// SAT Math · Problem-solving and data analysis · units, unit rates and density. Original (fibub).
import { int, choose, fmt, steps } from './_util.js';
const F = { section: 'math', domain: 'data' };

export default {
  topic: 'units-conversion',
  gens: [
    { id: 'sat-uc-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'chain of factors', facets: F, format: 'numeric',
      make(r) {
        const mph = int(r, 3, 15) * 6; // miles per hour, so feet per second is clean when × 22/15
        const fps = (mph * 5280) / 3600;
        return { q: `<p>A cyclist rides at ${mph} miles per hour. What is this speed in feet per second? (1 mile = 5,280 feet)</p>`, answer: fps, tol: 0.05, mph,
          sol: steps(`Miles to feet: × 5,280. Hours to seconds: ÷ 3,600.`, `${mph} × 5,280 ÷ 3,600 = <b>${fmt(fps, 4)}</b> feet per second.`), trap: 'Multiplying by 3,600 instead of dividing: a speed per second must be a smaller number than the same speed per hour.' };
      },
      verify: (p) => (p.mph * 5280) / 3600 },
    { id: 'sat-uc-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'unit rate', facets: F, format: 'numeric',
      make(r) {
        const rate = int(r, 2, 12), h = choose(r, [1.5, 2, 2.5, 3, 4]), mins = int(r, 2, 9) * 10;
        const units = choose(r, [['pages', 'prints'], ['boxes', 'packs'], ['bottles', 'fills']]);
        return { q: `<p>A machine ${units[1]} ${rate} ${units[0]} per minute. How many ${units[0]} does it ${units[1].replace(/s$/, '')} in ${mins} minutes?</p>`, answer: rate * mins, tol: 0, rate, mins,
          sol: steps(`${rate} per minute × ${mins} minutes = <b>${rate * mins}</b>.`), h };
      },
      verify: (p) => p.rate * p.mins },
    { id: 'sat-uc-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'density', facets: F, format: 'numeric',
      make(r) {
        const d = choose(r, [0.8, 1.2, 2.5, 2.7, 7.8, 8.9, 11.3]), side = int(r, 2, 6), m = +(d * side ** 3).toFixed(4);
        return { q: `<p>A solid cube has edges ${side} centimetres long and a mass of ${fmt(m)} grams. What is its density, in grams per cubic centimetre?</p>`, answer: d, tol: 0.005, m, side,
          sol: steps(`Volume: ${side}<sup>3</sup> = ${side ** 3} cm<sup>3</sup>.`, `Density = mass ÷ volume = ${fmt(m)} ÷ ${side ** 3} = <b>${fmt(d)}</b> g/cm<sup>3</sup>.`), trap: 'Dividing by the edge length or the area of one face instead of the volume.' };
      },
      verify: (p) => p.m / p.side ** 3 },
    { id: 'sat-uc-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'area units', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 2, 12), b = int(r, 2, 12);
        return { q: `<p>A rug measures ${a} feet by ${b} feet. What is its area in square inches? (1 foot = 12 inches)</p>`, answer: a * b * 144, tol: 0, a, b,
          sol: steps(`In inches the rug is ${a * 12} by ${b * 12}.`, `Area: ${a * 12} × ${b * 12} = <b>${(a * b * 144).toLocaleString('en-US')}</b> square inches. (One square foot is 12 × 12 = 144 square inches.)`), trap: `Multiplying the area in square feet by 12 instead of 144 (gives ${a * b * 12}).` };
      },
      verify: (p) => p.a * 12 * p.b * 12 },
    { id: 'sat-uc-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'fuel rate', facets: F, format: 'numeric',
      make(r) {
        const mpg = int(r, 20, 45), gal = int(r, 2, 15), price = choose(r, [3, 3.5, 4, 4.5]), miles = mpg * gal;
        return { q: `<p>A car travels ${mpg} miles per gallon of gas, and gas costs &#36;${fmt(price)} per gallon. How much, in dollars, does the gas cost for a ${miles}-mile trip?</p>`, answer: gal * price, tol: 0.005, mpg, miles, price,
          sol: steps(`Gallons used: ${miles} ÷ ${mpg} = ${gal}.`, `Cost: ${gal} × ${fmt(price)} = <b>${fmt(gal * price)}</b> dollars.`) };
      },
      verify: (p) => (p.miles / p.mpg) * p.price },
  ],
  items: [
    { id: 'sat-uc-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'cubic units', facets: F,
      q: '<p>A tank holds 2 cubic metres of water. How many litres is that? (1 litre = 1,000 cubic centimetres, and 1 metre = 100 centimetres.)</p>',
      options: ['2,000', '200', '20,000', '2,000,000'], answer: 0,
      sol: '<p>1 cubic metre = 100 × 100 × 100 = 1,000,000 cm<sup>3</sup> = 1,000 litres. So 2 cubic metres = <b>2,000</b> litres.</p>' },
    { id: 'sat-uc-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'speed', facets: F,
      q: '<p>A cyclist rides at a constant speed of 18 kilometres per hour. What is this speed in metres per second?</p>',
      options: ['64.8', '0.3', '5', '18,000'], answer: 2,
      sol: '<p>18 km/h = 18,000 m per 3,600 s = <b>5</b> m/s. Multiplying by 3.6 instead of dividing gives 64.8, and 0.3 is metres per minute divided wrongly. 18,000 is metres per hour.</p>',
      trap: 'Multiplying by 3.6 instead of dividing by 3.6.' },
    { id: 'sat-uc-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'cooking', facets: F,
      q: '<p>One US cup is about 237 millilitres. A recipe calls for 4.5 cups of broth. About how many millilitres of broth is this?</p>', answer: 1066.5, tol: 1, calc: () => 4.5 * 237,
      sol: '<p>4.5 × 237 = <b>1,066.5</b> millilitres (about 1,067 mL).</p>',
      trap: 'Dividing by 237.' },
    { id: 'sat-uc-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'dosage', facets: F,
      q: '<p>A doctor prescribes 0.15 milligram of a medicine per kilogram of body mass. Each tablet contains 2.4 milligrams. How many tablets should a patient with a mass of 64 kilograms take?</p>',
      options: ['9.6', '4', '16', '2'], answer: 1,
      sol: '<p>Dose = 0.15 × 64 = 9.6 mg. Tablets = 9.6/2.4 = <b>4</b>. The 9.6 is the dose in milligrams, not the number of tablets.</p>',
      trap: 'Stopping at the dose in mg.' },
    { id: 'sat-uc-005', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'area conversion', facets: F,
      q: '<p>A rectangular rug measures 6 feet by 9 feet. One foot equals 0.3048 metre. What is the area of the rug, in square metres? (Round to the nearest hundredth.)</p>', answer: 5.02, tol: 0.01, calc: () => 54 * 0.3048 ** 2,
      sol: '<p>Area = 6 × 9 = 54 ft<sup>2</sup>. One square foot = 0.3048<sup>2</sup> = 0.092903 m<sup>2</sup>. So 54 × 0.092903 ≈ <b>5.02</b> m<sup>2</sup>. Multiplying 54 by 0.3048 (16.46) converts a length, not an area.</p>',
      trap: 'Using the length factor once for an area.' },
    { id: 'sat-uc-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'fuel', facets: F,
      q: '<p>A jet burns fuel at a rate of 2,400 litres per hour. One litre is about 0.264 US gallons. About how many US gallons does the jet burn on a 3.5-hour flight?</p>',
      options: ['8,400', '31,818', '633.6', '2,218'], answer: 3,
      sol: '<p>Litres burned: 2,400 × 3.5 = 8,400. Gallons: 8,400 × 0.264 = 2,217.6, about <b>2,218</b>. The 8,400 is still in litres; 31,818 divides by 0.264; and 633.6 skips the 3.5 hours.</p>' },
    { id: 'sat-uc-007', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'unit price', facets: F,
      q: '<p>Brand A sells 750 millilitres of olive oil for &#36;4.80. Brand B sells 1.2 litres of the same oil for &#36;7.20. Which statement about the price per litre is true?</p>',
      options: ['Brand B is &#36;0.40 per litre cheaper than brand A.', 'Brand A is &#36;0.40 per litre cheaper than brand B.', 'Both brands cost the same per litre.', 'Brand B is &#36;2.40 per litre cheaper than brand A.'], answer: 0,
      sol: '<p>Brand A: 4.80/0.75 = &#36;6.40 per litre. Brand B: 7.20/1.2 = &#36;6.00 per litre. B is <b>&#36;0.40 per litre cheaper</b>. The totals differ by &#36;2.40, but they are for different sizes.</p>',
      trap: 'Comparing the total prices instead of the price per litre.' },
    { id: 'sat-uc-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'rate chain', facets: F,
      q: '<p>A bottling machine fills 12 bottles per minute. Each bottle holds 355 millilitres. How many litres of juice does the machine use in 2 hours of continuous running?</p>',
      options: ['51.12', '5,112', '511.2', '85.2'], answer: 2,
      sol: '<p>Bottles in 2 hours: 12 × 120 = 1,440. Juice: 1,440 × 355 = 511,200 mL = <b>511.2</b> litres. The other values are wrong by a power of ten (51.12 and 5,112) or use 2 minutes instead of 2 hours (85.2 = 12 × 2 × 355 / 100).</p>' },
    { id: 'sat-uc-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'scientific notation', facets: F,
      q: '<p>A space probe travels at a constant 17 kilometres per second. About how many days will it take to travel 2.4 × 10<sup>9</sup> kilometres? (Round to the nearest day.)</p>', answer: 1634, tol: 1, calc: () => 2.4e9 / 17 / 86400,
      sol: '<p>Time = distance/speed = 2.4 × 10<sup>9</sup> / 17 ≈ 1.4118 × 10<sup>8</sup> seconds. A day has 24 × 3,600 = 86,400 seconds, so the time is 1.4118 × 10<sup>8</sup> / 86,400 ≈ <b>1,634</b> days (about 4.5 years).</p>',
      trap: 'Using 3,600 seconds per day or forgetting to convert seconds at all.' },
  ],
};
