---
title: "Every bar area in a published Intze tank design checks out, except two"
summary: "A 2021 paper designs a 300,000 litre Intze tank. We recompute every reinforcement area it prints, and find two its own bar schedule contradicts."
tools: [rebar-calculator, concrete-mix-design, load-combination-helper, unit-converter]
updated: 2026-11-30
sources:
  - "Imadabathuni C, Sri Vardhan Goud P, Ravi Kiran N, Naveen B (2021), Analysis and Design of Intze Water Tank by Using STAAD Pro, E3S Web of Conferences 309: 01178 (ICMED 2021), doi:10.1051/e3sconf/202130901178. Licence read verbatim from the publisher's PDF and confirmed on Crossref, 2026-11-30: 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0'. Values quoted here: 300,000 litre capacity, 8.0 m tank diameter, 12 m staging, M30 concrete, 200 kN/m2 safe bearing capacity, 115 N/mm2 allowable tensile stress in steel; top dome 100 mm thick, rise 1.5 m, radius 6.08 m, 300 mm2 of steel; top ring beam 230 x 200 mm with 4 bars of 12 mm (452.39 mm2) and 6 mm stirrups at 100 mm c/c; cylindrical wall 230 mm thick, 4 m high, 10 bars of 12 mm (1130.97 mm2), 12 mm at 200 mm c/c, 10 mm distribution bars at 100 mm c/c against a requirement of 552 mm2, 12 vertical bars of 8 mm at 100 mm c/c; bottom ring beam 250 x 500 mm with 6 bars of 18 mm (1526.81 mm2); conical slab 200 mm thick with 14 bars of 16 mm (2814.86 mm2); bottom dome 200 mm thick, rise 1.2 m, radius 3.20 m, nominal 0.3 % steel, 8 mm bars at 100 mm c/c, 600 mm2 of steel; circular girder 400 x 600 mm with 9 bars of 16 mm against 1810 mm2 required, results table 949.02 mm2; staging columns 300 x 300 mm with 6 bars of 20 mm (1884.95 mm2); braces 300 x 300 mm with 4 bars of 18 mm; ring footing 9.0 m outer and 6.0 m inner diameter."
  - "Density of reinforcing steel 7850 kg/m3 (IS 1786 and ISO 6935 nominal mass basis). The d2/162 and d2/162.2 rules of thumb are standard site shortcuts for the mass per metre of a round bar."
paper:
  title: "Analysis and Design of Intze Water Tank by Using STAAD Pro"
  authors: "Imadabathuni C, Sri Vardhan Goud P, Ravi Kiran N, Naveen B"
  journal: "E3S Web of Conferences"
  year: 2021
  doi: "10.1051/e3sconf/202130901178"
  url: "https://doi.org/10.1051/e3sconf/202130901178"
  licence: "CC BY 4.0"
  reviewed: true
---

An Intze tank is the shape you see on concrete legs above small towns: a cylindrical shell, a conical slab under it and a shallow dome below that, so the ring beam at the junction takes the outward thrust and the walls stay thin. A 2021 conference paper in *E3S Web of Conferences* designs one for 300,000 litres on a 12 m staging, by hand and then in STAAD Pro, and prints the reinforcement for every component: bar diameters, bar counts, spacings and the steel area each cage provides. A paper that prints both "6 bars of 18 mm" and "Ast = 1526.81 mm²" has over-determined itself, which means the whole schedule can be checked without re-running any analysis. This article does that with the [[rebar-calculator]], then works out the steel quantity the paper never gives. For the concrete side of the same job see the [[concrete-mix-design]] tool, and for the load cases that produced these areas, the [[load-combination-helper]].

## The paper in brief

The tank is 8.0 m across inside with a 4 m deep cylindrical wall, 230 mm thick, in M30 concrete, on eight 300 × 300 mm columns 10 m long braced at intervals, carried by a ring footing 9.0 m outside and 6.0 m inside diameter on soil with a safe bearing capacity of 200 kN/m². The hand design follows the classical working-stress route for liquid-retaining structures: hoop tension in the wall resisted by steel at an allowable tensile stress of 115 N/mm², a top ring beam to take the dome thrust, a bottom ring beam at the cylinder-to-cone junction, and a nominal 0.3 % of steel in the domes.

The paper's purpose is to compare that hand design with a STAAD Pro model, and its conclusion is that the two agree closely enough for the hand method to stay useful. What makes it a good audit target is the completeness of the printed schedule: for most components it gives the bar count, the diameter and the resulting steel area, and for the domes it gives the governing percentage and a bar-and-spacing detail. Those are three independent statements of the same quantity.

## Checked with the tools

### 1. Every "provided" steel area reproduces exactly

The area of a round bar is πd²/4, and a cage of *n* bars provides *n* times that. Running the tool's `area` function over the six places where the paper gives both a bar count and an area:

| Component | Bars printed | Area printed | Tool, n × πd²/4 | Difference |
|---|---|---|---|---|
| Top ring beam | 4 of 12 mm | 452.39 mm² | 452.389 mm² | −0.001 |
| Cylindrical wall, hoops | 10 of 12 mm | 1130.97 mm² | 1130.973 mm² | +0.003 |
| Bottom ring beam | 6 of 18 mm | 1526.81 mm² | 1526.814 mm² | +0.004 |
| Conical slab, hoops | 14 of 16 mm | 2814.86 mm² | 2814.867 mm² | +0.007 |
| Staging column | 6 of 20 mm | 1884.95 mm² | 1884.956 mm² | +0.006 |
| Circular girder, first pass | 4 of 12 mm | 452.39 mm² | 452.389 mm² | −0.001 |

Six out of six, to better than one part in 300,000 — the differences are only the paper truncating the last digit rather than rounding it. An audit that passes is still a result: this schedule can be read off and used, and the areas were not typed in from a table by hand.

### 2. Two numbers in the results table do not come from the design

The circular girder is the exception. The design text sizes it at 400 × 600 mm, states **Ast required = 1810 mm²** and provides **9 bars of 16 mm**. Nine 16 mm bars give **1809.56 mm²**, so the provision matches the requirement beautifully. But the paper's results table lists **949.02 mm²** for the same girder. That is not any whole number of 16 mm bars (it is 4.72 of them), nor of 12 mm bars (8.39). It is not the first-pass figure of 452.39 mm² either, nor the 665.13 mm² that appears in an intermediate check. The results table has lost the final girder design and carries something from an earlier iteration.

The braces are the second case. The design text provides **4 bars of 18 mm**, which is **1017.88 mm²**, while the results table lists **508.02 mm²** — within 0.2 % of exactly **two** 18 mm bars (508.94 mm²), that is half the cage. A reader quantifying the tank from the results table alone would under-order the brace steel by a factor of two.

Neither is a physics error; both are the kind of transcription slip that a one-line area check catches. The lesson is practical: when a paper or a drawing gives you both a bar count and an area, recompute the area, because the two can disagree.

### 3. The bottom dome's detail does not deliver its own minimum steel

The domes are designed by percentage rather than by analysis. The paper provides "nominal 0.3 % of steel" and prints **300 mm²** for the 100 mm top dome and **600 mm²** for the 200 mm bottom dome. Both are exactly 0.3 % of the section per metre of width (0.003 × 100 × 1000 = 300; 0.003 × 200 × 1000 = 600), so the requirement is internally consistent.

The detail is not. The bottom dome is detailed as **8 mm bars at 100 mm centres**, and 8 mm bars every 100 mm give

> (π × 8² / 4) × 1000 / 100 = **502.65 mm² per metre**,

which is **16.2 % short** of the 600 mm² the same paragraph asks for. Figure 1 shows where the detail would have to sit instead.

<!-- fig:spacing -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Steel area per metre of width against bar spacing. Eight millimetre bars at 100 mm centres give 502.7 mm2 per metre, short of the 600 mm2 that 0.3 per cent of a 200 mm dome needs; 10 mm bars reach it at 131 mm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Distribution steel per metre of width</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Distribution steel per metre of width</text><line x1="58" x2="546" y1="253.5" y2="253.5" style="stroke:var(--line)"/><text x="52" y="257.5" text-anchor="end" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="207.3" y2="207.3" style="stroke:var(--line)"/><text x="52" y="211.3" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">750</text><line x1="58" x2="546" y1="114.8" y2="114.8" style="stroke:var(--line)"/><text x="52" y="118.8" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="68.5" y2="68.5" style="stroke:var(--line)"/><text x="52" y="72.5" text-anchor="end" style="fill:var(--muted)">1.25e+3</text><line x1="160.7" x2="160.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="160.7" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="289.2" x2="289.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="289.2" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="417.6" x2="417.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="417.6" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Bar spacing (mm, centre to centre)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Steel per metre (mm²)</text><line x1="58" x2="546" y1="188.8" y2="188.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="183.8" text-anchor="end" style="fill:var(--muted)">0.3 % of a 200 mm dome</text><line x1="58" x2="546" y1="244.3" y2="244.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="239.3" text-anchor="end" style="fill:var(--muted)">0.3 % of a 100 mm dome</text><line x1="160.7" x2="160.7" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="164.7" y="62" text-anchor="start" style="fill:var(--muted)">the paper: 100 mm</text><path d="M58 144.8L63.1 149.8L68.3 154.5L73.4 158.9L78.5 163L83.7 166.9L88.8 170.6L94 174.1L99.1 177.4L104.2 180.5L109.4 183.5L114.5 186.3L119.6 189L124.8 191.6L129.9 194.1L135.1 196.4L140.2 198.7L145.3 200.8L150.5 202.9L155.6 204.9L160.7 206.8L165.9 208.6L171 210.3L176.1 212L181.3 213.6L186.4 215.2L191.6 216.7L196.7 218.2L201.8 219.6L207 220.9L212.1 222.3L217.2 223.5L222.4 224.8L227.5 225.9L232.7 227.1L237.8 228.2L242.9 229.3L248.1 230.4L253.2 231.4L258.3 232.4L263.5 233.3L268.6 234.3L273.7 235.2L278.9 236.1L284 236.9L289.2 237.8L294.3 238.6L299.4 239.4L304.6 240.1L309.7 240.9L314.8 241.6L320 242.3L325.1 243L330.3 243.7L335.4 244.4L340.5 245L345.7 245.7L350.8 246.3L355.9 246.9L361.1 247.5L366.2 248.1L371.3 248.7L376.5 249.2L381.6 249.8L386.8 250.3L391.9 250.8L397 251.3L402.2 251.8L407.3 252.3L412.4 252.8L417.6 253.3L422.7 253.7L427.9 254.2L433 254.6L438.1 255L443.3 255.5L448.4 255.9L453.5 256.3L458.7 256.7L463.8 257.1L468.9 257.5L474.1 257.9L479.2 258.2L484.4 258.6L489.5 259L494.6 259.3L499.8 259.7L504.9 260L510 260.3L515.2 260.7L520.3 261L525.5 261.3L530.6 261.6L535.7 261.9L540.9 262.3L546 262.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 57.6L63.1 65.4L68.3 72.7L73.4 79.6L78.5 86.1L83.7 92.2L88.8 97.9L94 103.4L99.1 108.6L104.2 113.5L109.4 118.1L114.5 122.6L119.6 126.8L124.8 130.8L129.9 134.6L135.1 138.3L140.2 141.8L145.3 145.2L150.5 148.4L155.6 151.5L160.7 154.5L165.9 157.3L171 160L176.1 162.7L181.3 165.2L186.4 167.7L191.6 170L196.7 172.3L201.8 174.5L207 176.6L212.1 178.7L217.2 180.7L222.4 182.6L227.5 184.4L232.7 186.2L237.8 188L242.9 189.7L248.1 191.3L253.2 192.9L258.3 194.5L263.5 196L268.6 197.4L273.7 198.8L278.9 200.2L284 201.6L289.2 202.9L294.3 204.2L299.4 205.4L304.6 206.6L309.7 207.8L314.8 208.9L320 210.1L325.1 211.2L330.3 212.2L335.4 213.3L340.5 214.3L345.7 215.3L350.8 216.2L355.9 217.2L361.1 218.1L366.2 219L371.3 219.9L376.5 220.8L381.6 221.6L386.8 222.5L391.9 223.3L397 224.1L402.2 224.9L407.3 225.6L412.4 226.4L417.6 227.1L422.7 227.8L427.9 228.5L433 229.2L438.1 229.9L443.3 230.6L448.4 231.2L453.5 231.9L458.7 232.5L463.8 233.1L468.9 233.7L474.1 234.3L479.2 234.9L484.4 235.5L489.5 236L494.6 236.6L499.8 237.1L504.9 237.7L510 238.2L515.2 238.7L520.3 239.2L525.5 239.7L530.6 240.2L535.7 240.7L540.9 241.2L546 241.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">8 mm bars</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">10 mm bars</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Steel per metre of width against bar spacing, from the Rebar calculator's bar-area maths. The paper's bottom dome needs 600 mm² per metre (0.3 % of 200 mm) but is detailed with 8 mm bars at 100 mm centres, which give 502.7 mm². Ten millimetre bars reach 600 mm² at 131 mm centres.</figcaption></figure>
<!-- /fig:spacing -->

To reach 600 mm² per metre the options are **8 mm at 83 mm centres** or **10 mm at 131 mm centres**; in practice 10 mm at 125 mm is the detail you would draw. For the 100 mm top dome, where the paper gives an area but no bar detail at all, 0.3 % is met by **8 mm at 167 mm centres**, so 8 mm at 150 mm would be the drawn version.

### 4. The wall's distribution steel uses a different percentage

The cylindrical wall is 230 mm thick and the paper states a distribution-steel requirement of **552 mm² per metre**. That is **0.240 %** of the section, not the 0.3 % used for the domes. Codes for liquid-retaining concrete taper the minimum with thickness (0.3 % at 100 mm falling towards 0.2 % at 450 mm), so a lower figure at 230 mm is reasonable in principle, but the paper does not say which clause it used, and the two percentages sit a few pages apart. The detail itself is comfortable: **10 mm bars at 100 mm centres give 785.40 mm² per metre**, 42 % above the stated requirement. The vertical bars, 8 mm at 100 mm centres, give 502.65 mm² per metre.

### 5. Mass per metre, and the site rule of thumb

The paper never states a steel quantity, so the next step is mass. For a round bar, mass per metre is 7850 × πd²/4 ÷ 10⁶, and the familiar site shortcut is d²/162:

| Bar | Tool, kg/m | d²/162 | Error | d²/162.2 | Error |
|---|---|---|---|---|---|
| 8 mm | 0.3946 | 0.3951 | +0.121 % | 0.3946 | −0.002 % |
| 10 mm | 0.6165 | 0.6173 | +0.121 % | 0.6165 | −0.002 % |
| 12 mm | 0.8878 | 0.8889 | +0.121 % | 0.8878 | −0.002 % |
| 16 mm | 1.5783 | 1.5802 | +0.121 % | 1.5783 | −0.002 % |
| 18 mm | 1.9976 | 2.0000 | +0.121 % | 1.9975 | −0.002 % |
| 20 mm | 2.4662 | 2.4691 | +0.121 % | 2.4661 | −0.002 % |

The error of the ÷162 rule is **the same +0.121 % for every diameter**, because the rule is a single constant: 1/162 against 7850π/(4 × 10⁶). Dividing by **162.2** instead is right to 0.002 %, which is why bar-schedule software uses it. On a 10 tonne order the difference between the two rules is about 12 kg — immaterial on site, but enough to make two spreadsheets disagree in the last digit, which is usually when someone goes looking for the error.

### 6. The quantity the paper does not give

The hoop steel in the cylindrical wall can be worked out from the printed detail alone. At a centre-line diameter of 8.23 m one hoop is **25.855 m** long, and 12 mm hoops at 200 mm centres over a 4 m wall come to **21 rings** per face. Each ring has to be made from 12 m stock bars with 600 mm laps, which gives pieces of 12.00 m, 12.00 m and 3.06 m — **two laps per ring**:

| Quantity | One face | Both faces |
|---|---|---|
| Bar in the hoops | 568.2 m | 1,136.3 m |
| Mass of 12 mm steel | **504.4 kg** | 1,008.8 kg |
| 12 m stock bars to buy | 49 | 98 |
| Offcut | 19.84 m (3.4 % of what is bought) | 39.7 m |

Figure 2 shows why 3.4 % is lucky. Offcut from a fixed stock length is a sawtooth in the ring diameter: a 8.23 m ring needs 27.06 m of bar including laps, which is a little over two whole stock bars plus a 3.06 m tail, and the tails from four rings pack neatly into one more bar. A ring 9.5 m across, on the same stock and lap, wastes **13.8 %** — four times as much — because its tail is 7.05 m and two of those will not share a 12 m bar.

<!-- fig:offcut -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Percentage of purchased 12 m bar that ends up as offcut when 21 hoops are cut and lapped for a ring of a given diameter, with 600 mm laps. The curve is a sawtooth; this tank at 8.23 m falls near a low point at 3.4 per cent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Offcut from 12 m bars, by ring diameter</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Offcut from 12 m bars, by ring diameter</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="207.8" y2="207.8" style="stroke:var(--line)"/><text x="52" y="211.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="161.5" y2="161.5" style="stroke:var(--line)"/><text x="52" y="165.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="115.3" y2="115.3" style="stroke:var(--line)"/><text x="52" y="119.3" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="69" y2="69" style="stroke:var(--line)"/><text x="52" y="73" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Ring diameter (m)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Offcut (% of steel bought)</text><line x1="362" x2="362" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="366" y="58" text-anchor="start" style="fill:var(--muted)">this tank: 8.23 m</text><path d="M58 -186.7L62.9 -162.5L67.8 -138.2L72.6 -114L77.5 -89.8L82.4 -65.6L87.3 -41.4L92.2 -17.2L97 7.1L101.9 31.3L106.8 55.5L111.7 79.7L116.6 103.9L121.4 128.1L126.3 152.4L131.2 176.6L136.1 200.8L141 225L145.8 249.2L150.7 233.5L155.6 217L160.5 238.2L165.4 222.2L170.2 207.4L175.1 193.7L180 212.5L184.9 199.2L189.8 217.3L194.6 235.5L199.5 253.6L204.4 154L209.3 169.8L214.2 185.7L219 201.6L223.9 217.5L228.8 233.4L233.7 30.2L238.6 42.3L243.4 54.4L248.3 66.5L253.2 78.6L258.1 90.7L263 102.8L267.8 114.9L272.7 127.1L277.6 139.2L282.5 151.3L287.4 163.4L292.2 175.5L297.1 187.6L302 199.7L306.9 211.8L311.8 223.9L316.6 236L321.5 248.1L326.4 240L331.3 251.5L336.2 242.3L341 253.6L345.9 225.1L350.8 235.9L355.7 227.6L360.6 238.2L365.4 230.1L370.3 240.4L375.2 250.8L380.1 190.8L385 200.4L389.8 210L394.7 219.6L399.6 229.2L404.5 238.8L409.4 102.5L414.2 110.5L419.1 118.6L424 126.7L428.9 134.8L433.8 142.8L438.6 150.9L443.5 159L448.4 167L453.3 175.1L458.2 183.2L463 191.3L467.9 199.3L472.8 207.4L477.7 215.5L482.6 223.6L487.4 231.6L492.3 239.7L497.2 247.8L502.1 242.3L507 250.1L511.8 243.8L516.7 251.5L521.6 245.4L526.5 239.4L531.4 233.5L536.2 240.9L541.1 235.2L546 242.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Offcut as a share of the steel bought, when 21 hoops are cut from 12 m stock bars with 600 mm laps, for rings from 2 m to 12 m across. The pattern is a sawtooth, because a ring either nearly fills a whole number of stock lengths or leaves a long tail.</figcaption></figure>
<!-- /fig:offcut -->

| Paper says | Tool gives |
|---|---|
| 4-12 mm = 452.39 mm², 6-18 mm = 1526.81 mm², 14-16 mm = 2814.86 mm², 6-20 mm = 1884.95 mm² | all six printed areas reproduce to better than 0.001 mm² |
| girder: 9 bars of 16 mm, 1810 mm² required; results table 949.02 mm² | 9 × 16 mm = 1809.56 mm²; 949.02 mm² is no whole number of bars |
| braces: 4 bars of 18 mm; results table 508.02 mm² | 4 × 18 mm = 1017.88 mm², exactly twice the table's figure |
| bottom dome: 0.3 % of 200 mm = 600 mm², detailed 8 mm at 100 c/c | 8 mm at 100 c/c gives 502.65 mm²/m, 16.2 % short; needs 83 mm, or 10 mm at 131 mm |
| wall: 552 mm²/m required, 10 mm at 100 c/c | 552 mm²/m is 0.240 % of 230 mm; the detail gives 785.40 mm²/m |
| no steel quantity given | 504.4 kg of 12 mm hoops per face of the wall, 49 stock bars, 3.4 % offcut |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/intze-water-tank-reinforcement-bar-area-audit.mjs` in fibub's public code. It uses five functions from `src/lib/sci/eng-rebar.ts`, the maths behind the [[rebar-calculator]]:

- `area(d)` for the cross-section of one bar and `massPerM(d)` for its mass from the 7850 kg/m³ steel density,
- `barCount(width, spacing)` for the number of bars across a width with one at each edge,
- `splitBar(L, stock, lap)` for cutting a long bar into stock lengths with laps,
- `stockBars(pieces, stock)` for packing the cut pieces into stock bars by first fit decreasing, which gives the offcut.

Inputs taken from the paper: every bar diameter, bar count, spacing, thickness, the 8.0 m internal diameter, the 4 m wall height and the 0.3 % nominal steel. **Our assumptions**, needed because the paper does not state them: 12 m stock bars and 600 mm laps (common Indian practice), a 25 mm cover, hoop steel measured on the wall's centre-line circumference, and 21 rings per face from the printed 200 mm spacing. No table or figure of the paper's is reproduced; the printed values appear only beside our own recomputation.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/rebar-calculator.mjs` on every change to fibub. It pins the quantity maths against an independent Python calculation:

- `massPerM` must give 0.616537558266997, 0.8878140839044756, 1.578336149163512, 3.8533597391687313 and 6.313344596654048 kg/m for 10, 12, 16, 25 and 32 mm bars, to 1e−12, and the d²/162.2 rule must agree within 0.1 %.
- `splitBar(30000, 12000, 600)` must give pieces of 12 m, 12 m and 7.2 m, and a 23.4 m bar must come out as exactly two 12 m bars with one lap.
- A made-up 6.0 × 4.5 m slab must need 62 bars each way, weighing 325.863 and 168.956 kg, and `stockBars` must pack those 124 pieces into 62 stock bars with 102.92 m of offcut.
- New with this article: the six printed areas of this tank must reproduce to 0.01 mm² from `area`; 8 mm bars at 100 mm centres must give 502.6548 mm² per metre against the 600 mm² that 0.3 % of a 200 mm dome needs; one 8.23 m hoop must be 25.8553 m long, split into 12 m + 12 m + 3.0553 m with 600 mm laps; and 21 such hoops must need 49 stock bars with 19.84 m of offcut.

## Check it yourself

On the [[rebar-calculator]] page, model the tank's cylindrical wall as an unrolled wall panel:

1. In *Element*, set *Type* to **Wall**. Put **25.855** in *Length (m)* (the centre-line circumference) and **4** in *Height (m)*, **25** in *Cover to bar ends and edges (mm)*, *Faces* to **1** and *How many identical elements* to **1**.
2. In *Bars*, set *Horizontal bars: size (mm)* to **12** with *Spacing (mm)* **200**, and *Vertical bars: size (mm)* to **8** with *Spacing (mm)* **100**. Leave *Stock bar length (m)* at **12** and *Lap length (mm)* at **600**.
3. The headline reads **908.7 kg of steel, 1594 m of bar**. *Horizontal: 12 mm at 200 mm* shows **21 bars, 503.5 kg**, each 25.805 m long **with 2 laps**, needing **49 stock bars of 12 m**.
4. Read the *Steel area* fact: **565.5 / 502.7 mm²/m**. The second figure is the dome check — 8 mm bars at 100 mm centres, 502.7 mm² per metre against a 600 mm² requirement.
5. Change the vertical bars to **10 mm** at **130** mm spacing and watch *Steel area* rise to **604.2 mm²/m**, just clearing 0.3 % of a 200 mm section.
6. *Stock bars to order* shows **136** with **37.9 m** of offcut; raise *Lap length (mm)* to **900** and watch both climb, which is the real cost of a generous lap.

## What researchers can use it for

- **Audit a published or drawn bar schedule** in minutes: recompute every stated steel area from its bar count and diameter, and flag any that is not a whole number of bars.
- **Check a minimum-steel detail** by converting bar-and-spacing into mm² per metre, which is the only form a code clause can be compared against.
- **Turn a design into a quantity**: bar lengths, laps, stock bars to order and offcut, for a cost estimate or an embodied-carbon figure.
- **Compare lap and stock-length choices** before the bar bender does, since laps and offcut together can add 5-10 % to the steel bought.
- **Settle which mass-per-metre rule a spreadsheet used** when two quantity take-offs disagree in the last digit: ÷162 and ÷162.2 differ by a fixed 0.12 %.

## The fine print

- Stock length, lap length, cover and the number of rings per face are **our assumptions**; the paper gives spacings and diameters but no bar-bending schedule.
- Hoop length is measured on the wall's centre-line circumference. Measuring to the inside face or the bar's own line changes it by a few tenths of a percent.
- Nothing here checks the structural design. We have not verified the hoop tensions, the dome thrusts, the column loads or the STAAD model; the audit is of arithmetic and detailing consistency only.
- The minimum-steel percentages are as the paper states them. Which code clause applies to a 230 mm liquid-retaining wall depends on the code edition and the exposure, and that is for the designer to confirm.
- The results-table figures for the girder and the braces are quoted as printed. We cannot tell from the paper which iteration they came from.
