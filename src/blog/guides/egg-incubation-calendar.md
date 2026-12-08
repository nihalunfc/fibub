---
title: "How long do eggs take to hatch, and when do you stop turning them?"
seoTitle: "How long eggs take to hatch and when to stop turning"
summary: "How many days chicken, duck, quail, goose and turkey eggs take to hatch, what candling shows, why you stop turning at lockdown, and humidity by stage."
tools: [egg-incubation-calendar, chicken-coop-size, date-calculator]
updated: 2026-12-08
sources:
  - "Incubation days, lockdown days, candling days, 37.5 C (99.5 F) and humidity ranges are common poultry-keeper rules of thumb. fibub did not re-open an extension-service or hatchery page on 2026-12-08: check the official source (your incubator manual and your local poultry extension service)."
  - "Dates are plain calendar arithmetic: hatch day = set day plus days to hatch."
---

A hatch is a countdown with a short list of jobs on certain days. Miss the day to stop turning, or open the lid during the final days, and you can lose the whole batch. This guide explains the timeline for the common farm birds. To see real dates for your own eggs, use the [[egg-incubation-calendar]] tool; [[chicken-coop-size]] helps you plan where the birds will live and [[date-calculator]] adds days to any date.

## What it is

Every bird has a fixed incubation period measured from the day the eggs go in (day 0). Chickens take about 21 days, quail 17 to 18, ducks and turkeys 28, geese around 30 and Muscovy ducks about 35. Within that period the typical stages are:

- **Days 1 to lockdown:** turn the eggs at least three times a day so the embryo does not stick to the shell. Keep the temperature near 37.5 C (99.5 F) in a fan-forced incubator and moderate humidity.
- **Candling:** in a dark room, shine a bright torch through the egg. A living embryo shows a web of veins. Clear eggs are infertile; a dark ring means it stopped developing. Remove them.
- **Lockdown:** about three days before the hatch (day 18 for chickens), stop turning and raise the humidity. The chick moves into position and starts to break the shell.
- **Hatch:** leave the lid shut until the chicks are dry and fluffy. Opening it drops humidity and can shrink-wrap chicks in a dry membrane.

Higher humidity at the end keeps the membrane soft. All of these numbers are rules of thumb, and your incubator manual comes first.

## How to use it

1. Mark the day the eggs go in as day 0.
2. Add the incubation days to find the hatch day.
3. Mark the candling days and the lockdown day in your phone calendar.
4. Turn the eggs until lockdown, then leave them.
5. Wait one or two days past the due date before you give up.

## A worked example

Chicken eggs set on Tuesday 8 December 2026 hatch on **Tuesday 29 December 2026**. Candling days 7 and 14 fall on 15 and 22 December, and lockdown (day 18) is **Saturday 26 December**. Quail set the same day hatch on **Friday 25 December** (day 17) and Pekin ducks on **Tuesday 5 January 2027** (day 28). A goose (day 30) hatches on 7 January and a Muscovy duck (day 35) on 12 January.

## Checked with the tools

The dates above were run through the tool's own code (`src/lib/everyday/egg-incubation-calendar.ts`): `schedule()` gave the hatch dates for each species from 8 December 2026. The chart plots the default lockdown day against the hatch day for all six kinds.

<!-- fig:lockdown -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Lockdown day against days to hatch for quail, chicken, duck and turkey, goose and Muscovy. Every default stops turning 3 days before the hatch day." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Day to stop turning, by days to hatch</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Day to stop turning, by days to hatch</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--line)"/><text x="52" y="207.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="168.9" x2="168.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="168.9" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="279.8" x2="279.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="279.8" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="390.7" x2="390.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="390.7" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="501.6" x2="501.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="501.6" y="289" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days to hatch</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Day number</text><path d="M58 246.4L546 58.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="102.4" cy="254.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="191.1" cy="220.8" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="346.4" cy="161" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="346.4" cy="161" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="390.7" cy="143.9" r="2.2" style="fill:var(--c-tools);opacity:1"/><circle cx="501.6" cy="101.2" r="2.2" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Hatch day</text><circle cx="153.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="164.8" y="40" style="fill:var(--muted)">Stop turning (lockdown)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Dots from the tool's species list in src/lib/everyday/egg-incubation-calendar.ts: quail 17 (stop day 14), chicken 21 (18), duck and turkey 28 (25), goose 30 (27), Muscovy 35 (32). The dashed line is the hatch day itself. All the defaults leave 3 days of still, shut-lid waiting at the end. These are rules of thumb and can be edited in the tool.</figcaption></figure>
<!-- /fig:lockdown -->

All the defaults leave about three days between lockdown and hatch, so the longer the incubation, the earlier in the calendar you stop turning.

## Where it is used

- **Backyard flocks.** Planning a hatch around a holiday or a school project.
- **Schools.** Classroom incubator projects need a dated schedule.
- **Small farms and hobby breeders.** Staggering batches so the brooder is never overfull.
- **Rare breed groups.** Tracking many trays with different set dates.

## Common mistakes

- **Counting from the wrong day.** Day 0 is the set day, so day 21 for chickens is exactly three weeks later.
- **Opening the lid in lockdown.** Humidity falls and chicks can get stuck. Use a window if you can.
- **Turning too late in the hatch.** Stop at the lockdown day; do not turn "just once more".
- **Throwing eggs out on day 21.** Some are a day or two late, especially shipped eggs.
- **Trusting a cheap thermometer.** Check it against a second one before you set eggs.

## Questions people ask

**How many times a day should eggs be turned?** At least three times, spaced through the day; an automatic turner does it for you.

**Do all duck breeds take 28 days?** Most do; Muscovy ducks take about 35, which is why they have their own entry.

**What temperature if my incubator has no fan?** A still-air incubator is usually set a little higher, around 38.3 C (101 F) measured at the top of the eggs. Follow the incubator manual.
