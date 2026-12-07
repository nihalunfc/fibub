---
title: "A pickling trial's 6 % cover brine ends up at 3 %, exactly as the pack ratio predicts"
summary: "A 2025 study kept pickled cucumbers firm with calcium salts. Its brine is described as 1 M (6 %) and said to settle at about half strength. fibub's brine arithmetic shows where both numbers come from, and where the ppm dose is ambiguous."
tools: [brine-calculator, solution-calculator, concentration-converter, shelf-life-estimator]
updated: 2026-11-30
sources:
  - "Yousefi, M., Arianfar, A., Hakimzadeh, V. and Rafe, A. (2025), Enhancing the Texture and Sensory Properties of Pickled Cucumbers with Different Brine Solutions, Foods 14(3): 336, doi:10.3390/foods14030336. Licence CC BY 4.0 from the Crossref record (checked 2026-11-30); the MDPI page footer also says CC BY 4.0 while its rights metadata says CC BY 3.0, and Crossref is authoritative. No correction or retraction in the Crossref record. Values used here: cucumbers weighed at 0.4 kg per container and covered at a 1:1 cucumber-to-brine ratio; cover brine described as 1 M (6 %) NaCl with 0.15 % acetic acid, 1 ppm potassium sorbate and 0.01 % EDTA; calcium, magnesium and other salt additions at 50, 100, 200 and 400 ppm, with 100 ppm used for the main comparison; fermentation at 25 degrees C; the components are stated to have equilibrated to approximately 50 % of the initial brine concentrations; firmness about 12 N fresh, about 8 N for the sodium chloride control and about 10 N for the calcium-brined samples, with magnesium chloride about 7 N after 30 weeks."
  - "Molar masses (NaCl 58.44, CaCl2 110.978, CaCl2.2H2O 147.008, MgCl2 95.205, Ca 40.078 g/mol) from fibub's periodic table (IUPAC standard atomic weights)."
  - "Saturated sodium chloride brine taken as 26.4 % by weight at 15.6 degrees C (60 F), the salinometer convention built into the fibub tool. The density of a 6 % sodium chloride brine, about 1.04 g/mL, is a rounded general figure used only for the molarity comparison; check a reference table for exact work."
paper:
  title: "Enhancing the Texture and Sensory Properties of Pickled Cucumbers with Different Brine Solutions"
  authors: "Yousefi M, Arianfar A, Hakimzadeh V, Rafe A"
  journal: "Foods"
  year: 2025
  doi: "10.3390/foods14030336"
  url: "https://www.mdpi.com/2304-8158/14/3/336"
  licence: "CC BY 4.0"
  reviewed: true
---

Pickled cucumbers go soft. The pectin that holds the cell walls together is broken down by enzymes during fermentation and storage, and after a few months a crisp cucumber is a limp one. A 2025 paper in *Foods* tested whether adding a small amount of a calcium or magnesium salt to the cover brine keeps them firm, and found that calcium does: after six months the calcium-brined cucumbers measured about 10 N against about 8 N for the plain sodium-chloride control, from about 12 N fresh. The brine itself is described in two ways that do not mean the same thing, "1 M (6 %)", and the paper reports that everything in the brine "equilibrated to approximately 50 % of the initial concentrations" without saying why. Both are worth pinning down, because a reader who wants to repeat the recipe has to decide what 6 % means and what strength the cucumbers actually finished at. We put the paper's own weights through the [[brine-calculator]] and found that the 50 % is not approximate at all: it is exactly what a 1:1 pack ratio gives. For the molar side of the same arithmetic see [[solution-calculator]] and [[concentration-converter]], and for the storage question behind the whole study, [[shelf-life-estimator]].

## The paper in brief

The authors weighed 0.4 kg of cucumbers into each plastic container and covered them with brine at a **1:1 cucumber-to-brine ratio**. The cover brine was sodium chloride described as "1 M (6 %)", with 0.15 % acetic acid, 1 ppm potassium sorbate and 0.01 % EDTA. To that base they added one of several salts at **50, 100, 200 or 400 ppm**, with 100 ppm chosen for the main comparison. Fermentation ran at 25 °C, and the jars were followed for six months with measurements of pH, titratable acidity, firmness in newtons, sensory scores and colour.

The findings, as the paper reports them: pH falls and acidity rises in the usual way; firmness drops from about 12 N fresh to about 8 N in the sodium-chloride control; calcium-containing brines hold about 10 N; magnesium chloride does worse than the control, about 7 N after 30 weeks. Sensory panels preferred the calcium samples at both the third and sixth months.

Every results table in the paper is published as a figure image, so none of the measured series is available as numbers. Everything below is worked from the recipe as stated in the text, which is all the arithmetic needs.

## Checked with the tools

### What "6 %" has to mean before you can weigh anything

A brine percentage is meaningless until you say what it is a percentage of. The [[brine-calculator]] offers the two bases people actually use, and they are not close:

- **Per cent of the brine** (salt ÷ (salt + water)): 6 % means **6.383 g of salt per 100 g of water**.
- **Per cent of the water** (salt ÷ water): 6 % means **6.000 g of salt per 100 g of water**.

That is a 6.4 % difference in the salt you weigh, from the same two words. On the first, stronger reading, 400 g of cover brine at 6 % is **24.0 g of salt in 376 g of water**, and the tool's salinometer reading for it is **22.7 °SAL** (where 100 °SAL is saturation, about 26.4 % salt by weight).

Figure 2 shows how far apart the two bases drift. At 6 % they differ by 6 %; by saturation one asks for 35.9 g of salt per 100 g of water and the other for 26.4 g.

<!-- fig:twobases -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Salt needed per 100 grams of water against the brine strength typed in, on the per-cent-of-brine and per-cent-of-water bases. At 6 per cent they are 6.38 and 6.00 grams; by saturation they are 35.9 and 26.4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Salt per 100 g of water, on the two bases</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Salt per 100 g of water, on the two bases</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198.8" y2="198.8" style="stroke:var(--line)"/><text x="52" y="202.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="145.7" y2="145.7" style="stroke:var(--line)"/><text x="52" y="149.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="92.5" y2="92.5" style="stroke:var(--line)"/><text x="52" y="96.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="150.4" x2="150.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="150.4" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="242.8" x2="242.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="242.8" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="335.3" x2="335.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="335.3" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="427.7" x2="427.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="427.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="520.1" x2="520.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="520.1" y="269" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Brine strength typed in (%)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Salt per 100 g of water (g)</text><line x1="168.9" x2="168.9" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="172.9" y="62" text-anchor="start" style="fill:var(--muted)">the paper's 6 %</text><path d="M58 252L62.6 250.7L67.2 249.3L71.9 248L76.5 246.6L81.1 245.3L85.7 243.9L90.3 242.5L95 241.2L99.6 239.8L104.2 238.4L108.8 237L113.5 235.6L118.1 234.1L122.7 232.7L127.3 231.3L131.9 229.9L136.6 228.4L141.2 227L145.8 225.5L150.4 224L155 222.5L159.7 221.1L164.3 219.6L168.9 218.1L173.5 216.6L178.2 215L182.8 213.5L187.4 212L192 210.4L196.6 208.9L201.3 207.3L205.9 205.8L210.5 204.2L215.1 202.6L219.7 201L224.4 199.4L229 197.8L233.6 196.2L238.2 194.6L242.8 192.9L247.5 191.3L252.1 189.6L256.7 188L261.3 186.3L266 184.6L270.6 182.9L275.2 181.2L279.8 179.5L284.4 177.8L289.1 176.1L293.7 174.3L298.3 172.6L302.9 170.8L307.5 169L312.2 167.3L316.8 165.5L321.4 163.7L326 161.8L330.7 160L335.3 158.2L339.9 156.3L344.5 154.5L349.1 152.6L353.8 150.7L358.4 148.9L363 147L367.6 145L372.2 143.1L376.9 141.2L381.5 139.2L386.1 137.3L390.7 135.3L395.3 133.3L400 131.3L404.6 129.3L409.2 127.3L413.8 125.3L418.5 123.2L423.1 121.2L427.7 119.1L432.3 117L436.9 114.9L441.6 112.8L446.2 110.7L450.8 108.6L455.4 106.4L460 104.2L464.7 102.1L469.3 99.9L473.9 97.7L478.5 95.5L483.2 93.2L487.8 91L492.4 88.7L497 86.4L501.6 84.1L506.3 81.8L510.9 79.5L515.5 77.2L520.1 74.8L524.7 72.4L529.4 70.1L534 67.6L538.6 65.2L543.2 62.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 252L62.6 250.7L67.2 249.3L71.9 248L76.5 246.7L81.1 245.4L85.7 244L90.3 242.7L95 241.4L99.6 240L104.2 238.7L108.8 237.4L113.5 236.1L118.1 234.7L122.7 233.4L127.3 232.1L131.9 230.7L136.6 229.4L141.2 228.1L145.8 226.8L150.4 225.4L155 224.1L159.7 222.8L164.3 221.4L168.9 220.1L173.5 218.8L178.2 217.4L182.8 216.1L187.4 214.8L192 213.5L196.6 212.1L201.3 210.8L205.9 209.5L210.5 208.1L215.1 206.8L219.7 205.5L224.4 204.2L229 202.8L233.6 201.5L238.2 200.2L242.8 198.8L247.5 197.5L252.1 196.2L256.7 194.9L261.3 193.5L266 192.2L270.6 190.9L275.2 189.5L279.8 188.2L284.4 186.9L289.1 185.6L293.7 184.2L298.3 182.9L302.9 181.6L307.5 180.2L312.2 178.9L316.8 177.6L321.4 176.3L326 174.9L330.7 173.6L335.3 172.3L339.9 170.9L344.5 169.6L349.1 168.3L353.8 166.9L358.4 165.6L363 164.3L367.6 163L372.2 161.6L376.9 160.3L381.5 159L386.1 157.6L390.7 156.3L395.3 155L400 153.7L404.6 152.3L409.2 151L413.8 149.7L418.5 148.3L423.1 147L427.7 145.7L432.3 144.4L436.9 143L441.6 141.7L446.2 140.4L450.8 139L455.4 137.7L460 136.4L464.7 135.1L469.3 133.7L473.9 132.4L478.5 131.1L483.2 129.7L487.8 128.4L492.4 127.1L497 125.8L501.6 124.4L506.3 123.1L510.9 121.8L515.5 120.4L520.1 119.1L524.7 117.8L529.4 116.4L534 115.1L538.6 113.8L543.2 112.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Per cent of the brine</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">Per cent of the water</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The same brine percentage, weighed two ways: salt as a share of the whole brine, or as a share of the water. The gap grows with strength, from 6 % apart at the paper's 6 % brine to 36 % apart at saturation.</figcaption></figure>
<!-- /fig:twobases -->

### "1 M" and "6 %" are not the same brine

One mole of sodium chloride is 58.44 g, so 1 M is 58.44 g of salt in a litre of **solution**. That is 5.84 g per 100 mL, so "1 M" rounds to 6 % only on a weight-per-volume basis.

On the weight basis a brine calculator uses, the two part company. A 6 % brine by weight holds 60 g of salt per kilogram of brine, which is **1.027 mol per kilogram of brine**. A litre of such brine weighs about 1.04 kg (a rounded general figure), so 1 M works out at about **0.96 mol per kilogram**. Read by weight, "6 %" is therefore about **7 % more salt** than 1 M. That is not an error in the paper, which gives both numbers honestly, but it is a fork in the road for anyone repeating it: weigh 24.0 g of salt into 376 g of water and you have the 6 % brine; make up 1 M and you have a slightly weaker one.

### The "approximately 50 %" is exact

Here is the part worth the article. The paper says the brine components equilibrated to about half their initial concentrations and leaves it there. The reason is the pack ratio, and it needs no chemistry at all.

Salt does not disappear. It spreads out until the cucumber tissue and the surrounding brine are at the same strength. With 400 g of cucumbers and 400 g of brine, the 24 g of salt that started in the brine ends up spread through **800 g** of cucumber-plus-brine, which is

24 g ÷ 800 g = **3.00 %**

exactly half of 6 %. A 1:1 pack ratio halves the cover brine, every time, for salt, acetic acid, sorbate, EDTA and the added calcium alike. So the paper's 0.15 % acetic acid finishes at 0.075 %, its 1 ppm sorbate at 0.5 ppm, its 0.01 % EDTA at 0.005 %, and the 100 ppm salt addition at **50 ppm**. Anyone quoting the calcium dose that mattered should quote 50 ppm, not 100.

This also lets the recipe be restated in the language fermenters actually use, the **equilibrium brine**, where you name the salt as a percentage of the vegetables plus the water and let it settle wherever it settles. The tool's equilibrium card, given 400 g of vegetables and 376 g of added water, needs **3.093 %** to deliver those 24 g of salt, and then reports that the salt is **3.00 %** of everything once it is in. Two numbers, both correct, for the same jar: the tool prints both precisely because recipes mix them up.

<!-- fig:ratio -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The salt a jar finishes at, against the share of the jar that is cover brine, for cover brines of 4, 6 and 8 per cent. At a 1 to 1 pack every cover brine ends at exactly half its strength." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where a cover brine finishes, by how tightly the jar is packed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where a cover brine finishes, by how tightly the jar is packed</text><line x1="58" x2="546" y1="213.2" y2="213.2" style="stroke:var(--line)"/><text x="52" y="217.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="135.5" y2="135.5" style="stroke:var(--line)"/><text x="52" y="139.5" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="57.8" y2="57.8" style="stroke:var(--line)"/><text x="52" y="61.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="136.1" x2="136.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="136.1" y="269" text-anchor="middle" style="fill:var(--muted)">0.40</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">0.50</text><line x1="370.3" x2="370.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="370.3" y="269" text-anchor="middle" style="fill:var(--muted)">0.60</text><line x1="487.4" x2="487.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="487.4" y="269" text-anchor="middle" style="fill:var(--muted)">0.70</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Brine as a share of the jar by weight</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Salt once it has evened out (%)</text><line x1="253.2" x2="253.2" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="257.2" y="62" text-anchor="start" style="fill:var(--muted)">1:1 pack</text><path d="M58 239.1L63.4 238.3L68.8 237.6L74.3 236.9L79.7 236.2L85.1 235.5L90.5 234.7L96 234L101.4 233.3L106.8 232.6L112.2 231.9L117.6 231.1L123.1 230.4L128.5 229.7L133.9 229L139.3 228.3L144.8 227.5L150.2 226.8L155.6 226.1L161 225.4L166.4 224.7L171.9 223.9L177.3 223.2L182.7 222.5L188.1 221.8L193.6 221.1L199 220.3L204.4 219.6L209.8 218.9L215.2 218.2L220.7 217.5L226.1 216.8L231.5 216L236.9 215.3L242.4 214.6L247.8 213.9L253.2 213.2L258.6 212.4L264 211.7L269.5 211L274.9 210.3L280.3 209.6L285.7 208.8L291.2 208.1L296.6 207.4L302 206.7L307.4 206L312.8 205.2L318.3 204.5L323.7 203.8L329.1 203.1L334.5 202.4L340 201.6L345.4 200.9L350.8 200.2L356.2 199.5L361.6 198.8L367.1 198L372.5 197.3L377.9 196.6L383.3 195.9L388.8 195.2L394.2 194.4L399.6 193.7L405 193L410.4 192.3L415.9 191.6L421.3 190.9L426.7 190.1L432.1 189.4L437.6 188.7L443 188L448.4 187.3L453.8 186.5L459.2 185.8L464.7 185.1L470.1 184.4L475.5 183.7L480.9 182.9L486.4 182.2L491.8 181.5L497.2 180.8L502.6 180.1L508 179.3L513.5 178.6L518.9 177.9L524.3 177.2L529.7 176.5L535.2 175.7L540.6 175L546 174.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 213.2L63.4 212.1L68.8 211L74.3 209.9L79.7 208.8L85.1 207.8L90.5 206.7L96 205.6L101.4 204.5L106.8 203.4L112.2 202.4L117.6 201.3L123.1 200.2L128.5 199.1L133.9 198L139.3 197L144.8 195.9L150.2 194.8L155.6 193.7L161 192.7L166.4 191.6L171.9 190.5L177.3 189.4L182.7 188.3L188.1 187.3L193.6 186.2L199 185.1L204.4 184L209.8 182.9L215.2 181.9L220.7 180.8L226.1 179.7L231.5 178.6L236.9 177.5L242.4 176.5L247.8 175.4L253.2 174.3L258.6 173.2L264 172.1L269.5 171.1L274.9 170L280.3 168.9L285.7 167.8L291.2 166.8L296.6 165.7L302 164.6L307.4 163.5L312.8 162.4L318.3 161.4L323.7 160.3L329.1 159.2L334.5 158.1L340 157L345.4 156L350.8 154.9L356.2 153.8L361.6 152.7L367.1 151.6L372.5 150.6L377.9 149.5L383.3 148.4L388.8 147.3L394.2 146.3L399.6 145.2L405 144.1L410.4 143L415.9 141.9L421.3 140.9L426.7 139.8L432.1 138.7L437.6 137.6L443 136.5L448.4 135.5L453.8 134.4L459.2 133.3L464.7 132.2L470.1 131.1L475.5 130.1L480.9 129L486.4 127.9L491.8 126.8L497.2 125.8L502.6 124.7L508 123.6L513.5 122.5L518.9 121.4L524.3 120.4L529.7 119.3L535.2 118.2L540.6 117.1L546 116" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 187.3L63.4 185.8L68.8 184.4L74.3 182.9L79.7 181.5L85.1 180.1L90.5 178.6L96 177.2L101.4 175.7L106.8 174.3L112.2 172.9L117.6 171.4L123.1 170L128.5 168.6L133.9 167.1L139.3 165.7L144.8 164.2L150.2 162.8L155.6 161.4L161 159.9L166.4 158.5L171.9 157L177.3 155.6L182.7 154.2L188.1 152.7L193.6 151.3L199 149.9L204.4 148.4L209.8 147L215.2 145.5L220.7 144.1L226.1 142.7L231.5 141.2L236.9 139.8L242.4 138.3L247.8 136.9L253.2 135.5L258.6 134L264 132.6L269.5 131.1L274.9 129.7L280.3 128.3L285.7 126.8L291.2 125.4L296.6 124L302 122.5L307.4 121.1L312.8 119.6L318.3 118.2L323.7 116.8L329.1 115.3L334.5 113.9L340 112.4L345.4 111L350.8 109.6L356.2 108.1L361.6 106.7L367.1 105.2L372.5 103.8L377.9 102.4L383.3 100.9L388.8 99.5L394.2 98.1L399.6 96.6L405 95.2L410.4 93.7L415.9 92.3L421.3 90.9L426.7 89.4L432.1 88L437.6 86.5L443 85.1L448.4 83.7L453.8 82.2L459.2 80.8L464.7 79.4L470.1 77.9L475.5 76.5L480.9 75L486.4 73.6L491.8 72.2L497.2 70.7L502.6 69.3L508 67.8L513.5 66.4L518.9 65L524.3 63.5L529.7 62.1L535.2 60.6L540.6 59.2L546 57.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">4 % cover brine</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">6 % cover brine</text><line x1="326" x2="338" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="342" y="40" style="fill:var(--muted)">8 % cover brine</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The strength a jar of cucumbers settles at, against how much of the jar is cover brine, worked out with the Brine calculator's maths. The dashed line is the paper's 1:1 pack, where a 6 % cover brine finishes at exactly 3 %. Not the paper's measurements.</figcaption></figure>
<!-- /fig:ratio -->

Figure 1 shows why the pack ratio deserves to be stated as carefully as the brine strength. The same 6 % cover brine finishes anywhere between 2 % and 4.5 % depending on how tightly the jar is packed. A trial that packs 1:1 and a home pickler who tops up a loosely filled jar are not running the same experiment, even with the same bag of salt.

### The ppm dose is ambiguous by a factor of 2.5

The added salts are dosed in ppm, which is milligrams per kilogram. But ppm of what? The paper's phrasing, salt additions at 50 to 400 ppm, most naturally reads as ppm of the salt itself, and that is how we read it. If a reader instead takes it as ppm of the calcium ion, the molar dose changes a great deal, because calcium chloride is mostly chloride by weight:

| Reading of "100 ppm" | Molar mass used | Dose in the cover brine |
|---|---|---|
| CaCl₂, anhydrous | 110.978 g/mol | 0.901 mmol/kg |
| CaCl₂·2H₂O, the usual food-grade form | 147.008 g/mol | 0.680 mmol/kg |
| Ca²⁺ ion | 40.078 g/mol | 2.495 mmol/kg |
| MgCl₂, anhydrous | 95.205 g/mol | 1.050 mmol/kg |

From the mildest to the strongest reading is a factor of **3.7**, and even the two forms of calcium chloride a food laboratory might have on the shelf differ by **32 %**. A paper that doses in ppm should name the compound and its hydrate; a reader repeating it should weigh the dihydrate and say so. The [[concentration-converter]] does this step on its own if you only need the one number.

Set against the sodium, these doses are tiny. The brine carries 1.027 mol of sodium chloride per kilogram and about 0.90 mmol of calcium chloride, so the calcium is about **0.09 %** of the salt load, roughly one part in 1,100. A dose a thousand times smaller than the salt is what halves the firmness loss, which is the real reason the finding is interesting: it is not an osmotic effect, it is calcium cross-linking the pectin.

### The firmness numbers, as a loss

Stated as losses rather than levels, the paper's firmness result is easier to carry away. From about 12 N fresh:

- sodium chloride control, about 8 N: a loss of about **4 N**, a third of the starting firmness
- calcium brines, about 10 N: a loss of about **2 N**, a sixth
- magnesium chloride, about 7 N after 30 weeks: a loss of about **5 N**

So calcium saved **about half** of the firmness that would otherwise have been lost, and magnesium chloride was worse than no addition at all. Those are the figures to beat in any follow-up.

| Check | The paper says | What the tools give |
|---|---|---|
| Cover brine, 400 g at 6 % by weight | "1 M (6 %)" NaCl | 24.0 g salt + 376 g water; 22.7 °SAL |
| 6 % as salt per 100 g water | not stated | 6.383 g (per cent of brine) or 6.000 g (per cent of water) |
| 1 M against 6 % by weight | given as equal | 1 M is 5.84 % w/v; 6 % by weight is about 7 % more salt |
| Equilibrated strength at 1:1 | "approximately 50 %" | exactly 50 %: 3.00 % salt in 800 g |
| The same recipe as an equilibrium brine | not stated | 3.093 % of vegetables plus water |
| Calcium dose that acted | 100 ppm added | 50 ppm after equilibration; 0.68 to 2.50 mmol/kg depending on the compound meant |
| Firmness | 12 N fresh, 8 N control, 10 N calcium | calcium saved about half the loss |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/pickled-cucumber-6-percent-cover-brine-equilibrates-to-3-percent.mjs` in fibub's public code. It calls `saltForBrine`, `brineStrength`, `equilibrium`, `salFromPct` and `SATURATED_PCT` from `src/lib/sci/brine.ts`, the maths behind the [[brine-calculator]], and `parseFormula` with `molarMass` from `src/lib/sci/chem.ts` for the molar masses.

Inputs taken from the paper's text: 0.4 kg of cucumbers per container, the 1:1 cucumber-to-brine ratio, the "1 M (6 %)" brine with 0.15 % acetic acid, 1 ppm sorbate and 0.01 % EDTA, the 50 to 400 ppm salt additions, and the firmness values. **Our assumptions**: that the stated 6 % is by weight of the brine (the stronger of the two readings, and the one that matches "1 M" most closely as a label); that the cucumber and the brine reach one uniform strength, which is the paper's own stated outcome; that a 1:1 ratio is by weight, which follows from the cucumbers being weighed; and a density of about 1.04 g/mL for the 6 % brine, used only to compare with 1 M. No measurement of the paper is reproduced, and nothing here is fitted.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/brine-calculator.mjs` on every change to fibub. It pins the brine arithmetic against an independent Python calculation:

- Salt for a 5 % brine both ways from 1 kg of water: 52.63 g on the per-cent-of-brine basis, 50.00 g on the per-cent-of-water basis.
- 60 g of salt in 940 g of water is 6.00 % of the brine, 6.383 % of the water, and 22.73 °SAL, with saturation at 26.4 %.
- The equilibrium, dry-cure and curing-salt cards, including the round trip from a nitrite target in ppm to grams of cure and back.

New with this article, in the same file:

- The paper's jar: 376 g of water at 6 % of the brine must need exactly **24 g** of salt, and that brine must read **22.7273 °SAL**.
- A 1:1 pack must halve the cover brine exactly: 24 g of salt over 800 g must be **3.000 %**, for cover brines of 4, 6 and 8 % alike, and the halving must hold for every pack ratio as brine ÷ (cucumber + brine).
- The equilibrium card given 400 g of vegetables and 376 g of water at **3.0928 %** must return 24 g of salt and **3.000 %** of everything.
- The two bases must differ by exactly the factor (100 − p) ÷ 100, so 6.383 g and 6.000 g per 100 g of water, with no rounding slack.

## Check it yourself

On the [[brine-calculator]] page:

1. In **Make a brine**, set *Water* to **376**, leave *Water in* on **g**, set *Salt strength (%)* to **6** and *Percentage of* to **the brine (salt + water)**. It reads **24 g** of salt, a 400 g brine, and **22.7 °SAL**.
2. Switch *Percentage of* to **the water** and watch the salt fall to **22.6 g** for the same water (6 % of 376 g). Switch back.
3. In **Check a brine**, type *Salt (g)* **24** and *Water (g)* **376**: it confirms 6.00 % of the brine, 6.38 % of the water, and 22.7 °SAL.
4. In **Vegetable ferment (equilibrium brine)**, set *Vegetables (g)* to **400**, *Water added (g)* to **376** and *Salt (% of vegetables + water)* to **3.093**. It gives **24 g** of salt and tells you that is **3.0 %** of everything once the salt is in: the strength the paper's jars finished at.
5. Now try *Salt (% of vegetables + water)* at **6**: it asks for 46.6 g of salt, nearly twice the paper's amount. That is the mistake to avoid, reading a cover-brine percentage as an equilibrium percentage.
6. In **Fix a brine you already have**, set *Brine you have (g)* to **400**, *Its strength now (% of the brine)* to **3** and *Strength you want (%)* to **6**: it asks for **12.8 g** more salt. That is what topping a finished jar back up to cover strength would take, and it is a useful sanity check that the halving is real.

## What researchers can use it for

- **Reporting a pickling or curing trial so it can be repeated.** State the pack ratio by weight, the basis of the brine percentage, and the strength after equilibration. The [[brine-calculator]] prints all three from the weights you used, so there is no excuse for "6 %" on its own.
- **Converting between a cover brine and an equilibrium brine.** Fermentation papers and food-industry recipes use different conventions for the same jar. The tool's two cards give both, and the conversion depends only on the pack ratio.
- **Auditing a dose in ppm.** Decide whether ppm means the salt, the hydrate or the cation before weighing. For divalent salts the molar dose moves by a factor of two to four, which is more than most treatment effects. [[concentration-converter]] does this in one step.
- **Designing a dose series.** If you want 50 ppm of calcium in the finished product at a 1:1 pack, the cover brine needs 100 ppm. Working backwards from the target in the food, rather than forwards from the brine, is the honest way to set up a dose series.
- **Teaching mass balance.** The halving is one line of arithmetic and it surprises almost everybody. It is a better introduction to mass balance than a textbook tank problem, because the jar is in the room.

## The fine print

This article recomputes the paper's recipe from values stated in its text. No table or figure from the paper is reproduced, and the measured series (pH, acidity, firmness, colour, sensory scores) are published only as images, so they are not checked here. Where the paper is ambiguous, we say which reading we took and what the alternative would give.

The [[brine-calculator]] recommends no salt or nitrite level of any kind: every percentage and target is typed in by the user. Food safety in fermenting and curing depends on the recipe, the temperature and the local rules; check the official source where you are. Nothing on this page is advice about preserving food at home.

The paper is open access under CC BY 4.0, taken from its Crossref record on 2026-11-30, which carries no correction or retraction. The MDPI page's rights metadata states CC BY 3.0, a known error in MDPI's metadata, so we used Crossref.
