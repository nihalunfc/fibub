---
title: "A methane-converted diesel's torque and power peaks: one pair is impossible as printed"
summary: "Torque, power and engine speed are one equation. A 2026 engine-conversion paper prints both peaks for two engines: the gas engine's pair reconciles, the diesel's needs 12 % more torque than the paper reports."
tools: [unit-converter, dimensional-analysis, physical-constants, uncertainty-calculator]
updated: 2026-11-30
sources:
  - "Hoang, N. N. and Manh, K. N. V. (2026), An Experimental Evaluation of Torque and Power Characteristics of a Baseline Diesel and a Methane-Converted Diesel Engines, Engineering, Technology & Applied Science Research 16(3): 36032-36036, doi:10.48084/etasr.18795. The PDF carries the licence verbatim: 'Licensed under a CC-BY 4.0 license | Copyright (c) by the authors'. Crossref's record for the DOI gives the same licence, https://creativecommons.org/licenses/by/4.0/, from 2026-06-06, and carries no correction or retraction. Both checked 2026-11-30. Values used here, all stated in the paper's text or its Table I: bore 100 mm, piston stroke 115 mm, displacement 0.903 L, compression ratio 20:1, rated power 11.03 kW; test speeds 800 to 2800 rpm in 200 rpm steps; port injector pressure about 4 bar, methane storage about 150 bar, excess air ratio 1; baseline maximum torque 49.6 N·m near 1200 rpm and maximum power 11.7 kW near 2000 rpm; converted maximum torque 62 N·m near 1600 rpm and maximum power 14.9 kW near 2400 rpm; stated gains of about 24 % in torque, 27 % in power and 20 % in peak-power speed."
  - "P = 2πNT and BMEP = 4πT/V_d for a four-stroke engine; mean piston speed = 2 × stroke × revolutions per second: standard internal-combustion-engine relations, for example Heywood, J. B., Internal Combustion Engine Fundamentals."
  - "Metric horsepower (PS) = 75 kgf·m/s with standard gravity 9.80665 m/s², so 1 PS = 735.49875 W exactly: CGPM 1901 and the definition of the kilogram-force. Mechanical horsepower = 550 ft·lbf/s."
paper:
  title: "An Experimental Evaluation of Torque and Power Characteristics of a Baseline Diesel and a Methane-Converted Diesel Engines"
  authors: "Hoang NN, Manh KNV"
  journal: "Engineering, Technology & Applied Science Research"
  year: 2026
  doi: "10.48084/etasr.18795"
  url: "https://etasr.com/index.php/ETASR/article/view/18795"
  licence: "CC BY 4.0"
  reviewed: true
---

Torque, rotational speed and power are not three measurements. They are one measurement and two conversions: power is torque times angular speed, so if a paper prints a peak torque with its speed and a peak power with its speed, the two numbers have to agree. A 2026 paper in *Engineering, Technology & Applied Science Research* converted a small single-cylinder diesel to run on methane and printed both peaks for both engines. Fed through the maths behind fibub's [[unit-converter]], the gas engine's pair reconciles, the diesel's does not, and the engine's "rated power 11.03 kW" turns out to be exactly 15 metric horsepower. Along the way the converter shows one sharp edge worth knowing about, and for the dimension side of the same job see [[dimensional-analysis]] and [[physical-constants]].

## The paper in brief

The authors took a small naturally aspirated single-cylinder direct-injection diesel — 100 mm bore, 115 mm stroke, 0.903 L, compression ratio 20:1, rated 11.03 kW — and converted it to burn **methane** with port gas injection at about 4 bar from a 150 bar store, running at an excess air ratio of 1 (stoichiometric). They then put both engines on a dynamometer and swept the speed from 800 to 2800 rpm in 200 rpm steps.

The results they report are these. The baseline diesel peaked at **49.6 N·m near 1200 rpm** and **11.7 kW near 2000 rpm**. The converted engine peaked at **62 N·m near 1600 rpm** and **14.9 kW near 2400 rpm**, and kept running stably almost to 2800 rpm. The paper reads these as a torque gain of about 24 %, a power gain of about 27 % and a shift of the peak-power speed of about 20 %, and explains the shift by the gas engine's better high-speed breathing.

The per-speed curves themselves are in the paper's figures only; the four peaks and the specification table are the numbers in its text, and they are enough.

## Checked with the tools

Everything below is arithmetic on printed values, done as free-form expressions in the [[unit-converter]]. Nothing is simulated.

### First, the specification table checks out

A single cylinder of 100 mm bore and 115 mm stroke has a swept volume of π/4 × 100² × 115 mm³. Typing `0.7853981633974483*(100 mm)^2*115 mm to L` gives **0.9032078879 L**, against the printed 0.903 L. The spec table is consistent, and it confirms there is only one cylinder — with two, the displacement would be 1.806 L.

The rated power is more interesting. `11.03 kW to PS` gives **14.99662644** metric horsepower. Metric horsepower is 75 kgf·m/s, which with standard gravity is exactly 735.49875 W, so 15 PS is 11.032481 kW. The paper's 11.03 kW is that number rounded to four figures: this is a **15-horsepower engine whose rating has been converted into kilowatts**, not a 11.03 kW engine. (In mechanical horsepower the same rating is 14.79 hp, which is why "15 hp" and "14.8 hp" both circulate for engines of this class.) Knowing the underlying rating matters here, because the measured peak of 11.7 kW is then 6 % above rating rather than a suspiciously precise 6.07 %.

### The torque and power peaks: one pair fails

For a rotating shaft, P = 2πNT with N in revolutions per second. The converter does the whole chain in one line, because it defines `rpm` as 2π/60 radians per second, so the 2π and the 60 are already in the unit:

| Expression typed | Answer |
|---|---|
| `49.6 N*m*1200 rpm to kW` | 6.232919825 kW |
| `62 N*m*1600 rpm to kW` | 10.38819971 kW |
| `11.7 kW/(2000 rpm) to N*m` | 55.86338503 N·m |
| `14.9 kW/(2400 rpm) to N*m` | 59.28521630 N·m |
| `11.7 kW/(49.6 N*m) to rpm` | 2252.555848 rpm |
| `14.9 kW/(62 N*m) to rpm` | 2294.911599 rpm |

Read the third and fourth rows against the printed torque peaks and the two engines behave quite differently.

The **converted engine passes**. To make 14.9 kW at 2400 rpm it needs 59.29 N·m, which is below its reported peak of 62 N·m, exactly as a torque curve that peaked earlier at 1600 rpm and then sagged should be. Equivalently, if the engine still held its full 62 N·m it would reach 14.9 kW at 2295 rpm, a little before the stated 2400. Everything is in order.

The **baseline diesel fails**. To make 11.7 kW at 2000 rpm it needs **55.86 N·m**, which is 12.6 % *more* torque than its reported maximum of 49.6 N·m. A torque curve cannot exceed its own maximum, so the two printed peaks cannot both be right. Read the other way: holding 49.6 N·m all the way, the engine reaches 11.7 kW only at **2253 rpm**, and at the stated 2000 rpm it could make at most 10.39 kW.

<!-- fig:tq -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Each engine's printed peak power, drawn as the torque it would need at every speed, against the dashed line of its printed peak torque. The diesel's dot sits above its own ceiling; the methane engine's sits below." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The torque each printed power peak needs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The torque each printed power peak needs</text><line x1="58" x2="546" y1="249.8" y2="249.8" style="stroke:var(--line)"/><text x="52" y="253.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="228.5" y2="228.5" style="stroke:var(--line)"/><text x="52" y="232.5" text-anchor="end" style="fill:var(--muted)">49.6</text><line x1="58" x2="546" y1="201" y2="201" style="stroke:var(--line)"/><text x="52" y="205" text-anchor="end" style="fill:var(--muted)">62</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="116.6" y2="116.6" style="stroke:var(--line)"/><text x="52" y="120.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="72.2" y2="72.2" style="stroke:var(--line)"/><text x="52" y="76.2" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">1.2e+3</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">1.6e+3</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">2.4e+3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">2.8e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Engine speed (rpm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Torque (N·m)</text><path d="M58 28.6L62.9 36.1L67.8 43.3L72.6 50.2L77.5 56.7L82.4 63L87.3 69L92.2 74.7L97 80.2L101.9 85.5L106.8 90.6L111.7 95.4L116.6 100.1L121.4 104.6L126.3 108.9L131.2 113.1L136.1 117.1L141 121L145.8 124.8L150.7 128.4L155.6 131.9L160.5 135.3L165.4 138.6L170.2 141.8L175.1 144.8L180 147.8L184.9 150.7L189.8 153.5L194.6 156.2L199.5 158.9L204.4 161.4L209.3 163.9L214.2 166.4L219 168.7L223.9 171L228.8 173.3L233.7 175.4L238.6 177.5L243.4 179.6L248.3 181.6L253.2 183.6L258.1 185.5L263 187.4L267.8 189.2L272.7 191L277.6 192.7L282.5 194.4L287.4 196.1L292.2 197.7L297.1 199.3L302 200.8L306.9 202.3L311.8 203.8L316.6 205.2L321.5 206.7L326.4 208.1L331.3 209.4L336.2 210.8L341 212.1L345.9 213.3L350.8 214.6L355.7 215.8L360.6 217L365.4 218.2L370.3 219.4L375.2 220.5L380.1 221.6L385 222.7L389.8 223.8L394.7 224.8L399.6 225.9L404.5 226.9L409.4 227.9L414.2 228.8L419.1 229.8L424 230.8L428.9 231.7L433.8 232.6L438.6 233.5L443.5 234.4L448.4 235.3L453.3 236.1L458.2 236.9L463 237.8L467.9 238.6L472.8 239.4L477.7 240.2L482.6 240.9L487.4 241.7L492.3 242.5L497.2 243.2L502.1 243.9L507 244.6L511.8 245.4L516.7 246L521.6 246.7L526.5 247.4L531.4 248.1L536.2 248.7L541.1 249.4L546 250" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 -56.2L62.9 -46.6L67.8 -37.4L72.6 -28.7L77.5 -20.4L82.4 -12.4L87.3 -4.7L92.2 2.6L97 9.6L101.9 16.3L106.8 22.7L111.7 28.9L116.6 34.9L121.4 40.6L126.3 46.1L131.2 51.4L136.1 56.6L141 61.5L145.8 66.3L150.7 70.9L155.6 75.4L160.5 79.7L165.4 83.9L170.2 87.9L175.1 91.8L180 95.6L184.9 99.3L189.8 102.9L194.6 106.3L199.5 109.7L204.4 113L209.3 116.2L214.2 119.2L219 122.2L223.9 125.2L228.8 128L233.7 130.8L238.6 133.5L243.4 136.1L248.3 138.7L253.2 141.2L258.1 143.6L263 146L267.8 148.3L272.7 150.6L277.6 152.8L282.5 155L287.4 157.1L292.2 159.1L297.1 161.1L302 163.1L306.9 165L311.8 166.9L316.6 168.8L321.5 170.6L326.4 172.3L331.3 174.1L336.2 175.8L341 177.5L345.9 179.1L350.8 180.7L355.7 182.2L360.6 183.8L365.4 185.3L370.3 186.7L375.2 188.2L380.1 189.6L385 191L389.8 192.4L394.7 193.7L399.6 195L404.5 196.3L409.4 197.6L414.2 198.8L419.1 200L424 201.3L428.9 202.4L433.8 203.6L438.6 204.8L443.5 205.9L448.4 207L453.3 208.1L458.2 209.2L463 210.2L467.9 211.2L472.8 212.3L477.7 213.3L482.6 214.2L487.4 215.2L492.3 216.2L497.2 217.1L502.1 218L507 218.9L511.8 219.9L516.7 220.7L521.6 221.6L526.5 222.5L531.4 223.3L536.2 224.2L541.1 225L546 225.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 228.5L546 228.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 201L546 201" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="350.8" cy="214.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="207" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">11.7 kW needs this torque</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="280" y="40" style="fill:var(--muted)">14.9 kW needs this torque</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Each engine's printed peak power (11.7 kW and 14.9 kW) redrawn as the torque it needs at every speed, with its printed peak torque as a dashed ceiling and the printed peak-power speed as a dot. A dot above the dashed line of the same colour is impossible. Every point comes from one expression typed into the Engineering unit converter's own parser.</figcaption></figure>
<!-- /fig:tq -->

So one of three things is true, and the paper's text does not say which: the baseline peak torque is nearer 56 N·m than 49.6; or the baseline peak power is nearer 10.4 kW than 11.7; or "approximately 2000 rpm" is really about 2250 rpm. The third is the mildest reading and the most likely, since all four speeds are given as approximations read off figures — but it is a 13 % approximation, and it is the one number the paper uses to claim a 20 % shift in peak-power speed.

| Check | Paper | Tool result |
|---|---|---|
| Displacement from bore and stroke | 0.903 L | 0.9032 L (consistent) |
| Rated power in metric horsepower | 11.03 kW | 14.9966 PS, i.e. a 15 PS rating |
| Torque needed for 11.7 kW at 2000 rpm | peak is 49.6 N·m | **55.86 N·m (12.6 % too high)** |
| Torque needed for 14.9 kW at 2400 rpm | peak is 62 N·m | 59.29 N·m (consistent) |
| Torque gain | "about 24 %" | 25.0 % |
| Power gain | "about 27 %" | 27.4 % |
| Peak-power speed shift | "about 20 %" | 20.0 % |
| BMEP at peak torque, baseline | not reported | 6.90 bar |
| BMEP at peak torque, converted | not reported | 8.63 bar |

### What the numbers say about the conversion

Brake mean effective pressure is the pressure that, acting on the piston through one stroke, would do the engine's work: BMEP = 4πT/V_d for a four-stroke. `4*3.141592653589793*49.6 N*m/(0.903 L) to bar` gives **6.902 bar** for the diesel and 8.628 bar for the methane engine. That is a 25 % jump, which follows directly from the torque gain, and it puts the converted engine at a BMEP that is high but reachable for a naturally aspirated stoichiometric gas engine. Reporting BMEP rather than torque is what lets a reader compare this 0.9 L single with an engine of any other size, and it is two keystrokes once the displacement is in hand.

The mechanical side also checks out. Mean piston speed is twice the stroke times the revolutions per second: `2*115 mm*(2800 rpm/rev) to m/s` gives **10.73 m/s** at the top of the test range and 7.67 m/s at 2000 rpm. Both sit under the roughly 12 m/s that small engines of this type are built for, so sweeping to 2800 rpm was a reasonable thing to ask of the hardware.

### The one sharp edge in the converter

Notice the `/rev` in that last expression. The converter defines `rpm` as an *angular* frequency, 2π/60 s⁻¹, which is exactly what you want for torque times speed. It is exactly what you do **not** want for a geometric speed, where you need revolutions per second, not radians per second. Leave the `/rev` out and `2*115 mm*2000 rpm to m/s` returns **48.17 m/s** instead of 7.67 — a factor of 2π. Dividing by `rev` (defined as 2π, dimensionless) strips the radian convention back out.

The second edge is bracketing. The converter reads `*` and `/` strictly left to right and `/` binds only the next factor, so `11.7 kW/2000 rpm` means (11.7 kW ÷ 2000) × rpm, which is a different dimension. The tool refuses it with a clear dimension error rather than returning a wrong number, which is the right behaviour, but the fix is to bracket the whole divisor: `11.7 kW/(2000 rpm)`. The guide states the left-to-right rule; it is worth remembering before you blame the arithmetic.

<!-- fig:piston -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Mean piston speed of a 115 mm stroke against engine speed, worked out correctly and with the radian convention left in. The two differ by a factor of 2 pi." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Mean piston speed: why rpm needs a /rev here</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Mean piston speed: why rpm needs a /rev here</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="231.7" y2="231.7" style="stroke:var(--line)"/><text x="52" y="235.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="225.7" y2="225.7" style="stroke:var(--line)"/><text x="52" y="229.7" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="201.4" y2="201.4" style="stroke:var(--line)"/><text x="52" y="205.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="140.9" y2="140.9" style="stroke:var(--line)"/><text x="52" y="144.9" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">1.2e+3</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">1.6e+3</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">2.4e+3</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">2.8e+3</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Engine speed (rpm)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mean piston speed (m/s)</text><line x1="58" x2="546" y1="225.7" y2="225.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="220.7" text-anchor="end" style="fill:var(--muted)">usual design limit, about 12 m/s</text><path d="M58 252.7L62.9 252.5L67.8 252.2L72.6 252L77.5 251.8L82.4 251.6L87.3 251.3L92.2 251.1L97 250.9L101.9 250.6L106.8 250.4L111.7 250.2L116.6 249.9L121.4 249.7L126.3 249.5L131.2 249.2L136.1 249L141 248.8L145.8 248.5L150.7 248.3L155.6 248.1L160.5 247.8L165.4 247.6L170.2 247.4L175.1 247.1L180 246.9L184.9 246.7L189.8 246.4L194.6 246.2L199.5 246L204.4 245.7L209.3 245.5L214.2 245.3L219 245L223.9 244.8L228.8 244.6L233.7 244.4L238.6 244.1L243.4 243.9L248.3 243.7L253.2 243.4L258.1 243.2L263 243L267.8 242.7L272.7 242.5L277.6 242.3L282.5 242L287.4 241.8L292.2 241.6L297.1 241.3L302 241.1L306.9 240.9L311.8 240.6L316.6 240.4L321.5 240.2L326.4 239.9L331.3 239.7L336.2 239.5L341 239.2L345.9 239L350.8 238.8L355.7 238.5L360.6 238.3L365.4 238.1L370.3 237.9L375.2 237.6L380.1 237.4L385 237.2L389.8 236.9L394.7 236.7L399.6 236.5L404.5 236.2L409.4 236L414.2 235.8L419.1 235.5L424 235.3L428.9 235.1L433.8 234.8L438.6 234.6L443.5 234.4L448.4 234.1L453.3 233.9L458.2 233.7L463 233.4L467.9 233.2L472.8 233L477.7 232.7L482.6 232.5L487.4 232.3L492.3 232L497.2 231.8L502.1 231.6L507 231.4L511.8 231.1L516.7 230.9L521.6 230.7L526.5 230.4L531.4 230.2L536.2 230L541.1 229.7L546 229.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 203.6L62.9 202.2L67.8 200.7L72.6 199.3L77.5 197.8L82.4 196.3L87.3 194.9L92.2 193.4L97 192L101.9 190.5L106.8 189.1L111.7 187.6L116.6 186.1L121.4 184.7L126.3 183.2L131.2 181.8L136.1 180.3L141 178.8L145.8 177.4L150.7 175.9L155.6 174.5L160.5 173L165.4 171.5L170.2 170.1L175.1 168.6L180 167.2L184.9 165.7L189.8 164.3L194.6 162.8L199.5 161.3L204.4 159.9L209.3 158.4L214.2 157L219 155.5L223.9 154L228.8 152.6L233.7 151.1L238.6 149.7L243.4 148.2L248.3 146.7L253.2 145.3L258.1 143.8L263 142.4L267.8 140.9L272.7 139.5L277.6 138L282.5 136.5L287.4 135.1L292.2 133.6L297.1 132.2L302 130.7L306.9 129.2L311.8 127.8L316.6 126.3L321.5 124.9L326.4 123.4L331.3 121.9L336.2 120.5L341 119L345.9 117.6L350.8 116.1L355.7 114.7L360.6 113.2L365.4 111.7L370.3 110.3L375.2 108.8L380.1 107.4L385 105.9L389.8 104.4L394.7 103L399.6 101.5L404.5 100.1L409.4 98.6L414.2 97.1L419.1 95.7L424 94.2L428.9 92.8L433.8 91.3L438.6 89.8L443.5 88.4L448.4 86.9L453.3 85.5L458.2 84L463 82.6L467.9 81.1L472.8 79.6L477.7 78.2L482.6 76.7L487.4 75.3L492.3 73.8L497.2 72.3L502.1 70.9L507 69.4L511.8 68L516.7 66.5L521.6 65L526.5 63.6L531.4 62.1L536.2 60.7L541.1 59.2L546 57.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">rpm/rev (correct)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="222.4" y="40" style="fill:var(--muted)">rpm alone (2π too big)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Mean piston speed for the paper's 115 mm stroke. The solid line divides the revolution out of rpm and is a speed; the dashed line leaves the radian convention in and is 2π times too big. The usual design limit is our reference value, not the paper's.</figcaption></figure>
<!-- /fig:piston -->

## How we made the graphs

Both charts and every number in the article come from `scripts/blog-figures/methane-converted-diesel-torque-power-speed-consistency-check.mjs` in fibub's public code. It calls `convert` and `quick` from `src/lib/sci/eng-units.ts`, the parser and unit table behind the [[unit-converter]], so every point on both charts is produced by typing an expression into the same code the tool runs. No curve is hand-typed.

Where the inputs come from:

- Bore, stroke, displacement, compression ratio, rated power, the 800 to 2800 rpm sweep, the four peaks and the three percentage claims: all stated in the paper's text or Table I.
- The constant-torque ceilings on Figure 1 are **our construction**: they assume the torque curve never exceeds its stated peak, which is what "maximum torque" means.
- The 12 m/s mean-piston-speed line on Figure 2 is a customary design limit for small engines, **our reference value**, not something the paper states.
- Nothing is taken from the paper's figures, and none of its curves are reproduced.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/unit-converter.mjs` on every change. It pins the unit table and the expression parser against exact definitions and against the Python `pint` package:

- A list of 190 conversions, from `1 acre to m^2` to `1 Btu/(h*ft*°F) to W/(m*K)`, must match `pint` 0.26.2 to one part in 10¹²; `3 kN*m to lbf*ft` must give 2,212.686448.
- Temperatures must behave twice over: `100 °C to °F` is 212, absolute, while °F inside `1 Btu/(lb*°F) to J/(kg*K)` is a 5/9 K difference and gives 4,186.8.
- An impossible conversion such as `3 kN*m to lbf/ft` must throw a dimension error that names both dimensions, and `1 s^-1 to rpm` must give 60/2π, pinning the radian convention.

New with this article, in the same file:

- `0.7853981633974483*(100 mm)^2*115 mm to L` must give 0.9032078879, the paper's displacement.
- `11.03 kW to PS` must give 14.99662644, and `15 PS to kW` must give 11.032481250 exactly, pinning metric horsepower to 735.49875 W.
- `11.7 kW/(2000 rpm) to N*m` must give 55.86338503 and `11.7 kW/(49.6 N*m) to rpm` must give 2252.555848 — the article's two readings of the same inconsistency.
- `4*3.141592653589793*49.6 N*m/(0.903 L) to bar` must give 6.902458278 bar, the diesel's BMEP.
- `2*115 mm*(2000 rpm/rev) to m/s` must give 7.666666667 while `2*115 mm*2000 rpm to m/s` gives 2π times as much, so the radian convention in `rpm` is locked down and cannot drift.

## Check it yourself

On the [[unit-converter]] page, in the *Convert anything* card, clear the box *Quantity, then "to" and the unit you want* and type each line below. The big answer line is quoted to ten significant figures, as the page shows it.

1. `0.7853981633974483*(100 mm)^2*115 mm to L` → **0.9032078879 L**. Under it, *Dimension* reads **L³** with the name *volume*.
2. `11.03 kW to PS` → **14.99662644 PS**, and *Target unit* reads **metric horsepower**. Now try `15 PS to kW` → **11.03248125 kW**.
3. `49.6 N*m*1200 rpm to kW` → **6.232919825 kW**. That is the diesel's power at its torque peak.
4. `11.7 kW/(2000 rpm) to N*m` → **55.86338503 N·m**. Compare it with the paper's 49.6 N·m peak.
5. `11.7 kW/(49.6 N*m) to rpm` → **2252.555848 rpm**: the speed the stated peak torque would need to reach the stated peak power.
6. `4*3.141592653589793*62 N*m/(0.903 L) to bar` → **8.628072847 bar**, the converted engine's BMEP.
7. Finally type `2*115 mm*2000 rpm to m/s` and then `2*115 mm*(2000 rpm/rev) to m/s`. The first gives **48.17108736 m/s**, the second **7.666666667 m/s**. Only the second is a piston speed.

## What researchers can use it for

- **Close the loop on any rotating machine.** Any paper or datasheet printing torque, speed and power prints one number too many. One line in [[unit-converter]] says whether they agree, and which one is out.
- **Spot a converted rating.** Round numbers in the old unit hide inside odd numbers in the new one: 11.03 kW is 15 PS, 7.46 kW is 10 hp, 0.746 kW is 1 hp. Converting back often tells you what the nameplate actually said.
- **Normalise engine results to BMEP** before comparing engines of different sizes, and mean piston speed before comparing their mechanical duty.
- **Keep the radian convention straight.** Use `rpm` for anything multiplied by a torque, and `rpm/rev` for anything multiplied by a length. [[dimensional-analysis]] will tell you which group you are in.
- **Carry the uncertainty.** Peaks read off a figure are good to a few per cent at best; put those tolerances through [[uncertainty-calculator]] before calling a 12 % gap a mistake or a 1 % gap an agreement.

## The fine print

- We only have the paper's four peak values and its specification table. The measured curves are in its figures, which we have not digitised and do not reproduce.
- All four speeds are given in the paper as approximations ("approximately 2000 rpm"), so the inconsistency may be in the speed rather than in the torque or the power. It is still a 13 % approximation on a number used to support a 20 % claim.
- BMEP assumes a four-stroke cycle, which a compression-ignition engine of this type is; the paper does not state the cycle explicitly.
- The 12 m/s mean-piston-speed limit is a rule of thumb for small industrial engines, not a figure from the paper or a standard.
- We have not checked the combustion side at all. A compression ratio of 20:1 with stoichiometric methane would normally need to be lowered, and the paper's text as we read it does not say whether it was.
