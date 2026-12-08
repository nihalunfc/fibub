---
title: "How long does a cooking gas cylinder last, and what decides it?"
seoTitle: "How long does an LPG cylinder last? What decides it"
summary: "What sets how many days a cooking gas cylinder lasts, how to work out your own use, when to book a refill, and what each meal really costs in gas."
tools: [gas-cylinder-tracker, meal-planner, budget-calculator, propane-tank-calculator]
updated: 2026-12-08
sources:
  - "Energy in LPG of about 46 MJ per kg (12.8 kWh) and a 1.75 kW average burner are rounded estimates by fibub, not from an opened source. Check the official source, such as your stove's manual or gas supplier."
  - "Cylinder sizes (14.2 kg, 19 kg, 5 kg, 20 lb = 9.07 kg) are common sizes, not re-opened on 2026-12-08; check your cylinder's label."
  - "Dates, days and costs are standard arithmetic."
---

"How long will this cylinder last?" is a question many kitchens ask every month, usually just after the flame starts to sputter. The answer depends on a few things you can measure, and once you know your own number you can book the refill on time and see what cooking gas really costs. To do the sums with your own cylinder, use the [[gas-cylinder-tracker]]; plan the cooking itself with the [[meal-planner]]; and put the monthly cost into your [[budget-calculator]].

## What it is

A cylinder holds a fixed weight of liquefied gas (LPG, a mix of propane and butane). A 14.2 kg home cylinder holds 14.2 kg of gas; the steel itself weighs more and is stamped on the collar. How long it lasts is simply:

days = gas in the cylinder (kg) ÷ gas used a day (kg)

The hard part is the second number. There are two ways to find it.

**From your history.** If the last cylinder lasted 35 days, you used 14.2 ÷ 35 = 0.406 kg a day. This already includes how your family cooks, your stove, the season and the pressure cooker. It is the most accurate way.

**From your cooking time.** A burner turns gas into heat. A kilogram of LPG holds about 46 MJ, which is 12.8 kWh. A burner running at 1.75 kW for an hour uses 1.75 ÷ 12.8 = 0.137 kg. So:

gas a day = burner minutes ÷ 60 × burner power (kW) ÷ 12.8

Both the 12.8 and the 1.75 are rounded estimates, and burners spend much of their time below full flame, so this way tends to overstate use.

The cost follows from the days: cost a day = refill price ÷ days, and cost a meal = cost a day ÷ meals cooked.

## How to use it

1. Read the gas weight on your cylinder's label and pick it, or type it.
2. Pick the day you connected it and type your refill price.
3. Type how many days the last one lasted. If you have no history, switch to cooking time and estimate your burner minutes a day.
4. Set how many days early you want to book, allowing for delivery time.
5. Read the run-out date and booking date, and save the booking day to your calendar.

## A worked example

A household connects a 14.2 kg cylinder on 10 December 2026. The last one lasted 42 days, a refill costs 900, they cook 2 meals a day, and delivery takes up to 5 days.

- Use: 14.2 ÷ 42 = 0.338 kg a day.
- Runs out: 10 December + 42 days = 21 January 2027.
- Book by: 42 − 5 = 37 days after connecting, 16 January 2027.
- Cost: 900 ÷ 42 = 21.43 a day, 21.43 × 30.44 = 652.29 a month, 21.43 ÷ 2 = 10.71 a meal.
- Refills a year: 365 ÷ 42 = 8.7.

## Checked with the tools

The example above was run through `calc()` in `src/lib/everyday/gas-cylinder-tracker.ts` in Node, which gave 0.338 kg a day, a run-out date of 2027-01-21, a booking date of 2027-01-16, 21.43 a day, 652.29 a month, 10.71 a meal and 8.69 refills a year. The tool's own test checks the page example (35 days, 5 January 2027).

The chart asks the same `calc()` in cooking-time mode how many days a cylinder lasts for 30 to 240 burner minutes a day. Doubling the cooking time halves the days, so the curve drops steeply at first.

<!-- fig:days -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Days fall steeply as cooking time grows. At 1.75 kW, a 14.2 kg cylinder lasts about 208 days at 30 minutes a day, 69 days at 90 minutes and 35 days at 180 minutes; a 5 kg cylinder about a third as long." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days a cylinder lasts, by burner time a day</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days a cylinder lasts, by burner time a day</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="221.5" y2="221.5" style="stroke:var(--line)"/><text x="52" y="225.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--line)"/><text x="52" y="175.1" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="120.6" y2="120.6" style="stroke:var(--line)"/><text x="52" y="124.6" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="70.2" y2="70.2" style="stroke:var(--line)"/><text x="52" y="74.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="267.1" x2="267.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="267.1" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">210</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">240</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Burner minutes a day (all burners)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days</text><path d="M58 62.4L92.9 132.2L127.7 167.2L162.6 188.1L197.4 202.2L232.3 212.1L267.1 219.6L302 225.4L336.9 230.1L371.7 233.9L406.6 237.1L441.4 239.7L476.3 242L511.1 244L546 245.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 198.2L92.9 222.8L127.7 235.1L162.6 242.4L197.4 247.4L232.3 250.9L267.1 253.5L302 255.6L336.9 257.3L371.7 258.6L406.6 259.7L441.4 260.6L476.3 261.5L511.1 262.1L546 262.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">14.2 kg</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">5 kg</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Days from calc() in src/lib/everyday/gas-cylinder-tracker.ts in "My cooking time" mode with its estimates (1.75 kW burner, 12.8 kWh per kg). Real burners rarely run at full flame, so real cylinders often last longer.</figcaption></figure>
<!-- /fig:days -->

## Where it is used

- **Home kitchens**: booking the refill before it runs out, not after.
- **Budgeting**: turning a refill price into a daily and monthly cost.
- **Small food stalls and tiffin services**: pricing a meal with the gas in it.
- **Camping and barbecues**: judging how many cooks a small cylinder gives.
- **Comparing fuels**: setting the gas cost a meal beside an induction cooktop's electricity cost.

## Common mistakes

- **Counting the steel.** The weight that matters is the gas, not the full cylinder.
- **Using winter days in summer.** Cold water and more hot food use more gas, so update the days each season.
- **Booking on the run-out day.** Leave room for delivery and holidays.
- **Trusting the cooking-time estimate over your history.** Real use is the better guide.

## Questions people ask

**How can I tell how much gas is left?** Weigh the cylinder on a bathroom or luggage scale and subtract the empty weight stamped on it.

**Does a pressure cooker save gas?** Usually yes, because it cooks faster, which means fewer burner minutes.

**Why does a flame turn yellow?** A yellow, sooty flame often means poor air mixing; ask a qualified technician to check the burner rather than adjusting it yourself.
