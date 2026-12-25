---
title: "A Moroccan consanguinity survey's mean inbreeding coefficient counts its 32 distant-cousin marriages as zero"
summary: "A 2024 survey of 520 marriages in southern Morocco reports a mean inbreeding coefficient of 0.011719423. We reproduce that number exactly, show which row was left at zero to get it, and use fibub's kinship and pedigree tools to check the kin types and the coefficient of every union class, including the one place where the four kinds of first cousin stop being equivalent."
tools: [kinship-diagram, crossing-plan, pedigree-drawing-tool]
updated: 2026-12-07
sources:
  - "Dahbi, N., El khair, A., Cheffi, K., Habibeddine, L., Talbi, J., Hilali, A. and El ossmani, H. (2024), Consanguinity, complex diseases and congenital disabilities in the Souss population (Southern Morocco): a cross-sectional survey, Egyptian Journal of Medical Human Genetics 25: 27, doi:10.1186/s43042-024-00490-w. Licence CC BY 4.0: the article PDF carries the sentence 'licensed under a Creative Commons Attribution 4.0 International License' (checked on the publisher's PDF, 2026-12-07), and Crossref gives the same licence for both content versions and holds no correction or retraction record (checked 2026-12-07); the author list and spellings are Crossref's. Values used here, from the paper's Table 1 and text: 520 marriages; 372 non-consanguineous (71.54 %), 1 double first cousin (0.19 %, Fi 0.125), 84 first cousins (16.15 %, Fi 0.0625), 15 first cousins once removed (2.88 %, Fi 0.0313), 16 second cousins (3.08 %, Fi 0.0156) and 32 distant cousins (6.15 %, Fi given as < 0.0156); 148 consanguineous unions in all (28.46 %); first cousins split into Type I patrilateral parallel, the father's brother's daughter, 32 (6.15 %), Type II matrilateral parallel, the mother's sister's daughter, 17 (3.27 %), Type III cross, the father's sister's daughter, 12 (2.31 %) and Type IV cross, the mother's brother's daughter, 23 (4.42 %); mean inbreeding coefficient alpha = 0.0117, printed in full as 0.011719423, computed by the authors as the sum over categories of Pi x Fi."
  - "Kin type notation (F, M, B, Z, S, D, H, W and the composite codes FBD, MZD) as taught in introductory anthropology, implemented in fibub's src/lib/sci/kinship.ts. Coancestry and inbreeding by the tabular method (Emik and Terrill 1949; Henderson 1976; Falconer and Mackay, Introduction to Quantitative Genetics, 4th ed., ch. 5), in src/lib/sci/pedigree.ts."
paper:
  title: "Consanguinity, complex diseases and congenital disabilities in the Souss population (Southern Morocco): a cross-sectional survey"
  authors: "Dahbi N, El khair A, Cheffi K, Habibeddine L, Talbi J, Hilali A, El ossmani H"
  journal: "Egyptian Journal of Medical Human Genetics"
  year: 2024
  doi: "10.1186/s43042-024-00490-w"
  url: "https://link.springer.com/article/10.1186/s43042-024-00490-w"
  licence: "CC BY 4.0"
  reviewed: true
---

Surveys of cousin marriage end in a single number: **α**, the mean inbreeding coefficient of the population, worked out as the sum over marriage classes of each class's share times its coefficient. A 2024 cross-sectional survey of 520 marriages in the Souss, in southern Morocco, reports α = 0.0117 — and prints it in full as **0.011719423**, nine decimal places that let the arithmetic be checked exactly. It also does something unusual and useful: it splits its 84 first-cousin marriages into the four kinds, the father's brother's daughter, the mother's sister's daughter, the father's sister's daughter and the mother's brother's daughter, and counts each separately. This article checks that table's arithmetic with fibub's [[kinship-diagram|kinship diagram maker]] and the [[crossing-plan|crossing planner]], and asks where the four kinds of cousin actually differ. Nothing here is advice about anyone's own family or risk: it is an audit of the numbers a published table prints. The same families can be drawn with genetic symbols in the [[pedigree-drawing-tool]].

## The paper in brief

The authors interviewed 520 people in the Souss region about their marriages, their relatives and their health, and classified each marriage by the couple's relationship. Their Table 1 gives: **372 non-consanguineous** marriages (71.54 per cent), **1 double first cousin** (0.19 per cent), **84 first cousins** (16.15 per cent), **15 first cousins once removed** (2.88 per cent), **16 second cousins** (3.08 per cent) and **32 distant cousins** (6.15 per cent), for 148 consanguineous unions in all, or **28.46 per cent**. Each class carries a coefficient: 0.125 for double first cousins, 0.0625 for first cousins, 0.0313 for first cousins once removed, 0.0156 for second cousins, and for the distant-cousin row not a value but a bound, **"< 0.0156"**.

The first-cousin marriages are then split by type: Type I, the patrilateral parallel cousin (the father's brother's daughter), 32 marriages; Type II, the matrilateral parallel cousin (the mother's sister's daughter), 17; Type III, a cross cousin (the father's sister's daughter), 12; and Type IV, the other cross cousin (the mother's brother's daughter), 23. The paper's wider subject is the association between consanguinity and reported disease, which we do not touch; what we audit is the classification and the coefficient.

## Checked with the tools

**Step 1: the table checks itself, and it passes.** Audit what works before what does not. The six class counts add to **520**, the stated sample size. The five consanguineous classes add to **148**, the stated total. Every percentage reproduces to the printed digits: 148/520 = 28.4615, 84/520 = 16.1538, 32/520 = 6.1538, 16/520 = 3.0769, 15/520 = 2.8846, 1/520 = 0.1923. And the four first-cousin types add to **32 + 17 + 12 + 23 = 84**, exactly the first-cousin total, with their percentages (6.15 + 3.27 + 2.31 + 4.42) adding to 16.15. A subtype table that closes against its parent row is a good sign: nothing has been dropped or double-counted.

**Step 2: the kin types, from the family links.** The kinship diagram maker does not take a label; it takes people, their parents and their marriages, and works out each person's **kin type code** as the shortest chain of parent, child, sibling and spouse links from Ego. We built each of the four cousins as a family — grandparents, Ego's linking parent, that parent's brother or sister, the spouses, Ego and the cousin — and asked the tool who she is. It returns **FBD**, **MZD**, **FZD** and **MBD**, in words "father's brother's daughter", "mother's sister's daughter", "father's sister's daughter" and "mother's brother's daughter", each at generation 0 (Ego's own generation), each three steps away, and each flagged as a blood relative rather than a relative by marriage. That confirms the paper's Type I to Type IV descriptions against the standard notation, which matters because the words "parallel", "cross", "patrilateral" and "matrilateral" are used inconsistently across the consanguinity literature.

<!-- fig:fbd -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 468 384" role="img" aria-label="A kinship diagram of a patrilateral parallel cousin marriage: Ego, his father and mother, his father's brother and that brother's wife, and their daughter, labelled FBD by the tool." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A patrilateral parallel cousin (FBD), as the tool labels her</title><polyline points="92,167 156,167" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="92,173 156,173" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="124,173 124,268" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="124,268 124,268" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="124,268 124,283" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="312,167 376,167" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="312,173 376,173" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="344,173 344,263" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="344,263 344,263" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="344,263 344,283" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="152,40 216,40" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="184,40 184,128" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="74,128 294,128" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="74,128 74,153" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polyline points="294,128 294,153" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
<polygon points="134,24 152,56 116,56" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="134" y="62" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">FF</text>
<text x="134" y="79" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Grandfather</text>
<circle cx="234" cy="40" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="234" y="62" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">FM</text>
<text x="234" y="79" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Grandmother</text>
<polygon points="74,154 92,186 56,186" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="74" y="192" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">F</text>
<text x="74" y="209" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Father</text>
<polygon points="294,154 312,186 276,186" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="294" y="192" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">FB</text>
<text x="294" y="209" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Uncle</text>
<circle cx="174" cy="170" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="174" y="192" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">M</text>
<text x="174" y="209" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Mother</text>
<circle cx="394" cy="170" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="394" y="192" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">FBW</text>
<text x="394" y="209" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Their wife</text>
<polygon points="124,284 142,316 106,316" fill="var(--ink)" stroke="var(--ink)" stroke-width="2"/>
<text x="124" y="322" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">Ego</text>
<text x="124" y="339" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Ego</text>
<circle cx="344" cy="300" r="16" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/>
<text x="344" y="322" dy="0.8em" font-size="13" fill="var(--ink)" text-anchor="middle" font-weight="700">FBD</text>
<text x="344" y="339" dy="0.8em" font-size="12" fill="var(--muted)" text-anchor="middle">Cousin</text>
<text class="fibub-mark" x="460" y="376" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. A patrilateral parallel cousin marriage, drawn by the Kinship diagram maker. Triangles are men, circles women, "=" a marriage, and the code under each person is worked out by the tool from the family links alone: the wife comes out as FBD, the father’s brother’s daughter.</figcaption></figure>
<!-- /fig:fbd -->

One behaviour is worth knowing before you try this. If you also enter the marriage between Ego and his cousin, the tool prints her code as **W**, wife — correctly, because once they are married the spouse link is the shortest chain to her, and the code is by definition the shortest chain. To see the blood code in a cousin marriage, leave the couple's own marriage line out, or set Ego to one of his siblings and read her code from there. The tool cannot show both at once, and its guide does not mention it.

**Step 3: the coefficients.** Hand the same families to the crossing planner, which builds the relationship matrix by the tabular method: the coancestry of two people is the inbreeding coefficient their child would have. It gives **0.0625** for first cousins — the same for all four types — **0.125** for double first cousins, **0.03125** for first cousins once removed, **0.015625** for second cousins, **0.125** for an uncle and niece, and **0.03125** for *half* first cousins, who share one grandparent instead of two. The paper's 0.0313 and 0.0156 are those last two fractions rounded, so its coefficient column is right.

**Step 4: α, to the last printed digit.** Multiply each class count by its coefficient and divide by 520. Taking the distant-cousin row as **zero**: (1 × 0.125 + 84 × 0.0625 + 15 × 0.0313 + 16 × 0.0156) / 520 = 6.0941 / 520 = **0.0117194230769…**, which rounds to **0.011719423** — the paper's printed value, matched in all nine decimals. Using the exact fractions 1/8, 1/16, 1/32 and 1/64 instead of the rounded ones gives 0.01171875, which would have printed as 0.011718750, so it is the paper's own rounded coefficients that reproduce its number.

That pins the method exactly, and with it the omission: the **32 distant-cousin marriages, 6.15 per cent of the sample, entered the mean with a coefficient of zero**, although the table gives them a bound of less than 0.0156 rather than a value. Nobody can put a number on "distant cousin" without knowing the degree, and the authors clearly chose not to guess. But a zero is a guess too, and it is the one guess that is certainly wrong for a row defined as consanguineous.

<!-- fig:alpha -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 324" role="img" aria-label="The mean inbreeding coefficient of the 520 marriages as a function of the value given to the 32 distant-cousin unions. The paper's printed value sits exactly on zero, and rises to 0.011960 at third cousins." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The mean inbreeding coefficient and the 32 distant cousins</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The mean inbreeding coefficient and the 32 distant cousins</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0.0116</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">0.0118</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">0.0120</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">0.0122</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">0.0124</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="262" y2="266" style="stroke:var(--muted)"/><text x="119" y="279" text-anchor="middle" style="fill:var(--muted)">1/512</text><line x1="180" x2="180" y1="262" y2="266" style="stroke:var(--muted)"/><text x="180" y="279" text-anchor="middle" style="fill:var(--muted)">1/256</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">1/128</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">1/64</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Inbreeding coefficient given to the distant-cousin row</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mean inbreeding coefficient α</text><line x1="58" x2="546" y1="230.4" y2="230.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="225.4" text-anchor="end" style="fill:var(--muted)">the paper: 0.011719423</text><path d="M58 230.4L66.1 226.1L74.3 221.9L82.4 217.6L90.5 213.4L98.7 209.1L106.8 204.9L114.9 200.6L123.1 196.4L131.2 192.1L139.3 187.9L147.5 183.6L155.6 179.4L163.7 175.1L171.9 170.9L180 166.7L188.1 162.4L196.3 158.2L204.4 153.9L212.5 149.7L220.7 145.4L228.8 141.2L236.9 136.9L245.1 132.7L253.2 128.4L261.3 124.2L269.5 119.9L277.6 115.7L285.7 111.4L293.9 107.2L302 102.9L310.1 98.7L318.3 94.5L326.4 90.2L334.5 86L342.7 81.7L350.8 77.5L358.9 73.2L367.1 69L375.2 64.7L383.3 60.5L391.5 56.2L399.6 52L407.7 47.7L415.9 43.5L424 39.2L432.1 35L440.3 30.8L448.4 26.5L456.5 22.3L464.7 18L472.8 13.8L480.9 9.5L489.1 5.3L497.2 1L505.3 -3.2L513.5 -7.5L521.6 -11.7L529.7 -16L537.9 -20.2L546 -24.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="180" cy="166.7" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="102.9" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">α for the whole sample</text><circle cx="247.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="258.4" y="40" style="fill:var(--muted)">third cousins (1/256) and 2nd once removed (1/128)</text><text class="fibub-mark" x="546" y="318" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The sample’s mean inbreeding coefficient against the value given to the 32 distant-cousin marriages. The paper’s printed figure matches the line exactly at zero.</figcaption></figure>
<!-- /fig:alpha -->

How much does it matter? If those 32 marriages are third cousins (1/256), α rises to **0.011960**, up 2.05 per cent. At second cousins once removed (1/128) it is **0.012200**, up 4.1 per cent. At 1/512, up 1.0 per cent. So the effect is small — a couple of per cent — but it is one-directional: **the published α is a floor, not an estimate.** For a paper comparing regions or decades, a floor computed one way in one study and another way in the next is exactly the kind of difference that gets read as a real change.

**Step 5: where α actually comes from.** The same arithmetic shows how lopsided the mean is. Of α, **86.15 per cent comes from the 84 first-cousin marriages**, 7.70 per cent from the 15 first cousins once removed, 4.10 per cent from the 16 second cousins, and **2.05 per cent from the single double-first-cousin marriage** — one marriage in 520 contributing half as much as all sixteen second-cousin marriages together, because its coefficient is eight times larger. In a sample this size, α is almost entirely a count of first cousins; a survey that wants to measure α precisely should put its effort into classifying the close unions correctly rather than extending the distant tail.

**Step 6: α assumes the ancestors were unrelated, and here they were not.** The textbook 1/16 for first cousins holds when the shared grandparents are themselves unrelated and not inbred. In a population where 28 per cent of marriages are consanguineous, that cannot be true of the previous generation either. Build the same first-cousin marriage with the shared grandparents *themselves* first cousins, and the crossing planner returns **0.0703125** instead of 0.0625 — **12.5 per cent higher**, and more than the entire distant-cousin correction. Add deeper generations and it keeps climbing. This is the second and larger reason the published α is a floor, and it applies to every survey of this kind, not just this one.

**Step 7: the one place the four types differ.** All four first-cousin types give the same autosomal coefficient, so from a quantitative-genetics point of view the paper's Type I to Type IV split changes nothing — which is worth saying, since the split is the most distinctive thing in its table. Except on the **X chromosome**, where it changes everything. A man has one X, from his mother; a woman has two, one from each parent. Working the same four pedigrees through that rule (**our own recursion**, not a fibub tool, checked first against four textbook values: two sisters 0.375, a sister and brother 0.25, two brothers 0.5, father and daughter 0.5), a daughter's X-chromosome inbreeding coefficient is:

- **FBD (Type I, 32 marriages): 0.** The husband's X comes from his mother, who is unrelated to the shared paternal grandparents. The commonest cousin marriage in this sample contributes nothing at all on the X.
- **FZD (Type III, 12 marriages): 0**, for the same reason.
- **MBD (Type IV, 23 marriages): 0.125**, twice the autosomal value.
- **MZD (Type II, 17 marriages): 0.1875**, three times the autosomal value.

<!-- fig:xlinked -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="All four kinds of first-cousin marriage give a daughter the same autosomal inbreeding coefficient of 0.0625, but the X-chromosome value is 0 for FBD and FZD, 0.125 for MBD and 0.1875 for MZD." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The four kinds of first cousin</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The four kinds of first cousin</text><line x1="58" x2="546" y1="252.4" y2="252.4" style="stroke:var(--line)"/><text x="52" y="256.4" text-anchor="end" style="fill:var(--muted)">0.000</text><line x1="58" x2="546" y1="204.2" y2="204.2" style="stroke:var(--line)"/><text x="52" y="208.2" text-anchor="end" style="fill:var(--muted)">0.050</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">0.100</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">0.150</text><line x1="58" x2="546" y1="59.6" y2="59.6" style="stroke:var(--line)"/><text x="52" y="63.6" text-anchor="end" style="fill:var(--muted)">0.200</text><line x1="109.4" x2="109.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="109.4" y="279" text-anchor="middle" style="fill:var(--muted)">FBD</text><line x1="237.8" x2="237.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="237.8" y="279" text-anchor="middle" style="fill:var(--muted)">MZD</text><line x1="366.2" x2="366.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="366.2" y="279" text-anchor="middle" style="fill:var(--muted)">FZD</text><line x1="494.6" x2="494.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="494.6" y="279" text-anchor="middle" style="fill:var(--muted)">MBD</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Kin type of the wife, as the tool reads it</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Inbreeding coefficient of a daughter</text><circle cx="109.4" cy="192.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="237.8" cy="192.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="366.2" cy="192.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="494.6" cy="192.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="109.4" cy="252.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="237.8" cy="71.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="366.2" cy="252.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="494.6" cy="131.9" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Autosomes (the Crossing planner)</text><circle cx="319.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="330.4" y="40" style="fill:var(--muted)">X chromosome (our recursion)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The four kinds of first-cousin marriage the paper counts separately. On the autosomes they are identical; on the X chromosome they are not.</figcaption></figure>
<!-- /fig:xlinked -->

Weight those by the paper's own counts and the mean X-chromosome inbreeding coefficient of daughters of first-cousin marriages in this sample is **0.011659**, against **0.010096** for the autosomes — about **15 per cent higher** — even though 44 of the 84 marriages (52 per cent) contribute exactly zero. Sons, carrying a single X, have no X autozygosity at all whatever their parents' relationship. That asymmetry is the reason to record the *type* of cousin marriage and not just the degree, and it is the strongest argument for the table the paper took the trouble to publish.

| Check | The paper | The tool |
|---|---|---|
| Class counts add to the sample | 520 | 520 — exact |
| Consanguineous unions | 148 (28.46 %) | 148, 28.4615 % — exact |
| First-cousin subtypes add to the first-cousin row | 32 + 17 + 12 + 23 | 84 — exact |
| Kin types of Types I to IV | described in words | FBD, MZD, FZD, MBD, from the family links |
| First cousins | Fi 0.0625 | 0.0625, the same for all four types |
| Double first cousins / 1C once removed / 2C | 0.125 / 0.0313 / 0.0156 | 0.125 / 0.03125 / 0.015625 |
| Mean inbreeding coefficient | 0.011719423 | 0.011719423 with the distant row at **zero** |
| Distant cousins at 1/256 instead | — | α = 0.011960 (+2.05 %) |
| First cousins whose grandparents were cousins too | not considered | 0.0703 (+12.5 %) |
| X-chromosome coefficient, by type | not considered | 0, 0.1875, 0, 0.125 for FBD, MZD, FZD, MBD |

## How we made the graphs

Every figure and number comes from `scripts/blog-figures/souss-consanguinity-mean-inbreeding-coefficient-leaves-out-distant-cousins.mjs` in fibub's public code.

Figure 1 is the kinship diagram maker's own drawing: the script calls `relations` and `layout` from `src/lib/sci/kinship.ts` and `drawKinship` from `src/lib/sci/kinship-draw.ts` — the same functions the tool page runs — through the shared SVG painter, so the symbols, the marriage bars and the FBD label are the tool's work and not a redrawing. Figure 2 is the α arithmetic, with the paper's own class counts and coefficients. Figure 3 puts the crossing planner's autosomal coancestries beside our X-chromosome recursion.

The counts, percentages, coefficients and α are the paper's, from its Table 1 and text, which we read from the publisher's PDF. The reading of the distant-cousin row at 1/128, 1/256 and 1/512, the nested-cousin pedigree in step 6 and the X-chromosome recursion in step 7 are **ours**.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/kinship-diagram.mjs` on every change: the example family's codes (FBD, MZS, MP and the rest), the generation numbers, the blood-or-marriage flag and the layout are all pinned, and `validate()` must catch a person who is their own ancestor, a duplicate id and a missing parent.

New with this article, in the same file:

- The four cousin families must come back as exactly **FBD, MZD, FZD and MBD**, each at generation 0, each three steps from Ego, each a blood relative, from pedigrees that contain no labels — only parents and marriages.
- Adding the cousin marriage itself must change the code to **W**, so the shortest-chain rule is pinned as behaviour rather than discovered as a surprise.
- The words must read "father's brother's daughter" and "mother's sister's daughter".
- In `tests/sci-tools/crossing-plan.mjs`: the human union classes must give coancestries of 0.0625 (first cousins), 0.125 (double first cousins and uncle–niece), 0.03125 (first cousins once removed and half first cousins) and 0.015625 (second cousins), and the nested case 0.0703125.

## Check it yourself

On the [[kinship-diagram|kinship diagram maker]], press **Start again** to begin with Ego alone, then build the father's brother's daughter with four presses of *Add relative…*:

1. Next to **Ego**, choose *Add relative… → Father*.
2. Next to the new **father**, choose *Add relative… → Brother*.
3. Next to that **brother**, choose *Add relative… → Wife*.
4. Next to the brother again, choose *Add relative… → Daughter*.

The *Relations from Ego* table now reads **F** father, **FB** father's brother, **FBW** father's brother's wife (by marriage) and **FBD** father's brother's daughter, generation 0, by blood. Switch *Ego* to the daughter and the codes invert: Ego becomes her **FBS**. Now add a marriage between Ego and the daughter under **Marriages**, and watch her code change to **W**: the spouse link is shorter than the three-step blood chain.

Then on the [[crossing-plan|crossing planner]], paste this into *Pedigree* (the columns are name, female parent, male parent):

```
plant	female	male
GF	-	-
GM	-	-
Father	GM	GF
Uncle	GM	GF
Mother	-	-
Aunt	-	-
Ego	Mother	Father
Cousin	Aunt	Uncle
```

Under *Coancestry of any two plants*, set *Plant 1* to **Ego** and *Plant 2* to **Cousin**: it reads **0.0625**, the inbreeding coefficient their child would have. Type `Ego	Cousin` into *Planned crosses* and it is rated at the same 0.0625. To see step 6, add two rows above for a great-grandparental couple and make GF and GM first cousins themselves; the pair then reads **0.0703**.

## What researchers can use it for

- **Recompute a published α from its own table** before comparing it with another study. Σ Pᵢ Fᵢ is one line of arithmetic, and matching the printed digits tells you exactly which rows were included.
- **Say what you did with the "distant" row.** Zero, a bound, or an assumed degree — each gives a different α, and the difference here was 1 to 4 per cent.
- **Check a kin-type label against the family links** rather than the words. "Parallel", "cross", "patrilateral" and "matrilateral" are used in conflicting ways; FBD and MBD are not.
- **Record the type of cousin marriage, not just the degree**, if anything X-linked is in scope: the four types run from 0 to 0.1875 on the X while sitting at 0.0625 on the autosomes.
- **Treat the standard coefficients as floors** in a population with repeated consanguinity. One extra generation of cousin marriage among the grandparents raised the coefficient by an eighth.

## The fine print

- **Nothing in this article is medical, clinical or genetic-counselling advice**, and none of it says anything about any individual, family or pregnancy. α is a population average computed from a published table; it does not describe a person.
- The audit is of arithmetic and classification only. We do not touch the paper's findings on reported diseases or disabilities, which depend on its sampling and would need the underlying data.
- The paper's α matches our recomputation to all nine printed decimals, so the method is not in doubt. What we add is the consequence of the zero in the distant-cousin row, which the paper does not discuss.
- The coefficients everywhere assume autosomal, biparental inheritance with unrelated, non-inbred founders at the top of each small pedigree. Step 6 shows what relaxing the last assumption does; mitochondrial and Y-chromosome transmission follow different rules again.
- The X-chromosome values are **our own recursion**, not a fibub tool, and apply to daughters. They were checked against four standard values before use (two sisters 0.375, sister and brother 0.25, two brothers 0.5, father and daughter 0.5).
- We read Table 1 from the publisher's PDF; the HTML page serves its tables as images. Licence and provenance: CC BY 4.0, stated verbatim in the PDF and confirmed by Crossref, which holds no correction or retraction for this DOI.
