---
title: "Cells take four plasmids together far more often than independent uptake allows"
summary: "A 2025 study co-transfected up to four plasmids and counted cells expressing all of them. Independence predicts 0.004 %; the paper measured 5.16 %. We redo the arithmetic and recover the per-well amounts the paper never prints."
tools: [transfection-planner, moi-calculator, nucleic-acid-concentration, plasmid-map]
updated: 2026-11-30
sources:
  - "Baliga, U. K., Gurunian, A., Nogales, A., Martinez-Sobrido, L. and Dean, D. A. (2025), Electroporation- and Liposome-Mediated Co-Transfection of Single and Multiple Plasmids, Pharmaceutics 17(7): 905, doi:10.3390/pharmaceutics17070905. Licence CC BY 4.0 from the Crossref record (checked 2026-11-30); the MDPI page's rights metadata says CC BY 3.0, and Crossref is authoritative. No correction or retraction in the Crossref record. Values used here: four pCAGG plasmids carrying eCFP, eGFP, mOrange and mCherry, each 5.45 kb +/- 9 bp (5.4 kb used for the paper's own copy-number work); electroporation of 1.25 x 10^6 cells in 250 microlitres (5 x 10^6 cells/mL) in a 0.4 cm cuvette at 300 V, 2000 microfarads, 1000 ohms, 20 ms; lipofection in 12-well plates at 5 x 10^5 cells per well with a 2:5 ratio of DNA to Lipofectamine and Opti-MEM as diluent; doses of 1 to 20 micrograms per 1 x 10^6 cells; single-plasmid electroporation 3.7 % at 2 micrograms, 6.9 % at 4 and 12.4 % at 10, with no increase at 20; single-plasmid lipofection 12.4 % at 2 micrograms; constant 2 microgram total, electroporation: single 7.69 +/- 1.38 %, triple any protein 11.2 +/- 0.93 %, quadruple any protein 5.74 +/- 1.47 %, triple complete 0.91 +/- 0.21 %, quadruple complete 0.24 +/- 0.02 %; additive dosing (2 micrograms of each): triple any 16.8 +/- 1.47 %, quadruple any 26.7 +/- 7.86 %, triple complete 4.17 +/- 0.39 %, quadruple complete 5.16 +/- 1.50 %."
  - "Molar mass of double-stranded DNA from the elemental formulas of the four nucleotide residues with IUPAC standard atomic weights, as fibub's src/lib/sci/nucconc.ts computes it (circular DNA, no end water). Avogadro constant 6.02214076 x 10^23 per mole (exact SI)."
  - "The Poisson model of independent uptake (P(at least one) = 1 - e^-m, P(exactly k) = e^-m m^k / k!) is standard; fibub's implementation is in src/lib/sci/moi.ts and is checked against SciPy."
paper:
  title: "Electroporation- and Liposome-Mediated Co-Transfection of Single and Multiple Plasmids"
  authors: "Baliga UK, Gurunian A, Nogales A, Martinez-Sobrido L, Dean DA"
  journal: "Pharmaceutics"
  year: 2025
  doi: "10.3390/pharmaceutics17070905"
  url: "https://www.mdpi.com/1999-4923/17/7/905"
  licence: "CC BY 4.0"
  reviewed: true
---

If you want a cell to make three or four proteins at once, you can put each gene on its own plasmid and deliver them together. Everyone who has tried it knows that the number of cells carrying *all* of them is much smaller than the number carrying *any* of them, but how much smaller should it be? A 2025 paper in *Pharmaceutics* measured exactly that, for one, three and four plasmids, by electroporation and by lipofection, with four fluorescent proteins so every combination could be counted by flow cytometry. The result that matters for anyone planning such an experiment: with four plasmids at 2 µg each, **5.16 %** of cells expressed all four. If each plasmid found its way into a cell independently of the others, that figure would be **0.0035 %**. Plasmids travel together, by a factor of about 1,500. We worked the arithmetic with the Poisson maths behind the [[moi-calculator]], and used the [[transfection-planner]] to recover the per-well amounts the paper states only per million cells. For the molar side, how many plasmid molecules 2 µg actually is, see [[nucleic-acid-concentration]], and for the constructs themselves, [[plasmid-map]].

## The paper in brief

The authors built four plasmids on one backbone, pCAGG, each carrying a different fluorescent protein (eCFP, eGFP, mOrange, mCherry) inserted at the same site, so all four are the same size: **5.45 kb ± 9 bp**. Because the backbone and the insert site are shared, equal masses of the four plasmids are very nearly equal numbers of molecules, which is what makes the counting clean.

Cells were delivered by two routes. **Electroporation**: 1.25 × 10⁶ cells in 250 µL (5 × 10⁶ cells/mL) in a 0.4 cm cuvette, pulsed at 300 V with 2000 µF and 1000 Ω for 20 ms, then recovered into 12-well plates. **Lipofection**: 12-well plates at 5 × 10⁵ cells per well, with a 2:5 ratio of DNA to Lipofectamine and Opti-MEM as the diluent. DNA doses are given per million cells, from 1 to 20 µg.

For a single plasmid by electroporation, the share of expressing cells rose with dose (3.7 % at 2 µg, 6.9 % at 4 µg, 12.4 % at 10 µg) and stopped rising by 20 µg. Lipofection reached 12.4 % at 2 µg.

For multiple plasmids the authors compared two dosing rules. **Constant total**: 2 µg altogether, split between the plasmids (0.67 µg each for three, 0.5 µg each for four). **Additive**: 2 µg of *each* plasmid, so the total grows with the number of plasmids. They then reported two things separately: the share of cells expressing **any** of the proteins, and the share expressing **all** of them (complete co-transfection).

| Electroporation | Any protein | All of them |
|---|---|---|
| Single plasmid, 2 µg | 7.69 ± 1.38 % | - |
| Triple, constant 2 µg total | 11.2 ± 0.93 % | 0.91 ± 0.21 % |
| Quadruple, constant 2 µg total | 5.74 ± 1.47 % | 0.24 ± 0.02 % |
| Triple, additive (2 µg each) | 16.8 ± 1.47 % | 4.17 ± 0.39 % |
| Quadruple, additive (2 µg each) | 26.7 ± 7.86 % | 5.16 ± 1.50 % |

Those are the paper's own stated values, quoted as facts. Every table and figure in the article is an image or unavailable through the web page, so no data series is reproduced here; everything below is recomputed from the numbers in that table and from the stated set-up.

## Checked with the tools

### What 2 µg of a 5.45 kb plasmid actually is

Doses in micrograms hide the thing that matters, which is how many molecules each cell is offered. fibub's nucleic-acid maths builds the molar mass of double-stranded DNA from the elemental formulas of the four nucleotide residues, and treats a plasmid as circular (no water at the ends). For 5,450 bp that gives **3,367,550 g/mol**, so 2 µg is

2000 ng ÷ 3,367,550 g/mol × 1000 = **0.594 pmol** = **3.58 × 10¹¹ molecules**.

Spread over a million cells, that is about **358,000 plasmid molecules offered per cell**. (At the 5.4 kb the paper uses for its own copy-number work it is 361,000; the difference is under 1 %.) Against that, **7.69 %** of cells expressing the plasmid is a sobering number: well over a third of a million copies per cell on average, and nine cells in ten show nothing. The bottleneck is not supply.

### Independence predicts the wrong answer by three orders of magnitude

Now the central question. Take the paper's own single-plasmid figure at 2 µg per million cells, 7.69 %, as the probability that one plasmid gets in and is expressed. If the four plasmids behave independently, the arithmetic is the same as the multiplicity-of-infection arithmetic in the [[moi-calculator]]: a Poisson mean of m = −ln(1 − 0.0769) = **0.0800** successful deliveries per cell per plasmid, with

- P(expresses a given plasmid) = 1 − e^(−m) = 7.69 % (by construction)
- P(expresses any of k) = 1 − e^(−k m)
- P(expresses all k) = (1 − e^(−m))^k

<!-- fig:independence -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The share of cells expressing every delivered plasmid, on a logarithmic scale. The independent-uptake line falls steeply with the number of plasmids while the measured points stay near 5 per cent, a gap of 92 times at three plasmids and about 1480 at four." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cells expressing every plasmid: measured and if uptake were independent</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cells expressing every plasmid: measured and if uptake were independent</text><line x1="58" x2="546" y1="225" y2="225" style="stroke:var(--line)"/><text x="52" y="229" text-anchor="end" style="fill:var(--muted)">0.01</text><line x1="58" x2="546" y1="172" y2="172" style="stroke:var(--line)"/><text x="52" y="176" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="119" y2="119" style="stroke:var(--line)"/><text x="52" y="123" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="66" y2="66" style="stroke:var(--line)"/><text x="52" y="70" text-anchor="end" style="fill:var(--muted)">10</text><line x1="85.9" x2="85.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="85.9" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="225.3" x2="225.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="225.3" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="364.7" x2="364.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="364.7" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="504.2" x2="504.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="504.2" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Plasmids delivered together</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cells expressing all of them (%)</text><path d="M85.9 72L155.6 101.5L225.3 131L295 160.6L364.7 190.1L434.5 219.6L504.2 249.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="85.9" cy="72" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="364.7" cy="86.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="504.2" cy="81.2" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">If uptake were independent</text><circle cx="276.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="287.2" y="40" style="fill:var(--muted)">Measured</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Complete co-transfection, measured against the independent-uptake prediction, on a logarithmic scale. The line is the MOI calculator's Poisson maths applied to the paper's own 7.69 % single-plasmid rate; the dots are the paper's stated values for one, three and four plasmids at 2 µg each. The two agree by construction at one plasmid and diverge by about 1,500 times at four.</figcaption></figure>
<!-- /fig:independence -->

| Additive dosing | Any protein, observed | Any, if independent | All, observed | All, if independent | Ratio |
|---|---|---|---|---|---|
| Triple (2 µg each) | 16.8 % | 21.3 % | 4.17 % | 0.0455 % | 92 × |
| Quadruple (2 µg each) | 26.7 % | 27.4 % | 5.16 % | 0.0035 % | 1,476 × |

Look at the two halves of that table separately, because they say opposite things.

**"Any protein" is almost exactly what independence predicts.** For four plasmids, 27.4 % predicted against 26.7 % measured is agreement to better than the paper's own ± 7.86 % error. For three, 21.3 % against 16.8 % is within about three standard errors. Nothing exotic is needed.

**"All of them" is not remotely what independence predicts.** It is out by a factor of 92 for three plasmids and about 1,480 for four. The direction is as important as the size: the measured value is far *higher*. Cells are not sampling plasmids one at a time out of a well-mixed pool. A cell that takes up one plasmid molecule is a cell that takes up thousands, and they come from the same local mixture, so they carry all the species that were in the dish.

That is a comfortable result for anyone doing multi-gene work, and it is worth stating as a rule of thumb. The *proportion* of expressing cells that express everything is what the experiment really measures: 4.17 ÷ 16.8 = **24.8 %** of expressing cells carried all three, and 5.16 ÷ 26.7 = **19.3 %** carried all four. That is the number to plan with, not a product of single-plasmid efficiencies.

### A competent-subpopulation model gets closer, and then fails usefully

If plasmids come in bundles, the simplest next model is two-stage: a fraction *f* of cells are competent on a given day (good membrane state, right cell-cycle phase), and within those cells each plasmid species arrives with a Poisson mean *m*. Then *any* = f(1 − e^(−k m)) and *all* = f(1 − e^(−m))^k. Two measurements fix two unknowns.

Fitting to the additive triple (any 16.8 %, all 4.17 %) gives **f = 17.8 %** competent and **m = 0.958** per plasmid within them: about one effective delivery per plasmid per competent cell. Used to predict the quadruple condition, it gives any **17.4 %** and all **2.57 %**, against 26.7 % and 5.16 % measured.

So the two-stage model is the right order of magnitude but low by about a factor of two, and it fails in an informative way: it *cannot* predict a rise in "any protein" from 16.8 % to 26.7 %, because f is fixed and f is the ceiling. The additive quadruple condition used 8 µg of total DNA against 6 µg for the triple, and the single-plasmid dose response in the same paper shows efficiency still climbing between 4 and 10 µg. The competent fraction is not a property of the cells alone; it rises with total DNA. The constant-total series shows the matching opposite behaviour, with "any protein" falling from 11.2 % (triple) to 5.74 % (quadruple) when the same 2 µg is split four ways instead of three.

That is the practical lesson of the paper restated: for multi-plasmid work, **dose each plasmid fully and let the total rise**, rather than holding the total constant.

### A control value that appears twice, with two different numbers

One number in the paper deserves a flag. The single-plasmid electroporation dose response gives **3.7 %** at 2 µg per million cells, while the single-plasmid control in the multiplasmid experiment gives **7.69 ± 1.38 %** at the same dose. The two differ by a factor of 2.08, and the error bar on the second does not reach the first.

We used the higher value throughout, because it is the control run alongside the co-transfection conditions. If the lower one is used instead, independence predicts any = 10.7 % (triple) and 14.0 % (quadruple) and all = 0.0051 % and 0.0002 %. The conclusion about "all" survives either way, and in fact gets stronger: the gap widens from 92 × to 820 × for three plasmids. The conclusion about "any" does not survive: with 3.7 % as the input, independence under-predicts the measurements rather than matching them. Anyone building on this paper should settle which single-plasmid control belongs with which experiment before using it as a baseline.

### The per-well amounts, recovered

The paper gives doses per million cells and plates 5 × 10⁵ cells per well, so the per-well dose is **half** the quoted figure: 2 µg per million cells is **1.0 µg (1000 ng) per well** of a 12-well plate. The 2:5 DNA-to-Lipofectamine ratio is **2.5 µL of reagent per µg of DNA**, so each well gets **2.5 µL**. Neither number appears in the paper; both follow from what it does say.

Two things are worth noticing. First, fibub's made-up default for a 12-well plate is 1000 ng of DNA at 3 µL per µg: the recovered dose lands exactly on it, and the ratio within 20 %. The tool's starting amounts are honest guesses and this is a nice independent check on them. Second, for electroporation the dose is per *cuvette*, not per well: 1.25 × 10⁶ cells per cuvette at 2 µg per million is **2.5 µg per cuvette**, recovered into 2 or 3 wells at 5 × 10⁵ cells each (1.25 ÷ 0.5 = 2.5 wells). The paper's two statements about cell density, 1.25 × 10⁶ in 250 µL and 5 × 10⁶ cells/mL, agree exactly, which is a small but real consistency check.

Putting the four plasmids in triplicate on a 12-well plate, the planner's pipetting table (with a 10 % spare margin and a 500 ng/µL stock, **our assumption**) comes out as 6.6 µL of DNA into 158.4 µL of Opti-MEM per condition, 173.25 µL drawn from a shared reagent mix of 762.3 µL (36.3 µL of Lipofectamine in 726 µL of Opti-MEM), and 102.5 µL of complex into each well's 1000 µL of medium: **10.3 % of the medium**, comfortably inside the usual rule of about a tenth.

<!-- fig:dose -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Reagent and DNA volumes per well of a 12-well plate against the DNA dose per million cells, from the Transfection planner. At 20 micrograms per million cells the reagent is 25 microlitres and the DNA 20 microlitres from a 500 nanogram per microlitre stock." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What each dose costs at the bench, per 12-well well</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What each dose costs at the bench, per 12-well well</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="160.7" x2="160.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="160.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="289.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="417.6" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">DNA dose (µg per 10⁶ cells)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Volume per well (µL)</text><line x1="58" x2="546" y1="71.6" y2="71.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="66.6" text-anchor="end" style="fill:var(--muted)">the 50 µL DNA tube</text><path d="M58 247.5L64.4 246.4L70.8 245.2L77.3 244.1L83.7 243L90.1 241.9L96.5 240.7L102.9 239.6L109.4 238.5L115.8 237.3L122.2 236.2L128.6 235.1L135.1 234L141.5 232.8L147.9 231.7L154.3 230.6L160.7 229.5L167.2 228.3L173.6 227.2L180 226.1L186.4 224.9L192.8 223.8L199.3 222.7L205.7 221.6L212.1 220.4L218.5 219.3L224.9 218.2L231.4 217.1L237.8 215.9L244.2 214.8L250.6 213.7L257.1 212.5L263.5 211.4L269.9 210.3L276.3 209.2L282.7 208L289.2 206.9L295.6 205.8L302 204.7L308.4 203.5L314.8 202.4L321.3 201.3L327.7 200.1L334.1 199L340.5 197.9L346.9 196.8L353.4 195.6L359.8 194.5L366.2 193.4L372.6 192.3L379.1 191.1L385.5 190L391.9 188.9L398.3 187.7L404.7 186.6L411.2 185.5L417.6 184.4L424 183.2L430.4 182.1L436.8 181L443.3 179.9L449.7 178.7L456.1 177.6L462.5 176.5L468.9 175.3L475.4 174.2L481.8 173.1L488.2 172L494.6 170.8L501.1 169.7L507.5 168.6L513.9 167.5L520.3 166.3L526.7 165.2L533.2 164.1L539.6 162.9L546 161.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 248.4L64.4 247.5L70.8 246.6L77.3 245.7L83.7 244.8L90.1 243.9L96.5 243L102.9 242.1L109.4 241.2L115.8 240.3L122.2 239.4L128.6 238.5L135.1 237.6L141.5 236.7L147.9 235.8L154.3 234.9L160.7 234L167.2 233.1L173.6 232.2L180 231.3L186.4 230.4L192.8 229.5L199.3 228.6L205.7 227.7L212.1 226.8L218.5 225.8L224.9 224.9L231.4 224L237.8 223.1L244.2 222.2L250.6 221.3L257.1 220.4L263.5 219.5L269.9 218.6L276.3 217.7L282.7 216.8L289.2 215.9L295.6 215L302 214.1L308.4 213.2L314.8 212.3L321.3 211.4L327.7 210.5L334.1 209.6L340.5 208.7L346.9 207.8L353.4 206.9L359.8 206L366.2 205.1L372.6 204.2L379.1 203.3L385.5 202.4L391.9 201.5L398.3 200.6L404.7 199.7L411.2 198.8L417.6 197.9L424 197L430.4 196.1L436.8 195.2L443.3 194.3L449.7 193.4L456.1 192.5L462.5 191.6L468.9 190.7L475.4 189.8L481.8 188.9L488.2 188L494.6 187.1L501.1 186.2L507.5 185.3L513.9 184.4L520.3 183.5L526.7 182.6L533.2 181.7L539.6 180.8L546 179.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Lipofectamine at 2:5</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">DNA at 500 ng/µL</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The Transfection planner's per-well volumes across the paper's dose range, for a 12-well plate at 5 x 10⁵ cells per well, a 2:5 DNA-to-Lipofectamine ratio and a 500 ng/µL stock (our assumption). The dashed line is the 50 µL DNA tube the default 100 µL of diluent splits into.</figcaption></figure>
<!-- /fig:dose -->

Figure 2 shows where the paper's dose range starts to strain the pipetting. The reagent volume climbs from 1.25 µL at the lowest dose to 25 µL at the highest. The DNA volume depends on the stock: at the top dose, 10 µg per well needs a stock of at least **200 ng/µL** to fit in the 50 µL DNA tube at all, and the planner refuses a weaker one with exactly that message. A 100 ng/µL miniprep would need 100 µL, which is twice the tube.

| Check | The paper states | What the tools give |
|---|---|---|
| Plasmid molar amount | 5.45 kb, 2 µg doses | 3,367,550 g/mol; 0.594 pmol; 3.58 × 10¹¹ molecules |
| Copies offered per cell | not stated | about 358,000 per cell at 2 µg per 10⁶ |
| DNA per well, 12-well plate | 2 µg per 10⁶ cells, 5 × 10⁵ per well | 1000 ng per well |
| Lipofectamine per well | "2:5 ratio of DNA/Lipofectamine" | 2.5 µL per µg, so 2.5 µL per well |
| Complex as a share of medium | not stated | 102.5 µL in 1000 µL = 10.3 % |
| Cuvette density | 1.25 × 10⁶ in 250 µL; 5 × 10⁶ /mL | consistent; 2.5 µg per cuvette, 2.5 wells |
| Quadruple, all four | 5.16 ± 1.50 % | 0.0035 % if uptake were independent (1,480 ×) |
| Triple, all three | 4.17 ± 0.39 % | 0.0455 % if independent (92 ×) |
| Quadruple, any protein | 26.7 ± 7.86 % | 27.4 % if independent: agreement |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/four-plasmid-co-transfection-beats-independent-uptake-prediction.mjs` in fibub's public code. It calls `plan`, `autoLayout`, `countWells` and `STARTS` from `src/lib/sci/transfection.ts` (the [[transfection-planner]]), `pAtLeast` and `moiForShare` from `src/lib/sci/moi.ts` (the [[moi-calculator]]), and `molarMass` with `NA` from `src/lib/sci/nucconc.ts` (the [[nucleic-acid-concentration]] tool).

Inputs taken from the paper's text: the plasmid size, the two delivery set-ups, the cell numbers, the 2:5 ratio, the dose range and the ten efficiency figures in the table above. **Our assumptions**, which the paper does not state: a 500 ng/µL plasmid stock and a 10 % spare margin for the pipetting plan; 100 µL of diluent per well split evenly between the two tubes, which is the tool's 12-well default; and that the four plasmids are equimolar at equal mass, which follows from their shared backbone and stated size but is our inference. The two-stage fit is **ours**, not the paper's; the paper has a model of its own that we could not read, so nothing here should be taken as a description of it. Nothing is fitted to the paper's data series, which are not available as numbers.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/transfection-planner.mjs`, `tests/sci-tools/moi-calculator.mjs` and `tests/sci-tools/nucleic-acid-concentration.mjs` on every change to fibub:

- The planner's whole pipetting table was checked against an independent NumPy script on 300 random plates, conditions and amounts: 7,454 values, none differing by more than 10⁻⁹, plus a hand-worked example.
- The Poisson functions (share of cells with exactly k and with at least k events, and the inverse: the mean needed for a given share) are pinned against an independent Python script using 60-digit Decimal Poisson sums and bisection, over random cases.
- The molar masses, copy numbers and concentration factors are pinned against hand calculations from the residue formulas (A260 of 2.54 gives 127 ng/µL as double-stranded DNA, and the copies in a 2.1 Mbp circle at 40 ng/µL).

New with this article, in `tests/sci-tools/transfection-planner.mjs`:

- The paper's recovered per-well plan: 1000 ng of DNA at 2.5 µL per µg must give **2.5 µL** of reagent per well, a **50 µL** DNA tube, a **52.5 µL** reagent tube and **102.5 µL** of complex per well, and the four-condition triplicate plan must need a **762.3 µL** reagent mix holding **36.3 µL** of reagent.
- At 10 µg per well the planner must refuse a 100 ng/µL stock and say the minimum is **200 ng/µL**.
- A 5,450 bp circular plasmid must weigh **3,367,550 g/mol**, so 2 µg is **0.5939 pmol** and **3.577 × 10¹¹** molecules.
- Independent uptake at a 7.69 % single-plasmid rate must give **21.34 %** for any of three and **0.045476 %** for all three, and **27.39 %** and **0.0034971 %** for four, with the Poisson and plain-product routes agreeing to 10⁻¹².

## Check it yourself

On the [[transfection-planner]] page:

1. In **Plate and amounts per well**, set *Plate* to **12-well**. The starting amounts appear: *DNA per well (ng)* **1000**, *Reagent per µg DNA (µL)* **3**, *Diluent per well (µL)* **100**, *Diluent in the DNA tube (%)* **50**, *Medium per well (µL)* **1000**.
2. Change *Reagent per µg DNA (µL)* to **2.5**, the paper's 2:5 ratio. Leave *Spare (%)* at **10**.
3. In **Conditions**, add four conditions of type **Construct (plasmid)** named **eCFP**, **eGFP**, **mOrange** and **mCherry**, each with *Stock ng/µL* **500** and *Replicates* **3**. Press **Auto layout** in **Plate map**: all twelve wells fill.
4. The **Pipetting plan** reads **6.6 µL** of DNA plus **158 µL** of diluent per condition tube, **173 µL** of reagent mix per condition, and a shared mix of **762 µL** made from **36.3 µL** of reagent and **726 µL** of diluent. Each well gets **103 µL** of complex into **1000 µL** of medium.
5. Now set *DNA per well (ng)* to **10000**, the paper's top dose of 20 µg per million cells. With the 500 ng/µL stock it still works (20 µL per well). Change one condition's *Stock ng/µL* to **100** and the plan turns red: the DNA no longer fits in the 50 µL tube and it tells you the stock needs to be at least **200 ng/µL**.
6. On the [[moi-calculator]] page, in **How many cells get 0, 1, 2 … particles**, set *MOI* to **0.08** and *…with at least this many particles* to **1**. The share reads **7.69 %**: the single-plasmid rate turned into a per-cell mean. Now set *MOI* to **0.32**, four times as much, and the share becomes **27.4 %**, which is the paper's quadruple "any protein" figure of 26.7 % almost exactly.

## What researchers can use it for

- **Planning a multi-plasmid experiment honestly.** Do not multiply single-plasmid efficiencies: this paper shows that under-predicts complete co-transfection by two to three orders of magnitude. Use the measured share of expressing cells that carry everything, about a fifth to a quarter here, and size the experiment from that. The [[moi-calculator]]'s Poisson card gives the independence floor for comparison.
- **Turning a dose per million cells into a dose per well.** Papers and kit inserts disagree about the unit. The [[transfection-planner]] takes amounts per well and scales to the plate, so converting once at the start removes a whole class of mistake.
- **Checking a plasmid stock is strong enough before the day.** The planner refuses a stock too dilute to fit in the DNA tube and tells you the minimum concentration. Worth running before a large plate, not during it.
- **Reporting the molar dose.** "2 µg" means a different number of molecules for a 3 kb and a 12 kb plasmid. Quoting pmol or copies per cell as well, from [[nucleic-acid-concentration]], makes two papers comparable. For co-transfection it also decides whether "equal amounts" means equal mass or equal moles.
- **Teaching Poisson statistics with something at stake.** The gap between 0.0035 % and 5.16 % is the clearest demonstration we have seen that biological uptake is not independent sampling, and both numbers come from one line of arithmetic.

## The fine print

This article recomputes values from those stated in the paper's text; it does not reproduce the paper's data, and no table or figure of the paper is copied. The paper's own mathematical model is published as a figure we could not read, so none of the modelling here should be attributed to the authors: the Poisson independence calculation and the two-stage fit are ours, and the two-stage fit uses two measurements to set two parameters, so its agreement with those two is not evidence of anything. Its prediction for the quadruple condition is the only real test, and it is low by about a factor of two.

Both "independent uptake" calculations assume the single-plasmid rate measured alongside is the right baseline, and the paper carries two different values for it. We say so above and give both.

The [[transfection-planner]]'s starting amounts per well are rounded figures made up by fibub, not from any kit insert: type the amounts your own reagent's instructions give. Nothing here is a protocol.

The paper is open access under CC BY 4.0, taken from its Crossref record on 2026-11-30, which carries no correction or retraction. The MDPI page's rights metadata states CC BY 3.0, a known error in MDPI's metadata, so we used Crossref.
