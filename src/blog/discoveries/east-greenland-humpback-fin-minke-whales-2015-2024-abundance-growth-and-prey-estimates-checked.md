---
title: "About 16,000 whales now feed off East Greenland: growth and prey estimates checked"
summary: "Surveys count humpback, fin and minke whales off East Greenland. Humpback sightings rose too fast for births alone, and the minke rise is not yet certain."
tools: [population-growth-models, uncertainty-calculator]
updated: 2026-12-27
published: 2026-12-28
sources:
  - "Heide-Jørgensen, M. P., Ditlevsen, S., Hüllert, S. M., Sigurðsson, G. M., Teilmann, J., Ugarte, F. and Stormholt, S. (2026), Feeding frenzies of baleen whales along East Greenland, Frontiers in Marine Science 13. Licence CC BY, checked on the article page, 2026-12-27. Values used: abundances and 95 % ranges for 2015 and 2024; prey medians and ranges; 120 ± 24 days; body mass variation 0.10; ship sightings; quoted growth rates."
  - "Highest plausible growth of a humpback population, 11.8 % a year: Zerbini, A. N., Clapham, P. J. and Wade, P. R. (2010), Marine Biology, doi 10.1007/s00227-010-1403-y (value from the authors' announcement of the paper)."
  - "News story: ScienceDaily, 25 December 2026."
  - "Our assumptions: the two surveys are independent, their ranges are symmetrical on a ratio scale (log-normal), and the daily eating rate has a spread of 13 %, which the paper does not print."
paper:
  title: "Feeding frenzies of baleen whales along East Greenland"
  authors: "Heide-Jørgensen MP, Ditlevsen S, Hüllert SM, Sigurðsson GM, Teilmann J, Ugarte F, Stormholt S"
  journal: "Frontiers in Marine Science"
  year: 2026
  doi: "10.3389/fmars.2026.1839547"
  url: "https://www.frontiersin.org/articles/10.3389/fmars.2026.1839547/full"
  licence: "CC BY 4.0"
  reviewed: true
---

Big whales were once rare along the coast of East Greenland. Now thousands of them feed there each summer, as the sea warms and the ice pulls back. A new paper puts numbers on the change: how many whales, and how much they eat. Counting whales is hard, and the uncertainties are large, so we checked what the numbers can and cannot show. We used the [[population-growth-models]] tool and the [[uncertainty-calculator]]. To see how counts from a plane become a population estimate, try [[distance-sampling]].

## The paper in brief

- **The counts.** Planes flew survey lines along the coast in **August 2015** and **August 2024**, from 60° to 70° N and about 50 km out to sea.
- **The whales.** The paper gives about **4,000 humpback**, **6,000 fin** and **4,500 minke** whales. News stories add up to 16,000 by using the higher 2024 minke count.
- **The food.** The authors estimate that the whales eat roughly **a million tonnes** of prey a year there, probably mostly capelin, a small fish.
- **The cause.** The sea warmed from around 2000 and summer ice declined. The authors see whales moving in and spreading out, not only having more calves.

## Checked with the tools

These are **our calculations** from numbers printed in the paper. We did not have the survey data.

**Step 1: did the numbers change between 2015 and 2024?** Each estimate comes with a 95 % range. From those ranges we worked out how uncertain the change is.

| Species | 2015 | 2024 | Ratio | 95 % range of the ratio |
|---|---|---|---|---|
| Humpback | 4,223 | 3,898 | 0.92 | 0.33 to 2.6 |
| Fin | 6,440 | 5,155 | 0.80 | 0.34 to 1.9 |
| Minke | 2,762 | 6,370 | **2.3** | **0.80 to 6.6** |

<!-- fig:counts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Humpback, fin and minke whale estimates for 2015 and 2024. The 95 percent ranges of the two surveys overlap for all three species, including minke whales, whose estimate rose from 2,762 to 6,370." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Whale counts from the air, with 95 % ranges</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Whale counts from the air, with 95 % ranges</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="216.3" y2="216.3" style="stroke:var(--line)"/><text x="52" y="220.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="142.7" y2="142.7" style="stroke:var(--line)"/><text x="52" y="146.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">10</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">humpback</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">fin</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">minke</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Species</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Whales, thousands (log scale)</text><circle cx="123.1" cy="156.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="285.7" cy="122.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="448.4" cy="190.4" r="5" style="fill:var(--c-blog);opacity:1"/><line x1="123.1" x2="123.1" y1="89.7" y2="222.8" style="stroke:var(--c-blog)"/><line x1="285.7" x2="285.7" y1="82.1" y2="162.6" style="stroke:var(--c-blog)"/><line x1="448.4" x2="448.4" y1="120.7" y2="260.1" style="stroke:var(--c-blog)"/><circle cx="155.6" cy="162.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="318.3" cy="140.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="480.9" cy="123.2" r="5" style="fill:var(--c-tools);opacity:1"/><line x1="155.6" x2="155.6" y1="112.9" y2="212.5" style="stroke:var(--c-tools)"/><line x1="318.3" x2="318.3" y1="83.4" y2="197.1" style="stroke:var(--c-tools)"/><line x1="480.9" x2="480.9" y1="74.9" y2="171.6" style="stroke:var(--c-tools)"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">2015 survey</text><circle cx="168.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="179.2" y="40" style="fill:var(--muted)">2024 survey</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Estimates and 95 % ranges printed in the paper’s Table 1, on a scale where equal steps are equal ratios.</figcaption></figure>
<!-- /fig:counts -->

The paper says minke whales increased markedly. The best estimate did more than double, which is a growth of **9.7 % a year**. But the range of the ratio includes 1, meaning no change. The rise is **1.6 times** its standard uncertainty, short of the usual 2. So the two surveys **hint** at an increase without proving it. The paper reports no test of this change.

This also explains a puzzle in the numbers. The abstract gives 4,500 minke whales, a figure that appears in neither year. It is the **average** of the two surveys, 4,566.

**Step 2: could births explain the humpbacks?** Ship surveys give a longer record: **7** humpbacks seen in 2007, **26** in 2015 and **over 150** in 2024. That is a rise of **18 % a year**, then **21 % a year**. Biologists have worked out the fastest a humpback population can plausibly grow by births alone: **11.8 % a year**.

<!-- fig:sightings -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Ship surveys saw 7 humpbacks in 2007, 26 in 2015 and over 150 in 2024. Growing from 7 at the fastest rate births allow would give only 17 by 2015 and 47 by 2024." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Humpbacks seen from survey ships</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Humpbacks seen from survey ships</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="197.8" y2="197.8" style="stroke:var(--line)"/><text x="52" y="201.8" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="133.5" y2="133.5" style="stroke:var(--line)"/><text x="52" y="137.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="69.3" y2="69.3" style="stroke:var(--line)"/><text x="52" y="73.3" text-anchor="end" style="fill:var(--muted)">150</text><line x1="83.7" x2="83.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="83.7" y="279" text-anchor="middle" style="fill:var(--muted)">2007</text><line x1="186.4" x2="186.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="186.4" y="279" text-anchor="middle" style="fill:var(--muted)">2011</text><line x1="289.2" x2="289.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="289.2" y="279" text-anchor="middle" style="fill:var(--muted)">2015</text><line x1="391.9" x2="391.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="391.9" y="279" text-anchor="middle" style="fill:var(--muted)">2019</text><line x1="520.3" x2="520.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="520.3" y="279" text-anchor="middle" style="fill:var(--muted)">2024</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Year</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Humpback whales seen</text><path d="M83.7 253L109.4 251.9L135.1 250.8L160.7 249.4L186.4 247.9L212.1 246.3L237.8 244.4L263.5 242.4L289.2 240L314.8 237.5L340.5 234.6L366.2 231.3L391.9 227.7L417.6 223.7L443.3 219.1L468.9 214.1L494.6 208.4L520.3 202.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="83.7" cy="253" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="289.2" cy="228.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="520.3" cy="69.3" r="5" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">fastest growth by births, 11.8 % a year</text><circle cx="369.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="380.8" y="40" style="fill:var(--muted)">seen by the surveys</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Sightings printed in the paper (“over 150” drawn at 150), against exponential growth from 7 whales at the highest rate thought plausible for humpbacks. The sightings are not corrected for survey effort.</figcaption></figure>
<!-- /fig:sightings -->

At that top speed, 7 whales would become **17** by 2015 and **47** by 2024. Reaching 150 would take **27 years**, not 17. So if the sightings track real numbers, whales must have **moved in from elsewhere**. That supports the authors' view.

There is a catch. Ship sightings rose nearly **six times** from 2015 to 2024, while the count from planes stayed flat. Even the top of the range for the planes, 2.6 times, is well below that. The ships and planes covered different waters, and the article does not print how far the ships searched. The new whales may be mostly offshore, or the ships may have searched more or in better places. **The sightings alone should not be read as a growth rate.**

**Step 3: how sure is the million tonnes?** The paper multiplies four things: whales, body mass, food per day as a share of body mass, and 120 days. It gets **878,000 tonnes**, with a range of 580,000 to 1.3 million. A second version with faster feeding gives **1.3 million**. "About a million" sits between them. Dividing back gives a rough daily meal per whale:

| Species | Prey in 120 days (tonnes) | Per whale per day, our sum |
|---|---|---|
| Humpback | 246,895 | about **510 kg** |
| Fin | 523,953 | about **750 kg** |
| Minke | 85,001 | about **155 kg** |

One detail matters for anyone reusing the ranges. The paper takes the uncertainty in whale numbers from the **gap between the two surveys**, not from the 95 % range of each one. The two humpback counts happen to be close, so humpbacks look very certain. The two minke counts are far apart, so minkes look very uncertain. We ran the calculation both ways:

| Prey, 95 % range (thousand tonnes) | Paper | Ours, gap between surveys | Ours, each survey's own range |
|---|---|---|---|
| Humpback | 138 to 393 | 137 to 402 | **115 to 512** |
| Fin | 275 to 912 | 274 to 925 | **259 to 1,002** |
| Minke | 26 to 264 | 27 to 266 | **40 to 172** |
| All three | 580 to 1,305 | 575 to 1,323 | **549 to 1,409** |

The middle column closely matches the paper, so we believe we have read its method correctly. The right-hand column shows the humpback range should be wider and the minke range narrower. The **total hardly changes**, so the headline holds.

## How we made the graphs

The script `scripts/blog-figures/east-greenland-humpback-fin-minke-whales-2015-2024-abundance-growth-and-prey-estimates-checked.mjs` uses `expN` and `expTime` from `src/lib/sci/popgrowth.ts`, which powers the Population growth models tool, and `propagate` and the random number generator from `src/lib/sci/uncertainty.ts`, which powers the Uncertainty calculator. Counts, ranges, days and body mass variation are the paper's. The 13 % spread in the eating rate is **our assumption**, chosen because it reproduces the printed ranges. We ran 300,000 random draws.

## How we test the maths

`tests/sci-tools/population-growth-models.mjs` checks that 20 animals growing at a rate of 0.3 for 15 steps become **1,800.34**, and that they double in **2.31** steps. `tests/sci-tools/uncertainty-calculator.mjs` holds the uncertainty maths to a published laboratory budget. This article adds two checks: 7 humpbacks at 11.8 % a year become **46.6** after 17 years, and the minke change is **0.093 ± 0.060** a year.

## Check it yourself

1. Open [[population-growth-models]] and keep *Exponential and logistic*. Set *Starting size N₀* to **7**, *Growth rate r* to **0.11154** (11.8 % a year), *Carrying capacity K* to **1000000**, *Run for* to **17** and *Time to reach N* to **150**.
2. The exponential result is about **46.6** whales after 17 years, and it takes **27.5** years to reach 150.
3. For the minke change, open the [[uncertainty-calculator]] and type the formula **r = (b - a) / 9**. The letters a and b are the natural logarithms of the 2015 and 2024 counts.
4. Give a the value **7.9237** with ± u **0.4425**, and b the value **8.7594** with ± u **0.3070**. Each ± is ln(top of range ÷ bottom of range) ÷ 3.92.
5. At 95 % coverage the result is about **0.09 ± 0.12** a year. The ± is bigger than the value, so no change is still possible.

## What researchers can use it for

- **Test a change between two surveys** from the printed ranges, before calling it an increase.
- **Ask whether births are enough**, or whether animals must have moved in.
- **Plan the next survey**, by finding how narrow the ranges must be to detect a given change.
- **Check a food estimate** by turning a regional total back into kilograms per animal.

## The fine print

- The minke counts leave out whales that could not be identified, so the authors say they are too low.
- Our test assumes the two surveys are independent and used the same methods. If both share an error, the ratio could be more certain than we say.
- The paper does not print body masses or daily rates in the text we could read, so we could not check them. It notes that another common rule for eating rates would roughly double the total.
- The 11.8 % limit is for humpbacks. We did not use it for fin or minke whales.
