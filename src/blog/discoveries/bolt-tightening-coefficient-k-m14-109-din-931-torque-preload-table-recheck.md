---
title: "Bolt tightening coefficient K = 0.163 for M14 class 10.9 bolts, rechecked"
summary: "A 2023 test tightened M14 bolts to the 80.5 kN standard force. We recompute every K from its torque and force, and find that its mean 0.163 comes from three bolts, not five rows."
tools: [bolt-torque-calculator, stress-strain-analyser, tolerance-stackup]
updated: 2026-11-30
sources:
  - "Vasilkin, A., Akhmetzyanov, R., Zubkov, G. and Vasilkin, I. (2023), Experimental determination of the tightening coefficient of bolts according to the DIN standard, E3S Web of Conferences 389: 01080 (UESF-2023), doi:10.1051/e3sconf/202338901080. Licence CC BY 4.0, checked on the Crossref record (licence start 2023-05-31, no update-to or retraction entry) and on the paper's own PDF note, 2026-11-30. Values used here: M14 bolts of strength class 10.9, DIN 931; torque relation M = k·d·P with P in kN; standard tension force 80.5 kN (700 N/mm², from GOST 32484.3-2013 Appendix D); Table 2 rows of torque, stress, force and K for bolts 2 to 5; reported mean K 0.163, standard deviation 0.01777, coefficient of variation 0.10905, a stated limit of 0.10 and an allowed range quoted as 0.11 to 0.20 (the introduction says 0.14 to 0.20). The paper does not state the thread pitch; we assume the 2 mm coarse pitch."
  - "Torque and preload relation T = K F d: ISO 16047 and VDI 2230; tensile stress area from the basic 60° thread profile (ISO 898-1), as used by the Bolt torque calculator."
paper:
  title: "Experimental determination of the tightening coefficient of bolts according to the DIN standard"
  authors: "Vasilkin A, Akhmetzyanov R, Zubkov G, Vasilkin I"
  journal: "E3S Web of Conferences"
  year: 2023
  doi: "10.1051/e3sconf/202338901080"
  url: "https://www.e3s-conferences.org/articles/e3sconf/pdf/2023/26/e3sconf_uesf2023_01080.pdf"
  licence: "CC BY 4.0"
  reviewed: true
---

When a bolt is tightened with a torque wrench, the wrench reads torque, but what holds the joint together is the pull in the bolt, the preload. The link between them is the **tightening coefficient K** (also called the nut factor): torque = K × preload × bolt diameter. A 2023 conference paper measured K directly for M14 class 10.9 bolts by tightening them on a test machine until a strain gauge showed the standard 80.5 kN. We recomputed each K from the printed torques and forces, then asked how the paper reached its average of 0.163. The coefficients all check out. The mean works only if the bolt that was tightened twice is counted once, and even then the spread is above the paper's own limit. To see what the same bolt does under load, try the [[stress-strain-analyser]], and for how parts fit together the [[tolerance-stackup]] calculator.

## The paper in brief

The team tightened M14×220 bolts (DIN 931, class 10.9, with DIN 934 nuts) in a test frame, with a calibrated torque wrench and a strain gauge on the bolt shank. The force follows from the gauge's strain and the bolt's stress area. They report the torque, strain, stress, force and K for each tightening, and compare K against the range that the standard GOST 32484.3-2013 allows. The standard calls for a tension of 80.5 kN in an M14 class 10.9 bolt. The paper averages K over the usable bolts and checks that the **coefficient of variation** (the standard deviation divided by the mean) stays below 0.10. One bolt was left out of the K analysis because the test frame began to bend, and bolt 5 (K = 0.240) was excluded because it would push the variation past the limit. The reported result is a mean K of 0.163, which the authors find within the allowed range.

## Checked with the tools

**Step 1: the force from the stress.** The paper's force column divided by its stress column gives 1.150 cm², or 115.0 mm², in every row. The calculator's tensile stress area for M14 with the 2 mm pitch (**our assumption**, since the paper does not state it) is **115.44 mm²**, 0.4 % higher. The standard force of 80.5 kN is 700 N/mm² × 115 mm² exactly. That stress is 77.8 % of the nominal yield of 900 MPa that the calculator gives for class 10.9. This is a recomputation.

**Step 2: each K from its torque and force.** We put the printed torque and force into K = T/(F·d):

| Bolt | Torque | Force | K recomputed | K printed |
|---|---|---|---|---|
| 2 | 160 N·m | 76.929 kN | 0.1486 | 0.149 |
| 2 | 180 N·m | 86.149 kN | 0.1492 | 0.149 |
| 3 | 210 N·m | 81.977 kN | 0.1830 | 0.183 |
| 4 | 180 N·m | 81.948 kN | 0.1569 | 0.157 |
| 5 | 270 N·m | 80.489 kN | 0.2396 | 0.240 |

Every printed K matches to its last digit. The table is internally consistent.

**Step 3: how the average of 0.163 arises.** The five rows average 0.1756, and with bolt 5 left out the four remaining rows average 0.1595, not 0.163. But bolt 2 was tightened twice and both runs gave the same K, so it is one bolt. Counting each bolt once, the K values for bolts 2, 3 and 4 are 0.149, 0.183 and 0.157. Their mean is **0.1630**, their sample standard deviation **0.01778** and the coefficient of variation **0.1091**, which are the paper's 0.163, 0.01777 and 0.10905. So the paper's statistics are on the three bolts, a reading we infer from the numbers and which the text does not say.

This also shows what the exclusion did. With bolt 5 in, the four bolts have a mean of 0.1822 and a coefficient of variation of 0.226. Dropping it brings the variation to 0.109, but that is still above the 0.10 limit the paper sets. By its own rule, even the reduced batch does not pass, and with three bolts the spread is itself uncertain.

**Step 4: what torque the standard force needs.** The torque that gives 80.5 kN is T = K × 80.5 kN × 14 mm. At the mean K of 0.163 that is **183.7 N·m**.

<!-- fig:torque -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The torque that gives 80.5 kN in an M14 bolt rises in a straight line with K: 124 N·m at 0.11, 225.4 N·m at 0.20. The three accepted bolts need 167.9 to 206.2 N·m; the excluded bolt would need 270.5." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Torque needed for the 80.5 kN standard force, by K</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Torque needed for the 80.5 kN standard force, by K</text><rect x="90.5" y="50" width="292.8" height="182" style="fill:var(--accent-soft)"/><text x="236.9" y="64" text-anchor="middle" style="fill:var(--muted)">allowed 0.11 to 0.20</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="186.5" y2="186.5" style="stroke:var(--line)"/><text x="52" y="190.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="141" y2="141" style="stroke:var(--line)"/><text x="52" y="145" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="95.5" y2="95.5" style="stroke:var(--line)"/><text x="52" y="99.5" text-anchor="end" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0.1</text><line x1="139.3" x2="139.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="139.3" y="249" text-anchor="middle" style="fill:var(--muted)">0.125</text><line x1="220.7" x2="220.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="220.7" y="249" text-anchor="middle" style="fill:var(--muted)">0.15</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">0.175</text><line x1="383.3" x2="383.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="383.3" y="249" text-anchor="middle" style="fill:var(--muted)">0.2</text><line x1="464.7" x2="464.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="464.7" y="249" text-anchor="middle" style="fill:var(--muted)">0.225</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Tightening coefficient K</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Torque (N·m)</text><path d="M58 220.4L546 66.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="217.4" cy="170.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="243.4" cy="162" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="328" cy="135.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="513.5" cy="76.8" r="4" style="fill:var(--muted);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">T = K F d for M14, F = 80.5 kN</text><circle cx="305" cy="36" r="4" style="fill:var(--c-tools)"/><text x="316" y="40" style="fill:var(--muted)">Paper's per-bolt K (0.149, 0.157, 0.183)</text><circle cx="619" cy="36" r="4" style="fill:var(--muted)"/><text x="630" y="40" style="fill:var(--muted)">Excluded bolt 5 (0.240)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The torque that gives the standard 80.5 kN preload in an M14 bolt at each tightening coefficient K, from the Bolt torque calculator's T = K F d. Dots are the paper's per-bolt K values; the shaded band is the allowed range of 0.11 to 0.20.</figcaption></figure>
<!-- /fig:torque -->

The three accepted bolts need 167.9, 176.9 and 206.2 N·m, a 23 % spread from one batch of bolts of the same class. At the ends of the allowed range 0.11 to 0.20 the torque would be 124.0 and 225.4 N·m, nearly a factor of two. Bolt 5's 0.240 would need 270.5 N·m. The practical lesson is the same as the paper's: a torque value from a table says little about the preload an individual bolt gets.

**One inconsistency in the text.** The introduction says K must be between 0.14 and 0.20, while the results and Table 2 use 0.11 to 0.20. All three accepted bolts are inside both ranges (the lowest is 0.149), so the conclusion does not change.

## How we made the graphs

The script is `scripts/blog-figures/bolt-tightening-coefficient-k-m14-109-din-931-torque-preload-table-recheck.mjs`. It uses `stressArea`, `torqueK` and `propertyClass` from `src/lib/sci/eng-bolt.ts`, the maths behind the [[bolt-torque-calculator]]. The torques, forces, stresses and K values, the 80.5 kN force and the reported statistics are the paper's. The 2 mm pitch is **our assumption**, and so is the reading that bolt 2's two runs count as one bolt in the statistics.

## How we test the maths

On every change, `tests/sci.mjs` runs `tests/sci-tools/bolt-torque-calculator.mjs`, which pins the calculator against an independent NumPy calculation: the stress area of M10 × 1.5 is 57.99 mm², M24 × 3 is 352.5 mm² and a 1/2-13 UNC thread is 0.1419 in². New with this article: M14 × 2 gives 115.44 mm², and T = K F d with K = 0.163, F = 80.5 kN and d = 14 mm gives 183.7 N·m.

## Check it yourself

On the [[bolt-torque-calculator]]:

1. In *Bolt and thread*, keep *Thread system* on **ISO metric** and type *Nominal diameter d* **14** and *Pitch (mm)* **2**. The tensile stress area reads about **115.4 mm²**.
2. In *Tightening*, set *Find* to **Preload from a torque**, *Method* to **Nut factor K (T = K F d)**, *Nut factor K* **0.163** and *Torque* **184**. The preload reads about **80.6 kN**.
3. Change *Nut factor K* to **0.183** and *Torque* to **210**: about **82.0 kN**, the paper's bolt 3.
4. Change *Nut factor K* to **0.240** and *Torque* to **270**: about **80.4 kN**, the excluded bolt 5. The same preload took 270 N·m instead of 184 N·m.

## What researchers can use it for

- **Audit a K table**: recompute K = T/(F d) for every row and check how an average was formed, with the [[bolt-torque-calculator]].
- **Plan a torque-tension test**: pick the torque steps that bracket the target force for the lowest and highest K you expect.
- **Judge a batch**: see how a coefficient of variation of 10 % turns into a torque range, before choosing a tightening method.
- **Teach the nut factor**: show students that torque only indirectly sets preload.
- **Check units**: confirm that stresses in kN/cm² and areas in mm² give the forces printed, as here.

## The fine print

- We checked the arithmetic of Table 2 and the statistics. We did not check the strain-gauge measurements or the tensile strengths in Table 1, which the paper does not tie to a class 10.9 minimum.
- The paper does not state a thread pitch, friction values or lubricant, so the calculator's friction-split method could not be used.
- Counting bolt 2 once is our inference from the numbers; the paper does not describe its averaging.
- With three bolts, a coefficient of variation is a rough estimate. A real acceptance test would use many more.
- Our checks use the plain relation T = K F d, which is also the one the paper uses.
