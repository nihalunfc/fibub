---
title: "Why a UK mpg is not a US mpg, and what L/100 km really tells you"
seoTitle: "UK mpg vs US mpg and L/100 km: what the numbers mean"
summary: "Why UK and US mpg differ by 20%, why litres per 100 km is the fairer unit, and why a jump from 10 to 20 mpg saves far more fuel than 40 to 50."
tools: [fuel-economy-converter, fuel-cost, real-mileage, unit-converter]
updated: 2026-12-08
sources:
  - "Unit definitions: 1 US gallon = 3.785411784 L (NIST Handbook 44, Appendix B), 1 imperial gallon = 4.54609 L and 1 mile = 1.609344 km (UK Weights and Measures Act 1985, as amended). Checked 2026-12-08; check the official source."
  - "Yearly fuel use is distance times L/100 km divided by 100. The thirst labels on the tool page are fibub's own rule of thumb, not a standard."
---

Car adverts, owner's manuals and used-car listings all quote fuel economy, but not in the same unit, and the numbers do not line up the way people expect. This guide explains why, so that you can compare a US car, a British one and a European one fairly. When you want the actual conversion, use the [[fuel-economy-converter]]; to price a particular trip, go to [[fuel-cost]]; and to work out what your own car really gets from fill-ups, try [[real-mileage]].

## What it is

Fuel economy can be written in two opposite ways. **Distance per fuel** (miles per gallon, kilometres per litre) says how far you go on one unit of fuel, so a bigger number is better. **Fuel per distance** (litres per 100 km) says how much fuel you burn over a set distance, so a smaller number is better. Most of Europe, Canada and India use L/100 km or km/L; the US uses miles per US gallon; the UK still uses miles per imperial gallon on the pump and in adverts, while selling fuel in litres.

The two gallons are different sizes. A US gallon is 3.785 litres and an imperial gallon is 4.546 litres, about 20% bigger. So the same car has two mpg figures, and the UK one is the larger:

- mpg (UK) = mpg (US) × 1.2009
- L/100 km = 235.215 ÷ mpg (US)
- L/100 km = 282.481 ÷ mpg (UK)
- km/L = 100 ÷ (L/100 km)

The 235.215 comes from 100 × 3.785411784 ÷ 1.609344, and the 282.481 from the same sum with the imperial gallon. Because L/100 km sits on the bottom of a fraction when written as mpg, the two units move in opposite directions and the conversion is a reciprocal, not a straight multiply.

## How to use it

1. Type the figure you have and choose its unit, for example 40 mpg (UK).
2. Read the other four units in the table: 40 mpg (UK) is 33.3 mpg (US), 7.06 L/100 km and 14.2 km/L.
3. Under the year section, enter how far you drive and in which unit.
4. Add a fuel price, picking whether it is per litre, US gallon or imperial gallon, to see the cost.
5. Open the second-car box and type another figure in the same unit to see the difference in litres and money.

## A worked example

A British family car is advertised at 50 mpg (UK). In the other units that is 41.6 mpg (US), 5.65 L/100 km, 17.7 km/L and 11.0 miles per litre. A US sedan is listed at 30 mpg (US), which is 36.0 mpg (UK) and 7.84 L/100 km. Over 12,000 miles (19,312 km) the British car uses 5.65 × 193.12 = 1,091 litres and the American one 1,514 litres, so the first saves 423 litres a year. At 1.50 a litre that is about 634 a year. The comparison looks like 50 against 30, but the fair reading is 5.65 against 7.84 litres per 100 km, a 28% cut.

## Checked with the tools

Every figure above went through the converter's own code (`src/lib/everyday/fuel-economy-converter.ts`) in Node: `convertAll()` gave 41.63 mpg (US), 5.65 L/100 km, 17.70 km/L and 11.00 mi/L for 50 mpg (UK) and 7.84 L/100 km, 36.03 mpg (UK) for 30 mpg (US), and `yearly()` gave 1,514 litres for 12,000 miles at 30 mpg (US).

The chart shows why mpg misleads. It asks `yearly()` for the litres used in 12,000 miles at each mpg from 10 to 60. Doubling a poor car from 10 to 20 mpg saves 2,271 litres a year; going from 40 to 50 mpg, which feels like the same ten-mpg improvement, saves only 227 litres.

<!-- fig:litres -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Fuel used in a year falls steeply at low mpg and flattens: 4542 L at 10 mpg, 2271 L at 20, 1136 L at 40, 908 L at 50." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Litres of fuel for 12,000 miles</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Litres of fuel for 12,000 miles</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Miles per US gallon</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Litres in a year</text><path d="M58 70.3L67.8 88.6L77.5 103.9L87.3 116.9L97 127.9L106.8 137.6L116.6 145.9L126.3 153.4L136.1 159.9L145.8 165.8L155.6 171.2L165.4 176L175.1 180.3L184.9 184.3L194.6 188L204.4 191.3L214.2 194.4L223.9 197.3L233.7 200L243.4 202.5L253.2 204.8L263 207L272.7 209L282.5 210.9L292.2 212.7L302 214.4L311.8 216L321.5 217.5L331.3 218.9L341 220.3L350.8 221.6L360.6 222.8L370.3 224L380.1 225.1L389.8 226.2L399.6 227.2L409.4 228.2L419.1 229.1L428.9 230L438.6 230.8L448.4 231.7L458.2 232.4L467.9 233.2L477.7 233.9L487.4 234.7L497.2 235.3L507 236L516.7 236.6L526.5 237.2L536.2 237.8L546 238.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="70.3" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="171.2" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="221.6" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="231.7" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Fuel used</text><circle cx="153.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="164.8" y="40" style="fill:var(--muted)">Examples</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Litres used to drive 12,000 miles (19,312 km) at each US mpg, from the converter's own code. The dots mark the two upgrades compared in the text: 10 to 20 mpg and 40 to 50 mpg.</figcaption></figure>
<!-- /fig:litres -->

## Where it is used

- **Buying a car abroad or online.** Imported cars and foreign listings use another unit. Convert before comparing.
- **Comparing a petrol car and an efficient one.** The litres-per-distance view shows the true saving, which is larger for thirsty vehicles.
- **Business mileage and fleets.** Fuel budgets are easier to total in litres, since fuel is bought by volume.
- **Planning a road trip.** With L/100 km you multiply by the distance in hundreds of kilometres to get litres directly.

## Common mistakes

- **Using the US conversion on a UK figure.** A 40 mpg British car is not 40 mpg American. Pick the right gallon, or you will be off by 20%.
- **Reading a bigger L/100 km as better.** It is the opposite of mpg: lower is more efficient.
- **Averaging mpg across trips.** Two trips of equal length at 20 and 40 mpg do not average 30 mpg. Average the litres per 100 km (here 11.76 and 5.88, so 8.82) and convert back: 26.7 mpg (US).
- **Judging upgrades by mpg gained.** Ten more mpg from a low base saves far more fuel than ten more from a high base.

## Questions people ask

**Why do the UK and the US not use the same gallon?** The imperial gallon was fixed in 1824 and the US kept the older wine gallon of 231 cubic inches. The two systems never merged.

**Does speed or tyre pressure change these numbers?** Yes, but the unit conversions do not. The converter only changes the unit; measure your own consumption from fill-ups for the real figure.

**Is km/L the same as miles per litre?** No. One mile is 1.609 km, so 10 km/L is 6.2 miles per litre.
