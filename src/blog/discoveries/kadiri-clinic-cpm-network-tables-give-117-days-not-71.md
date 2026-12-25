---
title: "A clinic-construction study reports 71 days with the critical path method; its own activity table gives 117"
summary: "A 2021 case study cuts a clinic build from 134 planned days to 71. We schedule its printed activity table and find 117 days, then rebuild the network behind its 71."
tools: [project-scheduler, graph-algorithms, shift-scheduler]
updated: 2026-11-30
sources:
  - "Azhari, F. M., Candra, A. I., Karisma, D. A., Yamin, A. and Rahmawaty, F. (2021), Accelerate the Implementation Time of Kadiri University Clinic Constructions Projects Using Critical Path Method (CPM), E3S Web of Conferences 328: 10001 (ICST 2021), doi:10.1051/e3sconf/202132810001 (published 6 December 2021). Licence CC BY 4.0 (the paper's own licence line and the Crossref record, both checked on 2026-11-30). No retraction or correction in the Crossref record (no update-to field) and no retraction mark in the PDF."
  - "Values used from the paper's text (facts only): its table of twelve activities A to L with their predecessors and durations in days; its 'results of calculation' rows (duration, earliest and latest start and finish for each arrow of its network); the statement that the critical path is A, B, D, E, G, I, K; the 134-day planned schedule and the 71-day result."
  - "The paper is older than the 2024 to 2026 papers we usually pick; it is used because it prints a complete activity table and complete network results, which a scheduling tool can recompute."
paper:
  title: "Accelerate the Implementation Time of Kadiri University Clinic Constructions Projects Using Critical Path Method (CPM)"
  authors: "Azhari FM, Candra AI, Karisma DA, Yamin A, Rahmawaty F"
  journal: "E3S Web of Conferences"
  year: 2021
  doi: "10.1051/e3sconf/202132810001"
  url: "https://doi.org/10.1051/e3sconf/202132810001"
  licence: "CC BY 4.0"
  reviewed: true
---

The critical path method (CPM) finds the shortest time a project can take by following the chain of activities that cannot slip. A 2021 conference paper in *E3S Web of Conferences* applies it to the construction of a university clinic: the schedule drawn up in advance runs 134 days, and the CPM network finishes in 71, a saving of 63 days. The paper prints both its activity table and the numbers its network produced, which makes the claim fully checkable. We schedule the printed table with the [[project-scheduler]] and get a different answer, then find the network that does give 71. For other network questions see [[graph-algorithms]], and for rotas and rosters the [[shift-scheduler]].

## The paper in brief

The authors list twelve construction activities, A to L, each with a duration in days and the activities it must follow: preparatory work (2 days), land and quarry work (6), foundation work (14), concrete work (20), pairing and stucco work (25), roof and ceiling work (20), sanitary work (7), electrical installation (5), floor covering and wall work (14), door and window work (12), painting (7) and finishing (2). Concrete work follows both the land work and the foundation work; floor covering follows both sanitary work and electrical installation; finishing follows both the door and window work and painting.

They draw a network, tabulate the earliest and latest start and finish of every arrow, and report a critical path of A, B, D, E, G, I, K and a project length of **71 days**, "63 days earlier" than the 134 days originally scheduled. Money and costs are mentioned only as a single budget figure, so this article is only about time.

## Checked with the tools

**Step 1: the printed table.** We entered the twelve activities and their predecessors exactly as the paper prints them. The scheduler gives a project length of **117 days**, along the path A, B, C, D, E, F, G, I, K, L. That is 46 days longer than the paper's 71, and the saving against 134 days is **17** days, not 63. Only the door and window work has real slack (36 days), and the electrical work has 2.

**Step 2: where does 134 come from?** The twelve durations add up to **134**. So the "planned" 134 days is what you get if every activity runs one after another, with nothing overlapping. The comparison the paper makes is then between a fully serial plan and a network, not between the company's real plan and an improved one.

**Step 3: the paper's own critical path.** The listed path A, B, D, E, G, I, K adds up to 81 days if floor covering takes its printed 14 days, which is neither 71 nor consistent with its own table. It adds up to **71** only if floor covering takes **4** days. The results table the paper prints does show a 4-day step right after the sanitary work, where floor covering belongs.

**Step 4: the network behind 71.** We tried to find a network that reproduces every row of the paper's results table. It has to differ from the printed activity table in three ways (this is our reading of the printed numbers, not a statement of the authors): the roof and ceiling work (20 days) does not appear as a step between pairing and sanitary work; concrete work starts as soon as the land work is done, in parallel with the foundation (day 8, not day 22); and floor covering takes 4 days. We also let the finishing work run beside painting, ending with it, rather than after it. With those changes the scheduler reproduces **all ten earliest-finish values** the paper prints (2, 8, 22, 28, 53, 60, 58, 65, 71 and 67), a critical path of A, B, D, E, G, I, K and a length of **71 days**. In other words the 71 follows from a network that leaves out about 20 days of roof work and 10 days of floor work that the activity table includes.

**Step 5: how much each difference matters.** With the printed table but without the wait for the foundation before concrete, the length is **103** days. With the printed table in full it is 117. The remaining gap to 71 is the roof work, the floor-covering time and the finishing arrangement.

<!-- fig:lengths -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Project length in days: 134 if every activity ran one after another, 117 with the printed predecessors, 103 if concrete work need not wait for foundation work, and 71 from the network its own results table describes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Project length from the same activity list</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Project length from the same activity list</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">150</text><line x1="119" x2="119" y1="254" y2="258" style="stroke:var(--muted)"/><text x="119" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="241" x2="241" y1="254" y2="258" style="stroke:var(--muted)"/><text x="241" y="271" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="363" x2="363" y1="254" y2="258" style="stroke:var(--muted)"/><text x="363" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="485" x2="485" y1="254" y2="258" style="stroke:var(--muted)"/><text x="485" y="271" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Reading (0 all in a row, 1 as printed, 2 no C before D, 3 paper's results)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days</text><circle cx="119" cy="55.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="80.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="101.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="148.9" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The length of the project under four readings of the paper, from the project scheduler.</figcaption></figure>
<!-- /fig:lengths -->

<!-- fig:finish -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Earliest finish day of ten activities, from the paper's own results table and from our schedule of its printed activity table. They agree for activities A, B and C and part company from D onward." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Earliest finish: paper table against the printed predecessors</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Earliest finish: paper table against the printed predecessors</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--line)"/><text x="52" y="190.6" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="82.4" x2="82.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="82.4" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="131.2" x2="131.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="131.2" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="228.8" x2="228.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="228.8" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="277.6" x2="277.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="277.6" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="326.4" x2="326.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="326.4" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="375.2" x2="375.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="375.2" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="472.8" x2="472.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="472.8" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="521.6" x2="521.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="521.6" y="289" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Activity (A, B, C, D, E, G, H, J, K, L in order)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Earliest finish (days)</text><circle cx="82.4" cy="268.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="131.2" cy="258.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="234.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="228.8" cy="224.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="277.6" cy="181.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="326.4" cy="169.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="375.2" cy="173" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="161" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="472.8" cy="150.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="521.6" cy="157.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="82.4" cy="268.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="131.2" cy="258.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="180" cy="234.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="228.8" cy="200.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="277.6" cy="157.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="326.4" cy="111.5" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="375.2" cy="114.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="424" cy="137.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="472.8" cy="75.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="521.6" cy="72.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">paper's results table</text><circle cx="240.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="251.2" y="40" style="fill:var(--muted)">printed predecessors</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Earliest finish of each activity: the paper's results table against a schedule built from its printed predecessors.</figcaption></figure>
<!-- /fig:finish -->

The first three activities agree to the day. From concrete work onward the two schedules part company, and the gap grows to 46 days by the end.

## How we made the graphs

The script `scripts/blog-figures/kadiri-clinic-cpm-network-tables-give-117-days-not-71.mjs` calls `parseProject` and `schedule` from `src/lib/sci/cpm.ts`, the critical path maths of the [[project-scheduler]], on three activity lists: the printed table; the printed table with concrete work freed from the foundation; and the reconstructed network. The durations and the paper's earliest finishes are its printed values; the reconstructed network is **our inference**.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/project-scheduler.mjs` on every change, with hand-worked schedules, link types and a PERT example. New with this article: the paper's twelve-activity table must give 117 days with the path A, B, C, D, E, F, G, I, K, L, its durations must sum to 134, and the reconstructed network must give 71 days, the path A, B, D, E, G, I, K and the paper's ten printed earliest finishes.

## Check it yourself

On the [[project-scheduler]], paste this table (ID, Task, Duration, Predecessors):

```
ID,Task,Duration,Predecessors
A,Preparatory work,2,
B,Land and quarry work,6,A
C,Foundation work,14,B
D,Concrete work,20,B C
E,Pairing and stucco work,25,D
F,Roof and ceiling work,20,E
G,Sanitary work,7,F
H,Electrical installation work,5,F
I,Floor covering and wall work,14,G H
J,Door and window work,12,E
K,Painting work,7,I
L,Finishing work,2,J K
```

1. Read the project length: **117** days, critical path **A, B, C, D, E, F, G, I, K, L**.
2. Change D's predecessors to **B** only: the length falls to **103**.
3. For the network behind 71, delete F, set G and H's predecessors to **E**, set I's duration to **4**, and set L's predecessors to **J**: the length is **71** and the path **A, B, D, E, G, I, K**.

## What researchers can use it for

- **Audit a published schedule**: re-run its table before trusting a saving, since a table, a drawing and a total can disagree.
- **Ask what the baseline is**: a saving against a fully serial plan (the sum of all durations) is not a saving against practice.
- **See which link matters**: changing one predecessor (concrete after foundation) moved the length by 14 days.
- **Teach float**: the door and window work has 36 days of slack, while the rest sit on or near the critical path.

## The fine print

- We cannot see the paper's figures; our network in Step 4 is inferred from its printed tables, and the authors may have intended something else. The point stands without it: the printed activity table, scheduled as printed, takes 117 days.
- A node label differs between two of the paper's tables, and a heading in its results table is garbled; we took the values as printed.
- The paper is a conference case study from 2021, not a claim about all construction projects, and we have not tried to judge its costing.
- Durations are single numbers with no uncertainty; the [[project-scheduler]] also does three-point PERT estimates if ranges are known.
