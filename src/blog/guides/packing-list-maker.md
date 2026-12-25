---
title: "How many clothes to pack: the one-week rule and other packing sums"
seoTitle: "How many clothes to pack for a trip? The one-week rule"
summary: "Why two weeks away needs no more clothes than one if you can wash, the one-spare rule for underwear, nappies a day for a baby, and how weather changes the bag."
tools: [packing-list-maker, jet-lag-planner, road-trip, grocery-list-maker]
updated: 2026-12-06
sources:
  - "Quantities are common packing rules of thumb (one set of clothes per day, a week of clothes when you can wash, about seven nappies a day for a baby). They are guidelines, not official figures; change them to suit you."
---

Most people pack by feel and come home with clothes they never wore. This article explains a few simple rules (how many of each thing per day, when to stop adding more, and what weather and trip type add) for holidays, work trips, winter breaks, camping and travel with a baby. If you are crossing time zones, shift your sleep first with the [[jet-lag-planner]]; for a long drive, plan fuel and stops with the [[road-trip]] tool; and for food to buy on arrival, start a [[grocery-list-maker]] list. The quantities are rules of thumb, not official figures, so change them to suit you.

## What it is

**Clothes follow the days, up to a point.** The starting rule is one set of everyday clothes per day away. But clothes are worn out by days, not by trips, so if you can wash them there is no reason to carry more than a week's worth:

> clothing days = days away (no laundry)
> clothing days = the smaller of days away and 7 (with laundry)

**Not every item is daily.** Underwear and socks change every day, so you need one per clothing day, plus **one spare pair of underwear** for spills and delays. Tops are rewearable, so about three for every four days is enough in mild weather; in hot weather, when you sweat through them, plan one a day. Trousers, shorts and skirts last about three days each. Sleepwear and shoes do not grow with the trip at all.

**Weather adds a layer.** Hot weather adds a sun hat, sunglasses and sunscreen. Cold weather adds a warm coat, gloves, scarf, warm hat and thermal tops, and swaps socks for warm socks with one spare pair. Rain adds an umbrella, a rain jacket and two spare pairs of dry socks.

**The trip type adds its own kit.** A beach trip adds swimwear (two if you are away more than three days, so one can dry), a towel and flip-flops. Business adds formal shirts for each clothing day and a suit or two. Winter adds thermal sets, jumpers and boots. Camping adds the tent, a stove and three meals a day.

**Babies do not fit the one-week rule.** A baby uses about **seven nappies a day**, plus a few spare for delays, and disposable nappies cannot be washed. Bodysuits are planned at two per clothing day because of leaks.

Items asked for twice, such as sunscreen, are listed once.

## How to use it

1. Tap each kind of trip that applies: **Beach**, **Business**, **Winter**, **Camping** or **With a baby**. You can choose several.
2. Type the **Days away** (1 to 90).
3. Choose the **Weather** and answer **Can you wash clothes there?**
4. Work through the checklist, ticking items as they go in the bag. Use **Add your own item** and **How many** for anything missing.
5. Press **Copy list as text** to send it to a travel partner, or **Print list**. **Untick all** resets the ticks for the trip home.
6. Tick the box to keep the list on this device only if you want it there next time; **Clear saved list** removes it.

## A worked example

A family goes on a **10-day winter trip with a baby**, in **cold** weather, staying in a flat with a **washing machine**.

- **Clothing days:** the smaller of 10 and 7 = **7**.
- **Underwear:** 7 + 1 spare = **8**. **Warm socks:** 7 + 1 = **8 pairs**.
- **Tops:** 7 × 0.75 = 5.25, rounded up to **6**. **Trousers:** 7 ÷ 3 = 2.3, rounded up to **3**.
- **For the cold:** coat, gloves, scarf and warm hat, plus **4 thermal tops** (half of 7, rounded up).
- **Winter kit:** **4 thermal underwear sets**, **3 warm jumpers** and waterproof boots.
- **Baby:** 10 days × 7 + 4 = **74 nappies**, **14 bodysuits** (2 per clothing day), **7 sleepsuits** and **5 packs of wipes** (one per two days).
- **Laundry sachets:** one per started week, so **2**.

Without the washing machine, underwear and socks rise to **11**, tops to **8**, trousers to **4** and bodysuits to **20**, but nappies stay at **74**.

## Checked with the tools

A script (`scripts/blog-figures/packing-list-maker-guide.mjs`) ran the example through the tool's own `build()` in `src/lib/packing/packing-list-maker.ts`. It returned every figure above: 8, 8, 6 and 3 for the clothes, 4 thermal tops, 4 thermal sets, 3 jumpers, 74 nappies, 14 bodysuits, 7 sleepsuits, 5 packs of wipes and 2 sachets, and 11, 11, 8, 4 and 20 without laundry. It then added up the everyday clothes for every trip length from 1 to 21 days.

<!-- fig:clothes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Without laundry the clothes grow with every day, from 7 pieces for 1 day to 68 for 21 days; with laundry they stop at 26 pieces from day 7." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Everyday clothes to pack, mild weather</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Everyday clothes to pack, mild weather</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="76" y2="76" style="stroke:var(--line)"/><text x="52" y="80" text-anchor="end" style="fill:var(--muted)">60</text><line x1="155.6" x2="155.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="155.6" y="249" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="277.6" x2="277.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="277.6" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="399.6" x2="399.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="399.6" y="249" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="521.6" x2="521.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="521.6" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Days away</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pieces of clothing</text><path d="M58 213.8L82.4 206L106.8 198.2L131.2 190.4L155.6 182.6L180 174.8L204.4 164.4L228.8 159.2L253.2 151.4L277.6 141L302 133.2L326.4 128L350.8 117.6L375.2 109.8L399.6 102L424 94.2L448.4 86.4L472.8 78.6L497.2 68.2L521.6 63L546 55.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 213.8L82.4 206L106.8 198.2L131.2 190.4L155.6 182.6L180 174.8L204.4 164.4L228.8 164.4L253.2 164.4L277.6 164.4L302 164.4L326.4 164.4L350.8 164.4L375.2 164.4L399.6 164.4L424 164.4L448.4 164.4L472.8 164.4L497.2 164.4L521.6 164.4L546 164.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">No laundry</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Can wash clothes</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The Clothes group from the tool's build() (underwear, socks, tops, trousers, sleepwear, shoes), added up for each trip length, with and without laundry. Weather and trip-type items are left out.</figcaption></figure>
<!-- /fig:clothes -->

The flat line is the whole point of the one-week rule: a three-week trip with a washing machine fits the same bag as a one-week trip.

## Where it is used

- **Family holidays**, where one person often packs for everyone.
- **Business travel**, where forgetting a charger or formal shoes costs time and money.
- **School trips and camps**, where teachers send a list home.

## Common mistakes

- **Packing one outfit per day for a long trip.** If you can wash, stop at seven days.
- **Forgetting medicines.** Pack enough for every day away plus a few spare, in your hand luggage.
- **"Just in case" outfits.** One smart outfit is enough for most trips. Plan it to go with the shoes you are already taking.
- **Packing ID by habit, not by need.** Check what your journey asks for. The list only reminds you; it never stores any document details.

## Questions people ask

**How many clothes for a two-week trip?** With laundry, the same as for one week: about 8 pairs of underwear, 7 pairs of socks, 6 tops and 3 trousers in mild weather. Without laundry, about 15 pairs of underwear, 14 pairs of socks, 11 tops and 5 trousers.

**How many nappies for a newborn?** Newborns can need 10 or more a day. The 7-a-day figure suits older babies; add more for a young baby.
