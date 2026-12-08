---
title: "Green route to a baloxavir intermediate: recomputing its E-factors from its own masses"
summary: "A three-step synthesis prints an E-factor for each step. The third reproduces exactly from the stated amounts, which shows the first is understated nearly threefold by the bromate excess."
tools: [green-chemistry-metrics, equation-balancer, molar-mass-calculator]
updated: 2026-12-08
sources:
  - "Values used here, all stated in the paper's experimental section: step 1, 10.32 g (60 mmol) of 3,4-difluoro-2-methylbenzoic acid, 240 mmol of sodium bromate, 120 mmol of sodium bisulfite, 12.39 g of product, 82.2 % yield; step 2, 40 mmol (10.04 g) of the bromide, 60 mmol of potassium carbonate, 48 mmol of sodium thiophenolate, 10.16 g of product, 90.7 % yield; step 3, 40 mmol (11.2 g) of the acid, 72 mmol of oxalyl chloride, 60 mmol of aluminium chloride, 9.14 g of product, 87.1 % yield. Printed E-factors 1.28, 1.21 and 2.11, average 1.53; printed average yield 86.7 %; printed overall yield 64.9 %. The E-factor is defined in the paper as (mass of reactants - mass of product) / mass of product."
  - "Licence and the absence of any retraction or correction notice taken from the Crossref record for 10.1051/e3sconf/202340602033, checked 2026-12-08; the PDF's own first page carries the same CC BY 4.0 sentence."
  - "Molecular formulas and molar masses are ours, from the IUPAC/CIAAW standard atomic weights built into fibub's chemistry library. The paper prints no formula and no molar mass for any compound; the structures are read from the reaction names and each is confirmed by the paper's own mass-and-millimole pairs."
  - "Solvent densities for the process-mass-intensity estimate are handbook values at room temperature (1,2-dichloroethane 1.253, dichloromethane 1.326, petroleum ether 0.65, n-hexane 0.659, saturated brine 1.20, saturated sodium bicarbonate 1.04, water 1.00 g/mL) and are our assumption; the paper gives volumes, not masses."
paper:
  title: "Green Synthesis of 7,8-Difluoro-6,11-Dihydrodibenz[b,e]thiophene-11-One of Baloxavir Marboxil - Reducing Environmental Pollution"
  authors: "Wang J, Ru M, Meng Z, Xu Z"
  journal: "E3S Web of Conferences"
  year: 2023
  doi: "10.1051/e3sconf/202340602033"
  url: "https://doi.org/10.1051/e3sconf/202340602033"
  licence: "CC BY 4.0"
  reviewed: true
---

A "green" synthesis paper usually asks to be believed on the strength of one number per step. That makes it one of the most checkable kinds of paper there is, because the number is a ratio of masses and the masses are printed in the experimental section. A 2023 paper in *E3S Web of Conferences* reports a three-step route to a ring-ketone intermediate of the influenza drug baloxavir marboxil, replacing dimethylformamide with water in one step and polyphosphoric acid with oxalyl chloride and aluminium chloride in another, and gives an **E-factor of 1.28, 1.21 and 2.11** for the three steps. The [[green-chemistry-metrics]] tool recomputes all three from the amounts the paper itself charges; the reactions are checked with the [[equation-balancer]] and the formula masses with the [[molar-mass-calculator]].

## The paper in brief

The target is the compound the paper's title calls 7,8-difluoro-6,11-dihydrodibenz[b,e]thiophene-11-one. The route is:

1. **Bromination.** 3,4-Difluoro-2-methylbenzoic acid, 10.32 g (60 mmol), is refluxed in 1,2-dichloroethane with **240 mmol of sodium bromate** and **120 mmol of sodium bisulfite** — the pair that makes bromine in the flask — to brominate the methyl group. Product: 12.39 g, 82.2 % yield.
2. **Thioether.** 40 mmol (10.04 g) of that bromide, 60 mmol of potassium carbonate and 48 mmol of sodium thiophenolate, refluxed **in water** instead of dimethylformamide. Product: 10.16 g after recrystallisation, 90.7 %.
3. **Cyclisation.** 40 mmol (11.2 g) of the resulting acid, 72 mmol of oxalyl chloride to make the acid chloride, then 60 mmol of aluminium chloride for an intramolecular Friedel–Crafts ring closure. Product: 9.14 g, 87.1 %. Overall 64.9 %.

The paper defines the E-factor in its own words as the mass of reactants minus the mass of product, divided by the mass of product, and reports the three values above with an average of 1.53.

## Checked with the tools

The paper prints **no molecular formula and no molar mass for any compound**, which looks like an obstacle and is in fact the first result.

**Step 0: the formulas recover themselves.** Read from the reaction names, the three compounds are C₈H₅BrF₂O₂ (251.03), C₁₄H₁₀F₂O₂S (280.29) and C₁₄H₈F₂OS (262.27). Each is confirmed independently by a mass-and-millimole pair the paper states for its own convenience:

| The paper says | Our formula gives | Agreement |
|---|---|---|
| 10.32 g = 60 mmol of the starting acid | 59.95 mmol of C₈H₆F₂O₂ | 0.08 % |
| 10.04 g = 40 mmol of the bromide | 40.00 mmol of C₈H₅BrF₂O₂ | 0.01 % |
| 11.2 g = 40 mmol of the thioether acid | 39.96 mmol of C₁₄H₁₀F₂O₂S | 0.10 % |

And all three **yields** reproduce from the product masses: 82.32, 90.63 and 87.21 % against the printed 82.2, 90.7 and 87.1, with an average of 86.72 % against a printed 86.7 and an overall 65.07 % against a printed 64.9. So the structures are right, the molar masses are right, and the yield column is sound. That is the control; everything after this rests on it.

**Step 1: the atom economies, from the balanced equations.** Writing each step out and letting the balancer find the coefficients:

- `C8H6F2O2 + Br2 → C8H5BrF2O2 + HBr` — atom economy **75.62 %**, carbon economy 100 %. One hydrogen bromide is thrown away by construction.
- `C8H5BrF2O2 + C6H5SNa → C14H10F2O2S + NaBr` — atom economy **73.15 %**, the sodium bromide being the loss.
- `C14H10F2O2S + C2O2Cl2 → C14H8F2OS + CO + CO2 + 2 HCl` — atom economy **64.41 %**, carbon economy 87.50 %; the two carbons of the oxalyl chloride leave as carbon monoxide and carbon dioxide.

Multiplied through, the best this route could ever do on atoms is **35.63 %** — and that is the ceiling before a single gram of solvent, excess reagent or drying agent is counted.

**Step 2: the E-factors.** Feeding the stated reagent masses into the tool, step 3 lands on **2.100** against the printed **2.11**. That half-a-per-cent agreement pins the definition exactly: reagents only, solvents and work-up excluded, the limiting substrate plus the two stoichiometric reagents (oxalyl chloride and aluminium chloride, 28.34 g in all) against 9.14 g of product. With the definition fixed, the other two steps can be tested rather than guessed at.

<!-- fig:efactor -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Two sets of points per step. The printed E-factors are 1.28, 1.21 and 2.11; the recomputed ones are 3.76, 1.43 and 2.10." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>E-factor per step: printed and recomputed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">E-factor per step: printed and recomputed</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="98.7" x2="98.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="98.7" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="234.2" x2="234.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="234.2" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="369.8" x2="369.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="369.8" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="505.3" x2="505.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="505.3" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Step (4 = the three-step average)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">E-factor (kg waste per kg product)</text><circle cx="98.7" cy="204.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="234.2" cy="208" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="369.8" cy="160.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="191.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="98.7" cy="73.1" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="234.2" cy="196.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="369.8" cy="161" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="505.3" cy="143.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Printed in the paper</text><circle cx="233" cy="36" r="4" style="fill:var(--c-tools)"/><text x="244" y="40" style="fill:var(--muted)">From the paper’s own masses</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper's own definition of the E-factor — reagent mass in, minus product, over product — applied to the amounts it states. Step 3 reproduces (2.10 against a printed 2.11), which fixes the definition; step 1 then comes out at 3.76 against a printed 1.28.</figcaption></figure>
<!-- /fig:efactor -->

| Step | Reagent mass in | Product | E-factor, recomputed | E-factor, printed | Ratio |
|---|---|---|---|---|---|
| 1, bromination | 59.02 g | 12.39 g | **3.764** | 1.28 | 2.94× |
| 2, thioether | 24.68 g | 10.16 g | **1.429** | 1.21 | 1.18× |
| 3, cyclisation | 28.34 g | 9.14 g | **2.100** | 2.11 | 1.00× |
| Average | | | **2.431** | 1.53 | 1.59× |

Step 1 is understated by a factor of **2.94**. The reason is in plain sight in the paper's own recipe: **four equivalents of sodium bromate** and two of sodium bisulfite, for a reaction that needs one bromine atom. At 150.89 and 104.06 g/mol those two salts weigh 48.70 g against 10.32 g of substrate, so 83 % of the mass charged is the oxidant pair. The bromination is not the greenest step in the route; by the paper's own measure it is the worst, and the step it replaced is not the one that matters most.

**How much excess does the printed 1.28 correspond to?** The E-factor is linear in the charge, so this inverts exactly. Holding the 2:1 bromate-to-bisulfite ratio, **1.47 equivalents** of sodium bromate would give an E-factor of 1.28. At a single equivalent it would be 0.82.

<!-- fig:equiv -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="A straight rising line. At four equivalents the E-factor is 3.76; the printed 1.28 corresponds to about 1.47 equivalents." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Step 1: waste against how much bromate is charged</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Step 1: waste against how much bromate is charged</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Equivalents of sodium bromate (bisulfite at half that)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">E-factor (kg per kg)</text><line x1="58" x2="546" y1="204.3" y2="204.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="199.3" text-anchor="end" style="fill:var(--muted)">printed 1.28</text><line x1="176.7" x2="176.7" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="172.7" y="62" text-anchor="end" style="fill:var(--muted)">1.47 equiv</text><line x1="485" x2="485" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="481" y="78" text-anchor="end" style="fill:var(--muted)">4 equiv used</text><path d="M58 254.9L73.3 248.4L88.5 241.9L103.8 235.4L119 228.9L134.3 222.4L149.5 215.9L164.8 209.4L180 202.9L195.3 196.4L210.5 189.9L225.8 183.4L241 177L256.3 170.5L271.5 164L286.8 157.5L302 151L317.3 144.5L332.5 138L347.8 131.5L363 125L378.3 118.5L393.5 112L408.8 105.5L424 99L439.3 92.5L454.5 86.1L469.8 79.6L485 73.1L500.3 66.6L515.5 60.1L530.8 53.6L546 47.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="485" cy="73.1" r="5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">E-factor</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">The paper’s charge</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The E-factor of the bromination is almost all reagent excess. At the four equivalents of sodium bromate the paper charges it is 3.76; the printed 1.28 is what 1.47 equivalents would give.</figcaption></figure>
<!-- /fig:equiv -->

That is worth saying as a recommendation and not only as a correction: the reported figure is achievable, and the way to achieve it is to cut the bromate charge, not to change the solvent.

**Step 3: what the E-factor leaves out.** The paper's definition excludes solvents, and in this route solvents are nearly all of the mass. Converting the stated volumes at handbook densities (**our assumption** — the paper gives volumes), step 1 uses about **1,140 g** of dichloroethane, water, dichloromethane, brine and petroleum ether, step 2 about **350 g** and step 3 about **1,020 g**. Process mass intensity, the metric that counts everything, then runs

| Step | PMI, reagents only | PMI, with solvent and work-up | Solvent share |
|---|---|---|---|
| 1 | 4.76 | **97** | 95.1 % |
| 2 | 2.43 | **37** | 93.4 % |
| 3 | 3.10 | **114** | 97.3 % |

<!-- fig:pmi -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Three steps. Counting reagents only the intensity is about 2 to 5 kg per kg; counting the stated solvents it is 37 to 114 kg per kg." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Process mass intensity: reagents, then everything</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Process mass intensity: reagents, then everything</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--line)"/><text x="52" y="190.6" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="114.3" x2="114.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="114.3" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="489.7" x2="489.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="489.7" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Step</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">kg of material per kg of product</text><circle cx="114.3" cy="263.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="267.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="489.7" cy="266.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="114.3" cy="106.3" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="208.9" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="489.7" cy="76.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Reagents only (the paper’s basis)</text><circle cx="326.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="337.6" y="40" style="fill:var(--muted)">With solvents and work-up</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The same three steps, with the solvent and work-up volumes the paper states converted to mass at handbook densities (our assumption). Reagents alone give 4.8, 2.4, 3.1 kg per kg; including solvent, 97, 37, 114.</figcaption></figure>
<!-- /fig:pmi -->

A route whose waste is 95 % or more solvent is the normal case in fine-chemical synthesis, and it is why the pharmaceutical industry's own metric is PMI rather than a reagent-only E-factor. Nothing here says the route is bad; it says the published number describes a small part of the mass. Reporting the E-factor **with and without solvent** — which the tool does side by side — makes the comparison between two routes honest.

**One tool reading worth explaining.** For step 1 the tool reports a reaction mass efficiency of **120 %**, which is impossible. That is the tool telling the truth about the input: reaction mass efficiency divides the product by the mass of the *weighed reactants in the equation*, and the bromine in that equation was generated in the flask and never weighed. An RME above 100 % is a reliable signal that a reactant is missing from the weighing, and it is exactly the situation an in-situ reagent creates. The E-factor and PMI are unaffected, because the bromate and bisulfite are entered as other materials.

## How we made the graphs

Every chart and every number comes from `scripts/blog-figures/baloxavir-intermediate-green-route-bromate-excess-e-factor.mjs` in fibub's public code.

It calls `atomEconomy`, `carbonEconomy`, `parseOthers` and `metrics` from `src/lib/sci/green.ts` — the whole of the green chemistry metrics tool's maths — and `parseEquation`, `balance`, `parseFormula` and `molarMass` from `src/lib/sci/chem.ts`, which are the equation balancer and the molar mass calculator.

From the paper: the three reaction descriptions, every reagent amount in millimoles or grams, the three product masses, and the solvent volumes. From standard atomic weights: all molar masses. **Ours**, and marked as such in the script: the molecular formulas (confirmed by the paper's own mass-to-millimole pairs), the solvent densities, and the choice to hold the bromate-to-bisulfite ratio fixed in Figure 2.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/green-chemistry-metrics.mjs` on every change to fibub. New with this article, that file pins the metrics to closed forms:

- **Fischer esterification**, the tool's own example: ethyl acetate from acetic acid and ethanol has an atom economy of exactly M(ester)/(M(acid) + M(alcohol)) = 83.03 %, and its carbon economy is exactly 100 % because no carbon leaves.
- **This route's three atom economies** must be 75.62, 73.15 and 64.41 %, each the molar-mass ratio of its own balanced equation, and the third step's carbon economy must be exactly **7/8** because two of sixteen carbons leave as CO and CO₂.
- **The E-factor identity**: with no other materials and no solvent, E = (Σ reactant mass)/product − 1 and PMI = E + 1, tested on step 3 to one part in 10¹².
- **The three steps' recomputed E-factors** must be 3.764, 1.429 and 2.100, and their yields 82.32, 90.63 and 87.21 %, the last three against the paper's printed 82.2, 90.7 and 87.1.
- **The in-situ reagent case**: step 1's reaction mass efficiency must come out above 100 %, so the signal described above cannot be lost.
- **The water split**: a 100 g water line must move the E-factor but not the water-free one, and PMI must always exceed the E-factor by exactly 1.

## Check it yourself

On the [[green-chemistry-metrics|Green chemistry metrics]] page, reproduce step 3, the step whose published figure is right:

1. In **Reaction**, type `C14H10F2O2S + C2O2Cl2 = C14H8F2OS + CO + CO2 + HCl`. The coefficients are worked out for you; the hydrogen chloride takes a 2.
2. Set **Wanted product** to `C14H8F2OS`. You should see an atom economy of **64.4 %** and a carbon economy of **87.5 %**.
3. In the table of what you used, enter **11.2** g against C₁₄H₁₀F₂O₂S and **9.138** g against C₂O₂Cl₂ (72 mmol of oxalyl chloride). Leave the products blank.
4. Set **Product isolated (g)** to **9.14**.
5. In **Everything else**, replace the lines with a single line: `aluminium chloride, 8.0`.
6. You should read a yield of **87.2 %**, an **E-factor of 2.10** and a **PMI of 3.10** — against the paper's printed 2.11.
7. Now do step 1: reaction `C8H6F2O2 + Br2 = C8H5BrF2O2 + HBr`, product `C8H5BrF2O2`, **10.32** g of the acid with the bromine left blank, product **12.39** g, and two other lines, `sodium bromate, 36.214` and `sodium bisulfite, 12.487`. The E-factor is **3.76**, not 1.28. Change the two salt masses to 13.33 and 4.59 g (1.47 equivalents) and it falls to **1.28**.

## What researchers can use it for

- **Audit a published green metric in one screen.** Enter the reaction and the amounts the paper states. If one step reproduces and another does not, the one that reproduces fixes the definition, and the gap in the others is a finding rather than a disagreement about method.
- **Price a reagent excess before you run it.** The E-factor is linear in each reagent's charge, so the tool turns "four equivalents" straight into kilograms of waste per kilogram of product, and inverts to say what charge a target figure needs.
- **Report with and without solvent, every time.** The two numbers here differ by a factor of twenty to forty. Quoting only the reagent-based one makes two routes with very different solvent loads look identical.
- **Find the ceiling before optimising.** Multiplying the steps' atom economies gives the best a route can do, here 35.6 %. If a target is above that, no amount of yield work will reach it; the route has to change.
- **Catch an un-weighed reagent.** A reaction mass efficiency above 100 % means something in the balanced equation was never put on the balance — an in-situ reagent, a gas, or a transcription slip.

## The fine print

The paper is open access under CC BY 4.0; the licence and the absence of a retraction or correction notice were taken from its Crossref record and from the PDF's own first page, both checked on 8 December 2026.

Nothing in this article disputes the chemistry. The yields reproduce, the structures are self-consistent, the route works, and the solvent and reagent substitutions the authors make are real improvements on the ones they replace. What the recomputation shows is narrower: by the paper's own definition and the paper's own amounts, the bromination's E-factor is 3.76 rather than 1.28, the three-step average is 2.43 rather than 1.53, and the number that would move the route most is the bromate charge.

The solvent-inclusive PMI figures depend on our density assumptions and on volumes the paper gives only for some operations — the 1 N hydrochloric acid and the catalytic dimethylformamide in step 3 have no stated volume, so they are left out and the PMI figures are, if anything, low. One naming point, for anyone searching: the product the paper names as a dibenz[b,e]thiophene-11-one is, from the structure its own route builds, the seven-membered dibenzothiepinone of baloxavir's core, which is how the compound is indexed elsewhere. We make no claim about the industrial route to baloxavir marboxil, which is not what this paper describes, and nothing here is advice about handling any of these reagents: bromate, oxalyl chloride and aluminium chloride are hazardous, and the authority on that is the supplier's safety data sheet.
