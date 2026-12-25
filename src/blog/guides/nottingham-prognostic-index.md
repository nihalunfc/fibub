---
title: "What an NPI score means: the Nottingham Prognostic Index explained"
seoTitle: "NPI score meaning: Nottingham Prognostic Index explained"
summary: "How the Nottingham Prognostic Index adds tumour size, grade and lymph nodes into one number, what the five groups from excellent to poor mean, why it has lasted 40 years and what it leaves out."
tools: [nottingham-prognostic-index, breast-cancer-staging, cts5-calculator, breast-pathology-report]
updated: 2026-12-19
sources:
  - "Haybittle JL, Blamey RW, Elston CW et al. (1982), A prognostic index in primary breast cancer, Br J Cancer 45: 361-366."
  - "Galea MH, Blamey RW, Elston CE and Ellis IO (1992), The Nottingham Prognostic Index in primary breast cancer, Breast Cancer Res Treat 22: 207-219. Blamey RW et al. (2007), Survival of invasive breast cancer according to the Nottingham Prognostic Index in cases diagnosed in 1990-1999, Eur J Cancer 43: 1548-1555 (five groups, cut-offs 2.4, 3.4, 4.4 and 5.4)."
  - "The tumours in this article are made up; the scores come from the tool's own code."
---

> **For learning, not medical advice.** Prognostic scores describe groups of people treated in the past. Your team uses many more facts, and modern treatment has improved outlook in every group.

The Nottingham Prognostic Index (NPI) tool adds three facts from a breast cancer pathology report (the invasive size, the grade and the number of lymph nodes with cancer) into one score, and places it in one of five prognostic groups. This guide explains where the formula comes from and how to read the score. The same facts drive the [[breast-cancer-staging|stage]], the [[cts5-calculator|CTS5 score]] uses them to estimate late recurrence, and the [[breast-pathology-report|pathology report decoder]] shows where to find them.

## What it is

In the early 1980s, a team in Nottingham followed hundreds of women after breast cancer surgery and looked for the facts that best predicted survival. Three stood out, and they combined them into one index:

**NPI = 0.2 × size (cm) + grade + node score**

- **Size** is the largest invasive tumour diameter in centimetres. Each centimetre adds 0.2.
- **Grade** is the Nottingham histological grade: 1 (slow growing), 2 or 3 (fast growing).
- **Node score** is 1 if no lymph nodes hold cancer, 2 for 1 to 3 nodes, and 3 for 4 or more.

The lowest possible score is just over 2; most fall between 2 and 7. **Lower is better.** Later studies split the scores into five groups:

| Group | NPI |
|---|---|
| Excellent (EPG) | 2.4 or less |
| Good (GPG) | 2.41 to 3.4 |
| Moderate I (MPG I) | 3.41 to 4.4 |
| Moderate II (MPG II) | 4.41 to 5.4 |
| Poor (PPG) | above 5.4 |

Notice the weights: moving up one grade or one node group adds a full point, while a whole extra centimetre adds only 0.2. Grade and nodes matter far more than size in this index.

The NPI has lasted because it is simple and works across decades of data, and it is still used in UK breast units; the same three facts sit at the heart of newer tools such as PREDICT. Its main gap is that it ignores ER, PR and HER2, which now steer treatment, so newer versions add them.

## How to use it

1. Type the **invasive tumour size** in millimetres, as given in the pathology report (the tool converts to cm).
2. Choose the **grade** (1, 2 or 3).
3. Type the **number of lymph nodes with cancer**.
4. Read the score, the group, each part of the sum and where you sit on the scale. Save it as a PDF if you like.

## A worked example

A made-up tumour of **32 mm**, **grade 2**, with cancer in **2 lymph nodes**:

- Size: 32 mm = 3.2 cm, and 0.2 × 3.2 = 0.64.
- Grade: 2.
- Nodes: 1 to 3 positive, so node score 2.
- NPI = 0.64 + 2 + 2 = **4.64**: **Moderate II**.

Compare a **15 mm, grade 1, node-negative** tumour: 0.3 + 1 + 1 = **2.3**, in the **Excellent** group. A 50 mm grade 1 node-negative tumour scores 3.0, still in the Good group, while a 10 mm grade 3 tumour with 4 nodes scores 6.2, in the Poor group.

## Checked with the tools

The chart runs the tool's own `npi()` (`src/lib/sci/breast.ts`) over sizes from 1 to 60 mm for three combinations of grade and nodes, with the group boundaries marked.

<!-- fig:npi -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Three parallel lines, each rising 0.2 per centimetre; grade and nodes move a tumour across whole groups." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>NPI by size for three grade and node combinations</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">NPI by size for three grade and node combinations</text><line x1="58" x2="546" y1="244.3" y2="244.3" style="stroke:var(--line)"/><text x="52" y="248.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="173.7" y2="173.7" style="stroke:var(--line)"/><text x="52" y="177.7" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Invasive size (mm)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">NPI</text><line x1="58" x2="546" y1="230.2" y2="230.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="225.2" text-anchor="end" style="fill:var(--muted)">Excellent / Good</text><line x1="58" x2="546" y1="194.9" y2="194.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="189.9" text-anchor="end" style="fill:var(--muted)">Good / Moderate I</text><line x1="58" x2="546" y1="159.5" y2="159.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="154.5" text-anchor="end" style="fill:var(--muted)">Moderate I / II</text><line x1="58" x2="546" y1="124.2" y2="124.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="119.2" text-anchor="end" style="fill:var(--muted)">Moderate II / Poor</text><path d="M66.1 102.3L74.3 101.6L82.4 100.9L90.5 100.2L98.7 99.5L106.8 98.8L114.9 98.1L123.1 97.3L131.2 96.6L139.3 95.9L147.5 95.2L155.6 94.5L163.7 93.8L171.9 93.1L180 92.4L188.1 91.7L196.3 91L204.4 90.3L212.5 89.6L220.7 88.9L228.8 88.2L236.9 87.5L245.1 86.7L253.2 86L261.3 85.3L269.5 84.6L277.6 83.9L285.7 83.2L293.9 82.5L302 81.8L310.1 81.1L318.3 80.4L326.4 79.7L334.5 79L342.7 78.3L350.8 77.6L358.9 76.9L367.1 76.1L375.2 75.4L383.3 74.7L391.5 74L399.6 73.3L407.7 72.6L415.9 71.9L424 71.2L432.1 70.5L440.3 69.8L448.4 69.1L456.5 68.4L464.7 67.7L472.8 67L480.9 66.3L489.1 65.5L497.2 64.8L505.3 64.1L513.5 63.4L521.6 62.7L529.7 62L537.9 61.3L546 60.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M66.1 173L74.3 172.3L82.4 171.5L90.5 170.8L98.7 170.1L106.8 169.4L114.9 168.7L123.1 168L131.2 167.3L139.3 166.6L147.5 165.9L155.6 165.2L163.7 164.5L171.9 163.8L180 163.1L188.1 162.4L196.3 161.7L204.4 160.9L212.5 160.2L220.7 159.5L228.8 158.8L236.9 158.1L245.1 157.4L253.2 156.7L261.3 156L269.5 155.3L277.6 154.6L285.7 153.9L293.9 153.2L302 152.5L310.1 151.8L318.3 151.1L326.4 150.3L334.5 149.6L342.7 148.9L350.8 148.2L358.9 147.5L367.1 146.8L375.2 146.1L383.3 145.4L391.5 144.7L399.6 144L407.7 143.3L415.9 142.6L424 141.9L432.1 141.2L440.3 140.5L448.4 139.7L456.5 139L464.7 138.3L472.8 137.6L480.9 136.9L489.1 136.2L497.2 135.5L505.3 134.8L513.5 134.1L521.6 133.4L529.7 132.7L537.9 132L546 131.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M66.1 243.6L74.3 242.9L82.4 242.2L90.5 241.5L98.7 240.8L106.8 240.1L114.9 239.4L123.1 238.7L131.2 238L139.3 237.3L147.5 236.6L155.6 235.9L163.7 235.1L171.9 234.4L180 233.7L188.1 233L196.3 232.3L204.4 231.6L212.5 230.9L220.7 230.2L228.8 229.5L236.9 228.8L245.1 228.1L253.2 227.4L261.3 226.7L269.5 226L277.6 225.3L285.7 224.5L293.9 223.8L302 223.1L310.1 222.4L318.3 221.7L326.4 221L334.5 220.3L342.7 219.6L350.8 218.9L358.9 218.2L367.1 217.5L375.2 216.8L383.3 216.1L391.5 215.4L399.6 214.7L407.7 213.9L415.9 213.2L424 212.5L432.1 211.8L440.3 211.1L448.4 210.4L456.5 209.7L464.7 209L472.8 208.3L480.9 207.6L489.1 206.9L497.2 206.2L505.3 205.5L513.5 204.8L521.6 204.1L529.7 203.3L537.9 202.6L546 201.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Grade 3, 4 or more nodes</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="272.8" y="40" style="fill:var(--muted)">Grade 2, 1 to 3 nodes</text><line x1="434" x2="446" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="450" y="40" style="fill:var(--muted)">Grade 1, no nodes</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>NPI from the tool's own code for sizes from 1 to 60 mm. Horizontal lines are the boundaries of the five Nottingham groups.</figcaption></figure>
<!-- /fig:npi -->

Each line rises only 1.2 points across the whole 60 mm range, while changing grade and nodes shifts it by two whole groups.

## Where it is used

- **UK breast units** record the NPI in multidisciplinary meetings to group patients for discussion.
- **Prediction tools.** PREDICT and other models start from the same facts and add receptors and modern treatment data.
- **Research.** Studies use NPI groups to compare patients across hospitals and years.

## Common mistakes

1. **Typing centimetres into a millimetre box.** 3.2 cm is 32 mm. In the formula itself the size is in cm.
2. **Using the whole tumour including DCIS.** Only the invasive size counts.
3. **Reading the group survival from old papers as your own.** Survival has improved since those studies; ask your team for figures that reflect today's treatment.
4. **Forgetting receptors.** Two tumours with the same NPI can behave very differently if one is triple negative.

## Questions people ask

**Why is size multiplied by 0.2?** The original analysis found size had about a fifth of the effect per centimetre that grade or node group has per step.

**Can the NPI be used before surgery?** It needs the node count and final size from surgery, so it is a post-operative score.

**What is NPI+?** A newer version from the same group that adds receptor and other markers to make groups that fit modern treatment better.
