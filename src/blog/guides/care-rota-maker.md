---
title: "How to share the care of an elderly parent fairly in a family"
seoTitle: "How to share care of a parent fairly"
summary: "How families can divide visits to a parent or relative, why one person ends up doing most of it, and how to find the gaps before they hurt."
tools: [care-rota-maker, medicine-schedule, sitter-info-sheet]
updated: 2026-12-25
sources:
  - "No outside figures. The sharing rule is fibub's own and the family in the example is made up. This is about planning visits, not medical advice."
---

Care rarely gets divided. It settles on whoever lives closest, or whoever never says no. By the time someone notices, that person is worn out. A written rota changes the talk from "who cares more" to "who can take Thursday". This guide explains how to build one that holds. You can make yours in the [[care-rota-maker|care rota maker]], keep the tablets straight with a [[medicine-schedule]], and leave the key facts by the door with a [[sitter-info-sheet]].

## What it is

A care rota matches **what is needed** with **who can come**. The two lists should be written separately. If you begin with who is free, you plan around the helpers and miss the needs. If you begin with the needs, the gaps show.

Fair does not have to mean equal. A sister with two small children and a brother who works at weekends cannot give the same. Fair means that everyone has said what they can manage, and that nobody is quietly given more than that. So each helper has two limits: days they cannot come and the most visits in a week.

Then the visits are placed, hardest first. A day when only one person is free must be filled before an easy day, or that person may already be used up. For each visit, the person with the fewest visits so far goes first. If nobody is left, the visit stays open. An open visit is not a failure of the plan. It is the most useful line on it, because it tells you exactly what to ask for, such as "Thursday dinner".

## How to use it

1. Write down what is needed for one ordinary week: meals, tablets, washing, company, lifts.
2. Ask each person privately for their days off and their limit, and accept the answer.
3. Enter helpers and visits, and read which visits nobody covers.
4. Look for outside help for those: a neighbour, a meal service, a paid carer, a day centre.
5. Send the rota to everyone and put one copy on the fridge.
6. Change the turn each week, and talk about the limits once a month.

## A worked example

Rosa, Dev and Ingrid look after their father. He needs breakfast and dinner every day, which is 14 visits. Rosa cannot come on Tuesday or Thursday and can do 5. Dev works Monday to Friday and can do 4. Ingrid has no fixed days off and can do 5.

Their limits add up to 5 + 4 + 5 = 14, exactly the number needed, and the rota covers every visit. Dev has the whole weekend. Ingrid has Tuesday and Thursday, both visits. Rosa and Ingrid share the other three days.

It works, but there is no slack at all. If Rosa gets a cold, five visits have nobody. The family asks a neighbour who can take two visits a week. In a normal week it gives someone an evening off, and in a bad week it closes two of the gaps.

## Checked with the tools

The rota was made with `makeRota()` in `src/lib/everyday/care-rota-maker.ts`, the code the page runs. The chart changes one number, how many visits Rosa can do.

<!-- fig:gaps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Open visits fall from 5 when Rosa does none to 0." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Visits left open as Rosa does more</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Visits left open as Rosa does more</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Most visits Rosa can do in a week</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Visits with nobody</text><path d="M58 69L82.4 69L82.4 106L106.8 106L131.2 106L131.2 143L155.6 143L180 143L180 180L204.4 180L228.8 180L228.8 217L253.2 217L277.6 217L277.6 254L302 254L326.4 254L326.4 254L350.8 254L375.2 254L375.2 254L399.6 254L424 254L424 254L448.4 254L472.8 254L472.8 254L497.2 254L521.6 254L521.6 254L546 254" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>makeRota() in src/lib/everyday/care-rota-maker.ts for the 14 visits in this guide.</figcaption></figure>
<!-- /fig:gaps -->

Every visit Rosa drops below 5 leaves one open, because the other two are already at their limits. Above 5, nothing changes. Offering more than is needed does not help, while losing a little hurts at once. That is why a second pair of hands matters more than one very willing person.

## Where it is used

- **Ageing parents** who want to stay at home.
- **Recovery after surgery**, for a few weeks with a clear end.
- **A new baby**, with friends bringing meals and taking the older child.
- **A pet or a garden** while someone is in hospital.

## Common mistakes

- **Counting only visits.** Phone calls, forms and appointments are work too. Give them a row or a name.
- **Planning at the limit.** If the limits only just cover the week, find one more helper now.
- **Leaving the person out.** Ask your parent what help they want and when. It is their day.
- **Letting it run for months without a talk.** Needs grow slowly. Look again after any fall, illness or new medicine.

## Questions people ask

**What if one relative lives far away?** They can do what works from a distance: bills, bookings, ordering shopping, a call every evening.

**Should the helper who does most be paid?** Some families do, and in some places there are carer benefits. Check the official source and agree in writing.

**When is it too much for a family?** When someone's health, sleep or job suffers, or when care needs training. Ask the doctor or the local council about support.
