---
title: "How to split carpool and road trip costs fairly"
seoTitle: "How to split carpool and road trip costs fairly"
summary: "What a carpool really costs (fuel or charging, tolls, parking, wear) and how to split it equally or by distance so the rider who gets out first pays less."
tools: [carpool-cost-split, trip-splitter, fuel-cost, cost-per-mile]
updated: 2026-12-08
sources:
  - "Standard arithmetic, no outside rates: cost per km = litres per 100 km / 100 x price; cost per mile = price per gallon / miles per gallon (or price per kWh / miles per kWh). Fuel prices, tolls, parking and wear are whatever you type. If you use a mileage rate from a tax authority or motoring club for wear, check the official source."
---

Most arguments about carpool money come from a vague idea of what the trip costs. Once the cost is written down, a fair split is a short calculation. This guide explains the costs and the two common ways to share them. To run your own trip, use the [[carpool-cost-split]] tool. [[trip-splitter]] handles shared spending on a whole holiday, [[fuel-cost]] gives the cost of one drive and [[cost-per-mile]] gives a car's full running cost.

## What it is

A drive has two kinds of cost. **Distance costs** grow with every kilometre: fuel or charging, and optionally wear on tyres, brakes and servicing. **Fixed costs** belong to the trip itself: tolls and parking.

Fuel or charging per kilometre comes from the car:

- Litres per 100 km: cost per km = litres / 100 x price per litre.
- Miles per gallon: cost per mile = price per gallon / mpg.
- Electric: kWh per 100 km / 100 x price per kWh, or price per kWh / miles per kWh.

There are two usual ways to split the total. **Equally:** everyone who pays pays the same share. It is simple and works when all riders travel the whole way. **By distance:** each stretch of road is shared by the people in the car on that stretch, so a rider who leaves early pays less. Tolls and parking are best shared equally, since a parking space costs the same however far you came.

Whether the driver pays is a choice. Often the driver pays the same share, since they are in the car too. If the driver would drive anyway and riders just chip in, the riders cover the cost and the driver pays nothing.

## How to use it

1. Type the trip distance, the car's efficiency and the fuel or charging price.
2. Add tolls and parking for the trip.
3. Add a wear cost per kilometre if you want to count it.
4. List the riders and, for a by-distance split, how far each goes.
5. Read the share per trip, week and month and agree it before the first ride.

## A worked example

A 30 km trip at 7 litres per 100 km and 1.80 a litre costs 30 x 0.07 x 1.80 = **3.78** for fuel. With 3 of tolls and 5 of parking the total is **11.78**. Split equally three ways (the driver and two riders) it is **3.93** each. If one rider gets out after 10 km, the first 10 km (1.26) is shared three ways and the last 20 km (2.52) two ways. With the 8 of tolls and parking shared equally, the driver and the full-trip rider pay **4.35** and the early rider pays **3.09**. Over 10 trips a week the driver pays 43.47 a week, about 188.36 a month.

## Checked with the tools

The numbers above come from the tool's own code (`src/lib/everyday/carpool-cost-split.ts`): `energyPerUnit()` gave 0.126 per km and `splitCost()` gave 3.93, 4.35 and 3.09, adding up to 11.78. The chart runs `splitCost()` for the third person's distance from 0 to 30 km.

<!-- fig:share -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The third rider pays 2.67 with no distance (just a third of tolls and parking) rising to the equal share of 3.93 at 30 km. At 10 km the rider pays 3.09 and the driver 4.35." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What the third person pays (30 km trip)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What the third person pays (30 km trip)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">How far the third person rides (km)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of the trip</text><path d="M58 173.2L139.3 165.4L220.7 157.7L302 149.9L383.3 142.1L464.7 134.4L546 126.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 103.3L139.3 107.4L220.7 111.1L302 115.1L383.3 118.8L464.7 122.9L546 126.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 126.6L546 126.6" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Rider B, by distance</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="244" y="40" style="fill:var(--muted)">Driver, by distance</text><line x1="390.8" x2="402.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="406.8" y="40" style="fill:var(--muted)">Equal split (each)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>splitCost() in src/lib/everyday/carpool-cost-split.ts for a 30 km trip, 7 L/100 km at 1.80, tolls 3 and parking 5 (total 11.78) with the driver and one rider on the whole trip. As the third person rides further, their share rises to the equal split of 3.93 and the others pay less.</figcaption></figure>
<!-- /fig:share -->

At 0 km the third person pays only a third of the tolls and parking (2.67). By 30 km they pay exactly the equal split of 3.93, and the line is straight in between because the distance cost grows evenly.

## Where it is used

- **Daily commutes.** Weekly and monthly shares make a regular arrangement easy to agree.
- **Weekend trips.** Friends sharing fuel and a motorway toll.
- **School runs.** Parents taking turns can see who has paid what.
- **Electric cars.** The same split works with the price per kWh at home or at a charger.

## Common mistakes

- **Forgetting tolls and parking.** These can be larger than the fuel on a short city trip.
- **Using the wrong fuel unit.** Litres per 100 km and miles per gallon go in opposite directions: more litres is worse, more miles per gallon is better.
- **Splitting by head when distances differ.** Someone who rides a third of the way pays a full third, which feels unfair.
- **Not agreeing in advance.** Fix the method before you start.
- **Ignoring wear.** Fuel alone understates the real cost of driving, but any wear rate is a choice; keep it the same for everyone.

## Questions people ask

**Can a driver make a profit?** In some places, charging more than the cost of the trip can change the legal and tax position of a lift share; check the official source for your country.

**Should I include the car's depreciation or insurance?** That is the fixed cost of owning a car, which riders did not cause. Most carpools leave it out.

**What about a stop that adds distance?** Add the extra distance to the trip, or list that rider with the distance they use.
