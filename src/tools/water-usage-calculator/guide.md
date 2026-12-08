---
name: Water usage
num: 4283
shelf: everyday
code: T1983
section: building
title: "Water usage calculator: how much water does my household use?"
summary: "Add up household water per day, month and year from showers, baths, toilets, taps, laundry, dishwasher and garden, compare with the EPA average, see the bill."
status: live
ads: false
order: 4283
icon: wave
works: offline
updated: 2026-12-08
related: [water-heater-size-calculator, rainwater-harvesting, water-softener-size, electricity-cost, shower-cost-calculator]
sources:
  - "Average: US EPA WaterSense, How We Use Water (epa.gov/watersense/how-we-use-water, opened and checked 2026-12-08): the average American family uses more than 300 gallons a day at home, about 70 percent indoors. The page did not give per-person or per-fixture figures. Check the official source."
  - "The per-use defaults (showerhead 2.1 gallons a minute, toilet 1.6 gallons a flush, tap 1.5 gallons a minute, 25 gallons a laundry load, 6 gallons a dishwasher load, 0.623 gallons per sq ft per inch of garden water) are typical values chosen by fibub, not re-opened from an official page; they are editable and your own meter and fixtures are better. US federal fixture maximums and WaterSense labels (for example 2.0 gpm showerheads, 1.28 gpf toilets) were NOT re-checked."
flow:
  - { icon: pencil, label: "Home" }
  - { icon: wave, label: "Uses" }
  - { icon: coin, label: "Bill" }
---

## What it does

Water usage adds up what a household uses each day from the things people actually do: showers (people, minutes and flow), baths, toilet flushes, taps, laundry, the dishwasher and the garden. You get litres or gallons per day, per person, per 30 day month and per year, a bar for each use so you can see where the water goes, and a comparison with the US EPA's average family figure of 300 gallons a day. Add a water price and it shows the bill too.

Every number is a box you can change, so use your own fixtures if you know them. If you are thinking about collecting or storing water, [[rainwater-harvesting]] shows what a roof gives, [[water-heater-size-calculator]] sizes the tank behind the showers, and [[water-softener-size]] helps if the water is hard.

## How to use it

1. Choose gallons or litres and type how many people live in the home.
2. Set showers a day, minutes and flow, then baths, flushes and the water per flush.
3. Open "Taps, laundry, dishwasher, garden and cost" to add the rest and your price.
4. Read the total, the bars, the comparison and the tip about shorter showers.

## What each setting does

- **Shower minutes and flow**: litres or gallons per shower = minutes x flow. Showers are often the biggest line.
- **Per flush**: older toilets use around 6 litres or more a flush; newer ones use less.
- **Tap minutes and flow**: washing hands, brushing teeth, rinsing and cooking.
- **Loads per week**: laundry and dishwasher loads are spread across seven days.
- **Garden**: area times watering depth. One inch on one square foot is about 0.623 gallons.
- **Price**: used for the monthly and yearly cost. Use the rate on your water and sewer bill.

## Worked example

A home of four with one 8 minute shower each a day at 2.1 gallons a minute uses 67 gallons on showers. Five flushes each at 1.6 gallons adds 32, taps at 5 minutes each add 30, five laundry loads of 25 gallons a week add 18, five dishwasher loads of 6 gallons add 4, and 4 gallons each of other use adds 16. The total is about 167 gallons a day, 42 per person, 61,000 gallons a year, which is 56% of the EPA's family figure. Cutting each shower by 2 minutes saves about 17 gallons a day.

## FAQs

**Why is my bill higher than the estimate?** Leaks, outdoor use and guests are not in the totals unless you add them. The EPA's 300 gallons includes them.

**What is a lot per person?** There is no single limit; compare month to month on your own meter.

**Which use should I cut first?** Look at the longest bar. For many homes that is showers or the garden.

**Does it work in litres?** Yes: switch the units and the boxes reset to metric values.
