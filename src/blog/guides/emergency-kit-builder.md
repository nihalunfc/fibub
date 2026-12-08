---
title: "How much water to store for an emergency, and what else a 72-hour kit needs"
seoTitle: "How much water to store for an emergency at home"
summary: "What Canada, the US and the UK say about water per person, why 72 hours, how to work out food and baby or pet extras, and the mistakes that leave a kit short."
tools: [emergency-kit-builder, pantry-tracker, generator-size-calculator, emergency-fund-calculator]
updated: 2026-12-08
sources:
  - "Government of Canada, Get Prepared: Emergency kits (canada.ca): at least 72 hours, about 4 litres of water per person per day, prescription medication for a couple of weeks, replace items at least once a year; checked 2026-12-08. Check the official source."
  - "Ready.gov (FEMA), Build a kit (ready.gov/kit): one gallon of water per person per day for several days, for drinking and sanitation; checked 2026-12-08. Check the official source."
  - "UK Government, Be Ready for emergencies (beready.campaign.gov.uk): bottled water for 3 days, 3 litres per person per day for drinking, more for cooking and washing; checked 2026-12-08. Check the official source."
  - "Water per pet (1 litre a day) and nappies per baby (8 a day) are fibub's editable estimates, not from the guidance."
---

Storms, floods, long power cuts and burst water mains all have one thing in common: help may take a few days to reach every street. Governments ask each household to be ready to look after itself for at least three days, and the biggest single item in that plan is water. This guide explains how much each country asks for, why, how to turn it into bottles for your own home, and what else belongs in the box. To get the amounts and a printable list for your household, use the [[emergency-kit-builder|emergency kit checklist]]. The [[pantry-tracker]] helps you keep the food in date, and if you are thinking about backup power, the [[generator-size-calculator]] sizes a generator.

## What it is

An emergency kit is a box or bag of supplies that lets everyone at home manage without running water, power or shops for a few days. The three governments we checked on 8 December 2026 agree on the idea and differ a little on the amounts:

- **Canada (Get Prepared)**: be ready for at least 72 hours, with about 4 litres of water per person per day.
- **United States (Ready.gov)**: one gallon (3.785 litres) per person per day for several days, for drinking and sanitation.
- **United Kingdom (Be Ready)**: bottled water for 3 days, 3 litres per person per day for drinking, and more for cooking and washing.

The difference is mostly what the water is for. The UK number covers drinking; the Canadian and US numbers also leave some for cooking and a quick wash. So the sum is simple:

water = people × litres per person per day × days

Food is counted the same way. The kit tool counts three meals a day for each adult and child, using food that keeps for a long time and needs no fridge or cooking. Babies need formula, bottles and nappies instead, and pets need their own food and water.

Beyond food and water, all three lists include a torch with spare batteries, a radio that works without mains power, a first aid kit, medicines, copies of important documents, some cash, and phone chargers. Ready.gov adds tools such as a whistle, dust masks and a wrench to turn off utilities; Canada and the UK ask you to keep your emergency plan and phone numbers on paper.

Always check the official source for your country, because advice is updated after big events.

## How to use it

1. Choose the guidance you follow. If you live somewhere else, pick the one closest to your local advice.
2. Count everyone who lives at home, with babies and pets separately.
3. Decide how many days to cover. Three is the minimum; a week is better in places that lose power for long spells.
4. Read the litres and meals, then turn them into bottles you can buy.
5. Pack the checklist item by item and tick each one.
6. Put a date on the box to check it again, and replace anything that has expired.

## A worked example

A family of two adults and two children in Ontario, Canada, planning for 3 days:

- Water: 4 people × 4 L × 3 days = 48 litres. That is 32 bottles of 1.5 L, or about 12.7 US gallons.
- Meals: 4 people × 3 days × 3 meals = 36 meals.

The same family following Ready.gov needs 4 × 3.785 × 3 = 45.4 litres; following the UK drinking figure, 4 × 3 × 3 = 36 litres. If they decide to cover a full week, the Canadian figure grows to 4 × 4 × 7 = 112 litres, which is about 75 bottles of 1.5 L: a good reason to add a few large refillable containers.

## Checked with the tools

These amounts came from `totals()` in `src/lib/everyday/emergency-kit-builder.ts`, which the tool page also uses, run in Node by the chart script. For 4 people it returned 48 L (Canada), 45.4 L (US) and 36 L (UK) for 3 days, and 112 L, 106 L and 84 L for 7 days. The tool's tests check the 36 L and 27 meals for a household of three.

The chart shows the 3-day water total for 1 to 6 people under each country's daily amount.

<!-- fig:water -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Litres for 3 days: Canada 4 L a day gives 12, 24, 36, 48, 60, 72; US one gallon a day gives 11.4, 22.7, 34.1, 45.4, 56.8, 68.1; UK 3 L a day gives 9, 18, 27, 36, 45, 54 for 1 to 6 people." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Water to store for 3 days (72 hours), by household size</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Water to store for 3 days (72 hours), by household size</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="155.6" x2="155.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="155.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="253.2" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="350.8" x2="350.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="350.8" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="448.4" x2="448.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="448.4" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">People in the household</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Litres</text><path d="M58 238.7L155.6 205.4L253.2 172.1L350.8 138.8L448.4 105.5L546 72.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 240.4L155.6 209L253.2 177.4L350.8 146L448.4 114.4L546 83" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 247L155.6 222.1L253.2 197.1L350.8 172.1L448.4 147.1L546 122.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Canada (Get Prepared)</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="251.2" y="40" style="fill:var(--muted)">United States (Ready.gov)</text><line x1="441.2" x2="453.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="457.2" y="40" style="fill:var(--muted)">United Kingdom (Be Ready, gov.uk)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Water totals from totals() in src/lib/everyday/emergency-kit-builder.ts with each government's daily amount (Canada 4 L, US 1 gallon = 3.785 L, UK 3 L for drinking) for 3 days, no pets.</figcaption></figure>
<!-- /fig:water -->

The lines spread out as households grow: for six people the gap between the UK drinking-only figure and the Canadian figure is 18 litres, or twelve 1.5 L bottles.

## Where it is used

- **Homes** in areas with storms, floods, wildfires, ice storms or earthquakes.
- **Workplaces and schools**, which keep larger kits for staff and pupils who cannot get home.
- **Cars and cabins**: a smaller kit with water, snacks and a blanket.

## Common mistakes

- **Counting only drinking water.** If you can, keep extra for cooking, washing and pets; the guidance numbers are a minimum.
- **Forgetting medicines.** Canada suggests enough prescription medicine for a couple of weeks. Ask your pharmacist how to keep a safe supply.
- **Letting it expire.** Food, water, batteries and medicines go out of date. Check the kit at least once a year; a reminder in your calendar helps.
- **Keeping original documents in the box.** Keep copies in a waterproof bag, and the originals somewhere safe.
- **Only one kit, in the wrong place.** Keep it where everyone can reach it quickly, and tell the whole household where it is.

## Questions people ask

**Can I use tap water I bottled myself?** Many agencies explain how to store tap water safely in clean food-grade containers and how often to replace it. Follow the official source for your country, since the advice differs.

**Why 72 hours?** It is roughly how long it can take for services and aid to reach everyone after a big event. It is a minimum, not a limit.

**Does the tool keep my household details?** Only if you tick the keep box, and then only in your browser. Nothing is sent anywhere.
