---
title: "How taxi and ride fares are worked out, from base fare to surge"
seoTitle: "How taxi and ride fares are worked out"
summary: "The parts of a taxi or ride-app fare (base, distance, time, minimum, surge, fees, tip), how they add up, and why the cheapest option changes with trip length."
tools: [taxi-fare-calculator, tip-calculator, bill-splitter, commute-cost]
updated: 2026-12-08
sources:
  - "Fare = base + distance x rate + minutes x rate, raised to the minimum fare, times the surge, plus booking fee, tolls and extras, plus tip: standard arithmetic. The rates in this guide are made-up examples, not any company's prices. Check your city's official taxi rate card or the app's fare breakdown."
---

A taxi fare looks like one number on the meter, but it is built from half a dozen parts, and each part matters more on some trips than others. Once you see them, you can tell in advance whether the taxi at the rank or the app on your phone will be cheaper. The [[taxi-fare-calculator]] adds the parts up from rates you type in. The [[tip-calculator]] handles the tip on its own, the [[bill-splitter]] shares the cost after a night out, and [[commute-cost]] compares a daily ride with driving or the bus.

## What it is

Almost every metered taxi and ride app builds a fare from the same blocks:

- **Base fare** (flag fall): charged as the trip starts.
- **Distance charge**: a rate per km or per mile.
- **Time charge**: a rate per minute. Some taxi meters only count time when the car is slow or stopped; apps often charge every minute.
- **Minimum fare**: if the first three add up to less, you pay the minimum.
- **Surge or night multiplier**: at busy times, late at night or on holidays the fare is multiplied, for example by 1.5.
- **Fees**: booking or service fees, airport fees, tolls and luggage are usually added once, after the multiplier.
- **Tip**: a percentage on top, where it is the custom.

Written out, the estimate is: (the larger of base + distance × rate + minutes × rate, and the minimum) × surge + fees + extras, then the tip on that total.

The order matters. A booking fee added after a surge is not multiplied; a minimum fare means a very short trip costs the same as a slightly longer one. And because a taxi often has a higher distance rate but no booking fee, while an app has a booking fee and a minimum, the cheaper option can flip as the trip gets longer.

## How to use it

1. Look up the trip in a map app: the distance and the expected minutes.
2. Find the rates: the rate card on the taxi door or your city's taxi page, and the fare breakdown on a recent app receipt.
3. Type each option's base, per km or mile, per minute, fees, minimum, surge and tip.
4. Add the number of people sharing.
5. Read the cheapest option and how far the trip must be before another option wins.

## A worked example

Three friends ride 8 miles, about 20 minutes. These example rates are made up for the guide.

- **Taxi**: base 4.00, 2.60 a mile, 0.35 a minute, no fee, 15% tip. 4.00 + 8 × 2.60 + 20 × 0.35 = 31.80; the tip is 4.77, so 36.57, or 12.19 each.
- **App at a busy time**: base 2.50, 1.60 a mile, 0.40 a minute, a 10.00 minimum, 1.3 surge, 3.00 booking fee, 10% tip. 2.50 + 12.80 + 8.00 = 23.30, times 1.3 is 30.29, plus 3.00 is 33.29, plus a 3.33 tip is 36.62, or 12.21 each.

The two are within 5 cents. At the same speed, they cost the same at about 8.5 miles; on longer trips the app's lower distance rate wins, on shorter ones the taxi does.

## Checked with the tools

The example was run through the tool's code, `src/lib/everyday/taxi-fare-calculator.ts`, in Node: `fare()` gave 31.80 before tip and 36.57 in all for the taxi, and 30.29 after surge and 36.62 in all for the app, with 12.19 and 12.21 per person; `breakEven()` gave 8.5 miles.

The chart uses the tool's own three example options and asks `fare()` for every trip length from 1 to 30 km, at the same speed as its 12 km, 25 minute trip.

<!-- fig:distance -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With the tool example rates, the taxi costs less than the app on trips under about 3 km because of the app minimum fare and booking fee; beyond that the app is cheaper. The app at a 1.5 surge costs the most at every length." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Fare by trip length (tool example rates)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Fare by trip length (tool example rates)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="125.3" x2="125.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="125.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="209.4" x2="209.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="209.4" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="293.6" x2="293.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="293.6" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="377.7" x2="377.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="377.7" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="461.9" x2="461.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="461.9" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Trip (km)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total fare</text><path d="M58 258L74.8 252.6L91.7 247.2L108.5 241.8L125.3 236.4L142.1 231L159 225.6L175.8 220.1L192.6 214.7L209.4 209.3L226.3 203.9L243.1 198.5L259.9 193.1L276.8 187.7L293.6 182.3L310.4 176.9L327.2 171.4L344.1 166L360.9 160.6L377.7 155.2L394.6 149.8L411.4 144.4L428.2 139L445 133.5L461.9 128.1L478.7 122.7L495.5 117.3L512.3 111.9L529.2 106.5L546 101.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 248.7L74.8 248.7L91.7 248.7L108.5 245.8L125.3 241.7L142.1 237.7L159 233.7L175.8 229.6L192.6 225.6L209.4 221.5L226.3 217.5L243.1 213.4L259.9 209.3L276.8 205.3L293.6 201.2L310.4 197.2L327.2 193.1L344.1 189.1L360.9 185L377.7 181L394.6 176.9L411.4 172.9L428.2 168.8L445 164.8L461.9 160.7L478.7 156.7L495.5 152.6L512.3 148.6L529.2 144.5L546 140.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 239.8L74.8 239.8L91.7 239.8L108.5 235.5L125.3 229.4L142.1 223.3L159 217.3L175.8 211.2L192.6 205.1L209.4 199L226.3 192.9L243.1 186.9L259.9 180.8L276.8 174.7L293.6 168.6L310.4 162.6L327.2 156.5L344.1 150.4L360.9 144.3L377.7 138.2L394.6 132.2L411.4 126.1L428.2 120L445 113.9L461.9 107.9L478.7 101.8L495.5 95.7L512.3 89.6L529.2 83.5L546 77.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Taxi</text><line x1="112.8" x2="124.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="128.8" y="40" style="fill:var(--muted)">App</text><line x1="160.4" x2="172.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="176.4" y="40" style="fill:var(--muted)">App, 1.5 surge</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>fare() from src/lib/everyday/taxi-fare-calculator.ts with the tool's three made-up example options, at 25 minutes per 12 km. These are not any company's rates; put in your city's.</figcaption></figure>
<!-- /fig:distance -->

The app's minimum fare makes it a flat line for the first few kilometres, so the taxi is cheaper for short hops. Past about 3 km the app's lower rates take over, and the surge line shows how a 1.5 multiplier turns the cheapest option into the dearest.

## Where it is used

- **Travel**: estimate an airport transfer before you land, from the official rate card.
- **Groups**: see what each person owes before the ride, not after.
- **Work expenses**: a quick estimate to put on a claim or a trip budget.
- **Drivers**: the same blocks show what a fare earns before costs; the [[rideshare-earnings]] tool takes it from there.

## Common mistakes

- **Using distance only.** In traffic the time charge can be a third of the fare.
- **Forgetting the minimum.** Short trips often pay the minimum, not the meter.
- **Multiplying fees by the surge.** Most booking fees and tolls are added after it.
- **Comparing with an old receipt.** Rates and fees change; check the current rate card.

## Questions people ask

**Why is the app's price different from my estimate?** Apps quote up front from their own traffic forecast and may add fees not on the receipt summary.

**Is a night rate the same as a surge?** Many cities set a fixed night or holiday rate for taxis; enter it as a multiplier or as higher rates.

**Should the tip be on the fees too?** Customs differ. The tool tips on the whole fare; lower the percentage if you tip on the meter only.
