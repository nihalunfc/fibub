---
title: "Bronze Age tombs at Trafalgar, Spain: 16 radiocarbon dates checked, and the effect of eating seafood"
summary: "Two stone tombs near Cape Trafalgar were in use around 1800 to 1650 BC. We recalibrate their 16 radiocarbon dates and test how much a seafood diet could shift them."
tools: [isotope-mixing-model, radiocarbon-calibration]
updated: 2026-12-31
published: 2027-01-01
sources:
  - "Vijande-Vila, E., Becerra-Martín, S., Morell-Rovira, B. et al. (2026), The last builders of megaliths in the South of the Iberian peninsula? The Bronze Age necropolis of Trafalgar (Barbate, Cádiz, Spain), PLOS One 21(11), e0359220. Licence CC BY 4.0, checked in Crossref and on the PubMed Central copy (PMC13754171), 2026-12-31. Values used: 16 radiocarbon ages and errors and their calibrated limits; mean and range of δ¹³C and δ¹⁵N; modelled start, end and span of each tomb."
  - "Calibration curve: IntCal20, Reimer et al. (2020), Radiocarbon 62(4): 725-757, CC BY 4.0."
  - "Local comparison: Knipper, C. et al. (2020), PLOS ONE 15(3), e0229398 (CC BY 4.0): bone collagen of people and farm animals at La Bastida and Gatas, south-east Spain."
  - "Sea water off southern Spain: Matos Martins, J. M. and Monge Soares, A. M. (2013), Radiocarbon 55(3): 1123-1134 (abstract): local correction ΔR = −108 ± 31 years for the Andalusian coast over the last 3,000 years."
  - "Comparing dates: Ward, G. K. and Wilson, S. R. (1978), Archaeometry 20: 19-31."
  - "Our assumptions: δ¹³C of −12 ‰ for a diet of seafood only, a spread of 0.5 ‰ for each diet, and a sea that looks 400 radiocarbon years too old."
paper:
  title: "The last builders of megaliths in the South of the Iberian peninsula? The Bronze Age necropolis of Trafalgar (Barbate, Cádiz, Spain)"
  authors: "Vijande-Vila E, Becerra-Martín S, Morell-Rovira B, Díaz-Zorita Bonilla M, Molina-Piernas E, Muñoz-Muñoz A, Moreno-Márquez A, González-Fernández P, Domínguez-Bella S, Gómez-Sánchez ML et al."
  journal: "PLOS One"
  year: 2026
  doi: "10.1371/journal.pone.0359220"
  url: "https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0359220"
  licence: "CC BY 4.0"
  reviewed: true
---

Near Cape Trafalgar in southern Spain, archaeologists have dated two large stone tombs, and the dates are surprisingly late. Monuments like these are mostly linked with the Stone Age and Copper Age. Here, **16 radiocarbon dates** on human bones and teeth fall in the Bronze Age, roughly 1875 to 1625 BC. But these people lived by the sea, and eating seafood makes bones look older than they are. How much could that matter? We test it with the [[isotope-mixing-model]] and [[radiocarbon-calibration]] tools. For how carbon-14 fades with time, see the [[decay-calculator]].

## The paper in brief

- **The site.** Two tombs, 180 m apart, at Barbate in the province of Cádiz. They held at least 13 and 7 people, with goods that included gold, silver and ivory.
- **The dates.** Ten from tomb I and six from tomb II. Both tombs were in use at the same time.
- **The claim.** The tombs may have been *built* in the Bronze Age, not only reused then. That would make them among the last of their kind in the region. The authors say that dating the building itself needs another method, which measures when sand grains last saw light.
- **Diet.** Carbon in the bones suggested little seafood, so the authors made no correction for it.

## Checked with the tools

These are **our calculations** from values printed in the paper.

**Step 1: do the calendar dates hold up?** Yes. A radiocarbon age must be converted to calendar years with a curve built from tree rings and other records. We ran all 16 through the tool. Of the 32 outer limits (95.4 % ranges), 31 match the paper within **4 years**. The last differs by 39 years, only because our range includes a sliver with less than 1 % of the probability.

**Step 2: is it one event or many?** If all the people in a tomb had died in the same year, their dates would differ only by measurement error. A standard test compares the real scatter with that error:

| Tomb | Dates | Scatter (χ²) | Expected if one event | p |
|---|---|---|---|---|
| I, without one late outlier | 9 | 31.7 | about 8 | **0.0001** |
| II | 6 | 18.3 | about 5 | **0.003** |

Neither tomb fits a single event. People were buried there over some time.

**Step 3: for how long?** We wrote a simple model: burials spread evenly between an unknown first and an unknown last year. The paper used the program OxCal for a similar model.

| | Paper's Table 3 | Our model |
|---|---|---|
| Tomb I, start | 1920 to 1710 BC | 1952 to 1716 BC |
| Tomb I, end | 1735 to 1540 BC | 1729 to 1517 BC |
| Tomb II, start | 1975 to 1705 BC | 2014 to 1710 BC |
| Tomb II, end | 1740 to 1500 BC | 1735 to 1473 BC |

They agree within 40 years. The discussion in the paper says that tomb II was used for “only a few decades”. In our model, a use of 50 years or less has a chance of just **4 %**. The paper's own table allows anything from 0 to 250 years. Six dates cannot settle this, and a longer use is at least as likely.

**Step 4: how much seafood?** The sea holds old carbon, so people who eat from it look too old. Their bones also hold more of the heavy carbon isotope, carbon-13, written as **δ¹³C** in parts per thousand (‰). The average here is **−19.1 ‰** in both tombs. To turn that into a diet, you need the value of someone who ate no seafood, and that choice changes everything:

| Value for “no seafood” | Seafood share | Years to take off |
|---|---|---|
| −21 ‰ (a common general rule) | **21 %** | 84 |
| −20 ‰ | **11 %** | 45 |
| −19.2 ‰ (farm animals at La Bastida) | **1 %** | 6 |

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With a mean of minus 19.1, the seafood share falls from 21 percent if land eaters are at minus 21, to 11 percent at minus 20 and 1 percent at minus 19.2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The “no seafood” value decides the answer</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The “no seafood” value decides the answer</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">-21.5</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">-21</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">-20.5</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">-20</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">-19.5</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">-19</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">-18.5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">δ¹³C of someone eating only land food (‰)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Seafood share of carbon (%)</text><line x1="139.3" x2="139.3" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="143.3" y="62" text-anchor="start" style="fill:var(--muted)">general rule</text><line x1="432.1" x2="432.1" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="436.1" y="76" text-anchor="start" style="fill:var(--muted)">local animals</text><path d="M58 85.1L70.2 88L82.4 91L94.6 94L106.8 97.1L119 100.2L131.2 103.3L143.4 106.6L155.6 109.9L167.8 113.2L180 116.6L192.2 120L204.4 123.6L216.6 127.1L228.8 130.8L241 134.5L253.2 138.2L265.4 142.1L277.6 146L289.8 150L302 154.1L314.2 158.2L326.4 162.4L338.6 166.7L350.8 171.1L363 175.5L375.2 180.1L387.4 184.8L399.6 189.5L411.8 194.4L424 199.3L436.2 204.3L448.4 209.5L460.6 214.7L472.8 220.1L485 225.6L497.2 231.2L509.4 236.9L521.6 242.8L533.8 248.8L546 254.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:7 4"/><path d="M58 131.8L70.2 135.1L82.4 138.5L94.6 141.9L106.8 145.3L119 148.8L131.2 152.4L143.4 156.1L155.6 159.8L167.8 163.5L180 167.3L192.2 171.2L204.4 175.2L216.6 179.2L228.8 183.3L241 187.5L253.2 191.7L265.4 196.1L277.6 200.5L289.8 205L302 209.6L314.2 214.2L326.4 219L338.6 223.8L350.8 228.8L363 233.8L375.2 238.9L387.4 244.1L399.6 249.5L411.8 255L424 260.5L436.2 266.2L448.4 272L448.4 272" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:7 4"/><text x="74" y="40" style="fill:var(--muted)">highest, −18.3 ‰</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">tomb means, −19.1 ‰</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Seafood share from the Isotope mixing tool’s maths, with a sea value of −12 ‰ (our assumption). The general rule is −21 ‰; the local value is the average of Bronze Age farm animals at La Bastida, −19.2 ‰.</figcaption></figure>
<!-- /fig:share -->

The local value is the better guide. At La Bastida, 35 km inland in south-east Spain, Bronze Age farm animals averaged −19.2 ‰ and people −18.6 ‰. At Gatas, 3 km from the sea, people averaged −19.2 ‰. Researchers there concluded that seafood mattered little. The Trafalgar people look just like them. So the authors' decision is reasonable. Still, we saw no animal values from Trafalgar itself in the paper, and with the general rule the correction would not be small.

**Step 5: what would a correction do?** It would make the tombs **younger**. We took 45 and 84 years off 15 dates (the outlier left out) and ran the model again:

| Correction | First burials | Last burials |
|---|---|---|
| None | 1905 to 1750 BC | 1727 to 1567 BC |
| 45 years | 1837 to 1698 BC | 1615 to 1495 BC |
| 84 years | 1768 to 1638 BC | 1599 to 1474 BC |

<!-- fig:shift -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="Without a correction the first burials fall between 1905 and 1750 BC. Taking off 84 radiocarbon years moves them to about 1770 to 1640 BC, so the tombs become younger, not older." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>When the tombs were in use, after a seafood correction</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">When the tombs were in use, after a seafood correction</text><line x1="58" x2="546" y1="74.2" y2="74.2" style="stroke:var(--line)"/><text x="52" y="78.2" text-anchor="end" style="fill:var(--muted)">1500</text><line x1="58" x2="546" y1="122.6" y2="122.6" style="stroke:var(--line)"/><text x="52" y="126.6" text-anchor="end" style="fill:var(--muted)">1600</text><line x1="58" x2="546" y1="171" y2="171" style="stroke:var(--line)"/><text x="52" y="175" text-anchor="end" style="fill:var(--muted)">1700</text><line x1="58" x2="546" y1="219.4" y2="219.4" style="stroke:var(--line)"/><text x="52" y="223.4" text-anchor="end" style="fill:var(--muted)">1800</text><line x1="58" x2="546" y1="267.8" y2="267.8" style="stroke:var(--line)"/><text x="52" y="271.8" text-anchor="end" style="fill:var(--muted)">1900</text><line x1="95.9" x2="95.9" y1="292" y2="296" style="stroke:var(--muted)"/><text x="95.9" y="309" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="309.1" x2="309.1" y1="292" y2="296" style="stroke:var(--muted)"/><text x="309.1" y="309" text-anchor="middle" style="fill:var(--muted)">45</text><line x1="493.9" x2="493.9" y1="292" y2="296" style="stroke:var(--muted)"/><text x="493.9" y="309" text-anchor="middle" style="fill:var(--muted)">84</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Years taken off for seafood (radiocarbon years)</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Calendar year (BC)</text><circle cx="91.6" cy="232.7" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="304.8" cy="203.7" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="489.6" cy="172.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><line x1="91.6" x2="91.6" y1="195.2" y2="270.2" style="stroke:var(--c-blog)"/><line x1="304.8" x2="304.8" y1="170" y2="237.3" style="stroke:var(--c-blog)"/><line x1="489.6" x2="489.6" y1="141" y2="203.9" style="stroke:var(--c-blog)"/><circle cx="100.2" cy="145.3" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="313.4" cy="100.8" r="4.5" style="fill:var(--c-tools);opacity:1"/><circle cx="498.1" cy="91.9" r="4.5" style="fill:var(--c-tools);opacity:1"/><line x1="100.2" x2="100.2" y1="106.6" y2="184.1" style="stroke:var(--c-tools)"/><line x1="313.4" x2="313.4" y1="71.8" y2="129.9" style="stroke:var(--c-tools)"/><line x1="498.1" x2="498.1" y1="61.6" y2="122.1" style="stroke:var(--c-tools)"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">first burials</text><circle cx="182.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="193.6" y="40" style="fill:var(--muted)">last burials</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. 95.4 % ranges for the first and last burials from our simple one-phase model of 15 dates. Bars show the full range, not a middle value. Earlier years are at the bottom of the axis.</figcaption></figure>
<!-- /fig:shift -->

This is good news for the paper's main point. Any error from seafood pushes the burials later, further into the Bronze Age. It cannot turn them into Stone Age burials.

## How we made the graphs

The script `scripts/blog-figures/trafalgar-bronze-age-tombs-radiocarbon-dates-seafood-correction-and-years-of-use-checked.mjs` uses `exact` in `src/lib/sci/isotope-mixing-model.ts` for the seafood shares, and `readCurve`, `at` and `calibrate` in `src/lib/sci/radiocarbon.ts` for the dates. The model of first and last burials is written in the script; no fibub tool runs it yet. Ages and δ¹³C come from the paper. The seafood value of −12 ‰ and the 400 years are our assumptions. The local sea may have looked younger than that: with 300 years, the largest correction would be 63 years.

## How we test the maths

`tests/sci.mjs` checks the calibration against OxCal for an age of 3000 ± 30 years. `tests/research2/isotope-mixing-model.mjs` checks the mixing sums against SciPy: its three-food example must give shares of **50, 30 and 20 %**. This article adds three checks: 3503 ± 30 must calibrate to **1921 to 1703 BC**, with a median of **1820 BC**; 3360 ± 30 to **1739 to 1540 BC**; and the −20 ‰ diet must give a seafood share of **11.25 %**.

## Check it yourself

1. Open [[isotope-mixing-model]]. Set *Number of tracers* to **1 tracer**.
2. Clear the sources box and type two lines: **Land diet, -20, 0.5** and **Sea diet, -12, 0.5**. In the mixture box, type **-19.1**. Set the fractionation to **0** and its SD to **0**, because the values are already for bone.
3. The result is about **89 %** land and **11 %** sea. Change −20 to **-21**: the sea share rises to **21 %**.
4. Open [[radiocarbon-calibration]]. Clear the box and type **Tomb I: 3503 30**. The 95.4 % range runs from **1921 to 1703 BC**, nearly all of it from 1903 to 1743 BC.
5. Now take off 84 years: type **Tomb I corrected: 3419 30**. The date moves later.

## What researchers can use it for

- **Decide whether a diet correction matters** before running a full model, by trying several “no seafood” values.
- **Check a published table of dates** by calibrating it again in one paste.
- **Judge a claim about how long a site was used** by asking whether the dates scatter more than their errors.
- **Teach** why a baseline from local animals is worth its cost.

## The fine print

- Our seafood sum uses carbon only. Nitrogen in the same bones averaged 8.9 and 9.5 ‰, which does not suggest a diet rich in fish.
- The correction takes the same number of years off every person. Real people differ: the highest δ¹³C, −18.3 ‰, would mean 30 % seafood under the general rule.
- A proper correction mixes the land curve with a sea curve. Taking years off the age is a quick approximation.
- The dates tell us when people were buried, not when the tombs were built. Older remains may have been cleared out.
