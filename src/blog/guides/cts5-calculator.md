---
title: "Late recurrence of ER-positive breast cancer: what a CTS5 score tells you"
seoTitle: "Late recurrence of ER-positive breast cancer: CTS5 explained"
summary: "Why ER-positive breast cancer can come back 5 to 20 years later, how CTS5 turns age, size, grade and nodes into a years 5 to 10 risk, what the low, intermediate and high groups mean, and its limits."
tools: [cts5-calculator, nottingham-prognostic-index, breast-pathology-report, risk-icon-array]
updated: 2026-12-19
sources:
  - "Dowsett M, Sestak I, Regan MM et al. (2018), Integration of clinical variables for the prediction of late distant recurrence in patients with estrogen receptor-positive breast cancer treated with 5 years of endocrine therapy: CTS5, J Clin Oncol 36: 1941-1948 (formula, the 30 mm size cap, risk groups 3.13 and 3.86)."
  - "Pan H, Gray R et al. (2017), 20-year risks of breast-cancer recurrence after stopping endocrine therapy at 5 years, N Engl J Med 377: 1836-1846 (EBCTCG)."
  - "The tool turns the score into a percentage as 1 − 0.99777^exp(CTS5), which reproduces the paper's anchors (5 % at 3.13, 10 % at 3.86, 3 % for its worked example). The patients in this article are made up."
---

> **For learning, not medical advice.** CTS5 is one input to a decision about extending hormone therapy. Your oncologist also weighs side effects, bone health, other illnesses and your own wishes.

The CTS5 tool estimates the chance that ER-positive breast cancer comes back in a distant part of the body between years 5 and 10 after diagnosis, for someone who has finished five years of hormone therapy with no recurrence. This guide explains why that question exists, how the score is built and what the groups mean. The same four facts feed the [[nottingham-prognostic-index]], the [[breast-pathology-report|pathology report decoder]] explains where they come from, and the [[risk-icon-array]] shows a percentage as 100 people.

## What it is

Most breast cancers are oestrogen receptor (ER) positive. Hormone (endocrine) therapy, such as tamoxifen or an aromatase inhibitor, is usually taken for five years after surgery. Unlike many cancers, ER-positive breast cancer can return **long after** treatment ends: a large review of 88 trials found the risk of distant recurrence continued steadily from year 5 to year 20, and was higher for larger tumours and more nodes.

Taking hormone therapy for longer than five years lowers that risk a little, but brings more side effects (joint pain, hot flushes, bone thinning). So the question at five years is: **is my remaining risk high enough to be worth more treatment?**

CTS5 (Clinical Treatment Score post-5 years) answers with four facts known at diagnosis:

**CTS5 = 0.438 × nodes + 0.988 × (0.093 × size − 0.001 × size² + 0.375 × grade + 0.017 × age)**

- **nodes** is a group: 0 for none, 1 for one node, 2 for two or three, 3 for four to nine, 4 for ten or more.
- **size** is the invasive tumour size in mm, **capped at 30 mm**: the authors found risk levelled off above that.
- **grade** is 1, 2 or 3, and **age** is in years at diagnosis.

A score under **3.13** is **low risk** (under about 5 % in years 5 to 10), 3.13 to 3.86 is **intermediate** (5 to 10 %) and over 3.86 is **high** (over 10 %). The score was built in two big trials (ATAC and BIG 1-98) of postmenopausal women, so the percentages are for people like them.

## How to use it

1. Check the tool fits: ER-positive early breast cancer, five years of hormone therapy, no recurrence so far.
2. Type the **age at diagnosis** and the **tumour size** in millimetres.
3. Choose the **grade** and type the number of **lymph nodes with cancer**.
4. Read the risk, the group, the 100-dot picture and the curve showing where your score sits. Save it as a PDF to take to your appointment.

## A worked example

A made-up woman was 61 at diagnosis, with an 18 mm, grade 2 tumour and cancer in 2 lymph nodes.

- Nodes: 2 or 3 nodes is group 2, so 0.438 × 2 = 0.876.
- Inside the brackets: 0.093 × 18 = 1.674; 0.001 × 18² = 0.324; 0.375 × 2 = 0.75; 0.017 × 61 = 1.037. The total is 1.674 − 0.324 + 0.75 + 1.037 = 3.137, and 0.988 × 3.137 = 3.099.
- CTS5 = 0.876 + 3.099 = **3.975**: **high risk**, about **11.2 %** distant recurrence in years 5 to 10.

With an 8 mm tumour and everything else the same, the score is 3.313: intermediate, about 6.0 %. With a 32 mm tumour it counts as 30 mm: 4.509, about 18.4 %.

## Checked with the tools

The chart runs the tool's own `cts5()` (`src/lib/sci/breast.ts`) for a 61-year-old with 2 positive nodes, for every size from 1 to 60 mm and each grade.

<!-- fig:size -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Risk rises with size and grade and stays flat above 30 mm; for grade 2 it passes 10 per cent at about 16 mm." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>CTS5 risk by tumour size and grade (age 61, 2 nodes)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">CTS5 risk by tumour size and grade (age 61, 2 nodes)</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="120.7" y2="120.7" style="stroke:var(--line)"/><text x="52" y="124.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Tumour size (mm)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Distant recurrence, years 5-10 (%)</text><line x1="58" x2="546" y1="226.7" y2="226.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="221.7" text-anchor="end" style="fill:var(--muted)">5 %</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="186.3" text-anchor="end" style="fill:var(--muted)">10 %</text><line x1="302" x2="302" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="62" text-anchor="start" style="fill:var(--muted)">30 mm cap</text><path d="M66.1 227.7L74.3 224.6L82.4 221.3L90.5 217.8L98.7 214.2L106.8 210.3L114.9 206.2L123.1 201.9L131.2 197.5L139.3 192.8L147.5 188L155.6 183L163.7 177.8L171.9 172.5L180 167.1L188.1 161.6L196.3 155.9L204.4 150.2L212.5 144.4L220.7 138.5L228.8 132.7L236.9 126.8L245.1 120.9L253.2 115.1L261.3 109.3L269.5 103.6L277.6 98.1L285.7 92.6L293.9 87.3L302 82.2L310.1 82.2L318.3 82.2L326.4 82.2L334.5 82.2L342.7 82.2L350.8 82.2L358.9 82.2L367.1 82.2L375.2 82.2L383.3 82.2L391.5 82.2L399.6 82.2L407.7 82.2L415.9 82.2L424 82.2L432.1 82.2L440.3 82.2L448.4 82.2L456.5 82.2L464.7 82.2L472.8 82.2L480.9 82.2L489.1 82.2L497.2 82.2L505.3 82.2L513.5 82.2L521.6 82.2L529.7 82.2L537.9 82.2L546 82.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M66.1 238.2L74.3 236L82.4 233.7L90.5 231.2L98.7 228.6L106.8 225.9L114.9 223L123.1 220L131.2 216.8L139.3 213.5L147.5 210L155.6 206.5L163.7 202.8L171.9 199L180 195L188.1 191L196.3 186.9L204.4 182.8L212.5 178.5L220.7 174.3L228.8 169.9L236.9 165.6L245.1 161.3L253.2 157L261.3 152.7L269.5 148.4L277.6 144.3L285.7 140.2L293.9 136.2L302 132.3L310.1 132.3L318.3 132.3L326.4 132.3L334.5 132.3L342.7 132.3L350.8 132.3L358.9 132.3L367.1 132.3L375.2 132.3L383.3 132.3L391.5 132.3L399.6 132.3L407.7 132.3L415.9 132.3L424 132.3L432.1 132.3L440.3 132.3L448.4 132.3L456.5 132.3L464.7 132.3L472.8 132.3L480.9 132.3L489.1 132.3L497.2 132.3L505.3 132.3L513.5 132.3L521.6 132.3L529.7 132.3L537.9 132.3L546 132.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M66.1 245.5L74.3 243.9L82.4 242.3L90.5 240.6L98.7 238.8L106.8 236.9L114.9 234.8L123.1 232.7L131.2 230.5L139.3 228.1L147.5 225.7L155.6 223.2L163.7 220.6L171.9 217.8L180 215.1L188.1 212.2L196.3 209.3L204.4 206.3L212.5 203.3L220.7 200.2L228.8 197.1L236.9 194L245.1 190.8L253.2 187.7L261.3 184.6L269.5 181.5L277.6 178.5L285.7 175.5L293.9 172.5L302 169.7L310.1 169.7L318.3 169.7L326.4 169.7L334.5 169.7L342.7 169.7L350.8 169.7L358.9 169.7L367.1 169.7L375.2 169.7L383.3 169.7L391.5 169.7L399.6 169.7L407.7 169.7L415.9 169.7L424 169.7L432.1 169.7L440.3 169.7L448.4 169.7L456.5 169.7L464.7 169.7L472.8 169.7L480.9 169.7L489.1 169.7L497.2 169.7L505.3 169.7L513.5 169.7L521.6 169.7L529.7 169.7L537.9 169.7L546 169.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Grade 3</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="150.4" y="40" style="fill:var(--muted)">Grade 2</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="226.8" y="40" style="fill:var(--muted)">Grade 1</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>CTS5 risk of distant recurrence in years 5 to 10 for a made-up 61-year-old with 2 positive nodes, by size and grade, from the tool's own code. The 5 % and 10 % lines are the low/intermediate/high cut-offs.</figcaption></figure>
<!-- /fig:size -->

The lines flatten at 30 mm because of the cap. The site's maths checks test the paper's own example (54 years, 12 mm, node negative, grade 2: score 2.61, about 3 %) and that a large tumour never scores lower than a small one.

## Where it is used

- **Oncology clinics** use it at the five-year review to frame the talk about extended therapy.
- **Researchers** use it to pick or stratify patients for trials of longer treatment.
- **Patients** use it to understand why their team does or does not suggest carrying on.

## Common mistakes

1. **Using it for ER-negative cancer.** It does not apply.
2. **Using it after a recurrence.** It is only for people still free of cancer at five years.
3. **Typing the size in centimetres.** 1.8 cm is 18 mm.
4. **Reading 11 % as the benefit of more treatment.** Extended therapy removes only part of that risk; ask your team for the absolute benefit.

## Questions people ask

**Does CTS5 work for premenopausal women?** Later studies found it still ranks risk, but less precisely. Treat the percentage as approximate.

**Does it use HER2, Ki-67 or gene tests?** No. Gene tests such as the Breast Cancer Index were built for the same question and can add information.

**My score is low. Should I stop?** A low score means the extra benefit of more years is small; the decision is still yours with your team.
