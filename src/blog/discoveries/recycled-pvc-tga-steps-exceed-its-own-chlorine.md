---
title: "Recycled PVC window profile: the first TGA step loses more than its chlorine"
summary: "A 2025 study of recycled PVC prints three mass-loss steps, a residue and a composition that all add up perfectly. One stoichiometric ceiling shows the first step cannot be dehydrochlorination alone."
tools: [dsc-tga-analyser, molar-mass-calculator, equation-balancer]
updated: 2026-12-08
sources:
  - "Values used here, all stated in the paper's own text: glass transition 83.4 degC; TGA step 1 peak 308.7 degC losing 68.0 %, step 2 (calcium carbonate) peak 693.37 degC losing 3.0 %, step 3 (cracking of dehydrochlorinated PVC) losing 12.6 %; char residue 16.4 %; PVC 80.6 %, mineral residue 19.4 %, calcium carbonate 6.8 %. The DSC and TGA curves themselves are published only as figures, so the trace in Figure 2 is our reconstruction, not the paper's data."
  - "Licence and the absence of any retraction or correction notice taken from the Crossref record for 10.1051/e3sconf/202560100104 (licence https://creativecommons.org/licenses/by/4.0/, no update-to field), checked 2026-12-08; the PDF's own first page carries the same CC BY 4.0 sentence."
  - "Molar masses from the IUPAC/CIAAW standard atomic weights built into fibub's chemistry library: vinyl chloride repeat unit C2H3Cl 62.496, HCl 36.458, CaCO3 100.086, CO2 44.009 g/mol."
  - "The peak temperature of the third step, and the width of every step in the reconstruction, are our assumptions: the paper states neither."
paper:
  title: "Recycled PVC for energy-efficient window profiles: A comprehensive study of thermal and chemical properties"
  authors: "Ait Khouya O, Sebbar EH, Elfarissi L, Laaroussi N"
  journal: "E3S Web of Conferences"
  year: 2025
  doi: "10.1051/e3sconf/202560100104"
  url: "https://doi.org/10.1051/e3sconf/202560100104"
  licence: "CC BY 4.0"
  reviewed: true
---

Window frames are one of the few places where a recycled plastic is asked to last thirty years outdoors, so a thermal profile of recycled PVC is a useful thing to publish. A 2025 paper in *E3S Web of Conferences* does exactly that: it heats a recycled window-profile compound, reports three mass-loss steps with their temperatures, a residue, a glass transition, and a composition of 80.6 % polymer and 19.4 % mineral. Every one of those numbers adds up — and that is what makes the one thing that does not add up worth reporting. The [[dsc-tga-analyser]] does this kind of accounting from an exported scan, entirely in your browser; the molar masses behind it come from the [[molar-mass-calculator]], and the decomposition reactions can be checked with the [[equation-balancer]].

## The paper in brief

The authors take recycled PVC intended for window profiles and run differential scanning calorimetry (DSC), thermogravimetric analysis (TGA), infrared spectroscopy, and chemical tests for phthalate plasticisers and heavy metals. The headline results are that the material is thermally and chemically fit for the job: a **glass transition at 83.4 °C**, inside the 80 to 90 °C range quoted for unplasticised PVC; all ten phthalates below a limit of quantification of 1 mg/kg; and lead, mercury, chromium and cadmium far under the RoHS limits.

The thermal part of the paper is the part a reader can check. TGA heats a small sample and weighs it continuously, so each chemical change shows up as a step down in mass. The paper reports:

- **step 1**, peaking at **308.7 °C** and losing **68.0 %**, called dehydrochlorination — the polymer throwing off hydrogen chloride;
- **step 2**, peaking at **693.37 °C** and losing **3.0 %**, attributed to calcium carbonate filler;
- **step 3**, losing **12.6 %**, called the cracking of the dehydrochlorinated polymer (no temperature given);
- a **char residue of 16.4 %**.

Alongside these it states a composition: **80.6 % PVC**, **19.4 % mineral residue**, of which **6.8 % calcium carbonate**.

## Checked with the tools

The curves are published as figures, so we do not have the trace. What we do have is six numbers that are supposed to describe one sample, and six numbers describing one sample can be checked against each other. We did that with the maths behind the DSC TGA analyser and the molar mass calculator, and we rebuilt the curve those six numbers imply so the tool's own step finder could read it back.

**First, everything that passes.** It is worth going through the checks that work, because they are what turn the remaining mismatch into evidence rather than nit-picking.

1. The three steps and the residue add to **exactly 100.00 %**. Nothing is missing or double-counted.
2. Steps 1 and 3, the two organic steps, add to **80.6 %** — precisely the stated PVC content. So the paper is treating all of the polymer as leaving in those two steps.
3. The residue should then be the mineral content less the carbon dioxide driven off the carbonate: 19.4 − 3.0 = **16.4 %**, exactly the printed residue.
4. Calcite is **43.971 %** carbon dioxide by mass, so a 3.0 % loss comes from 3.0 ÷ 0.43971 = **6.823 %** calcium carbonate. The paper says **6.8 %**. That number was clearly worked out this way, and it is right.

Four independent closures. The table can be trusted as arithmetic.

**Then the ceiling.** One vinyl chloride unit, C₂H₃Cl, has a molar mass of 62.496 g/mol, of which HCl is 36.458 — **58.337 %**. That is the most mass PVC can ever lose as hydrogen chloride, and it is a hard limit, because there is only one chlorine per repeat unit. With the paper's own 80.6 % PVC content, the whole sample can therefore lose at most

> 0.806 × 58.337 % = **47.0 %** as HCl.

Step 1 is **68.0 %**. It exceeds the ceiling by **21.0 percentage points**, a factor of **1.446**. Put the other way: for a 68.0 % step to be hydrogen chloride alone, the sample would have to be **116.57 % PVC**.

<!-- fig:ceiling -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A straight line giving the maximum hydrogen chloride loss for each PVC content. The paper point at 80.6 per cent PVC and 68 per cent loss lies well above the line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much HCl a PVC content can give</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much HCl a PVC content can give</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">70</text><line x1="92.9" x2="92.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="92.9" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="232.3" x2="232.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="232.3" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="371.7" x2="371.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="371.7" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="511.1" x2="511.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="511.1" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">PVC in the sample (weight %)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mass loss as HCl (% of sample)</text><line x1="58" x2="546" y1="84.5" y2="84.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="79.5" text-anchor="end" style="fill:var(--muted)">step 1 = 68.0 %</text><line x1="236.5" x2="236.5" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="232.5" y="62" text-anchor="end" style="fill:var(--muted)">80.6 % PVC</text><line x1="487.2" x2="487.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="491.2" y="78" text-anchor="start" style="fill:var(--muted)">116.6 % needed</text><path d="M58 261.7L92.9 247.3L127.7 232.9L162.6 218.5L197.4 204.2L232.3 189.8L267.1 175.4L302 161L336.9 146.6L371.7 132.2L406.6 117.8L441.4 103.4L476.3 89L511.1 74.6L546 60.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="236.5" cy="84.5" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">All the chlorine, as HCl</text><circle cx="261.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="272.8" y="40" style="fill:var(--muted)">The paper’s step 1</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The straight line is all the chlorine in the polymer leaving as HCl, 58.34 % of the PVC mass. At the paper’s own 80.6 % PVC the ceiling is 47.0 %, so its 68.0 % first step sits above it; 68.0 % of HCl would need 116.6 % PVC.</figcaption></figure>
<!-- /fig:ceiling -->

**And the accounting closes on the other side too.** Full dehydrochlorination of 80.6 % PVC leaves a hydrocarbon backbone, (CH)ₙ, weighing 80.6 − 47.0 = **33.58 %** of the original sample. Step 3, the step the paper calls the cracking of that backbone, is only **12.6 %**. The gap is 33.58 − 12.6 = **20.98 percentage points** — the same 21 points, to two decimals, that step 1 is over its ceiling. And the residue leaves no room for the difference to be sitting there as char: 16.4 % is exactly the mineral content minus the carbon dioxide, so by the paper's own numbers **no carbon survives to 900 °C at all**.

So the six numbers are not inconsistent. They are consistent with a different reading of step 1 from the one the label gives:

| Quantity | The paper's labels | What the numbers require |
|---|---|---|
| Step 1, 68.0 % | dehydrochlorination | 47.0 % HCl **plus 21.0 % hydrocarbon** |
| Step 1 composition | all HCl | 69.2 % HCl, 30.8 % organic volatiles |
| Step 3, 12.6 % | cracking of the whole backbone | 12.6 of the 33.6 % backbone, the rest already gone |
| Residue, 16.4 % | char | mineral ash, **no carbon** |

None of this is surprising chemistry — benzene and other aromatics are well known to come off PVC together with HCl in the first stage, which is why real first-step losses run above the chlorine content. What is worth saying is that the paper's own numbers measure how much: **31 % of the first step is not hydrogen chloride**, and the word "char" does not fit a residue that its own mass balance makes carbon-free.

One more thing the composition hides: of the 19.4 % mineral, only 6.8 % is carbonate. The other **12.58 %** is filler that loses no mass up to 900 °C — titanium dioxide, a silicate, or a stabiliser residue. A TGA alone cannot name it, but it can say how much of it there is, and it is nearly twice the carbonate.

**Reading the curve back with the tool.** To check that the tool recovers what we put in, we built the mass curve those three steps imply — smooth logistic steps at 308.7, 450 (**our assumption**, the paper gives no temperature) and 693.37 °C — and ran the analyser's step finder over it.

<!-- fig:tga -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="A reconstructed thermogravimetric curve falling from 100 per cent to 16.4 per cent in three steps, near 309, 450 and 693 degrees Celsius." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Recycled PVC: the mass curve the paper’s three steps imply</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Recycled PVC: the mass curve the paper’s three steps imply</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.1" y2="201.1" style="stroke:var(--line)"/><text x="52" y="205.1" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="148.3" y2="148.3" style="stroke:var(--line)"/><text x="52" y="152.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="95.4" y2="95.4" style="stroke:var(--line)"/><text x="52" y="99.4" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="42.6" y2="42.6" style="stroke:var(--line)"/><text x="52" y="46.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="153.4" x2="153.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="153.4" y="271" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="265.5" x2="265.5" y1="254" y2="258" style="stroke:var(--muted)"/><text x="265.5" y="271" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="377.7" x2="377.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="377.7" y="271" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="489.9" x2="489.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="489.9" y="271" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Temperature (°C)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mass remaining (%)</text><line x1="58" x2="546" y1="219.3" y2="219.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="214.3" text-anchor="end" style="fill:var(--muted)">residue 16.4 %</text><line x1="214.5" x2="214.5" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="218.5" y="44" text-anchor="start" style="fill:var(--muted)">68.0 %</text><line x1="293.6" x2="293.6" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="297.6" y="60" text-anchor="start" style="fill:var(--muted)">12.6 %</text><line x1="429.9" x2="429.9" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="433.9" y="76" text-anchor="start" style="fill:var(--muted)">3.0 %</text><path d="M58 42.6L59.7 42.6L61.4 42.6L63 42.6L64.7 42.6L66.4 42.6L68.1 42.6L69.8 42.6L71.5 42.6L73.1 42.6L74.8 42.6L76.5 42.6L78.2 42.6L79.9 42.6L81.6 42.6L83.2 42.6L84.9 42.6L86.6 42.6L88.3 42.6L90 42.6L91.7 42.6L93.3 42.6L95 42.6L96.7 42.6L98.4 42.6L100.1 42.6L101.8 42.6L103.4 42.6L105.1 42.6L106.8 42.6L108.5 42.6L110.2 42.6L111.8 42.6L113.5 42.6L115.2 42.6L116.9 42.6L118.6 42.6L120.3 42.6L121.9 42.6L123.6 42.6L125.3 42.6L127 42.6L128.7 42.6L130.4 42.6L132 42.6L133.7 42.6L135.4 42.6L137.1 42.6L138.8 42.6L140.5 42.6L142.1 42.6L143.8 42.6L145.5 42.6L147.2 42.6L148.9 42.6L150.6 42.6L152.2 42.6L153.9 42.6L155.6 42.6L157.3 42.6L159 42.6L160.6 42.6L162.3 42.6L164 42.6L165.7 42.6L167.4 42.6L169.1 42.6L170.7 42.6L172.4 42.6L174.1 42.6L175.8 42.6L177.5 42.7L179.2 42.7L180.8 42.8L182.5 42.8L184.2 42.9L185.9 43.1L187.6 43.3L189.3 43.6L190.9 44L192.6 44.5L194.3 45.2L196 46.3L197.7 47.7L199.4 49.6L201 52.2L202.7 55.7L204.4 60.2L206.1 66.1L207.8 73.4L209.4 82.2L211.1 92.4L212.8 103.8L214.5 115.7L216.2 127.5L217.9 138.6L219.5 148.6L221.2 157.1L222.9 164.1L224.6 169.7L226.3 174L228 177.3L229.6 179.7L231.3 181.6L233 182.9L234.7 183.9L236.4 184.6L238.1 185.1L239.7 185.4L241.4 185.7L243.1 185.9L244.8 186.1L246.5 186.2L248.2 186.2L249.8 186.3L251.5 186.4L253.2 186.4L254.9 186.5L256.6 186.5L258.2 186.6L259.9 186.7L261.6 186.8L263.3 186.9L265 187L266.7 187.2L268.3 187.4L270 187.6L271.7 187.9L273.4 188.2L275.1 188.6L276.8 189.1L278.4 189.7L280.1 190.4L281.8 191.2L283.5 192.1L285.2 193.1L286.9 194.3L288.5 195.5L290.2 196.9L291.9 198.2L293.6 199.7L295.3 201.1L297 202.5L298.6 203.8L300.3 205L302 206.2L303.7 207.2L305.4 208.1L307 208.9L308.7 209.6L310.4 210.2L312.1 210.7L313.8 211.1L315.5 211.4L317.1 211.7L318.8 212L320.5 212.1L322.2 212.3L323.9 212.4L325.6 212.5L327.2 212.6L328.9 212.7L330.6 212.7L332.3 212.8L334 212.8L335.7 212.9L337.3 212.9L339 212.9L340.7 212.9L342.4 212.9L344.1 212.9L345.8 212.9L347.4 213L349.1 213L350.8 213L352.5 213L354.2 213L355.8 213L357.5 213L359.2 213L360.9 213L362.6 213L364.3 213L365.9 213L367.6 213L369.3 213L371 213L372.7 213L374.4 213L376 213L377.7 213L379.4 213L381.1 213L382.8 213L384.5 213L386.1 213L387.8 213L389.5 213L391.2 213L392.9 213L394.6 213L396.2 213L397.9 213L399.6 213L401.3 213L403 213L404.6 213L406.3 213L408 213L409.7 213L411.4 213L413.1 213L414.7 213L416.4 213.1L418.1 213.2L419.8 213.3L421.5 213.4L423.2 213.7L424.8 214.1L426.5 214.6L428.2 215.3L429.9 216.1L431.6 216.8L433.3 217.5L434.9 218.1L436.6 218.5L438.3 218.8L440 219L441.7 219.1L443.4 219.2L445 219.3L446.7 219.3L448.4 219.3L450.1 219.3L451.8 219.3L453.4 219.3L455.1 219.3L456.8 219.3L458.5 219.3L460.2 219.3L461.9 219.3L463.5 219.3L465.2 219.3L466.9 219.3L468.6 219.3L470.3 219.3L472 219.3L473.6 219.3L475.3 219.3L477 219.3L478.7 219.3L480.4 219.3L482.1 219.3L483.7 219.3L485.4 219.3L487.1 219.3L488.8 219.3L490.5 219.3L492.2 219.3L493.8 219.3L495.5 219.3L497.2 219.3L498.9 219.3L500.6 219.3L502.2 219.3L503.9 219.3L505.6 219.3L507.3 219.3L509 219.3L510.7 219.3L512.3 219.3L514 219.3L515.7 219.3L517.4 219.3L519.1 219.3L520.8 219.3L522.4 219.3L524.1 219.3L525.8 219.3L527.5 219.3L529.2 219.3L530.9 219.3L532.5 219.3L534.2 219.3L535.9 219.3L537.6 219.3L539.3 219.3L541 219.3L542.6 219.3L544.3 219.3L546 219.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The mass curve implied by the paper’s three printed step losses and its 16.4 % residue (our reconstruction, not the paper’s trace). The dashed lines mark the peak temperature and loss the DSC TGA analyser’s step finder recovers from it.</figcaption></figure>
<!-- /fig:tga -->

It returns steps of **68.04 %, 12.56 % and 3.00 %** and a residue of **16.40 %**, with 5 % of the mass gone by 285.9 °C and 10 % by 292.9 °C. That is the round trip closing, which is what licenses using the same tool on a real exported scan.

**A limit worth knowing about.** The step finder keeps a derivative peak only if it reaches 5 % of the tallest peak. Here the first step is so large that the floor sits at **0.092 % per °C**, and a 3.0 % step only clears it if it is narrower than about **48 °C** (5 % to 95 % of the step). Give the carbonate step a realistic 65 °C and the tool reports **two** steps, silently merging the carbonate into the step before it.

<!-- fig:dtg -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Two derivative curves between 380 and 900 degrees Celsius. The sharper carbonate peak near 693 degrees rises above the dashed detection floor; the broader one does not." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The carbonate step, and the 5 % detection floor</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The carbonate step, and the 5 % detection floor</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="76.8" x2="76.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="76.8" y="289" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="170.6" x2="170.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="170.6" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="264.5" x2="264.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="264.5" y="289" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="358.3" x2="358.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="358.3" y="289" text-anchor="middle" style="fill:var(--muted)">700</text><line x1="452.2" x2="452.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="452.2" y="289" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">900</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Temperature (°C)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">DTG, −dm/dT (% per °C)</text><line x1="58" x2="546" y1="203.9" y2="203.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="198.9" text-anchor="end" style="fill:var(--muted)">floor 0.092 % per °C</text><path d="M58.9 265.3L61.8 264.7L64.6 263.6L67.4 262.2L70.2 260.3L73 257.9L75.8 254.9L78.6 251.2L81.5 246.7L84.3 241.4L87.1 235L89.9 227.5L92.7 218.7L95.5 208.8L98.4 197.7L101.2 185.5L104 172.4L106.8 159L109.6 145.8L112.4 133.5L115.2 122.7L118.1 114.4L120.9 109.1L123.7 107.2L126.5 109.1L129.3 114.4L132.1 122.7L135 133.5L137.8 145.8L140.6 159L143.4 172.4L146.2 185.5L149 197.7L151.8 208.9L154.7 218.8L157.5 227.5L160.3 235L163.1 241.4L165.9 246.8L168.7 251.4L171.6 255.2L174.4 258.3L177.2 260.8L180 262.9L182.8 264.6L185.6 266L188.4 267.2L191.3 268.1L194.1 268.8L196.9 269.4L199.7 269.9L202.5 270.3L205.3 270.6L208.2 270.9L211 271.1L213.8 271.3L216.6 271.4L219.4 271.5L222.2 271.6L225 271.7L227.9 271.8L230.7 271.8L233.5 271.8L236.3 271.9L239.1 271.9L241.9 271.9L244.8 271.9L247.6 272L250.4 272L253.2 271.9L256 271.9L258.8 271.9L261.6 272L264.5 272L267.3 272L270.1 272L272.9 272L275.7 272L278.5 272L281.4 272L284.2 272L287 272L289.8 272L292.6 272L295.4 272L298.2 272L301.1 271.9L303.9 271.9L306.7 271.8L309.5 271.8L312.3 271.6L315.1 271.4L318 271L320.8 270.4L323.6 269.4L326.4 267.8L329.2 265.2L332 261.1L334.8 254.8L337.7 245.7L340.5 233.4L343.3 218.3L346.1 202.6L348.9 190L351.7 184.5L354.6 187.9L357.4 199.1L360.2 214.4L363 229.9L365.8 243L368.6 252.9L371.4 259.8L374.3 264.3L377.1 267.3L379.9 269.1L382.7 270.2L385.5 270.9L388.3 271.3L391.2 271.6L394 271.8L396.8 271.9L399.6 271.9L402.4 271.9L405.2 272L408 272L410.9 272L413.7 272L416.5 272L419.3 272L422.1 272L424.9 272L427.8 272L430.6 272L433.4 272L436.2 272L439 272L441.8 272L444.6 272L447.5 272L450.3 272L453.1 272L455.9 272L458.7 272L461.5 272L464.4 272L467.2 272L470 272L472.8 272L475.6 272L478.4 272L481.2 272L484.1 272L486.9 272L489.7 272L492.5 272L495.3 272L498.1 272L501 272L503.8 272L506.6 272L509.4 272L512.2 272L515 272L517.8 272L520.7 272L523.5 272L526.3 272L529.1 272L531.9 272L534.7 272L537.6 272L540.4 272L543.2 272L546 272" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58.9 265.3L61.8 264.7L64.6 263.6L67.4 262.2L70.2 260.3L73 257.9L75.8 254.9L78.6 251.2L81.5 246.7L84.3 241.4L87.1 235L89.9 227.5L92.7 218.7L95.5 208.8L98.4 197.7L101.2 185.5L104 172.4L106.8 159L109.6 145.8L112.4 133.5L115.2 122.7L118.1 114.4L120.9 109.1L123.7 107.2L126.5 109.1L129.3 114.4L132.1 122.7L135 133.5L137.8 145.8L140.6 159L143.4 172.4L146.2 185.5L149 197.7L151.8 208.9L154.7 218.8L157.5 227.5L160.3 235L163.1 241.4L165.9 246.8L168.7 251.4L171.6 255.2L174.4 258.3L177.2 260.8L180 262.9L182.8 264.6L185.6 266L188.4 267.2L191.3 268.1L194.1 268.8L196.9 269.4L199.7 269.9L202.5 270.3L205.3 270.6L208.2 270.9L211 271.1L213.8 271.3L216.6 271.4L219.4 271.5L222.2 271.6L225 271.7L227.9 271.8L230.7 271.8L233.5 271.8L236.3 271.9L239.1 271.9L241.9 271.9L244.8 271.9L247.6 272L250.4 271.9L253.2 271.9L256 271.9L258.8 272L261.6 272L264.5 271.9L267.3 271.9L270.1 271.9L272.9 271.9L275.7 271.9L278.5 271.8L281.4 271.8L284.2 271.7L287 271.6L289.8 271.5L292.6 271.3L295.4 271.2L298.2 270.9L301.1 270.6L303.9 270.1L306.7 269.5L309.5 268.7L312.3 267.8L315.1 266.5L318 264.9L320.8 262.9L323.6 260.5L326.4 257.4L329.2 253.8L332 249.6L334.8 244.9L337.7 239.9L340.5 234.8L343.3 230.1L346.1 226.1L348.9 223.5L351.7 222.4L354.6 223.1L357.4 225.3L360.2 229L363 233.6L365.8 238.6L368.6 243.7L371.4 248.5L374.3 252.8L377.1 256.6L379.9 259.7L382.7 262.4L385.5 264.5L388.3 266.2L391.2 267.5L394 268.5L396.8 269.3L399.6 269.9L402.4 270.4L405.2 270.8L408 271.1L410.9 271.3L413.7 271.5L416.5 271.6L419.3 271.7L422.1 271.8L424.9 271.8L427.8 271.9L430.6 271.9L433.4 271.9L436.2 272L439 271.9L441.8 271.9L444.6 271.9L447.5 272L450.3 272L453.1 272L455.9 272L458.7 272L461.5 272L464.4 272L467.2 272L470 272L472.8 272L475.6 272L478.4 272L481.2 272L484.1 272L486.9 272L489.7 272L492.5 272L495.3 272L498.1 272L501 272L503.8 272L506.6 272L509.4 272L512.2 272L515 272L517.8 272L520.7 272L523.5 272L526.3 272L529.1 272L531.9 272L534.7 272L537.6 272L540.4 272L543.2 272L546 272" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Carbonate step 35 °C wide</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="280" y="40" style="fill:var(--muted)">Same step 65 °C wide</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The tool keeps a DTG peak only if it reaches 5 % of the tallest peak, here 0.092 % per °C. A 3.0 % step spread over 65 °C stays under that floor and is merged into its neighbour, so the tool reports two steps instead of three.</figcaption></figure>
<!-- /fig:dtg -->

There is a second, sharper trap. The smoothing window must be wider than the spacing of your data points: at 10 °C spacing with the default ±5 °C smoothing the local slope is computed from a single point, comes out as zero everywhere, and the tool reports **no steps at all** while still printing a residue and the 5 % and 10 % temperatures. The rule of thumb is to set smoothing to at least twice your temperature spacing. Both of these are reported in the calibration log for the tool to grow a warning.

## How we made the graphs

Every chart and every number in this article comes from `scripts/blog-figures/recycled-pvc-tga-steps-exceed-its-own-chlorine.mjs` in fibub's public code.

It calls `prep` and `tga` from `src/lib/sci/thermal.ts` — the derivative, step finder, residue and 5 %/10 % temperatures behind the DSC TGA analyser — and `parseFormula` and `molarMass` from `src/lib/sci/chem.ts`, the molar mass calculator's maths.

Inputs from the paper: the three step losses, the two stated peak temperatures, the residue, and the 80.6 / 19.4 / 6.8 % composition. Inputs from standard atomic weights: the molar masses of C₂H₃Cl, HCl, CaCO₃ and CO₂. **Our assumptions**, clearly marked in the script: the 450 °C peak for step 3, and the widths of all three steps in the reconstruction (53, 82 and 35 °C from 5 % to 95 % of each loss). Figure 2 is a reconstruction from the paper's numbers, **not the paper's measured trace**.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/dsc-tga-analyser.mjs` on every change to fibub. New with this article, that file pins the TGA side of the tool to closed forms rather than to printed decimals:

- **Calcium oxalate monohydrate**, the tool's own worked example, must lose water, carbon monoxide and carbon dioxide as 12.330 %, 19.168 % and 30.115 % of CaC₂O₄·H₂O, leaving 38.38 % calcium oxide, and the step finder must return those three steps and that residue from the simulated scan.
- **The fragment matcher** must name H₂O for a 12.33 % loss from CaC₂O₄·H₂O, CO₂ for 43.971 % from CaCO₃ and HCl for 58.337 % from C₂H₃Cl, each the exact molar-mass ratio.
- **The step finder's round trip** on this article's reconstruction must give 68.04, 12.56 and 3.00 % with a 16.40 % residue, and the same curve on a 10 °C grid with ±5 °C smoothing must return **zero** steps, so the resolution trap above cannot be fixed without a test noticing.
- **The 5 % detection floor**: the same 3.0 % carbonate step must be found at a 35 °C width and merged at 65 °C.

## Check it yourself

On the [[dsc-tga-analyser|DSC TGA analyser]] page, in the second card, **TGA: mass loss steps**:

1. Replace the contents of the box labelled *Temperature (°C) and mass (mg or %), one pair per line* with the 44 rows below (the reconstructed curve on a 20 °C grid, for a 10 mg sample).
2. Set *Smoothing (± °C)* to **25** — wider than the 20 °C spacing of the rows.
3. Leave *Smallest step to report (%)* at **0.5**.
4. You should see three steps: peaks at **310, 450 and 690 °C**, losing **68.16 %, 12.44 % and 3.00 %** (6.82, 1.24 and 0.30 mg), a **residue of 16.40 %**, and 5 % and 10 % of the mass gone by **282.3 °C** and **291.7 °C**.
5. Now type `C2H3Cl` into *Starting formula (optional)*. Every step comes back **"none within 1 %"** — correctly, because the sample is a formulated compound, not a single compound. Type the polymer's share into the molar mass calculator instead: HCl is 58.337 % of C₂H₃Cl, and 0.806 of that is 47.0 %.

```
T_C,mass_mg
30,10.000
50,10.000
70,10.000
90,10.000
110,10.000
130,10.000
150,10.000
170,10.000
190,10.000
210,10.000
230,9.999
250,9.990
270,9.909
290,9.243
310,6.355
330,3.783
350,3.267
370,3.203
390,3.184
410,3.132
430,2.956
450,2.570
470,2.184
490,2.008
510,1.957
530,1.944
550,1.941
570,1.940
590,1.940
610,1.940
630,1.940
650,1.940
670,1.934
690,1.831
710,1.658
730,1.641
750,1.640
770,1.640
790,1.640
810,1.640
830,1.640
850,1.640
870,1.640
890,1.640
```

## What researchers can use it for

- **Audit a published TGA table in two minutes.** Add the steps and the residue; they must make 100 %. Then divide each step by the molar-mass share of the fragment it is labelled with. A step above its own ceiling means the label is incomplete, as here.
- **Recover a filler content you never measured.** A 3.0 % carbonate step is 6.82 % calcite, because carbon dioxide is 43.971 % of calcite. The same division turns a hydrate step into a water content and a carbonate step in a cement or a shell powder into a carbonate content.
- **Size the inert fraction.** Mineral content minus the volatile part of it is the filler that never leaves. It is often the biggest single ingredient nobody names.
- **Set your export resolution before you run the experiment.** A small step beside a large one needs both a narrow transition and close data points to survive; the 5 % floor and the smoothing rule above say how close.
- **Teach stoichiometric ceilings.** One chlorine per repeat unit is an upper bound no reaction mechanism can get round, and students remember a bound better than a mechanism.

## The fine print

The paper is open access under CC BY 4.0; the licence and the absence of a retraction or correction notice were taken from its Crossref record and from the PDF's own first page, both checked on 8 December 2026. Nothing in this article is a criticism of the paper's conclusions: the material's glass transition, its phthalate content and its heavy metals are measurements we have not touched, and the mass balance we checked closes everywhere except in the naming of one step.

The curve in Figure 2 and the table in "Check it yourself" are **our reconstruction** from the paper's printed numbers, not its measured data. The 450 °C peak and the step widths are our choices. The stoichiometric arithmetic, by contrast, uses only the paper's own composition and standard atomic weights, so it does not depend on any of those choices: 80.6 % PVC cannot give up more than 47.0 % of the sample's mass as hydrogen chloride whatever the curve looks like.
