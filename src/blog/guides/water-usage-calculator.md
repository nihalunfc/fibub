---
title: "How much water does a family use a day, and where does it all go?"
seoTitle: "How much water does a family use a day? Where it goes"
summary: "Typical household water use, which fixtures use the most, how shower length changes the total and how a family compares with the US EPA average."
tools: [water-usage-calculator, water-heater-size-calculator, rainwater-harvesting, water-softener-size]
updated: 2026-12-08
sources:
  - "US EPA WaterSense, How We Use Water (epa.gov/watersense/how-we-use-water, opened 2026-12-08): the average American family uses more than 300 gallons a day at home, about 70 percent indoors. Check the official source."
  - "Per-use values (showerhead 2.1 gallons a minute, toilet 1.6 gallons, tap 1.5 gallons a minute, laundry load 25 gallons, dishwasher load 6 gallons) are fibub's typical values, not re-checked against an official page."
---

Most people have no idea how much water their home uses until the bill arrives. It helps to see it as a sum of small habits: a shower here, a flush there, a laundry load on Saturday. This guide shows how the sum works and which parts matter. To run your own numbers use [[water-usage-calculator]]; [[water-heater-size-calculator]] covers the hot half, [[rainwater-harvesting]] shows what a roof can supply and [[water-softener-size]] helps with hard water.

## What it is

Household water use is just fixtures times habits. Each use has a volume per event and a number of events:

- **Showers**: minutes x flow rate. At 8 minutes and 2.1 gallons a minute one shower is about 17 gallons.
- **Toilets**: gallons per flush x flushes. A 1.6 gallon toilet flushed five times is 8 gallons per person.
- **Taps**: minutes of running x flow, usually 1.5 gallons a minute or less.
- **Laundry and dishwasher**: per load, spread over the week.
- **Garden**: area x depth. One inch of water on one square foot is about 0.623 gallons.

The US EPA says an average American family uses more than 300 gallons a day at home, about 70 percent of it indoors. That figure includes leaks and outdoor use, so a careful home without a lawn can be well under it.

Where does the water go? In many homes the order is showers, toilets, taps, laundry, then the dishwasher, with the garden at the top of the list in summer if you have a lawn. That is why the tool shows bars for each use: a long bar tells you where a change will matter. Swapping an old showerhead for a lower flow one, or shortening showers by two minutes, often saves more than any other single change. Fixing a leaking toilet is the other big one, because a toilet that runs on can waste more than a whole family's showers.

## How to use it

1. Count people and how often each fixture is used.
2. Set the flow or volume of each fixture, from the label or a bucket test.
3. Add the garden for the watering season only.
4. Look at the biggest share first: that is where a change pays most.

## A worked example

A home of four: showers 67 gallons (4 x 8 min x 2.1), toilets 32, taps 30, laundry 18 (5 loads of 25 a week), dishwasher 4, other 16. That is about 167 gallons a day, 42 a person, 61,000 a year, or 56% of the EPA's 300. Two minutes off each shower saves about 17 gallons a day, 6,100 a year.

## Checked with the tools

The example was run through `usage()`, `vsEpa()` and `showerSaving()` in `src/lib/everyday/water-usage-calculator.ts`: 167.3 gallons a day, 41.8 per person, 55.8% of 300 and 16.8 gallons saved per day. The chart runs `usage()` for homes of two, four and six people as shower length changes.

<!-- fig:showers -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Daily water use rises with shower length. A home of four with 8 minute showers uses about 167 gallons a day, 56 percent of the EPA 300 gallon family average." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Daily home water use by shower length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Daily home water use by shower length</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Minutes per shower</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Gallons a day</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="100.5" text-anchor="end" style="fill:var(--muted)">EPA average family 300</text><path d="M58 238.1L90.5 235.8L123.1 233.4L155.6 231.1L188.1 228.8L220.7 226.4L253.2 224.1L285.7 221.8L318.3 219.4L350.8 217.1L383.3 214.8L415.9 212.4L448.4 210.1L480.9 207.8L513.5 205.5L546 203.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 216.4L90.5 211.8L123.1 207.1L155.6 202.5L188.1 197.8L220.7 193.1L253.2 188.5L285.7 183.8L318.3 179.1L350.8 174.5L383.3 169.8L415.9 165.2L448.4 160.5L480.9 155.8L513.5 151.2L546 146.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 194.8L90.5 187.8L123.1 180.8L155.6 173.8L188.1 166.8L220.7 159.8L253.2 152.8L285.7 145.8L318.3 138.9L350.8 131.9L383.3 124.9L415.9 117.9L448.4 110.9L480.9 103.9L513.5 96.9L546 89.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">2 people</text><line x1="141.6" x2="153.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="157.6" y="40" style="fill:var(--muted)">4 people</text><line x1="225.2" x2="237.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="241.2" y="40" style="fill:var(--muted)">6 people</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Totals from usage() in src/lib/everyday/water-usage-calculator.ts with the page defaults (one shower each a day at 2.1 gallons a minute, 5 flushes at 1.6 gallons, 5 laundry loads and 5 dishwasher loads a week, no garden). The 300 gallon line is the EPA average family figure (epa.gov/watersense, checked 2026-12-08), which also includes leaks and outdoor use.</figcaption></figure>
<!-- /fig:showers -->

The lines slope up steadily: each extra shower minute adds 8.4 gallons a day for a family of four. A six person home with 15 minute showers passes the EPA average.

Climate and household make a large difference to the numbers. A home with a pool, a lawn and a car wash may use two or three times the indoor figure in the dry months, while a flat with no garden may use only the indoor part. For that reason, work out the indoor total first, then add the garden for the weeks you really water it. Compare the tool's total with the meter readings of two weeks, and if the meter is higher by much you probably have a leak or a use you have not counted.

## Where it is used

- **Water bill checks**: compare a bill with the estimate to spot a leak.
- **Planning tanks, wells or rainwater**: the daily need sizes the supply.
- **Sharing costs** in a house with several tenants.

## Common mistakes

- **Forgetting leaks.** A running toilet can waste hundreds of litres a day.
- **Counting garden water all year.** Use only the weeks you water.
- **Mixing gallons and litres.** One US gallon is 3.785 litres.
- **Using the label flow for an old shower.** Time a bucket for 10 seconds to check.
- **Comparing with a national average without context.** Family size and climate change it.

## Questions people ask

**Is 167 gallons good?** It is under the EPA's average family figure, but your own bill over time is the best test.

**Do low-flow fixtures matter?** Yes, mainly showerheads, toilets and washers; set their values in the tool to see by how much.

**Why does my bill still look high?** Sewer charges often add to the water rate.
