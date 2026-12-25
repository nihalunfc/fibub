---
title: "What counts as normal wear and tear when you move out"
seoTitle: "Normal wear and tear or damage? How to tell"
summary: "How to tell normal wear from damage when you leave a rental, why the move-in record decides it, and how to write notes that hold up."
tools: [rental-condition-report, moving-checklist, home-inventory-list]
updated: 2026-12-25
sources:
  - "No outside figures. The five states and the comparison rule are fibub's own. What a landlord may keep from a deposit is set by local law: check the official source where you live."
---

Most deposit arguments come down to one question: was that mark there before, and is it the kind of thing that happens in any lived-in home? This guide explains the difference between wear and damage, how a move-in record settles it, and what to write down. You can make the record with the [[rental-condition-report|rental condition report]]. Use the [[moving-checklist]] for the rest of the move, and a [[home-inventory-list]] for what you own yourself.

## What it is

**Normal wear** is the slow change that comes from living in a place with ordinary care: paint that fades, a carpet that flattens where people walk, a door handle that loosens. **Damage** is something that happened: a burn, a hole, a cracked tile, a missing key. Wear is usually the owner's cost and damage is usually the tenant's, but the exact line is set by the law where you live.

A condition report does not decide who pays. It answers the question that comes first: what changed? To do that it needs two visits with the same list and the same words. The five states run from best to worst:

good → fair → worn → damaged → missing

If an item is in the same state or a better one at the end, nothing happened. If it moved to fair or worn, that is more wear. If it moved to damaged or missing, that is damage. An item that was checked only once proves nothing, because there is no second point to compare with.

This is why a poor start matters as much as a good one. A blind that was already bent on day one cannot become your fault later, provided somebody wrote it down on day one.

## How to use it

1. Do the first visit before the furniture arrives, in daylight if you can.
2. Go room by room and pick a state for each item. Do not guess at things you did not test.
3. Write a note for everything below good: what, where and how big.
4. Photograph the same things, with one wide shot and one close one.
5. Send the PDF to the other side the same day and ask them to sign or reply.
6. Repeat the walk on the last day with the same list, after cleaning.

## A worked example

A studio has five items on its list.

- Kitchen worktop: good, then worn. More wear.
- Bathroom mirror: fair, then fair. No change.
- Wardrobe door: worn, then damaged. Damage.
- Window key: good, then missing. Damage, because it is no longer there.
- Oven: not checked, then worn. Not compared.

The report shows one item with more wear and two with damage. The oven is the useful lesson. It may have been worn all along, but nobody wrote it down, so the tenant and the landlord are back to memory against memory. The wardrobe door also shows why notes count: "worn, hinge loose at the top" on day one makes a broken hinge a year later much easier to talk about.

## Checked with the tools

The chart comes from `condition()` in `src/lib/everyday/rental-condition-report.ts`, the code the page runs. It was given all 25 pairs of move-in and move-out states. In 15 pairs nothing got worse, in 3 there was more wear and in 7 there was damage.

<!-- fig:outcomes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="From a good start 1 of 5 move-out states counts as the same, 2 as wear and 2 as damage. From worn, 3, 0 and 2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What each move-in state can still become</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What each move-in state can still become</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">State at move-in (1 good, 2 fair, 3 worn, 4 damaged, 5 missing)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Move-out states</text><path d="M58 227.6L180 183.2L302 138.8L424 94.4L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 183.2L180 227.6L302 272L424 272L546 272" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 183.2L180 183.2L302 183.2L424 227.6L546 272" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Same or better</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">More wear</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="291.6" y="40" style="fill:var(--muted)">Damage</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Each of the 25 pairs of states run through condition() in src/lib/everyday/rental-condition-report.ts.</figcaption></figure>
<!-- /fig:outcomes -->

The lines show how the first visit limits what can be claimed later. An item that starts good can still turn into wear or damage in four ways out of five. An item recorded as damaged can only get worse by going missing. Marking everything "good" to be polite gives away that protection.

## Where it is used

- **Renting a home**: at the start, at the end, and when a housemate changes in the middle.
- **Holiday lets and house swaps**: a short version for the few things that break often.
- **Shops, studios and offices**: the same comparison for a small commercial lease.
- **Lending things out**: a hall, a trailer or a camera kit can be checked out and back in the same way.

## Common mistakes

- **Only photographing the pretty side.** Photograph marks, not views. A photo of a clean room shows nothing about the scratch behind the door.
- **Vague words.** "Some marks" can mean anything. "Three round marks, 2 cm, left of the sink" cannot.
- **Waiting a week.** The later the record, the easier it is to say the marks are yours. Do it on the first day.
- **Forgetting keys, meters and alarms.** They are small, and they are often what is charged for.

## Questions people ask

**Is a dirty flat wear or damage?** Usually it is treated as neither, but as a cleaning cost. Leave the home about as clean as you found it and photograph it.

**Do small nail holes count?** It depends on the lease and the local rules. Read the lease before you hang things, and ask in writing.

**What if I moved in months ago without a report?** Make one today with today's date. It will not prove the first day, but it fixes the state from now on.
