---
title: "How fast do puppies grow, and when does a dog stop gaining weight?"
seoTitle: "How fast puppies grow and when they stop gaining"
summary: "Why a puppy's weight chart bends, how large and small breeds differ in growth, and how to read a growth curve instead of guessing from paws."
tools: [puppy-weight-predictor, dog-age-calculator, pet-food-calculator, pet-health-record]
updated: 2026-12-08
sources:
  - "Share-of-adult-weight bands by size class are fibub's smoothed rule-of-thumb version of commonly published puppy growth guides, not copied from one table and not re-opened against an official source on 2026-12-08. The plus or minus 15% range is a stated guess. An estimate, not veterinary advice: ask your vet."
---

Every new puppy owner asks how big the dog will get. The honest answer is a range, and it comes from how growth works: puppies add weight fast at first, then slow down, and bigger breeds keep growing much longer than small ones. This guide explains the shape of that curve. To put your own puppy's weight on it, use the [[puppy-weight-predictor]]; to compare ages with human years try the [[dog-age-calculator]], to plan meals use the [[pet-food-calculator]], and to log weigh-ins use the [[pet-health-record]]. It gives an estimate, not veterinary advice.

## What it is

Growth is described as the share of adult weight reached by a given age. A medium dog may be about 28 percent grown at 12 weeks, 42 percent at 16 weeks and 72 percent at 26 weeks. A toy dog is further along at every age (about 45 percent at 12 weeks), and a giant breed is behind (about 18 percent). The estimate is simple division:

adult weight = weight now / share of adult weight reached at this age

Because the shares are rules of thumb, the answer carries about 15 percent either way. Small dogs finish growing by around 1 year. Large and giant breeds can take 18 to 24 months, and gain bone and muscle for longer than they gain height.

Two cautions go with the curve. First, a puppy that is a little above the line is not automatically too heavy: a sturdy build and a big frame also weigh more. Second, the share at a given age assumes steady, healthy growth, so a puppy that was ill, or was kept very thin or very fat, will fall off the line for a while. A vet can score body condition by feel, which is more telling than the scale alone, and will often give a better size guess from the breed, the parents and the shape of the puppy.

## How to use it

1. Weigh the puppy on the same scale each time; for a small puppy, weigh yourself with and without it.
2. Note its age in weeks (8 or more).
3. Choose the size class from the breed or the parents' weights.
4. Read the adult estimate and range, then compare the curve with later weigh-ins.
5. Bring the numbers to the vet visit.

## A worked example

A puppy weighs 8 kg at 16 weeks and you expect a large breed. A large puppy is 36 percent grown at 16 weeks, so the estimate is 8 / 0.36 = **22 kg**, range 19 to 26 kg. That is just under 23 kg, the line between medium and large, so you might also try the medium class: at 42 percent, 8 / 0.42 = 19 kg. Both say the dog will end up between about 19 and 26 kg. At 6 months a large puppy should be near 65 percent, about 14 kg.

## Checked with the tools

The numbers come from `predict()` and `fractionAt()` in `src/lib/everyday/puppy-weight-predictor.ts`, run in Node. The chart plots the share of adult weight by age for the five size classes, which is the curve inside the tool.

<!-- fig:pup -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Toy puppies reach most of their adult weight earliest; giant breeds are still near 80 percent at 9 months." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of adult weight reached by age</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of adult weight reached by age</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="322.3" x2="322.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="322.3" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="525.7" x2="525.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="525.7" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Age (weeks)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of adult weight (%)</text><path d="M58 205.4L68.2 188.8L78.3 172.1L88.5 155.5L98.7 138.8L108.8 125.5L119 112.2L129.2 102.6L139.3 92.8L149.5 83.3L159.7 79.3L169.8 75.1L180 71.1L190.2 66.9L200.3 62.9L210.5 58.7L220.7 56.2L230.8 55.1L241 54L251.2 53.1L261.3 52L271.5 51.1L281.7 50L291.8 50L302 50L312.2 50L322.3 50L332.5 50L342.7 50L352.8 50L363 50L373.2 50L383.3 50L393.5 50L403.7 50L413.8 50L424 50L434.2 50L444.3 50L454.5 50L464.7 50L474.8 50L485 50L495.2 50L505.3 50L515.5 50L525.7 50L535.8 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 223.2L68.2 208.7L78.3 194.3L88.5 177.7L98.7 161L108.8 147.7L119 134.4L129.2 122.6L139.3 110.6L149.5 98.8L159.7 93.3L169.8 88L180 82.4L190.2 77.1L200.3 71.5L210.5 66L220.7 62.2L230.8 60.2L241 58.2L251.2 56.2L261.3 54L271.5 52L281.7 50L291.8 50L302 50L312.2 50L322.3 50L332.5 50L342.7 50L352.8 50L363 50L373.2 50L383.3 50L393.5 50L403.7 50L413.8 50L424 50L434.2 50L444.3 50L454.5 50L464.7 50L474.8 50L485 50L495.2 50L505.3 50L515.5 50L525.7 50L535.8 50L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 234.3L68.2 222.1L78.3 209.8L88.5 194.3L98.7 178.8L108.8 164.3L119 149.9L129.2 137.2L139.3 124.8L149.5 112.2L159.7 105.9L169.8 99.9L180 93.7L190.2 87.5L200.3 81.5L210.5 75.3L220.7 70.9L230.8 68.2L241 65.3L251.2 62.7L261.3 60L271.5 57.1L281.7 54.4L291.8 54L302 53.8L312.2 53.3L322.3 53.1L332.5 52.7L342.7 52.4L352.8 52L363 51.8L373.2 51.3L383.3 51.1L393.5 50.7L403.7 50.4L413.8 50L424 50L434.2 50L444.3 50L454.5 50L464.7 50L474.8 50L485 50L495.2 50L505.3 50L515.5 50L525.7 50L535.8 50L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 243.1L68.2 232L78.3 220.9L88.5 206.5L98.7 192.1L108.8 178.8L119 165.4L129.2 152.8L139.3 140.4L149.5 127.7L159.7 120.8L169.8 113.9L180 107.3L190.2 100.4L200.3 93.5L210.5 86.6L220.7 81.5L230.8 78.2L241 74.9L251.2 71.3L261.3 68L271.5 64.4L281.7 61.1L291.8 60.2L302 59.3L312.2 58.4L322.3 57.8L332.5 56.9L342.7 56L352.8 55.1L363 54.2L373.2 53.3L383.3 52.7L393.5 51.8L403.7 50.9L413.8 50L424 50L434.2 50L444.3 50L454.5 50L464.7 50L474.8 50L485 50L495.2 50L505.3 50L515.5 50L525.7 50L535.8 50L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><path d="M58 249.8L68.2 240.9L78.3 232L88.5 219.8L98.7 207.6L108.8 195.4L119 183.2L129.2 171.4L139.3 159.4L149.5 147.7L159.7 140.1L169.8 132.6L180 125L190.2 117.7L200.3 110.2L210.5 102.6L220.7 96.8L230.8 92.6L241 88.6L251.2 84.4L261.3 80.4L271.5 76.2L281.7 72.2L291.8 70.9L302 69.5L312.2 68.2L322.3 66.6L332.5 65.3L342.7 64L352.8 62.7L363 61.3L373.2 60L383.3 58.4L393.5 57.1L403.7 55.8L413.8 54.4L424 54L434.2 53.8L444.3 53.3L454.5 53.1L464.7 52.7L474.8 52.4L485 52L495.2 51.8L505.3 51.3L515.5 51.1L525.7 50.7L535.8 50.4L546 50" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Toy</text><line x1="105.6" x2="117.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="121.6" y="40" style="fill:var(--muted)">Small</text><line x1="167.6" x2="179.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="183.6" y="40" style="fill:var(--muted)">Medium</text><line x1="236.8" x2="248.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="252.8" y="40" style="fill:var(--muted)">Large</text><line x1="298.8" x2="310.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="314.8" y="40" style="fill:var(--muted)">Giant</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Share of adult weight by age for five size classes, from fractionAt() in src/lib/everyday/puppy-weight-predictor.ts. These are fibub rule-of-thumb bands, not a veterinary table; real puppies vary by about 15 percent.</figcaption></figure>
<!-- /fig:pup -->

The small classes bend earlier. A toy puppy is almost grown at 9 months, while a giant breed is still at about 80 percent.

## Where it is used

- **Feeding plans.** Food amounts follow expected weight, so the estimate helps with portions.
- **Buying kit.** Crates, beds, harnesses and car restraints are bought for the adult size.
- **Spotting problems.** A puppy far off its curve may be underfed, overfed or unwell.
- **Choosing a home.** Knowing the adult size matters in flats and for lifting.

## Common mistakes

- **Predicting before 8 weeks.** Very young puppies grow unevenly.
- **Picking the wrong size class.** If the estimate lands in a different class, redo it with that class.
- **Weighing on different scales.** Differences between scales can look like growth or loss.
- **Feeding more to reach a number.** Overfeeding large breeds can stress their joints; follow your vet.

## Questions people ask

**Do big paws mean a big dog?** Sometimes, but weight shares are steadier.

**Does neutering change size?** Timing can affect the length of growth; ask your vet.

**What if the dog is a mix?** Use a DNA test or the vet's guess for the class and treat the range as wide.
