---
title: "Cutting a fume hood's exhaust by 22 % makes its containment test 28 % harder"
summary: "A fume hood study got containment at 320 instead of 410 m³/h. Working the SF6 tracer release through fibub's ventilation maths shows the fixed 0.65 ppm pass mark means the hood had to contain 28 % better, not just use 22 % less air."
tools: [fume-hood-ventilation, exposure-twa, gas-law-calculator, air-quality-calculator]
updated: 2026-11-30
sources:
  - "Liebsch, J. and Paschereit, C. O. (2021), Oscillating Wall Jets for Active Flow Control in a Laboratory Fume Hood-Experimental Investigations, Fluids 6(8): 279, doi:10.3390/fluids6080279. Licence CC BY 4.0 from the Crossref record (checked 2026-11-30); the MDPI page's own rights metadata says CC BY 3.0, and Crossref is authoritative. No correction or retraction in the Crossref record. Values used here: tracer gas 10 % +/- 1 % SF6 in nitrogen released at 4.5 L/min; pass marks of 0.65 ppm mean and 3.25 ppm peak (stated as five times the mean); lowest exhaust flow that still contained, 410 m3/h (baseline), 360 m3/h (improved nozzles) and 320 m3/h (fluidic oscillators), a 12 % and 22 % reduction; flow swept from 440 down to 310 m3/h in 10 m3/h steps; jet air flows 48, 14.1 and 6.8 m3/h; average face velocity in the sash plane about 0.2 m/s from smoke-wire visualisation, 0.25 m/s in the matching simulation."
  - "Molar mass of SF6 (146.048 g/mol) from fibub's periodic table (IUPAC standard atomic weights). Molar volume from the ideal gas law with the exact SI gas constant, 8.314462618 J/(mol K)."
  - "Face velocity bands, hood certification practice and the constant-volume / variable-volume distinction: general industrial ventilation practice (method only). No agency limit is built into the tool or quoted here; check the standard that applies where you work."
paper:
  title: "Oscillating Wall Jets for Active Flow Control in a Laboratory Fume Hood-Experimental Investigations"
  authors: "Liebsch J, Paschereit CO"
  journal: "Fluids"
  year: 2021
  doi: "10.3390/fluids6080279"
  url: "https://www.mdpi.com/2311-5521/6/8/279"
  licence: "CC BY 4.0"
  reviewed: true
---

A laboratory fume hood is one of the hungriest machines in a building. It throws conditioned room air out of the roof all day, and the air has to be heated or cooled again. So any trick that lets a hood keep the same containment on less air saves real money. A 2021 paper in *Fluids* tried one: thin oscillating air jets blown along the inside walls of a hood, which sweep the vortices that normally carry vapour back out at the sash. The authors report that containment held down to **320 m³/h** of exhaust instead of **410 m³/h**, a 22 % saving. What the paper does not say is that the pass mark for containment is an absolute concentration, so a smaller exhaust flow makes the test stricter. We worked the tracer gas release through the [[fume-hood-ventilation]] tool's maths and found the hood had to contain **28 % better**, not merely run on less air. Along the way the same sums recover the sash opening the paper never states, and the tool's ppm ↔ mg/m³ conversion lets anyone repeat the check; for the exposure side of the same problem see [[exposure-twa]], and for the gas-law step on its own, [[gas-law-calculator]].

## The paper in brief

The authors built a full-size laboratory fume hood on a test rig in a large flow-calming hall and fitted it with wall jets: narrow slots that blow a small amount of air along the inside surfaces. Three jet designs were compared against the hood as it came: the original nozzles, an improved nozzle set, and **fluidic oscillators**, which are small passive devices with no moving parts that make a steady supply of air flap back and forth on its own.

Containment was measured the standard way. A **tracer gas** is released inside the hood and a detector samples the air in the mannequin's breathing zone just outside the sash. The gas was sulphur hexafluoride (SF₆), supplied as a 10 % ± 1 % mixture in nitrogen at 4.5 L/min, and the detector was an infrared analyser. A test passes when the breathing-zone concentration stays under **0.65 ppm** on average, with peaks under **3.25 ppm** (the paper states the peak limit as five times the mean).

The experiment then swept the exhaust flow down from 440 m³/h in 10 m³/h steps and recorded the lowest flow that still passed:

- as built: **410 m³/h**
- improved nozzles: **360 m³/h** (12 % less)
- fluidic oscillators: **320 m³/h** (22 % less)

The jets themselves use air: 48 m³/h for the original nozzles, 14.1 m³/h for the improved set and 6.8 m³/h for the oscillators. The paper also reports an average face velocity in the sash plane of about 0.2 m/s from smoke-wire visualisation, with 0.25 m/s used as the base flow in the matching simulation.

The numbers above come from the paper's running text and figure captions. Every table in the article is an image, and the measured breathing-zone traces exist only inside the plots, so nothing below uses the paper's data points: it all follows from the stated release rate, pass marks and flows.

## Checked with the tools

### What 4.5 L/min of a 10 % mixture really releases

The release is a 10 % mixture, so the SF₆ itself goes in at **0.45 L/min**. The [[fume-hood-ventilation]] tool wants a source strength in mass per second, so the first job is the gas law. With fibub's periodic table giving SF₆ a molar mass of **146.048 g/mol**, and the molar volume at 20 °C and 101.325 kPa coming to **24.055 L/mol** (**our assumption** for the laboratory conditions, which the paper does not state), the release is

0.45 L/min ÷ 24.055 L/mol × 146.048 g/mol = 2.732 g/min = **45.54 mg/s**.

### The concentration the exhaust duct would carry

If all that SF₆ mixed evenly into the exhaust, the duct would carry a concentration of source strength divided by flow. The tool's `steady` function does exactly this, and at the baseline 410 m³/h (0.1139 m³/s) it gives **399.8 mg/m³**. Converting back with the tool's `mgToPpm` at the same molar volume gives **65.85 ppm**.

That number can also be had without any chemistry at all, because ppm by volume is just a volume ratio: 0.45 L/min of SF₆ into 6833 L/min of air is 65.85 parts per million. The two routes agree to every digit we print, which is a useful check of the tool's gas-law path: the molar mass and molar volume cancel out, so a slip in either would show up at once.

### The pass mark is absolute, so a lower flow is a harder test

The breathing-zone limit of 0.65 ppm does not move when the exhaust flow changes. The duct concentration does, as 1 ÷ flow. The ratio between them is the **containment factor** the hood must achieve: how many times smaller the breathing-zone concentration has to be than the fully mixed duct concentration.

<!-- fig:factor -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="The containment factor a hood must reach to keep the breathing zone under 0.65 ppm, against exhaust flow, for a 0.45 L/min SF6 release. It rises from 101 at 410 cubic metres per hour to 130 at 320." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How hard the containment test gets as the flow falls</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How hard the containment test gets as the flow falls</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="185.6" y2="185.6" style="stroke:var(--line)"/><text x="52" y="189.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="147.2" y2="147.2" style="stroke:var(--line)"/><text x="52" y="151.2" text-anchor="end" style="fill:var(--muted)">110</text><line x1="58" x2="546" y1="108.8" y2="108.8" style="stroke:var(--line)"/><text x="52" y="112.8" text-anchor="end" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="70.4" y2="70.4" style="stroke:var(--line)"/><text x="52" y="74.4" text-anchor="end" style="fill:var(--muted)">130</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">140</text><line x1="114.3" x2="114.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="114.3" y="241" text-anchor="middle" style="fill:var(--muted)">325</text><line x1="208.2" x2="208.2" y1="224" y2="228" style="stroke:var(--muted)"/><text x="208.2" y="241" text-anchor="middle" style="fill:var(--muted)">350</text><line x1="302" x2="302" y1="224" y2="228" style="stroke:var(--muted)"/><text x="302" y="241" text-anchor="middle" style="fill:var(--muted)">375</text><line x1="395.8" x2="395.8" y1="224" y2="228" style="stroke:var(--muted)"/><text x="395.8" y="241" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="489.7" x2="489.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="489.7" y="241" text-anchor="middle" style="fill:var(--muted)">425</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Exhaust flow (m³/h)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Containment factor needed</text><line x1="433.4" x2="433.4" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="437.4" y="44" text-anchor="start" style="fill:var(--muted)">410</text><line x1="245.7" x2="245.7" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="241.7" y="60" text-anchor="end" style="fill:var(--muted)">360</text><line x1="95.5" x2="95.5" y1="32" y2="224" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="91.5" y="76" text-anchor="end" style="fill:var(--muted)">320</text><path d="M58 55.1L61.8 56.7L65.5 58.4L69.3 60L73 61.6L76.8 63.2L80.5 64.8L84.3 66.4L88 68L91.8 69.6L95.5 71.1L99.3 72.7L103 74.2L106.8 75.8L110.6 77.3L114.3 78.8L118.1 80.3L121.8 81.8L125.6 83.3L129.3 84.8L133.1 86.2L136.8 87.7L140.6 89.2L144.3 90.6L148.1 92L151.8 93.5L155.6 94.9L159.4 96.3L163.1 97.7L166.9 99.1L170.6 100.5L174.4 101.8L178.1 103.2L181.9 104.6L185.6 105.9L189.4 107.3L193.1 108.6L196.9 109.9L200.6 111.2L204.4 112.6L208.2 113.9L211.9 115.2L215.7 116.5L219.4 117.7L223.2 119L226.9 120.3L230.7 121.5L234.4 122.8L238.2 124L241.9 125.3L245.7 126.5L249.4 127.8L253.2 129L257 130.2L260.7 131.4L264.5 132.6L268.2 133.8L272 135L275.7 136.2L279.5 137.3L283.2 138.5L287 139.7L290.7 140.8L294.5 142L298.2 143.1L302 144.2L305.8 145.4L309.5 146.5L313.3 147.6L317 148.7L320.8 149.8L324.5 150.9L328.3 152L332 153.1L335.8 154.2L339.5 155.3L343.3 156.4L347 157.4L350.8 158.5L354.6 159.6L358.3 160.6L362.1 161.7L365.8 162.7L369.6 163.7L373.3 164.8L377.1 165.8L380.8 166.8L384.6 167.8L388.3 168.8L392.1 169.8L395.8 170.8L399.6 171.8L403.4 172.8L407.1 173.8L410.9 174.8L414.6 175.8L418.4 176.7L422.1 177.7L425.9 178.6L429.6 179.6L433.4 180.6L437.1 181.5L440.9 182.4L444.6 183.4L448.4 184.3L452.2 185.2L455.9 186.2L459.7 187.1L463.4 188L467.2 188.9L470.9 189.8L474.7 190.7L478.4 191.6L482.2 192.5L485.9 193.4L489.7 194.3L493.4 195.2L497.2 196L501 196.9L504.7 197.8L508.5 198.7L512.2 199.5L516 200.4L519.7 201.2L523.5 202.1L527.2 202.9L531 203.8L534.7 204.6L538.5 205.4L542.2 206.3L546 207.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The containment factor a fume hood must reach for a fixed 0.65 ppm breathing-zone pass mark, worked out with the Fume hood ventilation tool's maths from the paper's 0.45 L/min SF₆ release. The three marked flows are the lowest that passed for the hood as built and with the two jet designs. Not the paper's measurements.</figcaption></figure>
<!-- /fig:factor -->

| Exhaust flow | Fully mixed duct concentration | Containment factor needed for 0.65 ppm |
|---|---|---|
| 410 m³/h (as built) | 65.85 ppm | 101 |
| 360 m³/h (improved nozzles) | 75.00 ppm | 115 |
| 320 m³/h (fluidic oscillators) | 84.38 ppm | 130 |

Going from 410 to 320 m³/h cuts the air by 22 %, but raises the containment factor the hood must reach from **101 to 130**, which is **28 % better containment**. The improved nozzles' 12 % flow saving is a 14 % tougher containment requirement. So the paper's headline understates what the jets achieved aerodynamically: the devices did not merely hold the line on less air, they held a stricter line on less air.

It is also worth noticing where the pass mark sits. At the baseline flow the mean limit of 0.65 ppm is almost exactly **1 % of the fully mixed duct concentration** (65.85 ppm ÷ 100 = 0.659 ppm). That is a tidy way to remember what a containment test asks for: under a hundredth of the gas may come back out at the sash.

### A tolerance nobody quotes, bigger than the first improvement

The tracer mixture is specified as 10 % ± 1 % SF₆. One percentage point on ten is a **10 % relative** uncertainty on the release rate, and the release rate scales the duct concentration one for one. So the containment factor of 101 at baseline carries a ± 10 % band, about 91 to 111, which is wider than the 14 % change the improved nozzles bought.

That sounds damaging, but it is not, and the reason matters: the mixture comes from one bottle used across all the tests, so the error is **systematic**. It shifts every containment factor in the same direction by the same fraction and cancels in the comparison between configurations. The comparison inside the study is safe. What carries the ± 10 % is any attempt to quote the absolute containment factor, or to compare it with a number from another laboratory. If you repeat this kind of test, record the certified assay of the bottle, not the nominal blend.

### Recovering the sash opening the paper never gives

The paper reports a face velocity of about 0.2 m/s in the sash plane but never states the sash width or working height. Flow equals opening area times face velocity, so the area follows: 0.1139 m³/s ÷ 0.2 m/s = **0.569 m²**. For a hood 1.2 m wide, that is a working sash height of **0.47 m**, which is the half-open position hoods are normally certified at. The recovery is consistent and it tells a reader what geometry the reported velocities belong to.

It also shows how unusual this hood is. The tool's sash table holds the flow fixed (a constant-volume hood) and recomputes the face velocity as the sash moves:

<!-- fig:sash -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Face velocity against working sash height for a constant-volume hood at 410, 360 and 320 cubic metres per hour, with the usual 0.3 to 0.5 metres per second band marked. At a half-open 0.5 metre sash all three are near 0.15 to 0.19 metres per second." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Face velocity against sash height, flow held constant</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Face velocity against sash height, flow held constant</text><line x1="58" x2="546" y1="231.8" y2="231.8" style="stroke:var(--line)"/><text x="52" y="235.8" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="191.4" y2="191.4" style="stroke:var(--line)"/><text x="52" y="195.4" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="166.4" x2="166.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="166.4" y="269" text-anchor="middle" style="fill:var(--muted)">0.4</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">0.6</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">0.8</text><line x1="491.8" x2="491.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="491.8" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Working sash height (m), hood 1.2 m wide</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Face velocity (m/s)</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="146" text-anchor="end" style="fill:var(--muted)">0.3 m/s</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="65.2" text-anchor="end" style="fill:var(--muted)">0.5 m/s</text><path d="M58 80.5L66.1 93.9L74.3 105.5L82.4 115.7L90.5 124.7L98.7 132.8L106.8 140L114.9 146.5L123.1 152.4L131.2 157.7L139.3 162.6L147.5 167.2L155.6 171.3L163.7 175.1L171.9 178.7L180 182L188.1 185.1L196.3 187.9L204.4 190.6L212.5 193.1L220.7 195.5L228.8 197.7L236.9 199.8L245.1 201.9L253.2 203.7L261.3 205.5L269.5 207.2L277.6 208.8L285.7 210.3L293.9 211.8L302 213.2L310.1 214.5L318.3 215.8L326.4 217L334.5 218.2L342.7 219.3L350.8 220.4L358.9 221.4L367.1 222.4L375.2 223.4L383.3 224.3L391.5 225.1L399.6 226L407.7 226.8L415.9 227.6L424 228.4L432.1 229.1L440.3 229.8L448.4 230.5L456.5 231.2L464.7 231.8L472.8 232.5L480.9 233.1L489.1 233.7L497.2 234.2L505.3 234.8L513.5 235.3L521.6 235.8L529.7 236.4L537.9 236.9L546 237.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 103.9L66.1 115.6L74.3 125.8L82.4 134.8L90.5 142.7L98.7 149.8L106.8 156.1L114.9 161.8L123.1 167L131.2 171.7L139.3 176L147.5 180L155.6 183.6L163.7 187L171.9 190.1L180 193L188.1 195.7L196.3 198.2L204.4 200.6L212.5 202.8L220.7 204.9L228.8 206.8L236.9 208.7L245.1 210.4L253.2 212.1L261.3 213.7L269.5 215.2L277.6 216.6L285.7 217.9L293.9 219.2L302 220.4L310.1 221.6L318.3 222.7L326.4 223.8L334.5 224.8L342.7 225.8L350.8 226.7L358.9 227.6L367.1 228.5L375.2 229.3L383.3 230.1L391.5 230.9L399.6 231.6L407.7 232.4L415.9 233.1L424 233.7L432.1 234.4L440.3 235L448.4 235.6L456.5 236.2L464.7 236.8L472.8 237.3L480.9 237.9L489.1 238.3L497.2 238.9L505.3 239.4L513.5 239.8L521.6 240.3L529.7 240.7L537.9 241.2L546 241.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 122.6L66.1 133L74.3 142.1L82.4 150.1L90.5 157.1L98.7 163.4L106.8 169L114.9 174.1L123.1 178.7L131.2 182.9L139.3 186.7L147.5 190.2L155.6 193.5L163.7 196.5L171.9 199.2L180 201.8L188.1 204.2L196.3 206.4L204.4 208.5L212.5 210.5L220.7 212.4L228.8 214.1L236.9 215.7L245.1 217.3L253.2 218.8L261.3 220.2L269.5 221.5L277.6 222.8L285.7 223.9L293.9 225.1L302 226.1L310.1 227.2L318.3 228.2L326.4 229.1L334.5 230.1L342.7 230.9L350.8 231.8L358.9 232.6L367.1 233.3L375.2 234.1L383.3 234.8L391.5 235.5L399.6 236.2L407.7 236.8L415.9 237.4L424 238L432.1 238.6L440.3 239.2L448.4 239.7L456.5 240.2L464.7 240.7L472.8 241.2L480.9 241.7L489.1 242.1L497.2 242.6L505.3 243L513.5 243.4L521.6 243.8L529.7 244.2L537.9 244.6L546 245" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">410 m³/h</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">360 m³/h</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">320 m³/h</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Face velocity at the sash for a constant-volume hood 1.2 m wide (our assumption) at the paper's three operating flows, from the tool's sash table. The dashed lines mark the 0.3 to 0.5 m/s band hoods are usually asked for.</figcaption></figure>
<!-- /fig:sash -->

At the half-open 0.5 m sash on a 1.2 m hood, the three operating flows give face velocities of **0.190, 0.167 and 0.148 m/s**. Those are far below the 0.3 to 0.5 m/s band hoods are usually asked for. That is the whole point of active flow control: containment is being bought by managing the vortices at the sash rather than by brute inflow, and the usual face-velocity rule of thumb stops being a useful proxy for safety. It is also a warning. If a hood like this is checked only with an anemometer, it will fail a face-velocity test while passing a tracer test, and only one of those measures what the user breathes.

### What the jet air costs

The jets need their own air: 48, 14.1 and 6.8 m³/h, which is 11.7 %, 3.9 % and 2.1 % of their exhaust flows. If that air is drawn from the room, it leaves through the hood anyway and the room's total extract is unchanged, so the saving stands. If it is supplied from outside the room, it has to be added to the conditioned air bill. Even on the harshest reading, the oscillators' 6.8 m³/h takes the 22 % saving down to about **20 %**, while the original nozzles' 48 m³/h would eat most of their advantage. The paper's choice of the oscillators is the right one on this arithmetic, and it is worth saying out loud, because a flow-control device that needs a tenth of the exhaust flow to work is not saving anything.

| Check | From the paper | What the tool gives |
|---|---|---|
| SF₆ release | 4.5 L/min of a 10 % mixture | 0.45 L/min, 45.54 mg/s |
| Duct concentration at 410 m³/h | not stated | 399.8 mg/m³ = 65.85 ppm |
| Containment factor at baseline | not stated | 101 (and 0.65 ppm is 1.0 % of the duct level) |
| Flow saving, oscillators | 22 % | confirmed; 20 % if the jet air is extra |
| Containment improvement | not stated | 28 % |
| Sash opening | not stated | 0.569 m² (0.47 m on a 1.2 m hood) |
| Face velocity at a 0.5 m sash | about 0.2 m/s reported | 0.190 m/s at 410, 0.148 m/s at 320 m³/h |

## How we made the graphs

Both charts and every number in this article come from `scripts/blog-figures/fume-hood-exhaust-cut-makes-sf6-containment-test-harder.mjs` in fibub's public code. It calls `molarVolume`, `ppmToMg`, `mgToPpm`, `steady`, `hoodFlow` and `sashTable` from `src/lib/sci/fumehood.ts`, the maths behind the [[fume-hood-ventilation]] tool, and `parseFormula` with `molarMass` from `src/lib/sci/chem.ts`, the periodic-table code the same tool uses to turn "SF6" into a molar mass.

Inputs taken from the paper's text: the 4.5 L/min release of a 10 % ± 1 % SF₆ mixture, the 0.65 ppm and 3.25 ppm pass marks, the 440 to 310 m³/h sweep, the three minimum flows, the three jet flows and the 0.2 m/s face velocity. **Our assumptions**, stated because the paper does not give them: laboratory air at 20 °C and 101.325 kPa for the molar volume; a hood 1.2 m wide for the sash table; perfect mixing in the exhaust duct (a mixing factor K of 1), which is the right model for a duct and the best case for the hood. Nothing here is a fit to the paper's measured traces, which are only available as plots.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/fume-hood-ventilation.mjs` on every change to fibub, and that file pins the ventilation maths against independent calculations:

- The traverse statistics (mean, sample standard deviation, per-point percentage deviation from the mean) match a NumPy calculation of the same fifteen readings to 10⁻⁹, and a reading exactly on the tolerance is not flagged.
- The well-mixed room model is checked against SciPy's `solve_ivp` (DOP853, relative tolerance 10⁻¹¹) in four cases, including the time a concentration takes to cross a target, found in SciPy by event detection: agreement to 10⁻⁷ relative on the curve and 10⁻⁶ on the time.
- The molar volume matches `scipy.constants.R` (24.4654 L/mol at 25 °C and 101.325 kPa), and 1 ppm of acetone is 2.374 mg/m³ at those conditions.

New with this article, in the same file:

- SF₆ parsed from the formula must come out at **146.048 g/mol**, and the molar volume at 20 °C and 101.325 kPa at **24.0551 L/mol**.
- A release of 0.45 L/min of SF₆ into 410 m³/h must give **399.82 mg/m³** and **65.8537 ppm**, and the volumetric shortcut (0.45 ÷ 6833.3 L/min) must give the same ppm to 10⁻⁹, so the gas-law path and the volume-ratio path can never drift apart.
- The containment factors at 410, 360 and 320 m³/h must be **101.3, 115.4 and 129.8**, and the sash area recovered from 0.2 m/s at 410 m³/h must be **0.5694 m²**.
- The constant-volume sash table on a 1.2 m hood must give **0.1898, 0.1667 and 0.1481 m/s** at a 0.5 m sash for the three flows.

## Check it yourself

On the [[fume-hood-ventilation]] page, all with the real fields:

1. In **2. Hood exhaust flow**, leave *Length unit* on **m**, set *Opening width* to **1.2**, *Sash height (working)* to **0.4745**, *Full-open sash height* to **0.9** and type **0.2** into *Face velocity (m/s)*. The flow reads about **410 m³/h** (0.114 m³/s). This is the sash opening recovered above.
2. Read the CAV/VAV table under it. At the full-open 0.9 m sash the constant-volume face velocity falls to about **0.11 m/s**; the VAV row shows the flow a variable-volume hood would need to hold 0.2 m/s there, about **780 m³/h**.
3. In **4. Substance and ppm ↔ mg/m³**, type **SF6** into *Formula or molar mass (g/mol)*, set *Air temperature (°C)* to **20**, leave *Air pressure (kPa)* at **101.325**, type **65.854** into *Convert* and leave *from* on **ppm**. It shows about **399.8 mg/m³**, and tells you the molar mass it used, **146.048 g/mol**.
4. In **3. Room air changes**, set *Room exhaust flow* to **410** with *Flow unit* **m³/h**, and set *Mixing factor K* to **1**. (The room size does not affect the next step; only the flow and K do.)
5. In **5. Steady state from a constant source**, set *Rate unit* to **mg/s** and *Evaporation or release rate* to **45.54**. The steady level reads about **399.8 mg/m³**, matching step 3 from the other direction: that is the duct concentration, 65.85 ppm, and the 0.65 ppm pass mark is a hundredth of it.
6. Change *Room exhaust flow* to **320** and watch the steady level climb to about **512 mg/m³** (84.4 ppm). The pass mark has not moved, so the hood now needs a containment factor of 130 instead of 101.

## What researchers can use it for

- **Comparing containment results between flows or laboratories.** Divide the fully mixed duct concentration by the pass mark before comparing anything. A hood that passes at a lower flow has done more work, and the [[fume-hood-ventilation]] tool's steady-state card gives the duct concentration in one step.
- **Turning a tracer specification into a source strength.** Any tracer or spill calculation starts with a mass per second. The tool's ppm ↔ mg/m³ card does the gas law with a formula rather than a looked-up table, so SF₆, acetone or toluene all take the same two fields.
- **Auditing a face velocity report.** Flow, opening area and face velocity over-determine each other. Given any two, the tool gives the third, which catches a mislabelled sash height or a flow quoted in the wrong unit, and recovers geometry that a paper leaves out.
- **Planning a purge.** The time-dependent card gives how long a room takes to come down from a spill concentration to a target for a given flow and mixing factor, which is the number a laboratory manager actually needs after an incident. Pair it with [[exposure-twa]] to see what the time-weighted average over a shift would be.
- **Teaching why face velocity is not safety.** This hood contains at 0.15 m/s. Showing a class the sash table beside the containment factor makes the difference between an inflow measurement and a breathing-zone measurement concrete.

## The fine print

This article recomputes numbers from the paper's own stated values; it does not reproduce the paper's measurements, and no table or figure from the paper is copied. The breathing-zone traces that decide each pass or fail are published only as plots, so we cannot and do not check them. The containment factors above assume the exhaust duct is perfectly mixed, which is the best case for the hood; real duct sampling sees a profile.

The fibub tool contains **no** limits from any agency or standard: every band, tolerance and target is typed in by the user, and the 0.65 ppm and 3.25 ppm figures here are the ones the paper states for its own tests. Hood certification is a job for a qualified tester working to the standard that applies where you are. This article is for study and planning.

The paper is open access under CC BY 4.0, taken from its Crossref record on 2026-11-30, which carries no correction or retraction. The MDPI page's own rights metadata says CC BY 3.0, which is a known error in MDPI's metadata, so we used Crossref.
