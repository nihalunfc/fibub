---
title: "How much space do chickens need, and what makes a good coop?"
seoTitle: "How much space chickens need in a coop and run"
summary: "Why hens need floor area, roost, nest boxes and fresh air, how coop space changes with breed size and a run, and what overcrowding does to a flock."
tools: [chicken-coop-size, square-footage-calculator, pet-food-calculator, pet-health-record]
updated: 2026-12-08
sources:
  - "Space and fittings: Oregon State University Extension, Living on the Land: Backyard Chicken, EC 1644 (extension.oregonstate.edu, PDF opened 2026-12-08): at least 3 sq ft per bird in the coop with run access, 8 to 10 sq ft with no outdoor access; one 12 in nest box per about 4 birds; 5 to 10 in of roost per bird, poles 2 ft off the floor; passive ventilation without drafts."
  - "Bantam (2 sq ft) and large-breed (4 sq ft) coop figures, run areas of 5, 10 and 12 sq ft per bird and 1 sq ft of vent per bird are common rules of thumb, not re-checked on 2026-12-08. Check the official source and your local rules on keeping hens."
---

A coop that is too small causes most of the trouble in a backyard flock: pecking, dirty bedding, damp air and sick birds. This guide explains what hens actually need inside a coop and why the space rules look the way they do. To plan a flock, use the [[chicken-coop-size]] tool; measure your yard with the [[square-footage-calculator]], plan feed with the [[pet-food-calculator]], and keep health notes in the [[pet-health-record]].

## What it is

A coop has four jobs: sleeping, laying, shelter and safety from predators. Each needs its own space.

- **Floor area.** Oregon State University Extension recommends at least 3 sq ft per bird in the coop if the hens also have a run, and 8 to 10 sq ft per bird if they live in the coop all day.
- **Roost.** Hens sleep perched. Allow 5 to 10 inches of pole each, about 2 ft off the floor.
- **Nest boxes.** About one 12 inch box for every four hens, set above floor level.
- **Ventilation.** Openings high up, away from the roost, let moist air and ammonia out without a draught on sleeping birds.

The run adds daytime room to scratch and dust-bathe. A common rule is 10 sq ft per standard hen, more for heavy breeds. Bantams need less and heavy breeds such as Brahmas need more.

Space is also about behaviour. Hens form a pecking order, and in a tight coop the low-ranking birds cannot get away, so they are bullied away from food, water and nest boxes. Floor space gives them somewhere to retreat, and dry, deep bedding on that floor keeps ammonia down. Extension services often add that more room is better and that hens in a run still need the full coop floor at night, when all of them are inside together.

## How to use it

1. Decide how many hens you want, and add a few extra if you may grow the flock.
2. Choose the breed size and whether there is a run.
3. Read the coop floor, run, nest boxes, roost length and vent area.
4. Fit a shape to your yard: the tool gives a length for a 3 ft or 1 m width.
5. Check your local rules on hens, coop distance from boundaries and predators.

## A worked example

Eight standard hens with a run need a coop of 8 x 3 = **24 sq ft** (for example 4 ft by 6 ft), a run of 8 x 10 = **80 sq ft**, **2 nest boxes**, 64 inches of roost (two 4 ft poles at 8 inches each hen) and about **8 sq ft** of vents. Without a run the floor would have to be 8 x 8 = 64 sq ft.

## Checked with the tools

The numbers come from `plan()` in `src/lib/everyday/chicken-coop-size.ts`, run in Node: 8 standard hens give a coop of 24 sq ft, a run of 80 sq ft and 2 boxes. The chart shows the coop floor needed as the flock grows, with a run and with none.

<!-- fig:coop -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Eight hens need a 24 sq ft coop with a run but 64 sq ft with no run." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Coop floor needed for standard hens</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Coop floor needed for standard hens</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="206.7" y2="206.7" style="stroke:var(--line)"/><text x="52" y="210.7" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="141.4" y2="141.4" style="stroke:var(--line)"/><text x="52" y="145.4" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="76.1" y2="76.1" style="stroke:var(--line)"/><text x="52" y="80.1" text-anchor="end" style="fill:var(--muted)">150</text><line x1="160.7" x2="160.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="160.7" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="289.2" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="417.6" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Number of hens</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Coop floor (sq ft)</text><path d="M58 268.1L83.7 264.2L109.4 260.2L135.1 256.3L160.7 252.4L186.4 248.5L212.1 244.6L237.8 240.7L263.5 236.7L289.2 232.8L314.8 228.9L340.5 225L366.2 221.1L391.9 217.2L417.6 213.2L443.3 209.3L468.9 205.4L494.6 201.5L520.3 197.6L546 193.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 261.6L83.7 251.1L109.4 240.7L135.1 230.2L160.7 219.8L186.4 209.3L212.1 198.9L237.8 188.4L263.5 178L289.2 167.5L314.8 157.1L340.5 146.6L366.2 136.2L391.9 125.7L417.6 115.3L443.3 104.8L468.9 94.4L494.6 84L520.3 73.5L546 63.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">With a run (3 sq ft each)</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="280" y="40" style="fill:var(--muted)">No run (8 sq ft each)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Coop floor from plan() in src/lib/everyday/chicken-coop-size.ts: 3 sq ft per standard hen with a run, 8 sq ft with none (Oregon State University Extension, EC 1644). Both lines are straight, so the space needed grows in step with the flock.</figcaption></figure>
<!-- /fig:coop -->

Taking away the run nearly triples the coop floor needed for the same flock.

## Where it is used

- **Backyard flocks.** Planning a build or checking a bought kit coop's real capacity.
- **Schools and community gardens.** Small flocks need clear rules on numbers.
- **Planning permission.** Many areas cap the number of hens or require minimum distances.
- **Buying a prefab coop.** Sellers often list a capacity higher than these rules.

## Common mistakes

- **Trusting the label.** Kit coops often claim capacity for twice as many birds as they should hold.
- **Closing every vent in winter.** Damp air is a bigger risk than cold; keep high vents open.
- **Roosts below the nest boxes.** Hens sleep on the highest spot and soil the boxes.
- **Forgetting digging predators.** A run needs a skirt or buried wire, not just a fence.
- **No room to grow.** Flocks tend to grow; plan for it.

## Questions people ask

**Do all hens need a run?** Not every flock, but then the coop must be much bigger and kept clean.

**How cold can hens stand?** Healthy, dry, wind-free hens are hardy; check breed advice.

**How many hens give an egg a day?** Roughly one egg per hen per day in her best months, less in winter and with age.
