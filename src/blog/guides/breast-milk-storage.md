---
title: "Pumped milk safety: how long it lasts on the counter, in the fridge and frozen"
seoTitle: "How long does pumped breast milk last? Counter to freezer"
summary: "How long expressed breast milk stays good at room temperature, in a cooler, the fridge and the freezer, why thawed milk has a shorter clock, and labelling."
tools: [breast-milk-storage, baby-feeding-log, formula-amount-calculator, baby-nap-schedule]
updated: 2026-12-08
sources:
  - "CDC, Breast Milk Storage and Preparation (cdc.gov/breastfeeding/breast-milk-preparation-and-storage/handling-breastmilk.html), opened 2026-12-08: 4 hours at room temperature (77°F / 25°C or colder), up to 24 hours in an insulated cooler with frozen ice packs, up to 4 days in the fridge, about 6 months best and up to 12 months acceptable in the freezer; thawed milk 24 hours in the fridge from when fully thawed, 2 hours at room temperature or once warmed or after a feed starts; never refreeze. For healthy full-term babies: check the official source and ask your health professional."
---

Anyone who pumps soon learns the mental load: which bag is oldest, how long has that bottle been in the bag, can the thawed milk go back in the fridge? This guide explains the storage times health agencies publish and the reasoning behind them. It is general information, not medical advice, and it is for healthy full-term babies. To get exact use-by times from the moment you pumped, use the [[breast-milk-storage]] tool; to see how much your baby really takes, keep the [[baby-feeding-log]]; and if you also give formula, the [[formula-amount-calculator]] helps with the amounts.

## What it is

Freshly expressed milk carries live cells and protective proteins, and also whatever bacteria get in during pumping and handling. Storage rules are about keeping those bacteria from multiplying while keeping as much of the goodness as possible. The US Centers for Disease Control and Prevention (CDC) gives a clock for each place:

- **Room temperature (77°F / 25°C or colder):** up to 4 hours.
- **Insulated cooler with frozen ice packs:** up to 24 hours.
- **Fridge:** up to 4 days.
- **Freezer:** about 6 months is best, and up to 12 months is acceptable.

Thawed milk gets a much shorter clock, because freezing and thawing break down some of milk's natural defences and the bacteria that arrived with the milk start from the same point again. The CDC says to use it within 24 hours in the fridge, counted from when it is completely thawed, and within 2 hours once it has been brought to room temperature or warmed. Leftovers after a feed should be used within 2 hours of the feed starting, then discarded. Never refreeze milk after it has thawed.

## How to use it

1. Pump into clean containers and write the date and time on each one.
2. Decide the place before you walk away: counter for the next feed, fridge for the next few days, freezer for the rest.
3. Enter the pumping time in the tool to see every use-by time at once, and copy or print it.
4. Freeze in small amounts of 2 to 4 ounces so you only thaw what a feed needs.
5. Use the oldest milk first.

## A worked example

You pump at 8:00 am on Tuesday. The counter limit is noon the same day. In a cooler bag it is good until 8:00 am Wednesday, and in the fridge until 8:00 am Saturday. In the freezer it is best used by early June (183 days) and acceptable until a year later. Say you move a bag to the fridge on Friday night to thaw and it is completely thawed at 11:30 pm; the thawed clock gives you until 11:30 pm Saturday. If you warm a bottle at 6:00 am and the baby starts feeding at 6:10, whatever is left must be used by 8:10 am.

## Checked with the tools

The use-by times above were run through the storage tool's own code (`src/lib/everyday/breast-milk-storage.ts`) in Node for a pump time of 8:00 am on 8 December 2026: `lines()` gave noon, 8:00 am the next day, 12 December, 9 June 2027 and 8 December 2027. The chart asks the same list for the hours left in each place as the milk ages.

<!-- fig:left -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Hours left fall by one each hour: room temperature starts at 4 and ends at 0 after 4 hours, the cooler starts at 24 and the fridge at 96." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Hours left for freshly pumped milk</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Hours left for freshly pumped milk</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Hours since pumped</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours left</text><path d="M58 243.9L62.9 245.9L67.8 248L72.6 250L77.5 252L82.4 252L87.3 252L92.2 252L97 252L101.9 252L106.8 252L111.7 252L116.6 252L121.4 252L126.3 252L131.2 252L136.1 252L141 252L145.8 252L150.7 252L155.6 252L160.5 252L165.4 252L170.2 252L175.1 252L180 252L184.9 252L189.8 252L194.6 252L199.5 252L204.4 252L209.3 252L214.2 252L219 252L223.9 252L228.8 252L233.7 252L238.6 252L243.4 252L248.3 252L253.2 252L258.1 252L263 252L267.8 252L272.7 252L277.6 252L282.5 252L287.4 252L292.2 252L297.1 252L302 252L306.9 252L311.8 252L316.6 252L321.5 252L326.4 252L331.3 252L336.2 252L341 252L345.9 252L350.8 252L355.7 252L360.6 252L365.4 252L370.3 252L375.2 252L380.1 252L385 252L389.8 252L394.7 252L399.6 252L404.5 252L409.4 252L414.2 252L419.1 252L424 252L428.9 252L433.8 252L438.6 252L443.5 252L448.4 252L453.3 252L458.2 252L463 252L467.9 252L472.8 252L477.7 252L482.6 252L487.4 252L492.3 252L497.2 252L502.1 252L507 252L511.8 252L516.7 252L521.6 252L526.5 252L531.4 252L536.2 252L541.1 252L546 252" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 203.5L62.9 205.5L67.8 207.6L72.6 209.6L77.5 211.6L82.4 213.6L87.3 215.6L92.2 217.7L97 219.7L101.9 221.7L106.8 223.7L111.7 225.7L116.6 227.8L121.4 229.8L126.3 231.8L131.2 233.8L136.1 235.8L141 237.9L145.8 239.9L150.7 241.9L155.6 243.9L160.5 245.9L165.4 248L170.2 250L175.1 252L180 252L184.9 252L189.8 252L194.6 252L199.5 252L204.4 252L209.3 252L214.2 252L219 252L223.9 252L228.8 252L233.7 252L238.6 252L243.4 252L248.3 252L253.2 252L258.1 252L263 252L267.8 252L272.7 252L277.6 252L282.5 252L287.4 252L292.2 252L297.1 252L302 252L306.9 252L311.8 252L316.6 252L321.5 252L326.4 252L331.3 252L336.2 252L341 252L345.9 252L350.8 252L355.7 252L360.6 252L365.4 252L370.3 252L375.2 252L380.1 252L385 252L389.8 252L394.7 252L399.6 252L404.5 252L409.4 252L414.2 252L419.1 252L424 252L428.9 252L433.8 252L438.6 252L443.5 252L448.4 252L453.3 252L458.2 252L463 252L467.9 252L472.8 252L477.7 252L482.6 252L487.4 252L492.3 252L497.2 252L502.1 252L507 252L511.8 252L516.7 252L521.6 252L526.5 252L531.4 252L536.2 252L541.1 252L546 252" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 58.1L62.9 60.1L67.8 62.1L72.6 64.1L77.5 66.2L82.4 68.2L87.3 70.2L92.2 72.2L97 74.2L101.9 76.3L106.8 78.3L111.7 80.3L116.6 82.3L121.4 84.3L126.3 86.4L131.2 88.4L136.1 90.4L141 92.4L145.8 94.4L150.7 96.5L155.6 98.5L160.5 100.5L165.4 102.5L170.2 104.5L175.1 106.6L180 108.6L184.9 110.6L189.8 112.6L194.6 114.6L199.5 116.7L204.4 118.7L209.3 120.7L214.2 122.7L219 124.7L223.9 126.8L228.8 128.8L233.7 130.8L238.6 132.8L243.4 134.8L248.3 136.9L253.2 138.9L258.1 140.9L263 142.9L267.8 144.9L272.7 147L277.6 149L282.5 151L287.4 153L292.2 155L297.1 157.1L302 159.1L306.9 161.1L311.8 163.1L316.6 165.1L321.5 167.2L326.4 169.2L331.3 171.2L336.2 173.2L341 175.2L345.9 177.3L350.8 179.3L355.7 181.3L360.6 183.3L365.4 185.3L370.3 187.4L375.2 189.4L380.1 191.4L385 193.4L389.8 195.4L394.7 197.5L399.6 199.5L404.5 201.5L409.4 203.5L414.2 205.5L419.1 207.6L424 209.6L428.9 211.6L433.8 213.6L438.6 215.6L443.5 217.7L448.4 219.7L453.3 221.7L458.2 223.7L463 225.7L467.9 227.8L472.8 229.8L477.7 231.8L482.6 233.8L487.4 235.8L492.3 237.9L497.2 239.9L502.1 241.9L507 243.9L511.8 245.9L516.7 248L521.6 250L526.5 252L531.4 252L536.2 252L541.1 252L546 252" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Room temperature</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Cooler with ice packs</text><line x1="376.4" x2="388.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="392.4" y="40" style="fill:var(--muted)">Fridge</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Time left for milk pumped at hour 0, from FRESH and hoursLeft() in the storage tool. Each line drops one hour for every hour that passes; room temperature reaches zero after 4 hours, the cooler after 24 and the fridge after 96 (4 days). Milk in the freezer is not shown: its limit is months.</figcaption></figure>
<!-- /fig:left -->

Each line falls one hour for every hour that passes and stops at zero: the counter runs out after 4 hours, the cooler after a day and the fridge after four days.

## Where it is used

- **Working parents** who pump at work and carry milk home in a cooler.
- **Night feeds**, when a refrigerated bottle is quicker than pumping again.
- **Travel**, where a cooler with frozen packs gives a 24 hour window.
- **Childcare**, where labels with the date and time keep bottles in order.

## Common mistakes

- Counting the thaw clock from when the bag left the freezer, not from when it finished thawing.
- Refreezing thawed milk. It must be used or thrown away.
- Storing milk in the fridge door, where the temperature swings; the back is steadier.
- Mixing warm fresh milk into frozen milk. Chill it first.
- Ignoring a sour smell because the clock says it is fine. If it smells or looks wrong, throw it out.

## Questions people ask

**Is the 4 hour counter rule strict?** It is a limit for a room at 77°F or cooler; in a hot room use less time. **Can I top up a bottle through the day?** Many guides say to use a bottle within the room-temperature window counted from the first milk in it; ask your lactation consultant. **Are the times different for premature babies?** Yes, follow your care team. **Is the 12 month freezer limit a quality limit or a safety one?** Six months is best for quality; up to 12 is acceptable.
