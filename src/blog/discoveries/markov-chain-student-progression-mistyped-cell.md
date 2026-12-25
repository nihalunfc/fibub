---
title: "Student progression Markov chain: one cell of the published matrix is mistyped"
summary: "A 2021 ITM Web of Conferences paper models a degree programme as a six-state Markov chain. The first cell of its pure-science matrix makes the row add to 1.18, and the paper's own two-, three- and four-year tables show what the cell should have been."
tools: [markov-chains, matrix-calculator, graph-algorithms, combinatorics-calculator]
updated: 2026-12-08
sources:
  - "Yahaya, K. H. and Hasan, H. (2021), Application of Markov chain in students' assessment and performance: a case study of School of Mathematical Sciences, one of the public university in Malaysia, ITM Web of Conferences 36: 01004, doi:10.1051/itmconf/20213601004. Licence CC BY 4.0, from the verbatim line on the paper's own PDF (ITM Web of Conferences carries no licence field in Crossref for this record); no retraction or correction notice on the PDF; checked 2026-12-08."
  - "Values used here, all read from the paper's text and tables: the six states (years 1 to 4, W = withdrawn, G = graduated); the one-year transition matrices for the pure-science and applied-science programmes (Tables 3 and 4); the two-, three- and four-year matrices for the pure-science programme (Tables 13, 14 and 15); the gender-split one-year matrices (Tables 5 to 8); the repetition rates 2.04 %, 1.43 %, 0.72 % and 0.88 % quoted in the text; and the graduation percentages 90.76, 95.40, 97.52 and 98.23 (pure) and 83.80, 96.82, 98.04 and 98.80 (applied)."
  - "Kemeny, J. G. and Snell, J. L. (1960), Finite Markov Chains: the fundamental matrix N = (I − T)⁻¹, absorption probabilities and expected time to absorption, which is the maths the tool uses."
paper:
  title: "Application of Markov chain in students' assessment and performance: a case study of School of Mathematical Sciences, one of the public university in Malaysia"
  authors: "Yahaya KH, Hasan H"
  journal: "ITM Web of Conferences"
  year: 2021
  doi: "10.1051/itmconf/20213601004"
  url: "https://www.itm-conferences.org/articles/itmconf/pdf/2021/01/itmconf_icmsa2021_01004.pdf"
  licence: "CC BY 4.0"
  reviewed: true
---

A degree programme is a nice thing to model as a Markov chain. A student is in year 1, 2, 3 or 4, or has withdrawn, or has graduated; each year they move on, repeat, leave or finish; and withdrawing and graduating are *absorbing* states, which you never leave. A 2021 paper in *ITM Web of Conferences* fitted exactly that six-state chain to two programmes at a Malaysian school of mathematical sciences and printed the matrices. Published transition matrices are among the most self-checking tables in applied maths: every row must add to 1, and if the paper also prints the two- and three-year matrices, those are the square and cube of the first one. We put all of it through the [[markov-chains]] tool, which keeps the arithmetic in exact fractions, and found one cell that cannot be right — and the paper's own later tables say what it should have been. For the matrix algebra behind it see [[matrix-calculator]]; for the state graph as a graph, [[graph-algorithms]].

## The paper in brief

The chain has six states: years 1, 2, 3 and 4, then W (withdrawn) and G (graduated). From year *k* a student goes to year *k* + 1, stays in year *k* (repeats), or withdraws; from year 4 they graduate. W and G are absorbing, so their rows are a single 1.

The paper fits one matrix per programme from the records of one cohort, and prints:

- Table 3, the one-year matrix for the pure-science programme;
- Table 4, the same for the applied-science programme;
- Tables 5 to 8, the two programmes split by gender;
- Tables 13 to 18, the two-, three- and four-year matrices (P², P³, P⁴) for both programmes.

In the text it also quotes the repetition rates — the chance of repeating a year — as 2.04 %, 1.43 %, 0.72 % and 0.88 % for the four years of the pure programme, and the graduation chances as 90.76 %, 95.40 %, 97.52 % and 98.23 % from years 1 to 4. Those are the numbers that let the tables be checked.

## Checked with the tools

**The tool refuses Table 3 outright.** Typed in as printed, the [[markov-chains]] tool stops with

> Every row must add to 1. Row 1 adds to 29593/25000 (≈ 1.18372).

Row 1 reads 0.2041, 0.9320, 0, 0, 0.04762, 0. Those add to 1.18372. Every other row of Table 3 adds to 1 (to within rounding), and so does every row of Table 4. So one cell is wrong, and it is in the first row.

**The paper's own text names the repair.** The diagonal of Table 3 is the repetition rate of each year, and the text gives those as 2.04 %, 1.43 %, 0.72 % and 0.88 %. Rows 2, 3 and 4 print 0.0143, 0.0072 and 0.0088 — exactly those three. Row 1 prints 0.2041 where 2.04 % means **0.0204**: the same four digits with the decimal point one place out. With 0.0204 the row adds to 1.00002, which is nothing but the rounding of four-decimal cells.

**And the paper's later tables prove it.** Tables 13, 14 and 15 are P², P³ and P⁴ for the same programme, so they are a completely independent statement about the same cell. We raised the repaired matrix to those powers in exact fractions and compared all 24 transient cells of each:

<!-- fig:nstep -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Largest difference between the tool's exact P^n and the paper's printed n-step tables, for the two readings of the first cell." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Which reading of the matrix reproduces the paper's own n-step tables</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Which reading of the matrix reproduces the paper's own n-step tables</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">10⁻⁵</text><line x1="58" x2="546" y1="222.7" y2="222.7" style="stroke:var(--line)"/><text x="52" y="226.7" text-anchor="end" style="fill:var(--muted)">10⁻⁴</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">10⁻³</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">10⁻²</text><line x1="58" x2="546" y1="74.7" y2="74.7" style="stroke:var(--line)"/><text x="52" y="78.7" text-anchor="end" style="fill:var(--muted)">10⁻¹</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">n (years ahead)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">largest gap, log scale</text><line x1="58" x2="546" y1="237.5" y2="237.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="232.5" text-anchor="end" style="fill:var(--muted)">half a unit in the last printed place</text><path d="M58 67.5L302 67.8L546 68.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 228.1L302 225L546 229.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">cell = 0.2041</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="193.6" y="40" style="fill:var(--muted)">cell = 0.0204</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Largest difference between the tool’s exact P², P³ and P⁴ and the paper’s own printed n-step tables (24 cells each). Reading the first cell as 0.0204 lands inside the printed rounding; reading it as 0.2041 misses by more than a tenth.</figcaption></figure>
<!-- /fig:nstep -->

| reading of the first cell | largest gap to Table 13 (P²) | to Table 14 (P³) | to Table 15 (P⁴) |
|---|---|---|---|
| 0.0204 | 0.000077 | 0.000090 | 0.000073 |
| 0.2041 | 0.139 | 0.138 | 0.134 |

Half a unit in the last printed place is 0.00005, and a P² cell is a sum of products of two printed cells, so about 0.00015 is the honest rounding budget. Every one of the 72 cells agrees with the 0.0204 reading inside that budget. The 0.2041 reading misses by up to 0.139 — two thousand times further out. Tables 13 to 15 were computed from 0.0204; only the printed Table 3 carries 0.2041.

**The absorption probabilities agree, and they also show why the row sum alone is not enough.** The tool's Absorption panel gives the chance of ending in G rather than W from each year. With the repaired matrix:

| start | tool: chance of graduating | paper |
|---|---|---|
| year 1 | 90.77 % | 90.76 % |
| year 2 | 95.40 % | 95.40 % |
| year 3 | 97.52 % | 97.52 % |
| year 4 | 98.23 % | 98.23 % |

and for the applied programme 83.78 %, 96.82 %, 98.03 % and 98.79 % against the paper's 83.80, 96.82, 98.04 and 98.80 — every pair inside 0.02 percentage points.

<!-- fig:absorb -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Absorption probabilities into the graduated state from each year of study, for both programmes, with the paper's printed percentages as dots." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Chance of graduating, by the year a student is in</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Chance of graduating, by the year a student is in</text><line x1="58" x2="546" y1="235" y2="235" style="stroke:var(--line)"/><text x="52" y="239" text-anchor="end" style="fill:var(--muted)">0.85</text><line x1="58" x2="546" y1="173.3" y2="173.3" style="stroke:var(--line)"/><text x="52" y="177.3" text-anchor="end" style="fill:var(--muted)">0.9</text><line x1="58" x2="546" y1="111.7" y2="111.7" style="stroke:var(--line)"/><text x="52" y="115.7" text-anchor="end" style="fill:var(--muted)">0.95</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">year of study at the start</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">probability of graduating</text><path d="M58 163.9L220.7 106.7L383.3 80.6L546 71.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250L220.7 89.2L383.3 74.3L546 64.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><circle cx="58" cy="164" r="3" style="fill:var(--ink);opacity:1"/><circle cx="220.7" cy="106.7" r="3" style="fill:var(--ink);opacity:1"/><circle cx="383.3" cy="80.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="546" cy="71.8" r="3" style="fill:var(--ink);opacity:1"/><circle cx="58" cy="249.8" r="3" style="fill:var(--ink);opacity:1"/><circle cx="220.7" cy="89.2" r="3" style="fill:var(--ink);opacity:1"/><circle cx="383.3" cy="74.2" r="3" style="fill:var(--ink);opacity:1"/><circle cx="546" cy="64.8" r="3" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">pure, tool</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="172" y="40" style="fill:var(--muted)">applied, tool</text><circle cx="280.6" cy="36" r="4" style="fill:var(--ink)"/><text x="291.6" y="40" style="fill:var(--muted)">paper</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Absorption probabilities into “graduated”, worked out from the repaired matrices by the tool, against the percentages the paper prints (dots). Every pair agrees to 0.02 percentage points.</figcaption></figure>
<!-- /fig:absorb -->

Here is the subtlety. The tool's offered repair for a row that does not add to 1 is the button **Scale each row to add to 1**, and scaling row 1 by 1/1.18372 leaves the *ratios* 0.9320 : 0.04762 untouched. So the absorption probabilities come out the same either way: 90.77 % for both readings. What scaling does change is time. The expected number of years before a student leaves or graduates, starting in year 1, is

- **3.8556 years** with 0.0204, and
- **4.0432 years** with the printed row scaled down,

a difference of about 0.19 years, or ten weeks. The paper never prints that quantity, so nothing in the paper contradicts the scaled reading — only the n-step tables do. If you only check that rows add to 1, you cannot tell a mistyped cell from a rounding slip; it took the P² table to decide.

**Expected years to absorption, which the paper does not give.** From the repaired matrices:

| start | pure programme | applied programme |
|---|---|---|
| year 1 | 3.8556 | 3.6099 |
| year 2 | 2.9797 | 3.0070 |
| year 3 | 2.0088 | 2.0279 |
| year 4 | 1.0089 | 1.0321 |

The applied programme finishes a first-year student *sooner* on average (3.61 against 3.86 years) only because far more of them leave in the first year: its first-year withdrawal rate is 13.4 % against 4.8 %. Absorption time mixes graduating and quitting, so it should never be read as "time to a degree" on its own — the absorption probabilities have to be read beside it.

**A second mistyped cell, in Table 8.** The gender-split tables have the same structure, and their row sums are: Table 5 (pure, male) 1.0001, 1.0000, 1.0000, 1.0000; Table 6 (pure, female) 1.0001, 1.0000, 1.0000, 1.0000; Table 7 (applied, male) all 1.0000. All fine. Table 8 (applied, female) row 1 reads 0.1064, 0.8723, 0, 0, 0.1170, 0, which adds to **1.0957**. The other three rows add to 1.0000, so again the fault is in the first cell, and the row sum fixes it uniquely: 1 − (0.8723 + 0.1170) = **0.0107**. The printed 0.1064 has the same first digit pattern misplaced by one decimal place as the Table 3 slip. The paper prints no n-step table for the gender split, so here the row sum is all the evidence there is — but it determines the cell to four decimals.

One more thing worth saying: Table 7 row 3 reads 0, 0, 0, 1, 0, 0, so in that sub-sample no male applied-science student ever repeated or left in third year. That is a legitimate zero from a small sample, not an error, and the tool handles it fine — it simply makes third year a pass-through state.

## How we made the graphs

The script is `scripts/blog-figures/markov-chain-student-progression-mistyped-cell.mjs`. It imports `parseChain`, `normaliseRows`, `classesOf`, `stationaryDistributions`, `absorption` and `exactPower` from `src/lib/sci/markov-chains.ts`, which is the maths behind the Markov chains tool, and nothing else. All arithmetic is in exact rationals (the module's own `Q` type), so the 0.000077 gaps are real gaps and not floating-point noise.

Every input number is read from the paper: the two one-year matrices (Tables 3 and 4), the four gender-split matrices (Tables 5 to 8), and the three n-step matrices for the pure programme (Tables 13 to 15). The only change we make is the one cell under discussion, and the article states both readings of it. **Our assumption** is that Tables 13 to 15 really are P², P³ and P⁴ of Table 3, which is what the paper says they are; that assumption is also what is being tested, and it passes on 72 of 72 cells for one reading and fails on all of them for the other.

The first chart plots the largest of those 24 per-table gaps on a log axis. The second plots the absorption probabilities the tool computes against the percentages the paper prints.

## How we test the maths

`tests/sci-tools/markov-chains.mjs` pins the tool against published results on every change. Two of the checks that were already there:

- the Kemeny constant of a random walk on a 5-cycle with one chord is 3.71212 (Kooij and Dubbeldam, *Entropy* 27(4):384, 2025);
- the four-state chain M = (1/12)·[[5,2,4,1],[1,3,3,5],[1,6,4,1],[2,1,6,3]] has stationary distribution (209, 396, 475, 296)/1376 — and the tool returns the fraction `209/1376` as a fraction, not a decimal.

New with this article, in the same file: the repaired pure-science chain must give exactly 90.77 %, 95.40 %, 97.52 % and 98.23 % for graduation and 3.8556 years to absorption from year 1; its exact P² must sit within 1.5 × 10⁻⁴ of all 24 cells of the paper's Table 13 while the as-printed reading misses by more than 0.1; and `parseChain` must refuse the printed Table 3 with a message naming row 1 and the sum 29593/25000.

## Check it yourself

1. Open [[markov-chains]].
2. In **State names, separated by commas** type `1, 2, 3, 4, W, G`.
3. In **Transition matrix P** paste the six rows, one per line, with the repaired first cell:
   `0.0204 0.9320 0 0 0.04762 0`, `0 0.0143 0.9643 0 0.02142 0`, `0 0 0.0072 0.9856 0.0072 0`, `0 0 0 0.0088 0.0175 0.9737`, `0 0 0 0 1 0`, `0 0 0 0 0 1`.
4. The tool will say row 1 adds to 1.00002. Press **Scale each row to add to 1**. That is the rounding, not the typo.
5. Read the **Absorption** card. *Where it ends up* gives 0.907695… into G from year 1, and *Expected steps before absorption* gives 3.8556 steps — here, years.
6. Set **Steps n** to 2 under *After n steps*. The P² row for year 1 reads 0.0004, 0.0323, 0.8987, 0, 0.0686, 0 once rounded to four places: the paper's Table 13, cell for cell.
7. Now go back and type `0.2041` in place of `0.0204`. The tool refuses the matrix and names the row. Scale it, and the P² row for year 1 comes out 0.0297, 0.1470, 0.7592, 0, 0.0641, 0 — nothing like Table 13.

## What researchers can use it for

- **Proof-read a transition matrix before publishing it.** Paste it into [[markov-chains]]; a row that does not add to 1 is named with its sum. This is the single cheapest check on any paper that fits a Markov model, and it catches a decimal point instantly.
- **Decide between two readings of a doubtful cell.** If the paper prints P² or P³ as well, raise the candidate matrix to that power in exact fractions and compare. Rounding gaps are a few units in the last printed place; a wrong cell is orders of magnitude worse.
- **Get the numbers the paper left out.** Expected years to absorption, the variance of that time and the fundamental matrix N (expected visits to each year) all come out of the same matrix, and are often more useful for planning than the probabilities themselves.
- **Teach absorbing chains with a real table.** Student progression is a chain everyone understands, the arithmetic is small, and the tool shows the exact fractions beside the decimals.
- **Model anything with the same shape.** Equipment condition states with "scrapped" absorbing, patients on a treatment pathway with "discharged" and "lost to follow-up", or a sales funnel: the maths and the row-sum check are identical.

## The fine print

- The paper is open access under CC BY 4.0; the licence line is printed on the PDF itself. ITM Web of Conferences records of this vintage carry no licence field in Crossref, so we cite the PDF's own line.
- Everything here is a recomputation from numbers the paper prints. We fitted nothing to data and simulated nothing.
- The repaired cell is our reading, supported by three independent pieces of the paper's own text and tables. We cannot know whether the slip was made at the typesetting stage or in the manuscript, and the rest of the paper's arithmetic is consistent with the repaired value.
- The percentages are properties of one cohort at one school, and nothing here says anything about students anywhere else. This is a check of the arithmetic, not of the conclusions.
- Rows that add to 1.0001 or 1.00002 are rounding, not errors. A published matrix rounded to four decimals can never add to exactly 1, which is why the tool offers to scale rows rather than simply rejecting them.
