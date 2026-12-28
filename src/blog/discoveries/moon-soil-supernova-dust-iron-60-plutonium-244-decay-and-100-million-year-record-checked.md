---
title: "Supernova dust in Moon soil: which isotopes can keep a 100-million-year record, checked"
summary: "A 2026 model says Moon soil may hold traces of old supernovas. The decay sums show iron-60 fades too fast, while plutonium-244 lasts, but only depth tells its story."
tools: [decay-calculator, diffusion-calculator]
updated: 2026-12-28
published: 2026-12-29
sources:
  - "Costello, E. S., Ellis, J., Fields, B. D., Surman, R. and Wang, X. (2026), Gardening on the Moon: An Advection-Diffusion Model to Guide the Search for Supernova Debris in the Lunar Regolith, Physical Review Letters 137, 071005. Licence CC BY 4.0, checked on Crossref, 2026-12-28. We read the numbers in the arXiv version, 2604.09524; the journal version may differ. Values used: half-lives, burst times and amounts, the plutonium to iron ratio, the steady rate, the crater slope and the depth estimates."
  - "Supernova dust on the Moon, reported by ScienceDaily, 27 December 2026."
  - "Our reading: the burst amounts are what arrived, before any decay. The paper does not say so in the parts we read. We add up atoms at all depths and do not run the paper's mixing model."
paper:
  title: "Gardening on the Moon: An Advection-Diffusion Model to Guide the Search for Supernova Debris in the Lunar Regolith"
  authors: "Costello ES, Ellis J, Fields BD, Surman R, Wang X"
  journal: "Physical Review Letters"
  year: 2026
  doi: "10.1103/14kh-nkgl"
  url: "https://journals.aps.org/prl/abstract/10.1103/14kh-nkgl"
  licence: "CC BY 4.0"
  reviewed: true
---

When a star explodes near us, a little of its dust can land on the Earth and the Moon. Deep-sea mud keeps a record of about the last 10 million years. The Moon has no rain, rivers or moving plates, so its soil might remember far longer. A new model works out how small impacts stir that soil and where old star dust should lie. We used the [[decay-calculator]] to ask which kinds of dust last long enough, and the [[diffusion-calculator]] to check how depth grows with time.

## The paper in brief

- **The markers.** Some atoms are made in exploding or colliding stars and slowly decay. If they are found today, they arrived fairly recently. The main two are **iron-60** and **plutonium-244**.
- **What is known.** Iron-60 in the deep sea points to two bursts, about **2.3 and 7.3 million years ago**. Apollo soil holds iron-60 as well, about 30 times more than cosmic rays would make there.
- **The model.** Impacts bury some dust and dig some up. The authors describe this as a slow drift plus a random spreading. It matches Apollo soil profiles.
- **The suggestion.** Look for plutonium-244 down to about **100 cm**. Future Artemis drill cores could reach that.

## Checked with the tools

These are **our calculations** from numbers printed in the paper. We did not analyse any Moon soil.

**Step 1: what lasts?** A **half-life** is the time for half the atoms to decay.

| Isotope | Half-life (million years) | Left after 10 million years | Left after 100 million years | Down to 1 % after |
|---|---|---|---|---|
| Iron-60 | 2.62 | 7.1 % | about 3 in a trillion | **17 million years** |
| Hafnium-182 | 8.90 | 46 % | 0.04 % | **59 million years** |
| Curium-247 | 15.6 | 64 % | 1.2 % | **104 million years** |
| Iodine-129 | 16.1 | 65 % | 1.3 % | **107 million years** |
| Plutonium-244 | 80.0 | 92 % | **42 %** | **532 million years** |

<!-- fig:left -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="On a logarithmic scale iron-60 falls below one part in a hundred after 17 million years and one in a million after 52. Plutonium-244 still keeps 42 per cent after 100 million years." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much is left after a given time</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much is left after a given time</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">all</text><line x1="58" x2="546" y1="127.3" y2="127.3" style="stroke:var(--line)"/><text x="52" y="131.3" text-anchor="end" style="fill:var(--muted)">1/100</text><line x1="58" x2="546" y1="204.7" y2="204.7" style="stroke:var(--line)"/><text x="52" y="208.7" text-anchor="end" style="fill:var(--muted)">1/10⁴</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">1/10⁶</text><line x1="58" x2="58" y1="282" y2="286" style="stroke:var(--muted)"/><text x="58" y="299" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="282" y2="286" style="stroke:var(--muted)"/><text x="155.6" y="299" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="282" y2="286" style="stroke:var(--muted)"/><text x="253.2" y="299" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="282" y2="286" style="stroke:var(--muted)"/><text x="350.8" y="299" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="282" y2="286" style="stroke:var(--muted)"/><text x="448.4" y="299" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="282" y2="286" style="stroke:var(--muted)"/><text x="546" y="299" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Time since the dust landed (million years)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share left</text><line x1="58" x2="546" y1="127.3" y2="127.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 50L70.2 50.3L82.4 50.7L94.6 51.1L106.8 51.5L119 51.8L131.2 52.2L143.4 52.6L155.6 52.9L167.8 53.3L180 53.6L192.2 54L204.4 54.4L216.6 54.7L228.8 55.1L241 55.5L253.2 55.8L265.4 56.2L277.6 56.5L289.8 56.9L302 57.3L314.2 57.7L326.4 58L338.6 58.4L350.8 58.7L363 59.1L375.2 59.5L387.4 59.8L399.6 60.2L411.8 60.6L424 60.9L436.2 61.3L448.4 61.6L460.6 62L472.8 62.4L485 62.7L497.2 63.1L509.4 63.5L521.6 63.8L533.8 64.2L546 64.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L70.2 51.8L82.4 53.6L94.6 55.4L106.8 57.2L119 59L131.2 60.8L143.4 62.6L155.6 64.5L167.8 66.3L180 68.1L192.2 69.9L204.4 71.7L216.6 73.5L228.8 75.3L241 77.1L253.2 78.9L265.4 80.7L277.6 82.5L289.8 84.3L302 86.2L314.2 88L326.4 89.7L338.6 91.6L350.8 93.4L363 95.2L375.2 97L387.4 98.8L399.6 100.6L411.8 102.4L424 104.2L436.2 106L448.4 107.8L460.6 109.7L472.8 111.4L485 113.3L497.2 115.1L509.4 116.9L521.6 118.7L533.8 120.5L546 122.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 50L70.2 53.3L82.4 56.5L94.6 59.8L106.8 63.1L119 66.4L131.2 69.6L143.4 72.9L155.6 76.1L167.8 79.4L180 82.7L192.2 86L204.4 89.2L216.6 92.5L228.8 95.8L241 99L253.2 102.3L265.4 105.6L277.6 108.9L289.8 112.1L302 115.4L314.2 118.7L326.4 121.9L338.6 125.2L350.8 128.5L363 131.7L375.2 135L387.4 138.3L399.6 141.6L411.8 144.8L424 148.1L436.2 151.3L448.4 154.6L460.6 157.9L472.8 161.2L485 164.5L497.2 167.7L509.4 171L521.6 174.2L533.8 177.5L546 180.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 50L70.2 61.1L82.4 72.2L94.6 83.3L106.8 94.4L119 105.5L131.2 116.6L143.4 127.8L155.6 138.9L167.8 150L180 161.1L192.2 172.2L204.4 183.3L216.6 194.4L228.8 205.5L241 216.6L253.2 227.7L265.4 238.8L277.6 249.9L289.8 261L302 272.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">plutonium-244</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">iodine-129</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text x="291.6" y="40" style="fill:var(--muted)">hafnium-182</text><line x1="380.8" x2="392.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="396.8" y="40" style="fill:var(--muted)">iron-60</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Share of each isotope left, using the half-lives printed in the paper. The scale is logarithmic: each step down is 100 times less. The dashed line marks 1 %.</figcaption></figure>
<!-- /fig:left -->

So a 100-million-year record is possible, but iron-60 cannot carry it. The recent burst brought about 36 million iron-60 atoms to each square centimetre. If the same burst had come 100 million years ago, there would most likely be **not one atom left** on that patch today. Plutonium-244 would still keep 42 %.

**Step 2: how much iron-60 is left?** Of the recent burst, **54 %** should survive, about 20 million atoms per cm². Of the older one, only **14 %** survives, about 1.6 million. The older burst makes up just **7.5 %** of the iron-60 on the Moon now. In stirred soil the two are mixed, so the older one is hard to pick out.

**Step 3: can the total amount tell the story?** Nobody knows how plutonium-244 arrives. The paper compares three histories. We added up what each would leave today, at all depths together:

| History | Plutonium-244 left today (atoms per cm²) |
|---|---|
| Only the two bursts | **2,140** |
| A steady rain for 10 million years | **2,360** |
| A steady rain for 80 million years | **14,200** |

<!-- fig:histories -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The total from a steady rain climbs with its length. A rain of 10 million years leaves about 2,360 atoms per square centimetre, close to the 2,140 left by two bursts. A rain of 80 million years leaves about 14,200." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Plutonium-244 left in the soil today</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Plutonium-244 left in the soil today</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="210.3" y2="210.3" style="stroke:var(--line)"/><text x="52" y="214.3" text-anchor="end" style="fill:var(--muted)">5,000</text><line x1="58" x2="546" y1="148.7" y2="148.7" style="stroke:var(--line)"/><text x="52" y="152.7" text-anchor="end" style="fill:var(--muted)">10,000</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">15,000</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">How long ago the steady rain began (million years)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Atoms per cm²</text><line x1="58" x2="546" y1="245.7" y2="245.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="240.7" text-anchor="end" style="fill:var(--muted)">two supernova bursts only</text><path d="M58 272L67.8 266L77.5 260.1L87.3 254.3L97 248.6L106.8 242.9L116.6 237.4L126.3 232L136.1 226.7L145.8 221.4L155.6 216.3L165.4 211.2L175.1 206.3L184.9 201.4L194.6 196.6L204.4 191.8L214.2 187.2L223.9 182.6L233.7 178.2L243.4 173.8L253.2 169.4L263 165.2L272.7 161L282.5 156.9L292.2 152.9L302 148.9L311.8 145L321.5 141.2L331.3 137.4L341 133.7L350.8 130L360.6 126.5L370.3 123L380.1 119.5L389.8 116.1L399.6 112.8L409.4 109.5L419.1 106.3L428.9 103.1L438.6 100L448.4 96.9L458.2 93.9L467.9 90.9L477.7 88L487.4 85.2L497.2 82.4L507 79.6L516.7 76.9L526.5 74.2L536.2 71.6L546 69.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="106.8" cy="242.9" r="5" style="fill:var(--ink);opacity:1"/><circle cx="448.4" cy="96.9" r="5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">steady rain</text><circle cx="168.2" cy="36" r="4" style="fill:var(--ink)"/><text x="179.2" y="40" style="fill:var(--muted)">the paper’s 10 and 80 million year cases</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Total plutonium-244 left today, at all depths together. The steady rate, 246 atoms per cm² per million years, and the two bursts are the paper’s inputs. The totals are our calculation.</figcaption></figure>
<!-- /fig:histories -->

The first two differ by only **10 %**. Measuring the total could hardly tell them apart. A steady rain of about **9 million years** would leave exactly the same amount as the two bursts. The long rain stands out, with about six times more.

That supports the paper's main advice: **measure the depth, not only the amount**. Bursts leave a signal that is strongest near the top, while a long rain gets mixed further down.

**Step 4: how fast does the signal sink?** The authors say plutonium-244 could reach about 10 cm after 10 million years and about 100 cm after 80 million years. They give these as **orders of magnitude**, not exact depths. In their model, with its crater slope of 4, depth grows with the **square root** of time, as in ordinary diffusion. Eight times longer then means only **2.8 times** deeper. Starting from exactly 10 cm, that is about 28 cm, not 100.

Both statements can be true, because rough estimates can each be off by a few times. But anyone planning a drill core should use the model's full curves, not scale up from the 10 cm figure.

**Step 5: a detail to watch.** The arXiv version prints three half-lives for iron-60: 2.60, 2.62 and, in one sentence, **2.26** million years. The last may simply be 2.62 with two digits swapped. It matters if you copy it:

| Burst | Left with 2.62 | Left with 2.26 |
|---|---|---|
| 2.3 million years ago | 54 % | 49 % |
| 7.3 million years ago | 14.5 % | 10.7 % |

For the older burst the answer drops by **26 %**. The paper's own table of model inputs uses 2.62.

## How we made the graphs

The script `scripts/blog-figures/moon-soil-supernova-dust-iron-60-plutonium-244-decay-and-100-million-year-record-checked.mjs` uses `decay`, `timeTo` and `countFactor` from `src/lib/sci/decay.ts`, which powers the Decay calculator, and `diffLength` from `src/lib/sci/diffusion.ts`, which powers the Diffusion calculator. The half-lives, burst times, amounts and the steady rate of 246 atoms per cm² per million years are the paper's. For a steady rain we average the decay over the whole period.

## How we test the maths

`tests/sci.mjs` checks that 370 MBq of fluorine-18 falls to **173.4 MBq** in two hours, and that running it backwards returns 370. `tests/sci-tools/decay-calculator.mjs` follows a published copper-67 production run. This article adds checks for the two iron-60 bursts, the 1 % times, and the three plutonium-244 totals.

## Check it yourself

1. Open the [[decay-calculator]] and find the card that solves for a half-life, amount or time. Set the unit to **years**. You can type millions of years as plain numbers if both boxes use them.
2. Type *Starting amount N₀* **100**, *Time passed t* **7.3** and *Half-life T½* **2.62**, and leave *Amount left N* empty. The answer is **14.5**, so 14.5 % of the older burst is left.
3. Change the half-life to **2.26**. The answer falls to **10.7**.
4. Now clear the time and type **1** as the *Amount left N*, with a half-life of **2.62**. Iron-60 falls to 1 % after **17.4** million years.
5. Change the half-life to **80**. Plutonium-244 takes **532** million years.

## What researchers can use it for

- **Choose an isotope** for a given age: a marker is most useful for about seven half-lives, when 1 % is left.
- **Correct a measured amount** back to the day it landed.
- **Test whether a total can separate two histories** before asking for precious samples.
- **Teach** half-life with something more exciting than a jar of dice.

## The fine print

- Our totals ignore dust that never stuck, or was thrown back into space by impacts.
- The amounts that landed come from deep-sea measurements. They rest on an estimate that about 17 % of the iron ended up in the samples studied.
- The plutonium-244 to iron-60 ratio used for the bursts, 0.000047, is uncertain. A different ratio would change the first total, and with it the near match with the 10-million-year rain.
- Finding a few thousand atoms per square centimetre is very hard. The paper guides a search; it does not report plutonium-244 from a supernova in Moon soil.
