---
title: "What are developmental milestones, and when should you worry?"
seoTitle: "What are developmental milestones? Ages 2 months to 5"
summary: "What milestones are, how the CDC's 2022 lists were built, how to use them at check-ups, and when to talk to a doctor. Not a diagnosis."
tools: [baby-milestones, baby-growth-percentile, baby-nap-schedule, baby-teeth-chart]
updated: 2026-12-08
sources:
  - "Milestones are fibub's own wording of the CDC's 'Learn the Signs. Act Early.' lists (2022 update, developed with the American Academy of Pediatrics). The CDC milestone pages (cdc.gov/act-early/milestones) were opened on 2026-12-08. Check the official source (cdc.gov/ActEarly)."
  - "This is not a diagnosis and not medical advice. Talk to your doctor."
---

A milestone is something most children can do by a certain age, such as smiling back, pulling up to stand or saying a sentence. Parents watch for them and doctors ask about them at check-ups. This article explains how the lists are made and what to do with one. The [[baby-milestones]] checklist lets you tick them off and print the gaps for a visit. For growth see [[baby-growth-percentile]], for sleep [[baby-nap-schedule]], and for first teeth [[baby-teeth-chart]]. Nothing here is a diagnosis: talk to your doctor about any worry.

## What it is

In 2022 the US Centers for Disease Control and Prevention (CDC), with the American Academy of Pediatrics, revised its "Learn the Signs. Act Early." checklists. The main change was that each milestone is something **75% or more of children** do by that age. Earlier lists used the age at which about half did it, so a child could look "late" when many healthy children were simply in the normal range. The checklist ages are 2, 4, 6, 9, 12, 15, 18 months, 2, 2.5 (30 months), 3, 4 and 5 years, and each age has four areas: social and emotional, language and communication, learning and thinking, and movement.

A milestone is a signal, not a test. Skills build on each other, children are different, and a baby born early should be judged by their corrected age. The lists are made to start a conversation: if you tick most but not all, it is a question to ask, not a result.

## How to use it

1. Type the age in years and months. The list for the age reached appears.
2. Tick what your child does most of the time.
3. Read the "not yet ticked" list and bring it to the next check-up.
4. Print the page if you like paper at the doctor's.
5. If you tick "Keep my ticks on this device", they stay only in this browser.

## A worked example

A child is 18 months old. The 18 month list has 15 milestones across the four areas. They walk alone, scribble, feed themselves with their fingers, copy chores and say several words, so 13 are ticked. Not yet: tries three or more words, and follows a one-step request without gestures. That is 2 of 15, so the parent writes both on the visit list. The doctor can screen language, check hearing and decide whether to look further. Missing one or two ticks is common and often temporary; losing a skill the child had is different and should be raised at once.

## Checked with the tools

The tool's lists are in `src/lib/everyday/baby-milestones.ts`; `total()` counts items per age and `progress()` the ticks. The chart plots how many items each area lists at each checklist age.

<!-- fig:counts -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Number of milestones per area on each CDC 2022 checklist from 2 to 60 months." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Milestones listed at each age</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Milestones listed at each age</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Age (months)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Items on the list</text><path d="M74.3 136.6L90.5 165.4L106.8 165.4L131.2 107.7L155.6 223.1L180 107.7L204.4 107.7L253.2 194.3L302 165.4L350.8 194.3L448.4 78.9L546 165.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M74.3 194.3L90.5 165.4L106.8 165.4L131.2 194.3L155.6 165.4L180 136.6L204.4 194.3L253.2 136.6L302 136.6L350.8 107.7L448.4 136.6L546 136.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M74.3 194.3L90.5 194.3L106.8 165.4L131.2 194.3L155.6 194.3L180 194.3L204.4 194.3L253.2 165.4L302 136.6L350.8 194.3L448.4 165.4L546 78.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M74.3 165.4L90.5 107.7L106.8 165.4L131.2 136.6L155.6 136.6L180 194.3L204.4 78.9L253.2 136.6L302 136.6L350.8 165.4L448.4 136.6L546 194.3" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Social</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="143.2" y="40" style="fill:var(--muted)">Language</text><line x1="210.8" x2="222.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="226.8" y="40" style="fill:var(--muted)">Learning</text><line x1="294.4" x2="306.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="310.4" y="40" style="fill:var(--muted)">Movement</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From STAGES in the baby milestones tool: how many milestones each of the four areas lists at every checklist age. The counts vary from list to list, which is only how the CDC wrote them; it is a count of listed items, not a measure of any child.</figcaption></figure>
<!-- /fig:counts -->

## Where it is used

- **Check-ups.** Doctors and nurses ask about milestones at well-child visits.
- **Child care and early years.** Staff use similar lists to notice when a child may need support.
- **Early intervention.** Programmes such as the US state early-intervention services accept a parent's referral directly.
- **Grandparents and carers.** A shared list helps everyone watch for the same things.

## Common mistakes

- **Using one tick as a verdict.** A missing milestone is a reason to ask, not to conclude.
- **Comparing with a friend's child.** Healthy children differ by weeks or months.
- **Forgetting corrected age.** For a baby born early, use the age counted from the due date.
- **Waiting for the next visit when worried.** You can call the doctor any time.
- **Counting screen time as attention.** The CDC's 5-year attention milestone says screen time does not count.

## Questions people ask

**What should I do if my child is not meeting a milestone?** Talk to the doctor, ask about a developmental screening and ask for a specialist referral if you still worry. In the US you can also contact your state's early-intervention programme.

**Why 30 months?** The CDC adds this list because it falls between the 24 month and 3 year check-ups.

**Is this medical advice?** No. It is a checklist to prompt a conversation with your doctor.

**Do milestones apply to every child in the same way?** The lists describe most children, so they fit best for a typical, full-term child. Children with a known condition, or born early, may follow a different path, and the doctor will say what to expect for them.
