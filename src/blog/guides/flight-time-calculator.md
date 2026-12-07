---
title: "Why flights curve on a map, and how flight time and emissions are estimated"
seoTitle: "Why flights curve on a map: great circles, time and CO2"
summary: "What great-circle distance is, why the shortest route looks bent on a flat map, how a typical flight time is worked out, and why business seats carry more CO2."
tools: [flight-time-calculator, jet-lag-planner, carbon-footprint, road-trip]
updated: 2026-12-06
sources:
  - "Distance: great-circle (haversine) on a sphere of radius 6,371 km from airport coordinates written by fibub from public data to 2 decimals (about 1 km). Real routes are longer than the great circle. Airport positions and IANA zones checked 2026-12-05 only against general knowledge, not an official register; report a wrong one."
  - "Flight time is fibub's rule of thumb: 30 minutes for taxi, climb and descent plus the distance at 800 km/h. Real timetables vary with winds, routing and aircraft."
  - "CO2 estimate: UK Government GHG Conversion Factors for Company Reporting 2025 (DESNZ/DEFRA, gov.uk), kg CO2e per passenger-km, short-haul under 3,700 km and long-haul above, including the radiative-forcing uplift. The official spreadsheet could not be opened on 2026-12-05; the figures (economy 0.126 short and 0.117 long; premium economy 0.187 long; business 0.189 short and 0.339 long; first 0.468 long) come from a third-party summary of the 2025 table and should be verified at gov.uk. DEFRA gives no short-haul premium economy or first figure, so economy and business are used for those; the version without radiative forcing divides by 1.7 (derived from the ratio in the same summary). Check the official source."
---

On a flat world map, a flight from Vancouver to Tokyo arcs far to the north, towards Alaska, instead of heading straight across the Pacific. That bend is not a detour: it is the shortest path on a round Earth. This article explains great-circle distance, how the Flight time calculator turns it into a typical time in the air and a local arrival time, and how its emissions estimate is built. For help with sleep and light after a long trip, use the [[jet-lag-planner]]; to set a flight against the rest of your year, the [[carbon-footprint]]; and to [[road-trip|plan the drive to or from the airport]].

## What it is

**A great circle** is any circle on a globe whose centre is the centre of the Earth, like the equator or a line of longitude. The shortest path between two points on a sphere always runs along one. Flat maps stretch the far north and south, so that shortest path looks curved, bending towards the nearer pole.

**The haversine formula** gives the great-circle distance from two latitudes and longitudes:

d = 2R × arcsin(√(sin²(Δφ/2) + cos φ₁ × cos φ₂ × sin²(Δλ/2)))

Here φ₁ and φ₂ are the two latitudes, Δφ and Δλ the differences in latitude and longitude (all in radians), and R the Earth's mean radius, about 6,371 km. The Earth is slightly flattened, so the real shortest path can differ by a few tenths of a percent, which is small next to the other uncertainties.

**Typical flight time** uses a simple rule: **0.5 hours** for taxiing, climbing and descending, plus the distance at **800 km/h**, a typical cruising ground speed for an airliner. Real times differ with the wind.

**Local arrival time** adds the flight time to the departure moment in universal time (UTC), then shows it in the destination's time zone, with summer time applied for that date.

**Emissions** are distance × a factor in kilograms of CO2-equivalent per passenger-kilometre. The factor depends on:

- **Flight length**: below 3,700 km the short-haul factor is used, above it the long-haul one. Take-off burns a lot of fuel, so short flights cost more per kilometre for economy.
- **Cabin**: a business seat takes up much more floor space than an economy seat, so it carries a bigger share of the plane's fuel.
- **High-altitude effects**: contrails and other gases at cruising height add warming beyond CO2. DEFRA's factors include an uplift for this; the plain-CO2 figure is about 1.7 times smaller.

## How to use it

1. Type an airport code or city in **From** and **To** and pick from the list. **Swap** reverses them.
2. Set the **departure date and local time** at the first airport.
3. Choose the **cabin** and the number of **passengers**.
4. Leave the **high-altitude effects** box ticked to include the uplift, or untick it for carbon dioxide alone.
5. Read the time in the air, the distance, the local arrival time and the CO2 estimate, with its working underneath. **Copy result** copies a summary.

## A worked example

A traveller flies from Vancouver (YVR) to Tokyo Narita (NRT), leaving at 13:00 on Saturday 20 March 2027.

- Great-circle distance: **7,503 km** (4,662 miles).
- Flight time: 0.5 + 7,503 ÷ 800 = 9.88 h, shown as **9 h 53 min**.
- Arrival: 13:00 in Vancouver is 20:00 UTC (summer time started a week earlier, so UTC−7). Adding 9 h 53 min gives 05:53 UTC on Sunday, which is **14:53 on Sunday 21 March** in Tokyo (UTC+9).
- CO2e per passenger, long-haul with the uplift: economy 7,503 × 0.117 = **878 kg**; business 7,503 × 0.339 = **2,544 kg**. Without the uplift, economy is **516 kg**.

A short hop for comparison: Toronto (YYZ) to Montreal (YUL) is **507 km**, about **1 h 08 min**, and **64 kg** in economy at the short-haul factor of 0.126.

## Checked with the tools

All figures came from the calculator's own code, `src/lib/everyday/flight-time-calculator.ts`, run in Node: `gcKm()` for the distance, `flightHours()` for the time, `localToUtc()` and `showLocal()` for the clocks and `co2kg()` for the emissions. The charts plot the time and CO2 rules against distance.

Checking found two small faults in how the page showed times, both now fixed. A flight of 9.99 hours was shown as "9 h 60 min" (482 airport pairs were affected); it now reads "10 h 00 min". And the arrival clock dropped the seconds instead of rounding, so London to New York read 7 h 26 min but landed at 12:25 instead of 12:26.

The second chart also shows a quirk of the factors, kept as published: an economy flight of 3,699 km comes out at 466 kg, but one of 3,700 km at 433 kg, because the long-haul factor is lower.

<!-- fig:time -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 230" role="img" aria-label="0.5 hours plus the distance at 800 km/h: 1.75 h for 1,000 km, 13 h for 10,000 km." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rule-of-thumb flight time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rule-of-thumb flight time</text><line x1="58" x2="546" y1="184" y2="184" style="stroke:var(--line)"/><text x="52" y="188" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="136.5" y2="136.5" style="stroke:var(--line)"/><text x="52" y="140.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="89" y2="89" style="stroke:var(--line)"/><text x="52" y="93" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="41.5" y2="41.5" style="stroke:var(--line)"/><text x="52" y="45.5" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="184" y2="188" style="stroke:var(--muted)"/><text x="58" y="201" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="158.8" x2="158.8" y1="184" y2="188" style="stroke:var(--muted)"/><text x="158.8" y="201" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="259.7" x2="259.7" y1="184" y2="188" style="stroke:var(--muted)"/><text x="259.7" y="201" text-anchor="middle" style="fill:var(--muted)">5e+3</text><line x1="360.5" x2="360.5" y1="184" y2="188" style="stroke:var(--muted)"/><text x="360.5" y="201" text-anchor="middle" style="fill:var(--muted)">7.5e+3</text><line x1="461.3" x2="461.3" y1="184" y2="188" style="stroke:var(--muted)"/><text x="461.3" y="201" text-anchor="middle" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="184" y2="184" style="stroke:var(--muted)"/><text x="302" y="222" text-anchor="middle" style="fill:var(--ink)">Great-circle distance (km)</text><text transform="translate(14 108) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours</text><path d="M62 178.1L66.1 176.9L70.1 175.7L74.1 174.5L78.2 173.3L82.2 172.1L86.2 170.9L90.3 169.8L94.3 168.6L98.3 167.4L102.4 166.2L106.4 165L110.4 163.8L114.5 162.6L118.5 161.4L122.5 160.3L126.6 159.1L130.6 157.9L134.6 156.7L138.7 155.5L142.7 154.3L146.7 153.1L150.8 151.9L154.8 150.8L158.8 149.6L162.9 148.4L166.9 147.2L170.9 146L175 144.8L179 143.6L183 142.4L187.1 141.3L191.1 140.1L195.1 138.9L199.2 137.7L203.2 136.5L207.2 135.3L211.3 134.1L215.3 132.9L219.3 131.8L223.4 130.6L227.4 129.4L231.4 128.2L235.5 127L239.5 125.8L243.5 124.6L247.6 123.4L251.6 122.3L255.6 121.1L259.7 119.9L263.7 118.7L267.7 117.5L271.8 116.3L275.8 115.1L279.8 113.9L283.9 112.8L287.9 111.6L291.9 110.4L296 109.2L300 108L304 106.8L308 105.6L312.1 104.4L316.1 103.3L320.1 102.1L324.2 100.9L328.2 99.7L332.2 98.5L336.3 97.3L340.3 96.1L344.3 94.9L348.4 93.8L352.4 92.6L356.4 91.4L360.5 90.2L364.5 89L368.5 87.8L372.6 86.6L376.6 85.4L380.6 84.3L384.7 83.1L388.7 81.9L392.7 80.7L396.8 79.5L400.8 78.3L404.8 77.1L408.9 75.9L412.9 74.8L416.9 73.6L421 72.4L425 71.2L429 70L433.1 68.8L437.1 67.6L441.1 66.4L445.2 65.3L449.2 64.1L453.2 62.9L457.3 61.7L461.3 60.5L465.3 59.3L469.4 58.1L473.4 56.9L477.4 55.8L481.5 54.6L485.5 53.4L489.5 52.2L493.6 51L497.6 49.8L501.6 48.6L505.7 47.4L509.7 46.3L513.7 45.1L517.8 43.9L521.8 42.7L525.8 41.5L529.9 40.3L533.9 39.1L537.9 37.9L542 36.8L546 35.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="222" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Typical flight time from the calculator's own flightHours(): 30 minutes for taxi, climb and descent, plus the great-circle distance at 800 km/h. Real timetables differ with winds and routes.</figcaption></figure>
<!-- /fig:time -->

<!-- fig:co2 -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At 3,699 km economy is 466 kg; at 3,700 km it is 433 kg, because the long-haul factor is lower." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>CO2e per passenger, with the high-altitude uplift</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">CO2e per passenger, with the high-altitude uplift</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="196.3" y2="196.3" style="stroke:var(--line)"/><text x="52" y="200.3" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="150.6" y2="150.6" style="stroke:var(--line)"/><text x="52" y="154.6" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="104.9" y2="104.9" style="stroke:var(--line)"/><text x="52" y="108.9" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="59.1" y2="59.1" style="stroke:var(--line)"/><text x="52" y="63.1" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="158.8" x2="158.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="158.8" y="259" text-anchor="middle" style="fill:var(--muted)">2.5e+3</text><line x1="259.7" x2="259.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="259.7" y="259" text-anchor="middle" style="fill:var(--muted)">5e+3</text><line x1="360.5" x2="360.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="360.5" y="259" text-anchor="middle" style="fill:var(--muted)">7.5e+3</text><line x1="461.3" x2="461.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="461.3" y="259" text-anchor="middle" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Great-circle distance (km)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kg CO2e per passenger</text><line x1="207.2" x2="207.2" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="211.2" y="62" text-anchor="start" style="fill:var(--muted)">long-haul from 3,700 km</text><path d="M62 241.4L66.1 240.8L70.1 240.3L74.1 239.7L78.2 239.1L82.2 238.5L86.2 238L90.3 237.4L94.3 236.8L98.3 236.2L102.4 235.7L106.4 235.1L110.4 234.5L114.5 233.9L118.5 233.4L122.5 232.8L126.6 232.2L130.6 231.6L134.6 231.1L138.7 230.5L142.7 229.9L146.7 229.3L150.8 228.8L154.8 228.2L158.8 227.6L162.9 227L166.9 226.4L170.9 225.9L175 225.3L179 224.7L183 224.1L187.1 223.6L191.1 223L195.1 222.4L199.2 221.8L203.2 221.3L207.2 220.7L207.2 222.2L211.3 221.7L215.3 221.1L219.3 220.6L223.4 220.1L227.4 219.5L231.4 219L235.5 218.5L239.5 217.9L243.5 217.4L247.6 216.9L251.6 216.3L255.6 215.8L259.7 215.3L263.7 214.7L267.7 214.2L271.8 213.7L275.8 213.1L279.8 212.6L283.9 212L287.9 211.5L291.9 211L296 210.4L300 209.9L304 209.4L308 208.8L312.1 208.3L316.1 207.8L320.1 207.2L324.2 206.7L328.2 206.2L332.2 205.6L336.3 205.1L340.3 204.6L344.3 204L348.4 203.5L352.4 203L356.4 202.4L360.5 201.9L364.5 201.4L368.5 200.8L372.6 200.3L376.6 199.7L380.6 199.2L384.7 198.7L388.7 198.1L392.7 197.6L396.8 197.1L400.8 196.5L404.8 196L408.9 195.5L412.9 194.9L416.9 194.4L421 193.9L425 193.3L429 192.8L433.1 192.3L437.1 191.7L441.1 191.2L445.2 190.7L449.2 190.1L453.2 189.6L457.3 189L461.3 188.5L465.3 188L469.4 187.4L473.4 186.9L477.4 186.4L481.5 185.8L485.5 185.3L489.5 184.8L493.6 184.2L497.6 183.7L501.6 183.2L505.7 182.6L509.7 182.1L513.7 181.6L517.8 181L521.8 180.5L525.8 180L529.9 179.4L533.9 178.9L537.9 178.4L542 177.8L546 177.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M62 241.1L66.1 240.3L70.1 239.4L74.1 238.5L78.2 237.7L82.2 236.8L86.2 236L90.3 235.1L94.3 234.2L98.3 233.4L102.4 232.5L106.4 231.6L110.4 230.8L114.5 229.9L118.5 229L122.5 228.2L126.6 227.3L130.6 226.4L134.6 225.6L138.7 224.7L142.7 223.9L146.7 223L150.8 222.1L154.8 221.3L158.8 220.4L162.9 219.5L166.9 218.7L170.9 217.8L175 216.9L179 216.1L183 215.2L187.1 214.4L191.1 213.5L195.1 212.6L199.2 211.8L203.2 210.9L207.2 210L207.2 184.7L211.3 183.1L215.3 181.6L219.3 180L223.4 178.5L227.4 176.9L231.4 175.4L235.5 173.8L239.5 172.3L243.5 170.7L247.6 169.2L251.6 167.6L255.6 166.1L259.7 164.5L263.7 163L267.7 161.4L271.8 159.9L275.8 158.3L279.8 156.8L283.9 155.2L287.9 153.7L291.9 152.1L296 150.6L300 149L304 147.5L308 145.9L312.1 144.4L316.1 142.8L320.1 141.3L324.2 139.7L328.2 138.2L332.2 136.6L336.3 135.1L340.3 133.5L344.3 132L348.4 130.4L352.4 128.9L356.4 127.3L360.5 125.8L364.5 124.2L368.5 122.7L372.6 121.1L376.6 119.6L380.6 118L384.7 116.5L388.7 114.9L392.7 113.4L396.8 111.8L400.8 110.3L404.8 108.7L408.9 107.2L412.9 105.6L416.9 104.1L421 102.5L425 101L429 99.4L433.1 97.9L437.1 96.3L441.1 94.8L445.2 93.2L449.2 91.7L453.2 90.1L457.3 88.6L461.3 87L465.3 85.5L469.4 83.9L473.4 82.4L477.4 80.8L481.5 79.3L485.5 77.7L489.5 76.2L493.6 74.6L497.6 73.1L501.6 71.5L505.7 70L509.7 68.4L513.7 66.9L517.8 65.3L521.8 63.8L525.8 62.2L529.9 60.7L533.9 59.1L537.9 57.6L542 56L546 54.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Economy</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Business</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>CO2e per passenger from the calculator's own co2kg(), using the DEFRA 2025 factors quoted in its sources (not re-checked at gov.uk). The jump at 3,700 km is where the short-haul factor gives way to the long-haul one.</figcaption></figure>
<!-- /fig:co2 -->

## Where it is used

- **Trip planning.** Rough arrival times help with booking a hotel or a pickup before the airline confirms the schedule.
- **Company reporting.** Many firms report business travel emissions with the same DEFRA factors.
- **Choosing between trips.** Comparing a long-haul holiday with a closer one, or economy with business, in kilograms.

## Common mistakes

- **Measuring on a flat map.** A ruler on a world map gives the wrong distance and the wrong route. Use great circles.
- **Treating the time as a timetable.** Winds, holding patterns and routing change the real time. Always use your airline's schedule.
- **Forgetting the date line.** Crossing the Pacific westward can land you a day later, or eastward a day "earlier". The arrival shows the date for this reason.
- **Comparing CO2 figures from different sources.** Calculators use different factors and uplifts. Compare like with like, and check the official source.

## Questions people ask

**Why do flights from North America to Asia pass near Alaska?** That is close to the great-circle path. On a globe it is nearly straight.

**Why is the return flight a different length?** The distance is the same; the time differs because of the wind, especially the jet stream.

**Is a direct flight better for emissions?** Usually, since a stop adds a take-off and often extra distance. The calculator works one leg at a time.
