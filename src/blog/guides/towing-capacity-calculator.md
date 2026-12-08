---
title: "Tow rating, tongue weight, payload and GCWR: what the numbers mean"
seoTitle: "Tow rating, tongue weight, payload and GCWR explained"
summary: "What each towing number in your owner manual means, why payload often runs out before the tow rating, and how to read the weights without guessing."
tools: [towing-capacity-calculator, fuel-cost, car-affordability]
updated: 2026-12-08
sources:
  - "Numbers come from the vehicle owner manual and door-jamb sticker; no database is used. Check the official source for your vehicle and region."
  - "The 10 to 15% tongue weight guideline for bumper-pull trailers is a common rule of thumb, not re-opened 2026-12-08; check the official source. The maths is standard addition and percentage."
---

Towing is where a few numbers decide whether a setup stays within what the maker designed. They are easy to mix up, and the biggest limit is often not the one on the brochure. This article explains each number. To run your own check, use the [[towing-capacity-calculator]]; [[fuel-cost]] helps price the trip, and [[car-affordability]] helps if you are choosing a vehicle with towing in mind.

## What it is

- **Tow rating (maximum trailer weight).** The most the maker says the vehicle can pull, with the right equipment.
- **Curb weight.** The vehicle with fluids and fuel, but no people or cargo.
- **Payload.** How much weight the vehicle may carry. It is on the door-jamb sticker. Passengers, cargo, the hitch and tongue weight all count.
- **Tongue weight.** The downward push of the trailer on the hitch. For a bumper-pull trailer it is usually 10 to 15% of the trailer's weight; too little can cause sway.
- **GCWR (gross combined weight rating).** The most the vehicle and trailer together may weigh, loaded.

Three checks follow: trailer weight against the tow rating; people + cargo + tongue weight against payload; vehicle + people + cargo + trailer against the GCWR. The tongue weight is part of the trailer's weight, so in the combined total it is not added twice. The tool compares only the numbers you enter, so the right words are "within the ratings you entered", never "safe".

## How to use it

1. Find the four vehicle numbers in your manual and on the door sticker, for your exact trim and axle ratio.
2. Weigh the loaded trailer if you can; do not use the empty weight.
3. Enter a tongue weight percent, the people in the vehicle and any cargo or hitch gear.
4. Read the three lines and the heaviest trailer allowed.
5. Change one number at a time to see which limit moves.

## A worked example

Tow rating 7,500 lb, GCWR 12,500 lb, curb weight 5,000 lb, payload 1,500 lb. A 5,000 lb trailer at 12% has a 600 lb tongue. With 350 lb of people and 100 lb of cargo, 1,050 lb of payload is used and 450 lb remains. The combined weight is 5,000 + 450 + 5,000 = 10,450 lb, 2,050 lb below the GCWR. The tow rating leaves 2,500 lb to spare. The heaviest trailer these numbers allow is 7,050 lb, set by the GCWR. A 7,400 lb trailer would take the combined weight to 12,850 lb, 350 lb over.

## Checked with the tools

The numbers above come from `tow()` in `src/lib/everyday/towing-capacity-calculator.ts`, the code the page uses. The chart shows the heaviest trailer as extra weight is added in the vehicle, for two payload ratings.

<!-- fig:load -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With 1,500 lb payload the heaviest trailer falls from 7050 lb to 2083.3 lb as 800 lb is added; with 1,000 lb payload it falls from 4583.3 to 0." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Heaviest trailer as you load the vehicle</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Heaviest trailer as you load the vehicle</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">8e+3</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Extra weight in the vehicle (lb)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Heaviest trailer (lb)</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="57.6" text-anchor="end" style="fill:var(--muted)">tow rating 7,500</text><path d="M58 74L119 76.5L180 79L241 94.2L302 115.2L363 136.3L424 157.3L485 178.4L546 199.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 136.3L119 157.3L180 178.4L241 199.4L302 220.4L363 241.5L424 252L485 252L546 252" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Payload rating 1,500 lb</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="265.6" y="40" style="fill:var(--muted)">Payload rating 1,000 lb</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From tow() in the towing calculator: tow rating 7,500 lb, GCWR 12,500 lb, curb weight 5,000 lb, 12% tongue weight. The line is the lowest of the three limits (tow rating, GCWR, payload). Every pound of people and cargo lowers the heaviest trailer by 1 lb under the GCWR, and by more than 8 lb once payload is the limit.</figcaption></figure>
<!-- /fig:load -->

With a low payload rating, the payload limit takes over and the line drops steeply: each pound of cargo costs about 8 lb of trailer at 12% tongue weight.

## Where it is used

- **Caravans and campers.** Tongue weight and payload decide how many people can ride.
- **Boats and horse trailers.** The loaded weight is far above the empty one.
- **Work trailers.** Tool and materials load changes week to week.
- **Renting a truck.** The same ratings are on the rental's sticker.

## Common mistakes

- **Using the empty trailer weight.** Add water, gear, fuel and supplies.
- **Forgetting payload.** Passengers and the hitch use it before the trailer does.
- **Using a rating for another trim.** Axle ratio, engine and options change the numbers.
- **Assuming the tow rating means safe.** Brakes, tyres, hitch class and speed all matter; check the official source.
- **Ignoring local rules.** Trailer brakes and licence categories vary by region.

## Questions people ask

**Which limit is the real one?** Whichever you reach first. The tool shows all three and names the lowest.

**Does the tongue weight count twice?** No. It is part of the trailer weight for the combined total, and part of the payload.

**Can I trust the sticker over the brochure?** Yes; the sticker is for your actual vehicle.
