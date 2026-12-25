---
title: "An RPA reaction written as 47.5 µL: the pipetted volumes only add up at 50 µL"
summary: "A 2025 canine parvovirus assay prints its reaction recipes but not its final concentrations. Recomputing them shows the stated 47.5 µL total leaves the magnesium double-counted, and recovers the plasmid copy number from first principles."
tools: [pcr-master-mix, nucleic-acid-concentration, qpcr-analyser, solution-calculator, sequence-tools]
updated: 2026-11-30
sources:
  - "Weng S, Cui Y, Ma S, Lian K, Zhang M, Wang L, Dou X, Huang R, Zhang L, Wang Y (2025), Establishment and application of a fluorescence-based nucleic acid detection system for canine parvovirus, Frontiers in Veterinary Science 12: 1691815, doi:10.3389/fvets.2025.1691815. Licence CC BY 4.0, taken from Crossref (one licence entry, https://creativecommons.org/licenses/by/4.0/, content-version vor) and confirmed by the Creative Commons Attribution sentence printed in the article PDF, both checked 2026-11-30. Values used here, all from the paper's methods and results text: the RPA mixture as 29.5 µL rehydration buffer, 2.4 µL of each primer at 10 µM, 1 µL of template at 20 ng/µL and 2.5 µL of 280 mM magnesium acetate, with water to a stated final volume of 47.5 µL, incubated at 39 degrees C for 20 min; the qPCR mixture as 10 µL of 2x probe master mix, 0.4 µL of each primer at 10 µM, 0.2 µL of probe at 10 µM and 1 µL of template, with water to a stated total of 20 µL; a 7,176 bp plasmid standard at 866 ng/µL said to be 1.1 x 10^11 copies/µL, diluted to a working 1 x 10^7 copies/µL; 35 clinical samples with 35, 29 and 30 positives by the three methods."
  - "The nominal recipe of a commercial recombinase polymerase amplification kit (59 % rehydration buffer, 480 nM of each primer, 14 mM magnesium acetate in a 50 µL reaction) is a standard published format for this chemistry; we use it only as the yardstick the recomputed numbers are compared with."
  - "The copy-number arithmetic uses Avogadro's number and the conventional average mass of a base pair of double-stranded DNA (650 g/mol, the figure almost every copy-number calculator uses; 660 g/mol is also common)."
paper:
  title: "Establishment and application of a fluorescence-based nucleic acid detection system for canine parvovirus"
  authors: "Weng S, Cui Y, Ma S, Lian K, Zhang M, Wang L, Dou X, Huang R, Zhang L, Wang Y"
  journal: "Frontiers in Veterinary Science"
  year: 2025
  doi: "10.3389/fvets.2025.1691815"
  url: "https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2025.1691815/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A methods section that lists volumes but not final concentrations is the normal way to write a molecular assay, and it hides a surprising amount. Volumes are what you pipette; concentrations are what the enzyme sees. Turning one into the other is a single division, but nobody does it, so a recipe that cannot be right can sit in print unchallenged. This article takes a 2025 assay for canine parvovirus, re-derives every final concentration from the printed volumes, and finds that the stated reaction volume and the stated component list do not fit together: the magnesium is counted twice. The same arithmetic recovers the plasmid copy number the paper reports, from the plasmid's length and mass alone. This is an audit of published arithmetic, not a comment on the assay's performance. The tools that do the work are the [[pcr-master-mix|PCR master mix calculator]], the [[nucleic-acid-concentration|nucleic acid concentration tool]] and the [[solution-calculator]].

## The paper in brief

The authors built a detection system for canine parvovirus (CPV) around **recombinase polymerase amplification** (RPA), an isothermal method that copies DNA at body temperature instead of cycling it between 95 °C and 60 °C. They screened three primer pairs and four probe lengths, settled on one pair and one probe, and compared the finished assay with a lateral-flow strip and with a conventional TaqMan qPCR on 35 suspected clinical faecal samples.

For the numbers, the useful parts are the two recipes. The RPA reaction is given as 29.5 µL of rehydration buffer, 2.4 µL of each primer at 10 µM, 1 µL of template at 20 ng/µL and 2.5 µL of 280 mM magnesium acetate, with nuclease-free water bringing the mixture "to the final volume of 47.5 µL", incubated at 39 °C for 20 minutes. The qPCR is 10 µL of 2× probe master mix, 0.4 µL of each primer at 10 µM, 0.2 µL of probe at 10 µM, 1 µL of template and water to 20 µL. The standard was a 7,176 bp plasmid at 866 ng/µL, said to be 1.1 × 10¹¹ copies/µL and diluted to a working 1 × 10⁷ copies/µL.

Not one final concentration is printed. Every one of them follows from what is.

## Checked with the tools

### 1. The RPA reaction: 47.5 µL leaves the magnesium counted twice

Add up the components the paper lists: 29.5 + 2.4 + 2.4 + 1 + 2.5 = **37.8 µL**. That leaves 9.7 µL of water to reach 47.5 µL, and the final concentrations work out at **505.3 nM** for each primer and **14.74 mM** magnesium acetate.

Those are odd numbers. Now assume the reaction is 50 µL instead:

| Quantity | At a 47.5 µL total | At a 50 µL total |
| --- | --- | --- |
| Water to add | 9.7 µL | 12.2 µL |
| Each primer, final | 505.3 nM | **480.0 nM** |
| Magnesium acetate, final | 14.74 mM | **14.00 mM** |
| Rehydration buffer share | 62.1 % | **59.0 %** |

At 50 µL all three land exactly on the nominal recipe for this chemistry: 480 nM primers, 14 mM magnesium, 59 % rehydration buffer. That is not a coincidence you can get by accident with three independent quantities. Inverting each one on its own gives the same answer:

- 2.4 µL × 10 µM ÷ 0.48 µM = **50 µL**
- 2.5 µL × 280 mM ÷ 14 mM = **50 µL**

Figure 1 shows why: every final concentration in a fixed-volume mixture is proportional to 1 ÷ (total volume), so the primer curve and the magnesium curve cross their nominal values at the same place. Two curves, one crossing point.

<!-- fig:rpavol -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Final concentration as a percentage of the nominal recipe, against the total reaction volume assumed. The primer curve and the magnesium curve lie exactly on top of each other and both reach 100 per cent at 50 microlitres; at the stated 47.5 microlitres both are 5.3 per cent high." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What the printed volumes deliver, against the total assumed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What the printed volumes deliver, against the total assumed</text><line x1="58" x2="546" y1="231.7" y2="231.7" style="stroke:var(--line)"/><text x="52" y="235.7" text-anchor="end" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--line)"/><text x="52" y="175.1" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="110.6" y2="110.6" style="stroke:var(--line)"/><text x="52" y="114.6" text-anchor="end" style="fill:var(--muted)">110</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">120</text><line x1="149.5" x2="149.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="149.5" y="279" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="454.5" x2="454.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="454.5" y="279" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Total reaction volume assumed (µL)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Final concentration (% of nominal)</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="166.1" text-anchor="end" style="fill:var(--muted)">nominal recipe</text><line x1="225.8" x2="225.8" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="221.8" y="62" text-anchor="end" style="fill:var(--muted)">stated 47.5 µL</text><line x1="302" x2="302" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="78" text-anchor="start" style="fill:var(--muted)">50 µL</text><path d="M58 55.8L64.1 59.2L70.2 62.6L76.3 65.9L82.4 69.2L88.5 72.5L94.6 75.8L100.7 79L106.8 82.2L112.9 85.4L119 88.5L125.1 91.7L131.2 94.7L137.3 97.8L143.4 100.8L149.5 103.8L155.6 106.8L161.7 109.8L167.8 112.7L173.9 115.6L180 118.5L186.1 121.3L192.2 124.1L198.3 126.9L204.4 129.7L210.5 132.5L216.6 135.2L222.7 137.9L228.8 140.6L234.9 143.3L241 145.9L247.1 148.5L253.2 151.1L259.3 153.7L265.4 156.2L271.5 158.8L277.6 161.3L283.7 163.8L289.8 166.3L295.9 168.7L302 171.1L308.1 173.6L314.2 176L320.3 178.3L326.4 180.7L332.5 183L338.6 185.3L344.7 187.6L350.8 189.9L356.9 192.2L363 194.4L369.1 196.7L375.2 198.9L381.3 201.1L387.4 203.3L393.5 205.4L399.6 207.6L405.7 209.7L411.8 211.8L417.9 213.9L424 216L430.1 218.1L436.2 220.1L442.3 222.2L448.4 224.2L454.5 226.2L460.6 228.2L466.7 230.2L472.8 232.2L478.9 234.1L485 236L491.1 238L497.2 239.9L503.3 241.8L509.4 243.7L515.5 245.5L521.6 247.4L527.7 249.2L533.8 251.1L539.9 252.9L546 254.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 55.8L64.1 59.2L70.2 62.6L76.3 65.9L82.4 69.2L88.5 72.5L94.6 75.8L100.7 79L106.8 82.2L112.9 85.4L119 88.5L125.1 91.7L131.2 94.7L137.3 97.8L143.4 100.8L149.5 103.8L155.6 106.8L161.7 109.8L167.8 112.7L173.9 115.6L180 118.5L186.1 121.3L192.2 124.1L198.3 126.9L204.4 129.7L210.5 132.5L216.6 135.2L222.7 137.9L228.8 140.6L234.9 143.3L241 145.9L247.1 148.5L253.2 151.1L259.3 153.7L265.4 156.2L271.5 158.8L277.6 161.3L283.7 163.8L289.8 166.3L295.9 168.7L302 171.1L308.1 173.6L314.2 176L320.3 178.3L326.4 180.7L332.5 183L338.6 185.3L344.7 187.6L350.8 189.9L356.9 192.2L363 194.4L369.1 196.7L375.2 198.9L381.3 201.1L387.4 203.3L393.5 205.4L399.6 207.6L405.7 209.7L411.8 211.8L417.9 213.9L424 216L430.1 218.1L436.2 220.1L442.3 222.2L448.4 224.2L454.5 226.2L460.6 228.2L466.7 230.2L472.8 232.2L478.9 234.1L485 236L491.1 238L497.2 239.9L503.3 241.8L509.4 243.7L515.5 245.5L521.6 247.4L527.7 249.2L533.8 251.1L539.9 252.9L546 254.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Each primer (480 nM = 100 %)</text><line x1="285.6" x2="297.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="301.6" y="40" style="fill:var(--muted)">Magnesium acetate (14 mM = 100 %)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Every final concentration in a fixed mixture is proportional to one over the total volume, so the primer line and the magnesium line coincide exactly (the dashed line lies on the solid one). They reach the nominal recipe at 50 µL, not at the stated 47.5 µL.</figcaption></figure>
<!-- /fig:rpavol -->

The explanation is simple once you see it. In this chemistry the magnesium is added **last**, on top of the lid, and the standard protocol wording is "bring the mixture to 47.5 µL with water, then add 2.5 µL of magnesium acetate" — 47.5 + 2.5 = 50. The paper lists the magnesium among the components *and* keeps the 47.5 µL, so the same 2.5 µL is inside the total and added to it. Read with the magnesium outside the 47.5 µL, the recipe is exactly standard and the water volume is 12.2 µL. Read as literally written, it is 5.3 % over-concentrated in every component.

A reader following the paper to the letter would pipette 9.7 µL of water instead of 12.2 µL. Whether that matters to an isothermal amplification is a laboratory question; whether the recipe as printed is self-consistent is not, and it is not.

### 2. The qPCR reaction: the concentrations nobody printed

The qPCR mixture adds up cleanly: 10 + 0.4 + 0.4 + 0.2 + 1 = 12 µL, so water is **8.0 µL** and the total really is 20 µL. The PCR master mix calculator fills in the column the paper leaves out:

| Component | Stock | Per reaction | Final |
| --- | --- | --- | --- |
| Probe master mix | 2× | 10 µL | 1× |
| Forward primer | 10 µM | 0.4 µL | 0.20 µM |
| Reverse primer | 10 µM | 0.4 µL | 0.20 µM |
| TaqMan probe | 10 µM | 0.2 µL | 0.10 µM |
| Template | — | 1 µL | 20 ng |
| Water | — | 8.0 µL | — |

0.2 µM primers and a 0.1 µM probe are the textbook starting point for a TaqMan assay, so this recipe is standard and the paper simply did not say so. The useful part of running it through the tool is what comes next. Ask for a full 96-well plate with a 10 % spare margin and it gives the shopping list: 1,056 µL of master mix, 42.2 µL of each primer, 21.1 µL of probe and 844.8 µL of water, for 2,006.4 µL of mix in all, 19.0 µL per tube before the 1 µL of template. That is the number you need when you are deciding whether a tube of probe will last the study, and it takes one field change rather than a page of multiplication.

### 3. The plasmid standard, and the constant nobody states

A copy number is an over-determined quantity: if you know the mass concentration and the length, the number of molecules follows, so printing all three is a free check. The relationship is

copies per µL = (ng per µL × *N*ᴀ) ÷ (length in bp × 10⁹ × mass per bp)

The one thing you have to supply is the mass of a base pair, and that is where papers quietly differ. The figure almost every copy-number calculator uses is 650 g/mol. With 866 ng/µL, 7,176 bp and 650 g/mol the sum gives **1.118 × 10¹¹ copies/µL**, which rounds to the paper's 1.1 × 10¹¹.

The nucleic acid concentration tool does not use 650. It builds the mass from the four deoxynucleotide residues' own chemical formulas, which for an even base composition is **617.9 g/mol per base pair** — the chemically correct average. That gives **1.176 × 10¹¹ copies/µL**, which rounds to 1.2 × 10¹¹, not 1.1.

So the check both passes and says something. Figure 2 shows the whole range: only mass-per-base-pair values between about 632 and 692 g/mol round to the printed 1.1 × 10¹¹, so the paper's figure is arithmetically sound *and* tells you it was computed with the 650 (or 660) convention rather than from the residue masses. The spread between the two answers is 5 %, which is small — and bigger than the difference many studies report between methods.

That matters downstream for a reason that has nothing to do with which constant is better. The working standard is 1 × 10⁷ copies/µL, so the dilution from stock is **11,181-fold** on the 650 convention and **11,762-fold** on the exact masses — neither of them the round 10,000 or 11,000 someone might reach for. Whichever you pick, write it down: a standard curve built from a stock labelled "1 × 10¹¹" that is really 1.118 × 10¹¹ carries a 12 % offset into every point, and the [[qpcr-analyser]] will faithfully report that as a shifted intercept while leaving the slope and the efficiency untouched.

<!-- fig:copies -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 290" role="img" aria-label="Copies per microlitre against the average mass per base pair assumed. The conventional 650 g per mol gives 1.118 times ten to the eleventh; the exact residue masses, 617.9 g per mol per base pair, give 1.176. Only values between about 632 and 692 round to the 1.1 times ten to the eleventh the paper prints." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A 7,176 bp plasmid at 866 ng/µL: copies per µL</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A 7,176 bp plasmid at 866 ng/µL: copies per µL</text><rect x="214" y="32" width="293.7" height="212" style="fill:var(--accent-soft)"/><text x="360.8" y="46" text-anchor="middle" style="fill:var(--muted)">rounds to 1.1</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--line)"/><text x="52" y="248" text-anchor="end" style="fill:var(--muted)">1.00</text><line x1="58" x2="546" y1="162.5" y2="162.5" style="stroke:var(--line)"/><text x="52" y="166.5" text-anchor="end" style="fill:var(--muted)">1.10</text><line x1="58" x2="546" y1="80.9" y2="80.9" style="stroke:var(--line)"/><text x="52" y="84.9" text-anchor="end" style="fill:var(--muted)">1.20</text><line x1="58" x2="58" y1="244" y2="248" style="stroke:var(--muted)"/><text x="58" y="261" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="155.6" x2="155.6" y1="244" y2="248" style="stroke:var(--muted)"/><text x="155.6" y="261" text-anchor="middle" style="fill:var(--muted)">620</text><line x1="253.2" x2="253.2" y1="244" y2="248" style="stroke:var(--muted)"/><text x="253.2" y="261" text-anchor="middle" style="fill:var(--muted)">640</text><line x1="350.8" x2="350.8" y1="244" y2="248" style="stroke:var(--muted)"/><text x="350.8" y="261" text-anchor="middle" style="fill:var(--muted)">660</text><line x1="448.4" x2="448.4" y1="244" y2="248" style="stroke:var(--muted)"/><text x="448.4" y="261" text-anchor="middle" style="fill:var(--muted)">680</text><line x1="546" x2="546" y1="244" y2="248" style="stroke:var(--muted)"/><text x="546" y="261" text-anchor="middle" style="fill:var(--muted)">700</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--muted)"/><text x="302" y="282" text-anchor="middle" style="fill:var(--ink)">Average mass per base pair assumed (g/mol)</text><text transform="translate(14 138) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Copies per µL (× 10¹¹)</text><line x1="58" x2="546" y1="162.5" y2="162.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="157.5" text-anchor="end" style="fill:var(--muted)">paper: 1.1 × 10¹¹</text><line x1="145.3" x2="145.3" y1="32" y2="244" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="141.3" y="74" text-anchor="end" style="fill:var(--muted)">617.9 (exact)</text><line x1="302" x2="302" y1="32" y2="244" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="74" text-anchor="start" style="fill:var(--muted)">650 (convention)</text><path d="M58 71.7L62.9 73.4L67.8 75L72.6 76.7L77.5 78.3L82.4 79.9L87.3 81.5L92.2 83.1L97 84.7L101.9 86.3L106.8 87.9L111.7 89.5L116.6 91.1L121.4 92.7L126.3 94.3L131.2 95.8L136.1 97.4L141 99L145.8 100.5L150.7 102.1L155.6 103.6L160.5 105.1L165.4 106.7L170.2 108.2L175.1 109.7L180 111.3L184.9 112.8L189.8 114.3L194.6 115.8L199.5 117.3L204.4 118.8L209.3 120.3L214.2 121.8L219 123.2L223.9 124.7L228.8 126.2L233.7 127.7L238.6 129.1L243.4 130.6L248.3 132L253.2 133.5L258.1 134.9L263 136.4L267.8 137.8L272.7 139.2L277.6 140.7L282.5 142.1L287.4 143.5L292.2 144.9L297.1 146.3L302 147.7L306.9 149.1L311.8 150.5L316.6 151.9L321.5 153.3L326.4 154.7L331.3 156.1L336.2 157.4L341 158.8L345.9 160.2L350.8 161.5L355.7 162.9L360.6 164.2L365.4 165.6L370.3 166.9L375.2 168.3L380.1 169.6L385 171L389.8 172.3L394.7 173.6L399.6 174.9L404.5 176.3L409.4 177.6L414.2 178.9L419.1 180.2L424 181.5L428.9 182.8L433.8 184.1L438.6 185.4L443.5 186.7L448.4 187.9L453.3 189.2L458.2 190.5L463 191.8L467.9 193L472.8 194.3L477.7 195.6L482.6 196.8L487.4 198.1L492.3 199.3L497.2 200.6L502.1 201.8L507 203.1L511.8 204.3L516.7 205.5L521.6 206.7L526.5 208L531.4 209.2L536.2 210.4L541.1 211.6L546 212.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="302" cy="147.7" r="4.5" style="fill:var(--ink);opacity:1"/><circle cx="145.3" cy="100.4" r="4.5" style="fill:var(--ink);opacity:1"/><text class="fibub-mark" x="546" y="282" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The plasmid standard recomputed from its length and mass concentration. The paper’s 1.1 × 10¹¹ copies/µL is correct, and narrows the mass-per-base-pair convention used to roughly 632 to 692 g/mol, which includes the usual 650.</figcaption></figure>
<!-- /fig:copies -->

### 4. What the three methods' totals already tell you

The paper tested 35 suspected samples and reports 35 positives by the lateral-flow strip, 29 by the new RPA system and 30 by qPCR. Those three marginal totals, with nothing else, already fix part of the cross-tabulation: if the strip called all 35 positive, then it agreed with every one of the 30 qPCR positives **and** called all 5 qPCR negatives positive too. Against qPCR as the comparator that is complete sensitivity and no specificity at all, on a sample of 5 negatives — too few to conclude much, but not nothing, and it is visible without the table. We flag this as an inference from the printed totals, not a result the paper states.

## How we made the graphs

The script is `scripts/blog-figures/canine-parvovirus-rpa-mix-volumes-point-to-a-50-microlitre-reaction.mjs`.

- Figure 1 calls `perReaction()` from `src/lib/sci/mastermix.ts`, the module behind the PCR master mix calculator, in reverse: for each assumed total volume from 42 to 58 µL it asks what final concentration the paper's printed volumes deliver. Both curves are drawn as a percentage of the nominal recipe, so they share one axis — and they coincide exactly, which is the point.
- Figure 2 is the copy-number formula over mass-per-base-pair values from 600 to 700 g/mol, with the band of values that round to the paper’s 1.1 × 10¹¹ shaded, and both 650 (the convention) and 617.9 (the nucleic acid concentration tool’s exact residue masses) marked.
- The master-mix table and the 96-reaction scale-up come from `masterMix()` in the same module, with the paper's stocks and the final concentrations recovered in step 2, a 20 µL reaction, 96 reactions and a 10 % spare margin.
- Every input is a value printed in the paper's methods text (listed in `sources:`). The nominal kit recipe is the published format for this chemistry and is used only as the yardstick. No table or figure from the paper is reproduced.

## How we test the maths

The checks are in `tests/sci-tools/pcr-master-mix.mjs` and run with every change through `node tests/sci.mjs`. New with this article:

1. The paper's RPA volumes give 505.3 nM primers and 14.74 mM magnesium in 47.5 µL, and 480.0 nM and 14.00 mM in 50 µL; inverting either one alone returns 50 µL.
2. The qPCR recipe leaves 8.0 µL of water in a 20 µL reaction, and 96 reactions with 10 % spare need 1,056 µL of master mix, 42.2 µL of each primer and 2,006.4 µL of mix in all.
3. A 7,176 bp plasmid at 866 ng/µL is 1.118 × 10¹¹ copies/µL at 650 g/mol per base pair, which is 11,181 times the working 1 × 10⁷ copies/µL.

The file also pins the general behaviour: a 2× master mix always takes half the reaction volume whatever the volume is, a fixed µL entry is passed through unchanged, units per reaction need a stock in U/µL, mixing units from different families is refused, a final amount stronger than its stock is refused, and components that add up to more than the reaction volume are refused rather than silently given a negative water volume.

## Check it yourself

On the [[pcr-master-mix|PCR master mix]] page:

1. Set **Reaction volume (µL)** to 50, **Number of reactions** to 1 and **Spare (%)** to 0.
2. Enter four components. First: **Stock** 10, unit µM, **Final** 0.48, unit µM. The volume shown is 2.4 µL — the paper's primer volume.
3. Second: **Stock** 280, unit mM, **Final** 14, unit mM. The volume shown is 2.5 µL — the paper's magnesium volume.
4. Now change **Reaction volume (µL)** to 47.5. Both volumes drop, to 2.28 µL and 2.375 µL. The paper's printed volumes belong to a 50 µL reaction, not a 47.5 µL one.
5. Set the volume back to 20 and build the qPCR mix instead: 2 X / 1 X, 10 µM / 0.2 µM twice, 10 µM / 0.1 µM, plus a 1 µL fixed entry for the template. **Number of reactions** 96, **Spare (%)** 10. The **Master mix** panel shows 2,006.4 µL in all and 844.8 µL of water.

For the standard, open the [[nucleic-acid-concentration]] page and give it 866 ng/µL for a 7,176 bp double-stranded plasmid: the copies per µL come out at 1.18 × 10¹¹, because the tool uses the exact residue masses rather than the 650 g/mol convention.

## What researchers can use it for

- **Audit a methods section before you repeat it.** Add the component volumes up. If they plus the water do not equal the stated total, or if the final concentrations are not round numbers, something is being counted twice — usually a component the kit adds outside the stated volume.
- **Write final concentrations as well as volumes** in your own papers. One extra column makes the recipe reproducible with a different stock and lets any reader check it, which is what happened here.
- **Recompute a plasmid standard's copy number** rather than trusting the label, and record the mass-per-base-pair constant you used. A 12 % offset in the stock shifts every point of a standard curve by the same amount, and the [[qpcr-analyser]] cannot tell that apart from a real difference in starting template.
- **Scale a mix before you order.** The master mix calculator turns a per-reaction recipe into the total volume of each stock for a plate, with spare, which is the number that decides whether a reagent will last.
- **Check the primers and probe while you are there.** The paper prints twelve oligonucleotides; pasting each into the [[sequence-tools|DNA sequence tools]] gives its length and GC content, and reverse-complementing a reverse primer shows what the amplified strand actually says.
- **Teaching.** "Here are the volumes; what does the enzyme see?" is a five-minute exercise with a real published recipe, and this one has a built-in twist.

## The fine print

- The paper is open access under CC BY 4.0. Only short factual values from its running text are quoted; no table or figure is reproduced, and all the arithmetic here is ours.
- We do not know which reading of the RPA recipe the authors used at the bench. The audit shows that the printed recipe is not self-consistent and which reading makes it standard; it cannot show what was pipetted.
- The nominal 480 nM / 14 mM / 59 % figures are the published format for this chemistry, not something the paper states.
- The cross-tabulation in step 4 is an inference from three marginal totals, clearly labelled as such.
- Nothing here is clinical or veterinary advice, and nothing here evaluates whether the assay detects canine parvovirus well. The tools are for checking your own numbers.
