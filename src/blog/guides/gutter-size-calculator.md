---
title: "How gutters are sized: roof area, pitch and rainfall explained"
seoTitle: "How gutters are sized: roof area, pitch, rainfall"
summary: "Why a 5 inch gutter is fine on one house and too small on another: how roof area, pitch and heavy-rain intensity combine, and how downspouts are counted."
tools: [gutter-size-calculator, roof-calculator, rainwater-harvesting, runoff-calculator]
updated: 2026-12-08
sources:
  - "Method: roof footprint x pitch factor x rainfall intensity, compared with each gutter's capacity at 1 in/hr. This is the chart method used by gutter suppliers and SMACNA-style guides, with fibub's own arithmetic."
  - "Capacities (5 inch K-style 5,520 sq ft, 6 inch K-style 7,960, 5 inch half-round 2,500, 6 inch half-round 3,840; downspouts 2x3 in 600, 3x4 in 1,200, 3 inch round 706, 4 inch round 1,255) are as listed on This Old House, How to size gutters and downspouts (thisoldhouse.com, checked 2026-12-08). That page gives no pitch factors or rainfall adjustment."
  - "Pitch factors (1.0 under 4 in 12, 1.05, 1.10, 1.20, 1.30 from 12 in 12), the 40 ft longest run between downspouts and reading the chart capacities as 'at 1 in/hr' are common rules of thumb not confirmed from an official page: check the official source (local code, SMACNA, your gutter maker). Local rainfall comes from your weather service."
  - "1 sq ft = 0.0929 m2; 1 in = 25.4 mm."
---

Gutters look like a simple trough, but whether one overflows in a storm comes down to three numbers: how much roof drains into it, how steep that roof is, and how hard it rains in the worst few minutes. This guide explains the method behind the gutter size tool for homeowners, builders and anyone replacing gutters. Measure the roof first with the [[roof-calculator]]; once the water is in the downspout, [[rainwater-harvesting]] and the [[runoff-calculator]] show where it goes.

## What it is

Gutter charts used by suppliers list how many square feet of roof each gutter and downspout can drain when it rains 1 inch an hour. To use a chart on a real roof you change two things.

**Pitch factor.** Water runs off a steep roof faster, so more of it arrives at the gutter at the same moment. The footprint (the roof seen from above) is multiplied by a factor of 1.0 for flat to gentle roofs, rising through 1.05, 1.10 and 1.20 to 1.30 for a 12 in 12 roof.

**Rainfall intensity.** The chart assumes 1 in/hr, so at 4 in/hr a gutter drains only a quarter of the area the chart shows. In practice you multiply the effective roof area by the rainfall, and compare that "design load" with the chart figure.

The capacities used by the tool are 5,520 sq ft for a 5 inch K-style, 7,960 for a 6 inch K-style, 2,500 for a 5 inch half-round and 3,840 for a 6 inch half-round. Downspouts follow the same rule: a 4 inch round one is listed at 1,255 sq ft. These are chart rules of thumb, not a plumbing code.

## How to use it

1. Work out the footprint of the roof area that drains to one gutter run.
2. Find the pitch as rise in 12 and look up your area's heaviest short downpour in inches per hour.
3. Enter both, choose K-style or half-round and a downspout type.
4. Read the recommended size and downspout count, then compare with the table of what each size handles.
5. If a long run exceeds 40 ft between downspouts, add one.

## A worked example

A 1,200 sq ft roof section with a 9 in 12 pitch in a place with 3.5 in/hr design rain. The pitch factor is 1.20, so the effective area is 1,440 sq ft and the design load is 1,440 × 3.5 = 5,040. A 5 inch K-style (5,520) covers it, but only just: it handles 1,577 sq ft at 3.5 in/hr. With 4 inch round downspouts, 5,040 ÷ 1,255 = 4.02, so you need 5, not 4. At 3 in/hr the load drops to 4,320 and 4 downspouts do. A small change in rain can add a downspout.

## Checked with the tools

Every number above was run through the tool's own code in `src/lib/everyday/gutter-size-calculator.ts`: `pitchFactor(9)` is 1.2, `effectiveArea` is 1,440, `load` is 5,040 and 4,320, `pickGutter` returns the 5 inch K-style, and `downspouts` returns 5 and 4.

The chart asks `areaHandled()` how much roof each gutter drains as the rain gets heavier.

<!-- fig:capacity -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Every gutter drains less roof as rain gets heavier. A 5 inch K-style drains 5,520 sq ft at 1 in/hr but 1,577 sq ft at 3.5 in/hr." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Roof area a gutter drains, by rainfall</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Roof area a gutter drains, by rainfall</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8e+3</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="166.4" x2="166.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="166.4" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="274.9" x2="274.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="274.9" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="491.8" x2="491.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="491.8" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Heaviest rain (in/hr)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Roof area handled (sq ft)</text><path d="M58 118.8L112.2 169.9L166.4 195.4L220.7 210.7L274.9 220.9L329.1 228.2L383.3 233.7L437.6 238L491.8 241.4L546 244.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 51.1L112.2 124.7L166.4 161.6L220.7 183.6L274.9 198.4L329.1 208.9L383.3 216.8L437.6 222.9L491.8 227.8L546 231.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 202.6L112.2 225.7L166.4 237.3L220.7 244.3L274.9 248.9L329.1 252.2L383.3 254.7L437.6 256.6L491.8 258.1L546 259.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 165.4L112.2 201L166.4 218.7L220.7 229.4L274.9 236.5L329.1 241.6L383.3 245.4L437.6 248.3L491.8 250.7L546 252.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">5 inch K-style</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">6 inch K-style</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="327.6" y="40" style="fill:var(--muted)">5 inch half-round</text><line x1="460" x2="472" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="476" y="40" style="fill:var(--muted)">6 inch half-round</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Roof area (sq ft) each gutter handles as rainfall rises, from areaHandled() in src/lib/everyday/gutter-size-calculator.ts. Capacity falls in proportion to rainfall: double the rain, half the roof.</figcaption></figure>
<!-- /fig:capacity -->

## Where it is used

- **Replacing gutters**: deciding between 5 and 6 inch before getting quotes.
- **Barns, garages and sheds**: large roofs on small footprints need big gutters.
- **Rain barrels**: knowing the peak flow tells you how big an overflow must be.
- **Landscaping**: [[runoff-calculator]] shows how much water the downspouts send to the yard.

## Choosing between sizes

Gutter size is a trade-off: the larger one costs more and looks bigger, but it overflows far less often. Many homeowners go up a size where a roof valley sends water into one spot, where the roof is very steep, or where trees drop leaves that clog the outlet. A common fix for an overflowing gutter is not a bigger gutter at all but one more downspout, since each outlet takes its share of the flow. Make sure the gutter is pitched slightly toward the outlets, about a quarter inch every ten feet, so water does not stand in it. Finally, check where the water goes at the bottom: a downspout that dumps at the foundation can cause worse problems than the overflow it cured.

## Common mistakes

- **Using the sloped roof area.** Use the footprint; the pitch factor handles the slope.
- **Using yearly rainfall.** It is the short, heavy downpour that overflows a gutter.
- **Putting every downspout at one end.** Long runs need one about every 40 ft.
- **Forgetting valleys.** A roof that dumps onto a lower roof adds to that lower gutter.
- **Ignoring leaves.** Debris cuts capacity, so size up near trees.

## Questions people ask

**Is 5 inch enough?** Often, on modest roofs in moderate rain; this method shows when it is not.

**Why are half-round gutters smaller?** They carry less water at the same width, so the chart gives them lower capacity.

**Can I make my own chart figures?** Yes: the capacity boxes in the tool are editable, so use your supplier's numbers and check the official source.
