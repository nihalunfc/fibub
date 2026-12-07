---
title: "Eggshell hydroxyapatite: its Ca/P ratios rule out the phases named"
summary: "A 2023 conference paper makes hydroxyapatite from eggshell and reports Ca/P ratios for four ageing times. We put its three reaction equations through fibub's equation balancer and check the ratios against the phases it names: the last two rows cannot be hydroxyapatite plus beta-TCP, and its printed product formula does not balance at all."
tools: [equation-balancer, molar-mass-calculator, solution-calculator, phase-fraction]
updated: 2026-12-07
sources:
  - "Odusote, J., Adeleke, A., Ikubanni, P., Omoniyi, P., Jen, T.-C., Odedele, G., Okolie, J. and Akinlabi, E. (2023), Synthesis and Characterization of Eggshell-derived Hydroxyapatite for Dental Implant Applications, E3S Web of Conferences 430: 01299, doi:10.1051/e3sconf/202343001299. Licence CC BY 4.0 (\"This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0\"), read verbatim on the publisher's own PDF, 2026-12-07. Values used here: eggshell calcined at 900 degrees C for 2 h, sieved below 250 micrometres; 0.6 M phosphoric acid added at 1 mL/min; target Ca/P 1.667; ageing times 0, 6, 16 and 24 h; Table 1 Ca/P ratios 1.9561, 1.8214, 1.6981 and 1.6815 with the phases HAp + CaO, HAp + CaO, HAp + beta-TCP and HAp + beta-TCP; stirring 2 h, drying 100 degrees C for 2 h, sintering 1200 degrees C for 2 h; reaction equations (1) to (3)."
  - "Standard atomic weights: IUPAC/CIAAW abridged values, as used throughout fibub's chemistry tools."
  - "Stoichiometric Ca/P ratios of hydroxyapatite (10/6) and beta-tricalcium phosphate (3/2) follow from their formulas; general textbook facts."
paper:
  title: "Synthesis and Characterization of Eggshell-derived Hydroxyapatite for Dental Implant Applications"
  authors: "Odusote J, Adeleke A, Ikubanni P, Omoniyi P, Jen T-C, Odedele G, Okolie J, Akinlabi E"
  journal: "E3S Web of Conferences"
  year: 2023
  doi: "10.1051/e3sconf/202343001299"
  url: "https://www.e3s-conferences.org/articles/e3sconf/abs/2023/67/e3sconf_icmpc2023_01299/e3sconf_icmpc2023_01299.html"
  licence: "CC BY 4.0"
  reviewed: true
---

Chicken eggshell is almost pure calcium carbonate, and turning it into **hydroxyapatite**, the mineral that makes up most of bone and tooth enamel, is one of the neatest pieces of waste chemistry there is: burn the shell to calcium oxide, slake it, and drip phosphoric acid into it until the calcium-to-phosphorus ratio reaches 1.667. A 2023 paper in *E3S Web of Conferences* does exactly that and reports the Ca/P ratio it measured after four different ageing times. Everything needed to check that work is printed in the paper's own text, so this article puts its three reaction equations and its four ratios through fibub's [[equation-balancer]]. For the molar masses behind every step, see the [[molar-mass-calculator]]; for the acid you would actually have to make up, the [[solution-calculator]].

## The paper in brief

The authors washed and dried chicken eggshell, calcined it at **900 °C** (for 2 h in the methods; the conclusion says 4 h, which is the paper's first internal disagreement), ground it below 250 µm, slaked the resulting calcium oxide in distilled water for 30 min, and then dripped **0.6 M phosphoric acid** in at **1 mL/min** until the calcium-to-phosphorus ratio reached **1.667**. The slurry was stirred for 2 h, left to age for 0, 6, 16 or 24 h, dried at 100 °C and sintered at 1200 °C.

They print three equations: calcium carbonate decomposing to the oxide, the oxide slaking to the hydroxide, and the hydroxide reacting with phosphoric acid to give hydroxyapatite and water. Their Table 1 gives the EDX calcium-to-phosphorus ratio and the phases read from the X-ray patterns:

| Ageing time | Ca/P reported | Phases named |
|---|---|---|
| 0 h | 1.9561 | hydroxyapatite + CaO |
| 6 h | 1.8214 | hydroxyapatite + CaO |
| 16 h | 1.6981 | hydroxyapatite + β-TCP |
| 24 h | 1.6815 | hydroxyapatite + β-TCP |

The conclusion is that longer ageing brings the ratio down towards 1.667 and that 24 h gives the best powder. That trend is real and the paper's own numbers support it. What the numbers do not support is the phase label on the last two rows.

## Checked with the tools

### The printed equations

Typed into the balancer exactly as the paper writes them, the first two come back at once and uniquely: `CaCO3 → CaO + CO2` and `CaO + H2O → Ca(OH)2`. The third, with hydroxyapatite written properly as Ca₁₀(PO₄)₆(OH)₂, gives

> **10Ca(OH)₂ + 6H₃PO₄ → Ca₁₀(PO₄)₆(OH)₂ + 18H₂O**

which is exactly the set of coefficients the paper prints, and the tool reports it as the unique smallest whole-number balance. So the paper's chemistry is right.

Its **typography** is not. The paper's equation (3) writes the product as **Ca₁₀(PO)₄(OH)₂**, with the subscripts of the phosphate group lost: four PO units instead of six PO₄ units. Typed in that form, the balancer refuses the equation outright — *"These formulas cannot be balanced: no set of amounts conserves every element"* — and the atom check shows why. The left side of the paper's own coefficients carries 10 Ca, 6 P, 44 O and 38 H; the printed product plus 18 waters carries 10 Ca, **4** P, **24** O and 38 H. Twenty oxygens and two phosphorus atoms vanish.

This is not a harmless slip for anyone reading the paper to repeat the work. Ca₁₀(PO)₄(OH)₂ has a molar mass of **622.686 g/mol** against hydroxyapatite's **1004.614 g/mol**, and a Ca/P ratio of **2.500** rather than 1.6667. A student who sized a batch from the printed formula would calculate a theoretical yield **62.0 %** of the true one — a factor of 1.613 out.

### The ratios against the phases

Here is the part that matters scientifically. Both phases the paper names in its last two rows have a **fixed** calcium-to-phosphorus ratio, straight from their formulas: hydroxyapatite is Ca₁₀(PO₄)₆(OH)₂, so 10/6 = **1.6667**, and β-tricalcium phosphate is Ca₃(PO₄)₂, so 3/2 = **1.500**. Any mixture of the two, in any proportion, must therefore have a Ca/P ratio somewhere **between 1.500 and 1.6667**. There is no third option: the ratio is linear in the mole fraction, and 1.6667 is the maximum.

The 16 h row reports **1.6981** and the 24 h row **1.6815**. Both are above the top of that window, by 0.0314 and 0.0148. A hydroxyapatite plus β-TCP powder cannot show either number.

<!-- fig:cap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The four measured Ca/P ratios fall from 1.9561 at no ageing to 1.6815 at 24 hours, but every one of them stays above 1.6667, the highest ratio a mixture of hydroxyapatite and beta-tricalcium phosphate can have." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Measured Ca/P against the phases the paper names</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Measured Ca/P against the phases the paper names</text><line x1="58" x2="546" y1="210.8" y2="210.8" style="stroke:var(--line)"/><text x="52" y="214.8" text-anchor="end" style="fill:var(--muted)">1.6</text><line x1="58" x2="546" y1="134.2" y2="134.2" style="stroke:var(--line)"/><text x="52" y="138.2" text-anchor="end" style="fill:var(--muted)">1.8</text><line x1="58" x2="546" y1="57.7" y2="57.7" style="stroke:var(--line)"/><text x="52" y="61.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="76.8" x2="76.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="76.8" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="189.4" x2="189.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="189.4" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="377.1" x2="377.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="377.1" y="289" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="527.2" x2="527.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="527.2" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Ageing time (hours)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Ca/P (molar)</text><line x1="58" x2="546" y1="249" y2="249" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="244" text-anchor="end" style="fill:var(--muted)">beta-TCP, Ca/P = 1.500</text><line x1="58" x2="546" y1="185.2" y2="185.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="180.2" text-anchor="end" style="fill:var(--muted)">hydroxyapatite, Ca/P = 1.6667</text><circle cx="76.8" cy="74.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="189.4" cy="126" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="377.1" cy="173.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="527.2" cy="179.6" r="4" style="fill:var(--c-blog);opacity:1"/><path d="M76.8 74.5L189.4 126L377.1 173.2L527.2 179.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 185.1L546 185.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Paper, Table 1</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">Target Ca/P 1.667</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper’s own Ca/P ratios (Table 1) against the stoichiometric ratios of the two phases it names. A mixture of hydroxyapatite and β-tricalcium phosphate can only sit between 1.500 and 1.6667; all four rows are above the top of that window.</figcaption></figure>
<!-- /fig:cap -->

The two earlier rows are safely explained: they are above 1.6667 and the paper says calcium oxide is still present, which is the one phase that can push the ratio up, because it carries calcium and no phosphorus. Reading the ratios that way turns them into a quantitative measurement the paper never makes. Per mole of hydroxyapatite (6 P, 10 Ca), the excess calcium needs

- **0 h:** 1.7366 mol CaO, which is **8.84 % by mass** of the powder — but **63.5 %** of the phase *moles*, because a mole of CaO is 18 times lighter than a mole of hydroxyapatite;
- **6 h:** 0.9284 mol CaO, **4.93 % by mass** (48.1 mol %).

Apply the same arithmetic to the last two rows and they come out at **1.04 %** and **0.49 % CaO by mass**. That is the natural reading: calcium oxide has not quite gone, it is down to about one part in a hundred, and at that level it is easy to lose in an X-ray pattern against a strong apatite pattern. The ratio trend, falling monotonically towards 1.667 from above, says the same thing.

<!-- fig:cao -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A hydroxyapatite plus calcium oxide mixture: how much CaO is needed to lift the Ca/P ratio above 1.6667, by mass and by mole fraction of the two phases. The four measured rows are marked on the mass curve." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Leftover CaO implied by the measured Ca/P</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Leftover CaO implied by the measured Ca/P</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="115.4" x2="115.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="115.4" y="289" text-anchor="middle" style="fill:var(--muted)">1.7</text><line x1="258.9" x2="258.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="258.9" y="289" text-anchor="middle" style="fill:var(--muted)">1.8</text><line x1="402.5" x2="402.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="402.5" y="289" text-anchor="middle" style="fill:var(--muted)">1.9</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Ca/P (molar)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">CaO in the powder (%)</text><path d="M67.6 272L70.4 271.9L73.3 271.7L76.2 271.6L79.1 271.4L81.9 271.3L84.8 271.1L87.7 271L90.5 270.8L93.4 270.7L96.3 270.5L99.1 270.4L102 270.2L104.9 270.1L107.8 269.9L110.6 269.8L113.5 269.6L116.4 269.5L119.2 269.4L122.1 269.2L125 269.1L127.9 268.9L130.7 268.8L133.6 268.6L136.5 268.5L139.3 268.3L142.2 268.2L145.1 268.1L147.9 267.9L150.8 267.8L153.7 267.6L156.6 267.5L159.4 267.3L162.3 267.2L165.2 267.1L168 266.9L170.9 266.8L173.8 266.6L176.7 266.5L179.5 266.3L182.4 266.2L185.3 266.1L188.1 265.9L191 265.8L193.9 265.6L196.7 265.5L199.6 265.4L202.5 265.2L205.4 265.1L208.2 264.9L211.1 264.8L214 264.7L216.8 264.5L219.7 264.4L222.6 264.3L225.5 264.1L228.3 264L231.2 263.8L234.1 263.7L236.9 263.6L239.8 263.4L242.7 263.3L245.5 263.1L248.4 263L251.3 262.9L254.2 262.7L257 262.6L259.9 262.5L262.8 262.3L265.6 262.2L268.5 262.1L271.4 261.9L274.3 261.8L277.1 261.7L280 261.5L282.9 261.4L285.7 261.2L288.6 261.1L291.5 261L294.3 260.8L297.2 260.7L300.1 260.6L303 260.4L305.8 260.3L308.7 260.2L311.6 260L314.4 259.9L317.3 259.8L320.2 259.6L323.1 259.5L325.9 259.4L328.8 259.2L331.7 259.1L334.5 259L337.4 258.8L340.3 258.7L343.1 258.6L346 258.5L348.9 258.3L351.8 258.2L354.6 258.1L357.5 257.9L360.4 257.8L363.2 257.7L366.1 257.5L369 257.4L371.9 257.3L374.7 257.2L377.6 257L380.5 256.9L383.3 256.8L386.2 256.6L389.1 256.5L391.9 256.4L394.8 256.3L397.7 256.1L400.6 256L403.4 255.9L406.3 255.7L409.2 255.6L412 255.5L414.9 255.4L417.8 255.2L420.7 255.1L423.5 255L426.4 254.8L429.3 254.7L432.1 254.6L435 254.5L437.9 254.3L440.7 254.2L443.6 254.1L446.5 254L449.4 253.8L452.2 253.7L455.1 253.6L458 253.5L460.8 253.3L463.7 253.2L466.6 253.1L469.5 253L472.3 252.8L475.2 252.7L478.1 252.6L480.9 252.5L483.8 252.3L486.7 252.2L489.5 252.1L492.4 252L495.3 251.9L498.2 251.7L501 251.6L503.9 251.5L506.8 251.4L509.6 251.2L512.5 251.1L515.4 251L518.3 250.9L521.1 250.8L524 250.6L526.9 250.5L529.7 250.4L532.6 250.3L535.5 250.1L538.3 250L541.2 249.9L544.1 249.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M67.6 272L70.4 269.4L73.3 266.8L76.2 264.3L79.1 261.8L81.9 259.4L84.8 257.1L87.7 254.8L90.5 252.6L93.4 250.4L96.3 248.2L99.1 246.1L102 244.1L104.9 242L107.8 240.1L110.6 238.1L113.5 236.2L116.4 234.4L119.2 232.6L122.1 230.8L125 229L127.9 227.3L130.7 225.6L133.6 224L136.5 222.4L139.3 220.8L142.2 219.2L145.1 217.7L147.9 216.2L150.8 214.7L153.7 213.2L156.6 211.8L159.4 210.4L162.3 209L165.2 207.7L168 206.3L170.9 205L173.8 203.7L176.7 202.5L179.5 201.2L182.4 200L185.3 198.8L188.1 197.6L191 196.4L193.9 195.3L196.7 194.2L199.6 193L202.5 191.9L205.4 190.9L208.2 189.8L211.1 188.7L214 187.7L216.8 186.7L219.7 185.7L222.6 184.7L225.5 183.7L228.3 182.8L231.2 181.8L234.1 180.9L236.9 180L239.8 179.1L242.7 178.2L245.5 177.3L248.4 176.4L251.3 175.6L254.2 174.7L257 173.9L259.9 173.1L262.8 172.2L265.6 171.4L268.5 170.7L271.4 169.9L274.3 169.1L277.1 168.3L280 167.6L282.9 166.8L285.7 166.1L288.6 165.4L291.5 164.7L294.3 164L297.2 163.3L300.1 162.6L303 161.9L305.8 161.2L308.7 160.6L311.6 159.9L314.4 159.3L317.3 158.6L320.2 158L323.1 157.4L325.9 156.7L328.8 156.1L331.7 155.5L334.5 154.9L337.4 154.3L340.3 153.7L343.1 153.2L346 152.6L348.9 152L351.8 151.5L354.6 150.9L357.5 150.4L360.4 149.8L363.2 149.3L366.1 148.8L369 148.2L371.9 147.7L374.7 147.2L377.6 146.7L380.5 146.2L383.3 145.7L386.2 145.2L389.1 144.7L391.9 144.2L394.8 143.7L397.7 143.3L400.6 142.8L403.4 142.3L406.3 141.9L409.2 141.4L412 141L414.9 140.5L417.8 140.1L420.7 139.7L423.5 139.2L426.4 138.8L429.3 138.4L432.1 138L435 137.5L437.9 137.1L440.7 136.7L443.6 136.3L446.5 135.9L449.4 135.5L452.2 135.1L455.1 134.7L458 134.3L460.8 134L463.7 133.6L466.6 133.2L469.5 132.8L472.3 132.5L475.2 132.1L478.1 131.7L480.9 131.4L483.8 131L486.7 130.7L489.5 130.3L492.4 130L495.3 129.6L498.2 129.3L501 128.9L503.9 128.6L506.8 128.3L509.6 127.9L512.5 127.6L515.4 127.3L518.3 127L521.1 126.7L524 126.3L526.9 126L529.7 125.7L532.6 125.4L535.5 125.1L538.3 124.8L541.2 124.5L544.1 124.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="483" cy="252.4" r="4" style="fill:var(--ink);opacity:1"/><circle cx="289.7" cy="261.1" r="4" style="fill:var(--ink);opacity:1"/><circle cx="112.7" cy="269.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="88.9" cy="270.9" r="4" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">by mass</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">by moles of phase</text><circle cx="287.8" cy="36" r="4" style="fill:var(--ink)"/><text x="298.8" y="40" style="fill:var(--muted)">the four rows</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. How much unreacted calcium oxide a hydroxyapatite powder must contain to show a given Ca/P ratio, worked out from the molar masses the Equation balancer reads off the formulas. The 16 h and 24 h rows need only about 1 % by mass, which is easy to miss in an X-ray pattern.</figcaption></figure>
<!-- /fig:cao -->

Adding β-TCP makes the problem worse, not better. If even 10 % of the phosphate sat in β-TCP, the phosphate phases on their own would average Ca/P 1.650, and the measured 1.6981 would then require **0.048 mol of CaO per mole of phosphorus** instead of 0.031 — more leftover oxide, not less. So β-TCP and the reported ratio pull in opposite directions.

| Check | Paper says | The tools give |
|---|---|---|
| Balance of equation (3) with Ca₁₀(PO₄)₆(OH)₂ | 10 : 6 : 1 : 18 | 10 : 6 : 1 : 18, unique |
| Balance of equation (3) as printed, Ca₁₀(PO)₄(OH)₂ | implied correct | impossible: 4 P and 24 O against 6 P and 44 O |
| Molar mass of the product as printed | – | 622.686 g/mol, 62.0 % of hydroxyapatite's 1004.614 |
| Highest Ca/P for HAp + β-TCP | rows at 1.6981, 1.6815 | 1.6667; both rows are above it |
| 0 h powder, Ca/P 1.9561 | "HAp + CaO" | 8.84 wt % CaO (63.5 mol % of the phases) |
| 16 h powder, Ca/P 1.6981 | "HAp + β-TCP" | 1.04 wt % CaO; no amount of β-TCP fits |
| Acid for 10 g of CaO at Ca/P 1.667 | 0.6 M at 1 mL/min | 0.10700 mol = 178.3 mL = 2 h 58 min of dripping |
| Hydroxyapatite from 10 g of CaO | not stated | 17.915 g (1.7915 g per g of CaO) |

The last two rows are the paper's own recipe turned into numbers a lab can use, and they are worth having: the paper never says how long the acid addition takes. At 1 mL/min, a 10 g batch of calcium oxide (which needs 17.85 g of eggshell calcium carbonate, since calcination loses 43.97 % of the mass as CO₂) takes **almost three hours of dripping** before the 2 h of stirring even begins.

## How we made the graphs

Both figures and every number in this article come from `scripts/blog-figures/eggshell-hydroxyapatite-ca-p-ratio-above-hap-maximum-equation-typo.mjs` in fibub's public code. It imports `parseEquation`, `balance`, `stoichiometry`, `parseFormula`, `byElement` and `molarMass` from `src/lib/sci/chem.ts` — the same module the [[equation-balancer]] page runs in your browser — so the balance, the atom counts, the molar masses and the yields are the tool's own output, not retyped.

The Ca/P ratios, the ageing times, the phase labels, the acid strength and the drip rate are the paper's. The 10 g batch size is **our assumption**, chosen because it makes the arithmetic easy to scale; nothing in the conclusions depends on it. The phase bookkeeping (mol CaO per mol of hydroxyapatite, and the conversion to weight per cent) is plain stoichiometry from the molar masses, written out in the script.

One small thing we hit: when the two reactants are supplied in exactly the balanced ratio, as here, the tool has to break a tie and names the **first** reactant as limiting. Nothing is wrong with the yield, but do not read that label as meaning the acid was in excess.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/equation-balancer.mjs`, which pins the balancer against hand-worked and SymPy-checked cases: the propane and glucose combustions, the permanganate and dichromate redox equations in both molecular and ionic form, charge conservation, the detection of equations that can be balanced in more than one way, and the limiting-reagent and percent-yield arithmetic.

New with this article, three checks taken straight from the audit above:

- `Ca(OH)2 + H3PO4 = Ca10(PO4)6(OH)2 + H2O` must balance uniquely to **10, 6, 1, 18**.
- The paper's printed product, `Ca10(PO)4(OH)2`, must make the same equation **unbalanceable**, and its molar mass must be **622.686 g/mol** against hydroxyapatite's **1004.614 g/mol**.
- Starting from **0.178326 mol of Ca(OH)₂ and 0.106996 mol of H₃PO₄** (10.00 g of CaO at Ca/P = 1.667), the reaction extent must be **0.0178326** and the hydroxyapatite must come to **17.9149 g**.

## Check it yourself

On the [[equation-balancer]]:

1. In the *Reaction* box type **Ca(OH)2 + H3PO4 -> Ca10(PO4)6(OH)2 + H2O**. It shows **10Ca(OH)₂ + 6H₃PO₄ → Ca₁₀(PO₄)₆(OH)₂ + 18H₂O** and the note that these are the smallest whole numbers. The atom check lists Ca 10 = 10, P 6 = 6, O 44 = 44, H 38 = 38, all ticked.
2. Now delete the **4** and the **6** from the phosphate so the product reads **Ca10(PO)4(OH)2**, exactly as the paper's equation (3) prints it. The page turns red: *"These formulas cannot be balanced"*.
3. Put the right formula back. In *Amounts: limiting reagent and yield*, set the Ca(OH)₂ row to **13.213** with the unit on **g** (that is 10.00 g of CaO once slaked) and the H₃PO₄ row to **10.485 g**. The line below reads that at most about **17.91 g** of Ca₁₀(PO₄)₆(OH)₂ can form.
4. Choose **Ca₁₀(PO₄)₆(OH)₂** under *Product you collected* and type a real harvest into *Actual yield (g)* — 15 g, say — to get the percent yield (83.7 %).
5. For the ratio argument, type **Ca10(PO4)6(OH)2** and then **Ca3(PO4)2** into the [[molar-mass-calculator]] and read the Ca and P counts off the composition table: 10 and 6 against 3 and 2, so 1.6667 and 1.5000 — the two ends of the only window a two-phase mixture can occupy.

## What researchers can use it for

- **Audit any phase label against a measured elemental ratio.** Every stoichiometric phase pins its own ratio exactly, so two named phases define a closed interval. A measured ratio outside it rules the pair out with no fitting and no assumptions, and it takes one subtraction.
- **Turn a leftover-reagent ratio into a weight per cent** before deciding whether a diffraction pattern should have caught it. One part in a hundred by mass can be tens of per cent by mole, and the mass figure is the one that matters for detection limits.
- **Type a published equation in exactly as printed.** A balancer that refuses an equation is a cheap proof-reader for lost subscripts, which survive peer review easily and change a theoretical yield by 60 %.
- **Size the acid addition before you start.** Molarity plus a drip rate plus the balanced ratio gives the hours at the bench; see the [[solution-calculator]] for making the stock up.
- **Report Ca/P with the phases it implies**, not just against the ideal 1.667, and use the [[phase-fraction]] tool when the mixture has more than two components.

## The fine print

- We checked the paper's **printed numbers**, not its samples. We have no access to the EDX spectra or the X-ray patterns, and the figures in the paper are images.
- EDX calcium-to-phosphorus ratios carry real uncertainty, often a few per cent relative. A 1 % relative error on 1.6981 is ±0.017, which is about the 24 h row's excess over 1.6667 but **not** the 16 h row's. The 0 h and 6 h rows are far outside any plausible measurement error.
- Our CaO weight percentages assume the only other phase is calcium oxide and that all phosphorus is in hydroxyapatite. Calcium hydroxide or calcium carbonate left over would give similar ratios at slightly different weights.
- The paper does not state the eggshell mass, the water volume or the total acid volume, so our 10 g batch is an illustration, not a reconstruction.
- The 2 h against 4 h calcination disagreement between the methods and the conclusion is in the paper; we cannot tell which is right.
