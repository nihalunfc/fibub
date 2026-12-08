---
title: "A shared bull six generations back explains 0.2 per cent of the inbreeding in these Limousin calves, not 17"
summary: "A 2026 study traced 24 calves with an inherited brain defect to one common male ancestor within six generations, and measured their autozygosity at 14 to 17 per cent. We rebuild the pedigree with fibub's pedigree tool, price the loop, and work out how small a breed's ancestry would have to be for a shared bull to mean nothing."
tools: [pedigree-drawing-tool, crossing-plan, hardy-weinberg-tester]
updated: 2026-12-07
sources:
  - "Jacinto, J., Floyd, T., Letko, A., Stevenson, H., Swinson, V., Carty, H., Häfliger, I. M., Seefried, F. R., Grohs, C., Boussaha, M., Strugnell, B., Hopkins, B., Otter, A., Capitan, A. and Drögemüller, C. (2026), An inherited SLC25A12-related recessive form of congenital porencephaly in Limousin cattle, Genetics Selection Evolution 58: 40, doi:10.1186/s12711-026-01057-6. Licence CC BY 4.0 and the complete author list taken from Crossref, checked 2026-12-07 (the Springer page carries no licence sentence); Crossref holds no correction or retraction record. Values used here, all from the paper's running text: 34 reported affected calves, 24 of them with pedigree records, all tracing to one common male ancestor within six generations; genome-wide autozygosity F(ROH) 0.17, 0.14 and 0.17 for cases 1 to 3 and 0.19 for the sire of cases 1 and 2, which is an obligate heterozygote; three cases homozygous for the variant; 13 heterozygous carriers inferred among 19,857 French animals, stated as a frequency of 0.0003, with no homozygotes; no carriers in 5,116 genomes of the 1000 Bull Genomes project; homozygosity mapping Fisher p = 7.66e-13 raw, 8.05e-9 after Bonferroni correction. The paper's Table 1 and its pedigree figure were not readable as text, so the pedigree used here is our own scaffold."
  - "Pedigree symbols and layout: Bennett, R. L. et al. (2008), Standardized human pedigree nomenclature, Journal of Genetic Counseling 17: 424-433, as implemented in fibub's src/lib/sci/pedidraw.ts. Inbreeding and coancestry by the tabular method (Emik and Terrill 1949; Henderson 1976; Falconer and Mackay, Introduction to Quantitative Genetics, 4th ed., ch. 5), in src/lib/sci/pedigree.ts."
paper:
  title: "An inherited SLC25A12-related recessive form of congenital porencephaly in Limousin cattle"
  authors: "Jacinto J, Floyd T, Letko A, Stevenson H, Swinson V, Carty H, Häfliger IM, Seefried FR, Grohs C, Boussaha M, et al."
  journal: "Genetics Selection Evolution"
  year: 2026
  doi: "10.1186/s12711-026-01057-6"
  url: "https://link.springer.com/article/10.1186/s12711-026-01057-6"
  licence: "CC BY 4.0"
  reviewed: true
---

"The affected animals share a common ancestor" is one of the oldest sentences in animal genetics, and one of the hardest to price. A 2026 paper in *Genetics Selection Evolution* reports an inherited brain malformation in Limousin calves, pins it to a variant in the gene *SLC25A12*, and adds the pedigree evidence: of 34 reported cases, the 24 with pedigree records all descend from **one common male ancestor within six generations**. The same paper measures the calves' genome-wide autozygosity — the share of their genome sitting in long runs of homozygosity — at 0.17, 0.14 and 0.17. This article rebuilds the pedigree as the text describes it with fibub's [[pedigree-drawing-tool]], asks the [[crossing-plan|crossing planner]] what one loop through one bull six generations back is actually worth, and checks the carrier numbers with the [[hardy-weinberg-tester]].

## The paper in brief

Between them, British and Swiss veterinary pathologists collected 34 Limousin calves born with porencephaly, a defect in which parts of the brain fail to form properly. Three cases were sequenced; all three were homozygous for the same variant in *SLC25A12*, a mitochondrial aspartate–glutamate carrier. Homozygosity mapping put the signal on one segment with a Fisher exact p of 7.66 × 10⁻¹³, still 8.05 × 10⁻⁹ after correcting for the whole genome. The sire of two of the cases is an obligate heterozygote, which is what a recessive inheritance requires.

Three further numbers from the text carry this article. First, the pedigree result: 24 of the calves had records, and those records converge on a bull born in France in 2001 and later exported to the United Kingdom, within six generations. Second, the autozygosity: F(ROH) of 0.17, 0.14 and 0.17 for cases 1 to 3, and 0.19 for the sire. Third, the carrier screen: a haplotype test found **13 heterozygous carriers among 19,857** French animals, a frequency the paper gives as 0.0003, with no homozygotes; the 1000 Bull Genomes set of 5,116 animals had none at all.

The paper's pedigree is published as a figure and its Table 1 as an image, so neither could be read as text. Everything below therefore uses only the sentences above, plus a pedigree **we** wrote from them.

## Checked with the tools

**Step 1: the pedigree the sentences describe.** The Pedigree drawing tool takes a plain table — id, father, mother, sex, then flags for affected, carrier, deceased and proband — works out the generations itself, numbers them in Roman numerals, and draws the partner line of two blood relatives **double**, having found the shared ancestor on its own. We wrote the smallest table that says what the paper says: one bull, two lines of descent from him through different mates, and those two lines meeting four generations later to produce the affected calves. (Writing a published description into a minimal scaffold is the only way to put a figure-only pedigree through a tool; the scaffold is ours, and it is a scaffold, not a claim about which animals these were.)

The tool read the 20-row table with no errors and no warnings. It placed the bull in generation **I** and the affected calves in generation **VI** — the paper's "within six generations", reproduced from the family links alone rather than typed in. It labelled the animals I-1 to VI-2, flagged **Sire × Dam1** and **Sire × Dam2** as consanguineous unions and drew both with a double line, and left the eight married-in couples single. As a control we cut one line's descent from the bull and asked again: the tool then reports the same sire and dam as unrelated, so the double line is genuinely reporting the shared ancestor and not the shape of the drawing.

<!-- fig:pedigree -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 1018 820" role="img" aria-label="A reconstructed cattle pedigree in six generations: one bull at the top, two lines of descent, and a sire and two dams whose partner lines are drawn double because they share that ancestor. Two affected calves are filled in, one marked as the proband." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The reconstructed pedigree, drawn by the tool</title><text x="10" y="46" dy="0.35em" font-size="15" fill="var(--ink)" text-anchor="start" font-weight="700">I</text>
<text x="10" y="176" dy="0.35em" font-size="15" fill="var(--ink)" text-anchor="start" font-weight="700">II</text>
<text x="10" y="306" dy="0.35em" font-size="15" fill="var(--ink)" text-anchor="start" font-weight="700">III</text>
<text x="10" y="436" dy="0.35em" font-size="15" fill="var(--ink)" text-anchor="start" font-weight="700">IV</text>
<text x="10" y="566" dy="0.35em" font-size="15" fill="var(--ink)" text-anchor="start" font-weight="700">V</text>
<text x="10" y="696" dy="0.35em" font-size="15" fill="var(--ink)" text-anchor="start" font-weight="700">VI</text>
<polyline points="108,46 148,46" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="128,46 128,126" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="128,126 128,126" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="128,126 128,160" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="144,176 184,176" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="164,176 164,256" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="164,256 164,256" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="164,256 164,290" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="180,306 220,306" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="200,306 200,386" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="200,386 200,386" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="200,386 200,420" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="216,436 256,436" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="236,436 236,516" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="236,516 236,516" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="236,516 236,550" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="108,46 939.99,46" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="524,46 524,126" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="524,126 524,126" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="524,126 524,160" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="468,176 508,176" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="488,176 488,256" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="488,256 488,256" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="488,256 488,290" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="432,306 472,306" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="452,306 452,386" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="452,386 452,386" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="452,386 452,420" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="396,436 436,436" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="416,436 416,516" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="308,516 524,516" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="308,516 308,550" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="524,516 524,550" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="252,563 292,563" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="252,569 292,569" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="272,569 272,646" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="272,646 272,646" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="272,646 272,680" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="252,563 508,563" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="252,569 508,569" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="380,569 380,646" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="380,646 380,646" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polyline points="380,646 380,680" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polygon points="76,30 108,30 108,62 76,62" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="92" y="72" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">1</text>
<text x="92" y="88" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">Sy</text>
<circle cx="164" cy="46" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="164" y="72" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">2</text>
<text x="164" y="88" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">SyDam1</text>
<circle cx="955.99" cy="46" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="955.99" y="72" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">3</text>
<text x="955.99" y="88" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">SyDam2</text>
<polygon points="112,160 144,160 144,192 112,192" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="128" y="202" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">1</text>
<text x="128" y="218" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">A1</text>
<circle cx="200" cy="176" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="200" y="202" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">2</text>
<text x="200" y="218" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">A1dam</text>
<polygon points="148,290 180,290 180,322 148,322" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="164" y="332" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">1</text>
<text x="164" y="348" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">A2</text>
<circle cx="236" cy="306" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="236" y="332" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">2</text>
<text x="236" y="348" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">A2dam</text>
<polygon points="184,420 216,420 216,452 184,452" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="200" y="462" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">1</text>
<text x="200" y="478" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">A3</text>
<circle cx="272" cy="436" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="272" y="462" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">2</text>
<text x="272" y="478" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">A3dam</text>
<polygon points="220,550 252,550 252,582 220,582" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<circle cx="236" cy="566" r="4.5" fill="var(--ink)"/>
<text x="236" y="592" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">1</text>
<text x="236" y="608" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">Sire</text>
<circle cx="524" cy="176" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="524" y="202" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">4</text>
<text x="524" y="218" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">B1</text>
<polygon points="436,160 468,160 468,192 436,192" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="452" y="202" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">3</text>
<text x="452" y="218" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">B1sire</text>
<circle cx="488" cy="306" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="488" y="332" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">4</text>
<text x="488" y="348" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">B2</text>
<polygon points="400,290 432,290 432,322 400,322" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="416" y="332" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">3</text>
<text x="416" y="348" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">B2sire</text>
<circle cx="452" cy="436" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="452" y="462" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">4</text>
<text x="452" y="478" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">B3</text>
<polygon points="364,420 396,420 396,452 364,452" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="380" y="462" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">3</text>
<text x="380" y="478" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">B3sire</text>
<circle cx="308" cy="566" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<circle cx="308" cy="566" r="4.5" fill="var(--ink)"/>
<text x="308" y="592" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">2</text>
<text x="308" y="608" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">Dam1</text>
<circle cx="524" cy="566" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.8"/>
<circle cx="524" cy="566" r="4.5" fill="var(--ink)"/>
<text x="524" y="592" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">3</text>
<text x="524" y="608" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">Dam2</text>
<polygon points="256,680 288,680 288,712 256,712" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.8"/>
<polyline points="230,730 251,714" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>
<polygon points="251,714 247.38,721.13 243.16,715.6" fill="var(--ink)"/>
<text x="227" y="731" dy="0.35em" font-size="13" fill="var(--ink)" text-anchor="end" font-weight="700">P</text>
<text x="272" y="722" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">1</text>
<text x="272" y="738" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">Case1</text>
<circle cx="380" cy="696" r="16" fill="var(--ink)" stroke="var(--ink)" stroke-width="1.8"/>
<text x="380" y="722" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">2</text>
<text x="380" y="738" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">Case2</text>
<text x="380" y="751" dy="0.8em" font-size="11" fill="var(--muted)" text-anchor="middle">homozygous</text>
<text class="fibub-mark" x="1010" y="812" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Our reconstruction of the pedigree the paper describes, drawn by the Pedigree drawing tool from the table in the article. Squares are males, circles females, filled symbols the two affected calves, dotted symbols the obligate carriers, and the arrow marks the proband. The tool worked out the six generations, the numbering and the double partner lines (blood relatives) by itself. It is a scaffold, not the paper’s own pedigree.</figcaption></figure>
<!-- /fig:pedigree -->

**Step 2: what that loop is worth.** Hand the same pedigree to the crossing planner and the arithmetic of one loop appears. The inbreeding coefficient of an animal is the coancestry of its parents, and for a single shared ancestor *g* generations above the animal it is (½)^(2g−3): a shared grandparent (both parents full or half sibs, *g* = 3) gives **0.125**, a great-grandparent 0.03125, and the paper's shared ancestor at the sixth generation gives **0.001953** — two parts in a thousand.

<!-- fig:loops -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The inbreeding coefficient a single loop through one shared ancestor produces, falling by a factor of four per generation from 0.125 to 0.00012, against the measured genome-wide autozygosity of 0.14 to 0.17." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What one shared ancestor can carry</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What one shared ancestor can carry</text><rect x="314.6" y="50" width="58.9" height="212" style="fill:var(--accent-soft)"/><text x="344.1" y="64" text-anchor="middle" style="fill:var(--muted)">the paper</text><line x1="58" x2="546" y1="251.1" y2="251.1" style="stroke:var(--line)"/><text x="52" y="255.1" text-anchor="end" style="fill:var(--muted)">0.0001</text><line x1="58" x2="546" y1="196.8" y2="196.8" style="stroke:var(--line)"/><text x="52" y="200.8" text-anchor="end" style="fill:var(--muted)">0.001</text><line x1="58" x2="546" y1="142.4" y2="142.4" style="stroke:var(--line)"/><text x="52" y="146.4" text-anchor="end" style="fill:var(--muted)">0.01</text><line x1="58" x2="546" y1="88.1" y2="88.1" style="stroke:var(--line)"/><text x="52" y="92.1" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="91.7" x2="91.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="91.7" y="279" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="175.8" x2="175.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="175.8" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="259.9" x2="259.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="259.9" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="344.1" x2="344.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="344.1" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="428.2" x2="428.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="428.2" y="279" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="512.3" x2="512.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="512.3" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Generations from the calf back to the shared ancestor</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Inbreeding coefficient F</text><line x1="58" x2="546" y1="75.5" y2="75.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="70.5" text-anchor="end" style="fill:var(--muted)">measured F(ROH) 0.17</text><line x1="58" x2="546" y1="80.1" y2="80.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="75.1" text-anchor="end" style="fill:var(--muted)">0.14</text><path d="M91.7 82.8L175.8 115.5L259.9 148.2L344.1 181L428.2 213.7L512.3 246.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="91.7" cy="82.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="175.8" cy="115.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="259.9" cy="148.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="344.1" cy="181" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="428.2" cy="213.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="512.3" cy="246.4" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">One loop through a single ancestor</text><circle cx="333.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="344.8" y="40" style="fill:var(--muted)">One loop (the tool, point by point)</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The inbreeding coefficient one loop through a single shared ancestor can produce, from the Crossing planner, against the measured genome-wide autozygosity of the three affected calves. A shared ancestor six generations back carries about 0.2 per cent.</figcaption></figure>
<!-- /fig:loops -->

Against a measured autozygosity of 0.17 that is a factor of **87**. Putting it the other way: for the pedigree loop alone to produce F = 0.17 you would need about 87 separate six-generation loops, each consuming two of the calf's ancestor slots — and a calf has at most 126 ancestors within six generations in total. The loop the paper quotes cannot be where the homozygosity comes from, and the paper does not claim it is; but the two numbers sit two paragraphs apart and invite exactly that reading.

This is the central caution for anyone reading pedigree and genomic inbreeding side by side. A pedigree-based F counts only the loops the pedigree records, so a six-generation pedigree always returns a small number. F(ROH) counts autozygosity however old, including relatedness that predates the herdbook. The 87-fold gap is not a contradiction: it is a measure of how much ancestry a six-generation pedigree leaves out. Run the standard accumulation, F = 1 − (1 − 1/2*Nₑ*)^t, and 0.17 is what about **30 generations at an effective population size of 81** produces, or 37 generations at *Nₑ* = 100, or 18.5 at *Nₑ* = 50 — that is, the ordinary history of a closed breed, not one unlucky mating. No single loop through one ancestor reaches 0.17 at all: the closest any single loop gets is 0.125, from a full-sib or half-sib mating.

**Step 3: how much does a common ancestor within six generations prove?** This is where a pedigree claim can be tested on its own terms. Each calf has 63 male ancestors within six generations (1 + 2 + 4 + … + 32). Suppose — **our model** — that those slots were filled by bulls drawn at random from a pool of *M* widely used sires. The chance that one particular bull appears somewhere in a given calf's six-generation male ancestry is 1 − (1 − 1/*M*)⁶³, and the expected number of bulls appearing in **all 24** pedigrees is *M* times that probability to the 24th power.

That expectation passes one at about **32 bulls**. With a pool of 20 bulls, nearly 8 bulls would be common to all 24 calves by chance alone; at 32 bulls, exactly one; at 50, 0.019; at 100, 1.3 × 10⁻⁶; at 200, 5 × 10⁻¹². So the paper's pedigree evidence stands up, provided the breed's six-generation male ancestry draws on more than a few dozen bulls — which for Limousin, a breed with hundreds of thousands of registered animals, it certainly does. The pedigree finding is weak evidence *about inbreeding* and strong evidence *about a shared haplotype*, and those are different claims.

<!-- fig:pool -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The number of bulls expected to appear in every one of 24 calves' six-generation pedigrees by chance alone, against the size of the pool they are drawn from. It passes one at about 32 bulls and falls away steeply above that." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>When a common ancestor would be chance alone</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">When a common ancestor would be chance alone</text><line x1="58" x2="546" y1="245.9" y2="245.9" style="stroke:var(--line)"/><text x="52" y="249.9" text-anchor="end" style="fill:var(--muted)">1e-12</text><line x1="58" x2="546" y1="206.7" y2="206.7" style="stroke:var(--line)"/><text x="52" y="210.7" text-anchor="end" style="fill:var(--muted)">1e-9</text><line x1="58" x2="546" y1="167.5" y2="167.5" style="stroke:var(--line)"/><text x="52" y="171.5" text-anchor="end" style="fill:var(--muted)">1e-6</text><line x1="58" x2="546" y1="128.4" y2="128.4" style="stroke:var(--line)"/><text x="52" y="132.4" text-anchor="end" style="fill:var(--muted)">1e-3</text><line x1="58" x2="546" y1="89.2" y2="89.2" style="stroke:var(--line)"/><text x="52" y="93.2" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1e3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">32</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">316</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Bulls in the breed’s six-generation male ancestry</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bulls expected to be shared by all 24 calves</text><line x1="58" x2="546" y1="89.2" y2="89.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="84.2" text-anchor="end" style="fill:var(--muted)">one expected by chance</text><line x1="302.9" x2="302.9" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306.9" y="62" text-anchor="start" style="fill:var(--muted)">32 bulls</text><path d="M58 82.6L66.1 82.2L74.3 81.8L82.4 81.3L90.5 80.9L98.7 80.5L106.8 80L114.9 79.6L123.1 79.2L131.2 78.7L139.3 78.3L147.5 77.9L155.6 77.5L163.7 77L171.9 76.7L180 76.3L188.1 76L196.3 75.7L204.4 75.6L212.5 75.5L220.7 75.5L228.8 75.8L236.9 76.2L245.1 76.8L253.2 77.6L261.3 78.8L269.5 80.2L277.6 81.9L285.7 83.9L293.9 86.2L302 88.9L310.1 91.9L318.3 95.2L326.4 98.9L334.5 102.9L342.7 107.2L350.8 111.9L358.9 116.8L367.1 122.1L375.2 127.6L383.3 133.4L391.5 139.5L399.6 145.8L407.7 152.3L415.9 159.1L424 166.1L432.1 173.3L440.3 180.7L448.4 188.2L456.5 195.9L464.7 203.8L472.8 211.8L480.9 220L489.1 228.3L497.2 236.7L505.3 245.2L513.5 253.8L521.6 262.6L529.7 271.4L537.9 280.3L546 289.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 82.6L66.1 82.2L74.3 81.8L82.4 81.3L90.5 80.9L98.7 80.5L106.8 80L114.9 79.6L123.1 79.2L131.2 78.7L139.3 78.3L147.5 77.9L155.6 77.4L163.7 77L171.9 76.6L180 76.1L188.1 75.7L196.3 75.3L204.4 74.9L212.5 74.5L220.7 74.1L228.8 73.7L236.9 73.3L245.1 73L253.2 72.7L261.3 72.3L269.5 72.1L277.6 71.8L285.7 71.6L293.9 71.4L302 71.2L310.1 71L318.3 70.9L326.4 70.8L334.5 70.8L342.7 70.7L350.8 70.7L358.9 70.7L367.1 70.8L375.2 70.8L383.3 70.9L391.5 71L399.6 71.1L407.7 71.3L415.9 71.5L424 71.6L432.1 71.8L440.3 72.1L448.4 72.3L456.5 72.5L464.7 72.8L472.8 73.1L480.9 73.3L489.1 73.6L497.2 73.9L505.3 74.2L513.5 74.6L521.6 74.9L529.7 75.2L537.9 75.6L546 75.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">All 24 calves</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="193.6" y="40" style="fill:var(--muted)">Any 2 calves</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. Our coincidence model: how many bulls would be expected to turn up in all 24 calves’ six-generation pedigrees if ancestry were drawn at random from a pool of the given size.</figcaption></figure>
<!-- /fig:pool -->

**Step 4: the carrier numbers.** The paper gives 13 carriers in 19,857 animals and calls that "a frequency of 0.0003". Both readings of "frequency" are in common use, so it is worth separating them: the **carrier** frequency is 13 / 19,857 = 0.000655, and the **allele** frequency is half of that, **0.000327**, which is the 0.0003 quoted. Entering the screen as 19,844 wild type, 13 heterozygotes and 0 homozygotes, the Hardy-Weinberg tester returns q = 0.00032734, an expected heterozygote count of 12.996 against the observed 13, and an expected homozygote count of **0.0021**. One affected animal per **9.3 million** births at that allele frequency: finding no homozygote in 19,857 animals is not evidence of anything, and the tester's chi-square is 0.0021 with p = 0.96 (exact test p = 1).

That also sharpens the paper's own geography. If the British population carried the variant at the French frequency, 34 affected calves could not have been collected from it. The cases are concentrated where the ancestor's descendants are, which is the paper's conclusion — and the carrier arithmetic is what makes it quantitative rather than suggestive.

| Check | The paper | The tool |
|---|---|---|
| Generations from the shared ancestor to the calves | within six | I to VI, from the family links alone |
| Sire and dam are blood relatives | shown in a figure | found from shared ancestors; drawn as a double line |
| Inbreeding from one loop six generations back | not computed | F = 0.001953 |
| Measured autozygosity | F(ROH) 0.14 to 0.17 | 87 times the single loop; needs ~30 generations at Nₑ ≈ 81 |
| Closest a single loop can come | — | 0.125 (full-sib or half-sib mating) |
| Carrier frequency in the French screen | "a frequency of 0.0003" | carriers 0.000655, allele 0.000327 |
| Expected homozygotes in 19,857 animals | none found | 0.0021, so one in 9.3 million |
| Hardy-Weinberg fit of the screen | not tested | chi-square 0.0021, p = 0.96 (exact p = 1) |
| Common ancestor by chance alone | — | expected for a pool of 32 bulls or fewer |

## How we made the graphs

Every figure and number comes from `scripts/blog-figures/limousin-porencephaly-common-ancestor-six-generations-inbreeding-loops.mjs` in fibub's public code.

Figure 1 is not a redrawing: it is the Pedigree drawing tool's own output. The script calls `readPeople`, `checkPeople`, `layout` and `drawPedigree` from `src/lib/sci/pedidraw.ts` — the same functions the tool page runs — through the shared SVG painter in `src/lib/sci/plot.ts`, so the generations, the numbering, the symbols and the double partner lines are the tool's work. Figure 2 plots `inbreeding()` from `src/lib/sci/pedigree.ts` on a pedigree rebuilt at each depth, so the curve is the crossing planner's answers and not an algebraic formula. Figure 3 is our coincidence model, stated above in full.

The pedigree table is **our reconstruction** from the paper's sentences: a single shared bull, two descent lines through different mates, and a four-generation gap on each side. The paper's own pedigree, which we could not read, certainly has more animals and probably several loops; our scaffold is the minimum that produces what the text describes.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/pedigree-drawing-tool.mjs` on every change, pinning the reader, the checks and the layout: a missing parent, a single parent, a duplicate id, a loop and a sex conflict must each be caught, and the example family's generations and labels must come out as they do on the page.

New with this article, in the same file:

- The 20-row Limousin scaffold must read with no errors and no warnings, lay out in exactly six generations numbered I to VI, and give the shared bull the label I-1 and the first affected calf VI-1.
- `consanguineous()` must return true for both affected calves' parents and false for every married-in couple, and both of those couples must come back from `layout()` with `consang` set, which is what draws the double line.
- With one line's descent from the bull cut, the same sire and dam must come back **not** consanguineous.
- In `tests/sci-tools/crossing-plan.mjs`: one loop through a single ancestor must give F = 0.125, 0.03125, 0.0078125, 0.001953125, 0.00048828125 and 0.0001220703125 for a shared ancestor three to eight generations above the calf.

## Check it yourself

On the [[pedigree-drawing-tool]], clear the *Family table* box and paste:

```
id	father	mother	sex	affected	carrier	proband
Sy	-	-	M
SyDam1	-	-	F
SyDam2	-	-	F
A1	Sy	SyDam1	M
A1dam	-	-	F
A2	A1	A1dam	M
A2dam	-	-	F
A3	A2	A2dam	M
A3dam	-	-	F
Sire	A3	A3dam	M		yes
B1	Sy	SyDam2	F
B1sire	-	-	M
B2	B1sire	B1	F
B2sire	-	-	M
B3	B2sire	B2	F
B3sire	-	-	M
Dam1	B3sire	B3	F		yes
Case1	Sire	Dam1	M	yes		yes
```

1. The drawing appears in six rows, numbered **I** to **VI**, with Sy alone at the top and Case1 at the bottom. The partner line between Sire and Dam1 is **double**: the tool found Sy on both sides.
2. Change `B1`'s father from `Sy` to a new row `Outside	-	-	M` and the double line becomes single — the only thing that changed is the shared ancestor.
3. On the [[crossing-plan|crossing planner]], paste the same family into *Pedigree* with the columns name, female parent, male parent (`Case1	Dam1	Sire`, `Sire	A3dam	A3`, and so on). The *Plants* table gives Case1 an inbreeding coefficient of **0.001953**, and under *Coancestry of any two plants* the pair Sire and Dam1 reads **0.001953** as well, because the coancestry of the parents *is* the inbreeding of the calf.
4. On the [[hardy-weinberg-tester]], put **19844** in *AA*, **13** in *AB* and **0** in *BB*. It reports allele frequencies 0.99967 and **0.00032734**, expected counts 19844.00, 12.996 and **0.00213**, a chi-square of **0.0021** (p = 0.96) and an exact-test p of 1.

## What researchers can use it for

- **Draw a published pedigree description and let the tool find the loops.** Typing a family table is quicker than reading a figure, and the consanguinity lines, generation numbers and sex conflicts come out automatically.
- **Price a shared ancestor before quoting it.** (½)^(2g−3) is the whole story for one loop: six generations back is two parts in a thousand, and no single loop beats 0.125.
- **Never compare a pedigree F with an F(ROH) directly.** The first counts recorded loops, the second counts autozygosity of any age; their ratio measures the pedigree's depth, not the animal's breeding.
- **Test a "common ancestor" claim with a coincidence model.** 63 male ancestor slots within six generations means a pool under about 32 bulls makes a shared ancestor inevitable; above a hundred it is real evidence.
- **Separate carrier frequency from allele frequency** in a screening report, and quote the expected homozygote count so readers can see whether finding none means anything.

## The fine print

- Nothing here is advice about any animal, herd or breeding decision, and nothing here is veterinary or clinical guidance. It is an arithmetic audit of numbers a published paper prints.
- The pedigree in Figure 1 and in the recipe above is **ours**, written from the paper's sentences because its own pedigree is a figure. It is a minimal scaffold: same shared ancestor, same number of generations, nothing else claimed.
- F(ROH) and a pedigree F measure different things, as step 2 says. The 87-fold gap is expected, not an error in the paper; we quantify it because the two numbers are easy to read as one.
- The *Nₑ* calculation assumes a single closed population of constant size with no selection, which no real breed is. It is there to show that 0.17 is an ordinary number for a closed herdbook, not to estimate Limousin's effective size.
- The coincidence model in step 3 treats ancestor slots as independent random draws and ignores repeated ancestors within one pedigree, which makes it optimistic; with repeats, a *smaller* pool is needed for a shared ancestor to be chance, so the threshold of 32 bulls is an upper bound.
- The French carrier count comes from a haplotype test, not direct genotyping, as the paper says, so the frequency inherits that test's error rate. The Hardy-Weinberg fit of 13 heterozygotes in 19,857 animals is consistent with anything at this allele frequency; it is a sanity check, not evidence.
- Licence and provenance: CC BY 4.0, from Crossref, where the complete author list also came from; the Springer page carries no licence sentence. Crossref holds no correction or retraction for this DOI.
