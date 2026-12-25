---
title: "What CADR means, and how many air changes an hour you really get"
seoTitle: "What CADR means and how many air changes you get"
summary: "How to read a purifier's CADR label, what air changes per hour mean for allergies and smoke, and why the two-thirds rule is about five changes an hour."
tools: [air-purifier-size, square-footage-calculator, ac-size-calculator, hvac-room-load]
updated: 2026-12-08
sources:
  - "Air changes per hour = CADR x 60 / room volume, standard arithmetic. The air-change targets and AHAM's two-thirds rule are common guidance NOT re-opened on 2026-12-08: check the official source (AHAM) and the maker's label."
  - "1 cfm = 1.699 m3/h; 1 ft = 0.3048 m."
---

Air purifier boxes boast about square feet, but the number that matters is CADR, and the real question is how many times an hour the purifier cleans the whole room's air. This guide explains both. To put figures on your own room, use the [[air-purifier-size]] tool; the [[square-footage-calculator]] gives you the floor area first, and [[ac-size-calculator]] and [[hvac-room-load]] cover the cooling and heating of the same room.

## What it is

**CADR** is the clean air delivery rate: the volume of clean air a purifier puts out each minute, measured in a test chamber for three kinds of particles (smoke, dust and pollen). US labels give it in cubic feet a minute (cfm); other countries use cubic metres an hour (m3/h). One cfm is 1.7 m3/h.

An **air change** is one room's volume of air passing through the purifier. So

air changes per hour (ACH) = CADR x 60 / room volume,

with the CADR in cfm and the volume in cubic feet (or both in metric). A 2,400 cu ft room with a 150 cfm purifier gets 150 x 60 / 2,400 = 3.75 air changes an hour. Four to five changes an hour is the common target for allergies and asthma; two is fine for general freshness; five to six suits smoke and wildfire days. AHAM's two-thirds rule says a smoke CADR of two thirds of the floor area (in sq ft) fits an 8 ft ceiling, which works out to about five changes an hour.

## How to use it

1. Measure the floor area and the ceiling height of the room that will have the purifier.
2. Decide the goal: general, allergies, smoke or very high.
3. Work out the CADR needed, or type the CADR from the label to see how many changes an hour it gives.
4. Compare with the label's smoke figure for fine particles or its pollen figure for hay fever.
5. Run it with doors closed, away from walls and curtains.

## A worked example

A 300 sq ft bedroom with an 8 ft ceiling holds 2,400 cu ft. For allergies at 4 changes an hour you need 2,400 x 4 / 60 = **160 cfm**, which is 272 m3/h. For smoke at 5 changes you need **200 cfm**, which equals two thirds of 300 sq ft, so the two-thirds rule agrees. For general freshness at 2 changes, **80 cfm** is enough.

A purifier labelled 150 cfm gives **3.75 changes an hour** in that room, a bit short of 4. Run it on its top speed, or pick a 200 cfm model that can work quietly on a middle setting.

## Checked with the tools

Every number above was run through the tool's own code (`src/lib/everyday/air-purifier-size.ts`) in Node: `cadrNeeded()` gave 160, 200 and 80 cfm; `twoThirds()` gave 200; and `achFrom()` gave 3.75 changes an hour for 150 cfm. The chart is the same `cadrNeeded()` run over room sizes.

<!-- fig:cadr -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="CADR needed grows in a straight line with room size. At 300 sq ft it is 80 cfm for 2 air changes an hour, 160 for 4 and 200 for 5." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>CADR needed by room size (8 ft ceiling)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">CADR needed by room size (8 ft ceiling)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">700</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Floor area (sq ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">CADR needed (cfm)</text><path d="M58 257.2L98.7 249.8L139.3 242.4L180 235L220.7 227.6L261.3 220.2L302 212.8L342.7 205.4L383.3 198L424 190.6L464.7 183.2L505.3 175.8L546 168.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 242.4L98.7 227.6L139.3 212.8L180 198L220.7 183.2L261.3 168.4L302 153.6L342.7 138.8L383.3 124L424 109.2L464.7 94.4L505.3 79.6L546 64.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 235L98.7 216.5L139.3 198L180 179.5L220.7 161L261.3 142.5L302 124L342.7 105.5L383.3 87L424 68.5L464.7 50L505.3 31.5L546 13" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">2 changes an hour</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">4 (allergies)</text><line x1="326" x2="338" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="342" y="40" style="fill:var(--muted)">5 (smoke)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>CADR in cfm from cadrNeeded() in src/lib/everyday/air-purifier-size.ts for rooms of 100 to 700 sq ft with an 8 ft ceiling. The five-changes line is the same as two thirds of the floor area, AHAM's rule of thumb for smoke CADR. Double the air changes and you double the CADR.</figcaption></figure>
<!-- /fig:cadr -->

The lines are straight because CADR needed is proportional to volume: a room twice as big needs twice the purifier.

## Where it is used

- **Allergy and asthma bedrooms.** A purifier here cleans the air you breathe for eight hours.
- **Smoke and wildfire days.** Sealing one room and running a purifier gives a clean refuge.
- **Classrooms, offices and clinics.** Air changes an hour are also how ventilation is described for rooms with many people.
- **Pet homes and workshops.** Hair, dander and fine dust are caught if the CADR is enough.

## Common mistakes

- **Trusting the "covers 500 sq ft" claim.** Those claims often assume one air change an hour or less; check the CADR.
- **Using a high ceiling as if it were 8 ft.** A 10 ft ceiling holds 25 percent more air.
- **Putting the unit in a corner behind a sofa.** Blocked air intake lowers real performance.
- **Forgetting the filter.** A clogged filter delivers less than the label says; change it on schedule.
- **Expecting it to remove smells or gases.** CADR is about particles; carbon filters handle gases.

## Questions people ask

**Is a higher CADR always louder?** At the same speed yes, but a big unit on low speed is often quieter than a small one at full speed.

**Do I need HEPA?** True HEPA filters catch very fine particles; the CADR number already tells you how well the whole unit does in a test.

**Can two small purifiers add up?** Yes, their CADRs add in the same room, but one well-placed unit is simpler.
