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
    { id: 'sat-uc-010', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "unit price", facets: F,
      q: "<p>A parcel weighs 2.4 kilograms. A courier charges &#36;0.35 for every 100 grams of weight. How much does the courier charge for the parcel?</p>",
      options: ["&#36;0.84","&#36;8.40","&#36;84.00","&#36;2.40"], answer: 1,
      sol: "<p>Convert to grams: 2.4 kg = 2,400 g. That is 2,400/100 = 24 blocks of 100 grams, and 24 × &#36;0.35 = <b>&#36;8.40</b>. The value &#36;0.84 comes from using 2.4 blocks (treating kilograms as if they were 100-gram blocks), and &#36;84.00 from using 240 blocks.</p>",
      trap: "Forgetting that 1 kilogram is 1,000 grams, not 100." },
    { id: 'sat-uc-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "volume and flow", facets: F,
      q: "<p>A garden hose delivers water at 12 litres per minute. About how long will it take to fill a small pool that holds 5 cubic metres? (1 cubic metre = 1,000 litres.)</p>",
      options: ["About 0.4 hours","About 69.4 hours","About 6.9 minutes","About 6.9 hours"], answer: 3,
      sol: "<p>The pool holds 5 × 1,000 = 5,000 litres. At 12 litres per minute it takes 5,000/12 ≈ 416.7 minutes. Divide by 60 to get hours: 416.7/60 ≈ <b>6.9 hours</b>. The value 416.7 is the time in minutes, and 0.4 hours comes from using 5 litres instead of 5,000.</p>",
      trap: "Giving the time in minutes when the options are in hours." },
    { id: 'sat-uc-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "density", facets: F,
      q: "<p>The density of gold is 19.3 grams per cubic centimetre. A small gold bar has a mass of 2 kilograms. What is its volume, to the nearest tenth of a cubic centimetre?</p>",
      options: ["103.6","38,600","0.0097","10.4"], answer: 0,
      sol: "<p>Convert the mass to grams: 2 kg = 2,000 g. Volume = mass/density = 2,000/19.3 ≈ <b>103.6</b> cubic centimetres. Multiplying mass by density (38,600) gives a meaningless quantity, and forgetting to convert kilograms to grams gives 2/19.3 ≈ 0.1; 10.4 is the result of using 200 g.</p>",
      trap: "Multiplying instead of dividing, or leaving the mass in kilograms." },
    { id: 'sat-uc-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "data rates", facets: F,
      q: "<p>A video file is 1.8 gigabytes (1 gigabyte = 1,000 megabytes). It is downloaded at a steady 24 megabits per second (1 byte = 8 bits). How many minutes does the download take?</p>",
      options: ["80","10","1.25","75"], answer: 1,
      sol: "<p>The file is 1.8 × 1,000 = 1,800 megabytes, which is 1,800 × 8 = 14,400 megabits. At 24 megabits per second the time is 14,400/24 = 600 seconds = <b>10</b> minutes. Forgetting the factor of 8 gives 1,800/24 = 75 seconds, which is 1.25 minutes (and 75 if the seconds are mistaken for minutes). The other options come from slips with the units.</p>",
      trap: "Treating megabits and megabytes as the same unit." },
    { id: 'sat-uc-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "drip rate", facets: F,
      q: "<p>A nurse sets up an intravenous drip to deliver 1.2 litres of fluid over 8 hours. The tubing delivers 15 drops per millilitre. How many drops per minute should the nurse set? (1 litre = 1,000 millilitres.)</p>",
      options: ["150","16.7","37.5","600"], answer: 2,
      sol: "<p>The volume is 1.2 × 1,000 = 1,200 millilitres over 8 × 60 = 480 minutes, which is 2.5 millilitres per minute. At 15 drops per millilitre: 2.5 × 15 = <b>37.5</b> drops per minute. The value 150 is the number of millilitres per hour (1,200/8), not drops per minute, and 16.7 comes from dividing by 15 instead of multiplying.</p>",
      trap: "Dividing by the drop factor instead of multiplying." },
    { id: 'sat-uc-015', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "compare fuel use", facets: F,
      q: "<p>Car A uses 7.2 litres of fuel per 100 kilometres. Car B has a fuel economy of 34 miles per US gallon. Use 1 mile = 1.609 kilometres and 1 US gallon = 3.785 litres. Which statement is true?</p>",
      options: ["Car B uses about 6.9 litres per 100 kilometres, which is more than Car A.","Car B uses about 14.5 litres per 100 kilometres, which is more than Car A.","Car B uses the same fuel per 100 kilometres as Car A.","Car B uses about 6.9 litres per 100 kilometres, which is less than Car A."], answer: 3,
      sol: "<p>Car B travels 34 × 1.609 = 54.7 km on 3.785 litres, so it covers 54.7/3.785 = 14.45 km per litre. Fuel per 100 km = 100/14.45 ≈ 6.9 litres. That is less than Car A's 7.2 litres. The value 14.5 is kilometres per litre, not litres per 100 km, and 6.9 is below 7.2.</p>",
      trap: "Reading kilometres per litre as litres per 100 kilometres." },
    { id: 'sat-uc-016', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "flow rate", facets: F,
      q: "<p>A pipe delivers water at 0.45 litres per second. How many cubic metres of water does it deliver in one hour? (1 cubic metre = 1,000 litres.)</p>", answer: 1.62, tol: 0, calc: ()=>0.45*3600/1000,
      sol: "<p>In one hour there are 3,600 seconds, so the pipe delivers 0.45 × 3,600 = 1,620 litres. Convert to cubic metres: 1,620/1,000 = <b>1.62</b>.</p>",
      trap: "Forgetting to convert litres to cubic metres." },
    { id: 'sat-uc-017', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "paper mass", facets: F,
      q: "<p>Printer paper has a mass of 80 grams per square metre. A ream is 500 sheets, and each sheet measures 21 centimetres by 29.7 centimetres. What is the mass of one ream, in kilograms, to the nearest hundredth?</p>", answer: 2.49, tol: 0.005, calc: ()=>0.21*0.297*80*500/1000,
      sol: "<p>One sheet has area 0.21 m × 0.297 m = 0.06237 m². Its mass is 0.06237 × 80 ≈ 4.99 g. Five hundred sheets have mass 500 × 4.99 = 2,494.8 g, which is 2.4948 kg, or <b>2.49</b> kg to the nearest hundredth. Using square centimetres for the area would give a number 10,000 times too large.</p>",
      trap: "Using the area in square centimetres with a rate per square metre." },
    { id: 'sat-uc-018', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "pipe flow", facets: F,
      q: "<p>Water flows at 1.5 metres per second through a circular pipe with an inside diameter of 8 centimetres. How many litres of water pass through the pipe in one minute? Round your answer to the nearest whole number. (1 cubic metre = 1,000 litres.)</p>", answer: 452, tol: 0.5, calc: ()=>Math.round(Math.PI*0.04**2*1.5*1000*60),
      sol: "<p>The cross-section has radius 0.04 m, so the area is π(0.04)² ≈ 0.005027 m². Each second the water fills a column 1.5 m long: 0.005027 × 1.5 ≈ 0.00754 m³ per second, or 7.54 litres per second. Over 60 seconds: 7.54 × 60 ≈ <b>452</b> litres.</p>",
      trap: "Using the diameter (8 cm) as the radius, which makes the area four times too big." },
  ],
};
