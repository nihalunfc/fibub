---
title: "How airlines measure carry-on bags: cabin, under-seat and linear size limits"
seoTitle: "How airlines measure bags: cabin, personal and linear cm"
summary: "How cabin, personal item and checked bag limits work, what linear centimetres mean, and why one bag can pass with one airline and fail with the next."
tools: [luggage-size-checker, unit-converter, jet-lag-planner, trip-sheet]
updated: 2026-12-06
sources:
 - "Air Canada, carry-on baggage page: standard bag 23 x 40 x 55 cm, personal item 33 x 43 x 16 cm, no weight limit (checked 2026-12-05)."
 - "WestJet, carry-on baggage page: 56 x 23 x 36 cm and personal item 41 x 15 x 33 cm (checked 2026-12-05)."
 - "American Airlines, carry-on baggage page: 56 x 36 x 23 cm and personal item 45 x 35 x 20 cm (checked 2026-12-05)."
 - "Delta Air Lines, carry-on baggage page: 56 x 35 x 23 cm, 114 cm length plus width plus height (checked 2026-12-05)."
 - "British Airways, baggage essentials page: hand bag 56 x 45 x 25 cm, under-seat bag 40 x 30 x 15 cm, checked bag 90 x 75 x 43 cm and 23 kg (checked 2026-12-05)."
 - "Jet2, baggage page: hand luggage 56 x 45 x 25 cm and 10 kg, under-seat 40 x 30 x 20 cm, hold bag 22 kg (checked 2026-12-05)."
 - "Air India, cabin baggage and checked baggage allowance pages: cabin 55 x 40 x 20 cm, 115 cm total, 7 kg; personal item 40 x 30 x 20 cm, 3 kg; checked 23 kg a piece, 158 cm total (checked 2026-12-05)."
 - "Emirates, cabin baggage page: Economy 55 x 38 x 22 cm and 7 kg (checked 2026-12-05)."
 - "Gulf Air, baggage page: checked bag up to 32 kg and 158 cm total (checked 2026-12-05)."
 - "Not confirmed on 2026-12-05 (the airline's page could not be opened or gave no fixed numbers): Porter, Flair, Air Transat, United, Southwest, Alaska, JetBlue, easyJet, Ryanair, Virgin Atlantic, IndiGo, Akasa, Air India Express, SpiceJet, Qatar Airways, Etihad, flydubai, Saudia. These show 'Not confirmed' and no numbers."
---

A bag sold as "cabin size" can still be stopped at the gate. Airlines set their own limits, they measure the whole bag including wheels and handles, and a centimetre or a kilo over can mean a fee. This article explains how the limits work: the three kinds of allowance, box sizes against "linear" totals, and why the order of the measurements does not matter. Allowances change and depend on fare, route and status, so always check the official source, the airline's own baggage page, before you fly. To switch inches and pounds to centimetres and kilograms, use the [[unit-converter]]; to prepare for the time change on arrival, try the [[jet-lag-planner]]; and to keep bookings and bag allowances in one place, use the [[trip-sheet]].

## What it is

**Three kinds of allowance.**

- **Cabin bag** (carry-on, hand luggage): goes in the overhead locker.
- **Personal item** (under-seat bag): a handbag, laptop bag or small backpack that fits under the seat in front.
- **Checked bag** (hold bag): goes in the hold. Often limited to 23 kg, sometimes with a size cap.

**Box limits.** Most cabin limits are three numbers: the bag must fit inside a box of that size. The checker sorts both your bag's sides and the airline's limits from longest to shortest and compares them in pairs: longest with longest, middle with middle, shortest with shortest. So it does not matter whether you call a side height or width. The bag fits only if all three pairs fit.

**Linear limits.** Some airlines also give a total: length + width + height, called **linear centimetres**. Delta's 56 x 35 x 23 cm box adds up to 114 cm; Air India's cabin total is 115 cm; many checked bag limits are 158 cm (62 inches). The checker tests both when both are given.

**Weight limits.** Some airlines weigh cabin bags (Air India and Emirates 7 kg, Jet2 10 kg); others expect you to lift it into the locker yourself.

**Everything counts.** Wheels, handles, outside pockets and anything strapped on are part of the bag. Measure at the widest points.

## How to use it

1. Open the Luggage size checker and choose **cm and kg** or **inches and lb**.
2. Measure the bag at its widest points, including wheels and handles, and type **Height**, **Width** and **Depth** in any order.
3. Type the **Weight** if you want weight limits checked; leave it empty to skip them.
4. Read the cards: green fits, red says by how much it is over, grey means no confirmed numbers.
5. Use **Show** to keep one region, and tick **Hide airlines that are not confirmed** for a shorter list.
6. Press **Copy results** to keep the answers as text.

## A worked example

A wheeled bag measures **56 x 36 x 23 cm** and weighs **9.5 kg**. Sorted, its sides are 56, 36 and 23 cm, and they add up to 115 cm.

- **WestJet** (56 x 36 x 23 cm) and **American Airlines** (56 x 36 x 23 cm): an exact match. **Fits**, with 0 cm to spare.
- **British Airways** (56 x 45 x 25 cm, no cabin weight limit) and **Jet2** (56 x 45 x 25 cm, 10 kg): **fits**.
- **Air Canada** (55 x 40 x 23 cm): the longest side is 56 against 55, **1 cm too big**.
- **Delta** (56 x 35 x 23 cm, 114 cm total): the middle side is 36 against 35, **1 cm too big**, and 115 cm is **1 cm over** the total.
- **Emirates, Economy** (55 x 38 x 22 cm, 7 kg): 1 cm too long, 1 cm too deep, and **2.5 kg too heavy**.
- **Air India** (55 x 40 x 20 cm, 115 cm, 7 kg): the shortest side is 23 against 20, **3 cm too big**, and **2.5 kg too heavy**. The 115 cm total is exactly at the limit, so that part passes.

The bag fits four of the eight confirmed cabin limits. As an under-seat item it fails everywhere, by 11 to 16 cm.

## Checked with the tools

Every verdict above came from the tool's own `judge()` and `overBy()` with the `AIRLINES` table in `src/lib/everyday/luggage-size-checker.ts`, run in Node. The chart takes the same bag and, for each airline with confirmed cabin numbers, plots the worst side: how many centimetres the bag is over (above zero) or under (below zero) on its tightest pair of sides. Four airlines sit at exactly zero (the bag's 56 cm side matches their limit) and four are 1 to 3 cm over.

<!-- fig:cabin -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 600 270" role="img" aria-label="Air Canada +1 cm, WestJet 0 cm, American Airlines 0 cm, Delta Air Lines +1 cm, British Airways 0 cm, Jet2 0 cm, Air India +3 cm, Emirates +1 cm" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A 56 x 36 x 23 cm bag against eight cabin limits</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A 56 x 36 x 23 cm bag against eight cabin limits</text><line x1="58" x2="586" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">-2</text><line x1="58" x2="586" y1="192" y2="192" style="stroke:var(--line)"/><text x="52" y="196" text-anchor="end" style="fill:var(--muted)">-1</text><line x1="58" x2="586" y1="160" y2="160" style="stroke:var(--line)"/><text x="52" y="164" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="586" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="586" y1="96" y2="96" style="stroke:var(--line)"/><text x="52" y="100" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="586" y1="64" y2="64" style="stroke:var(--line)"/><text x="52" y="68" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="586" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">4</text><line x1="91" x2="91" y1="224" y2="228" style="stroke:var(--muted)"/><text x="91" y="241" text-anchor="middle" style="fill:var(--muted)">Air Can.</text><line x1="157" x2="157" y1="224" y2="228" style="stroke:var(--muted)"/><text x="157" y="241" text-anchor="middle" style="fill:var(--muted)">WestJet</text><line x1="223" x2="223" y1="224" y2="228" style="stroke:var(--muted)"/><text x="223" y="241" text-anchor="middle" style="fill:var(--muted)">American</text><line x1="289" x2="289" y1="224" y2="228" style="stroke:var(--muted)"/><text x="289" y="241" text-anchor="middle" style="fill:var(--muted)">Delta</text><line x1="355" x2="355" y1="224" y2="228" style="stroke:var(--muted)"/><text x="355" y="241" text-anchor="middle" style="fill:var(--muted)">BA</text><line x1="421" x2="421" y1="224" y2="228" style="stroke:var(--muted)"/><text x="421" y="241" text-anchor="middle" style="fill:var(--muted)">Jet2</text><line x1="487" x2="487" y1="224" y2="228" style="stroke:var(--muted)"/><text x="487" y="241" text-anchor="middle" style="fill:var(--muted)">Air India</text><line x1="553" x2="553" y1="224" y2="228" style="stroke:var(--muted)"/><text x="553" y="241" text-anchor="middle" style="fill:var(--muted)">Emirates</text><line x1="58" x2="586" y1="224" y2="224" style="stroke:var(--muted)"/><text x="322" y="262" text-anchor="middle" style="fill:var(--ink)">Airline (confirmed cabin size)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Worst side: cm over (+) or under (−)</text><line x1="58" x2="586" y1="160" y2="160" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="582" y="155" text-anchor="end" style="fill:var(--muted)">exact fit</text><circle cx="91" cy="128" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="157" cy="160" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="223" cy="160" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="289" cy="128" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="355" cy="160" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="421" cy="160" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="487" cy="64" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="553" cy="128" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="586" y="262" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>For each airline with a confirmed cabin box size (checked 2026-12-05), the largest amount by which one of the bag's sorted sides exceeds the matching limit; zero or below fits. Size only, weight left out. Worked out with the tool's own overBy() and AIRLINES table.</figcaption></figure>
<!-- /fig:cabin -->

The limits shown are only those stated on each airline's page on 2026-12-05. Eighteen airlines in the tool are "Not confirmed", and the chart leaves them out rather than guess.

## Where it is used

- **Buying a bag.** Check its listed size against the airlines you fly most.
- **Multi-airline trips.** A bag that fits the long-haul carrier may not fit a connecting flight.

## Common mistakes

- **Trusting the label.** A bag sold as "55 cm" often measures more with wheels and handles. Measure it yourself.

- **Forgetting the total.** Some airlines check length + width + height as well as the box. A bag inside the box can still be over the total.
- **Rounding inches.** 22 x 14 x 9 inches is 55.9 x 35.6 x 22.9 cm, slightly over a 55 cm limit.
- **Assuming the fare includes a cabin bag.** Some basic fares allow only a personal item. Check your booking.

## Questions people ask

**Do they really measure at the gate?** Often only when the flight is full. The gate's sizing frame is the final word.

**Is the checked bag limit the same on every route?** No. Weight allowances often depend on fare, route and status. The tool shows the standard limit from the page checked; check the official source for your ticket.

