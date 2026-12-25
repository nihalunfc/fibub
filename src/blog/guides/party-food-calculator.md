---
title: "Party portions per person: the caterers' rules of thumb, explained"
seoTitle: "Party portions per person: caterers' rules explained"
summary: "Why caterers plan about 150 g of main per adult, count a child as half, add a drink an hour, and how party length, event type and a hot day change the totals."
tools: [party-food-calculator, recipe-scaler, meal-planner, grocery-list-maker]
updated: 2026-12-06
sources:
  - "Amounts are rule-of-thumb figures used by caterers and party planners (about 150 to 170 g cooked main per adult, 6 appetizer pieces in the first hour and 4 each hour after, one drink on arrival then one an hour, about 0.45 kg of ice per guest). They are not from a standard or an official source, so treat them as a starting point."
---

Most party hosts make the same two mistakes: they buy food by the number of guests and forget the clock, and they forget that children and a hot afternoon change everything. Caterers avoid both with a handful of simple rules. This article explains those rules, where they come from in everyday practice, and how to bend them for your own crowd. It is for birthday parties, family gatherings, office events and community dinners. Once you know the amounts, multiply a favourite dish up with the [[recipe-scaler]], set out the menu across the day in the [[meal-planner]], and turn it all into a list for the shop with the [[grocery-list-maker]]. The numbers are rules of thumb, not a standard.

## What it is

**Guest portions.** Caterers count food in adult portions. A child under about 12 is counted as **half a portion** of food, because children eat smaller amounts and graze. Drinks are different: children drink almost as often as adults, so a child counts as **0.7** of an adult for drinks.

> food portions = adults + 0.5 × children
> drink portions = adults + 0.7 × children

**The type of event sets the plate.**

- **Snacks only** (no meal): finger food is counted in pieces. Guests eat most in the first hour, about **6 pieces**, then about **4 an hour** after that.
- **Buffet**: about **150 g of cooked main** and **200 g of sides** per adult for a 3-hour event. For each hour longer or shorter the amounts go up or down by 10%, but never below 80% or above 140%, because people only eat so much however long they stay.
- **Sit-down meal**: one plated serving, about **170 g of main** and **180 g of sides**, whatever the length.

Cooked weight matters: raw meat loses about a quarter of its weight in cooking, so buy more raw than the figure shown.

**Drinks follow the clock.** Plan **one 250 ml drink on arrival, then one every hour**. A 4-hour party is 5 drinks per adult.

**Ice** is about **0.45 kg (1 lb) per guest**, and half as much again on a hot day or outdoors, when ice melts and coolers need filling.

**Extra for seconds.** Add 10% to food for second helpings and the guest who eats twice as much. Drinks and ice are left alone.

## How to use it

1. Type the number of **Adults** and **Children**.
2. Type the **Event length (hours)**.
3. Choose the **Type of event**: snacks and drinks, buffet, or sit-down meal.
4. Set **Extra for seconds (%)**, and tick the hot day box if the party is outdoors in summer.
5. Read the table: each line shows the amount and how it was worked out.
6. Press **Copy shopping list**, or download it as a .txt list or the table as a .csv file.

## A worked example

A summer garden party for **30 adults and 8 children**, **4 hours** long, snacks only, with 10% extra and the hot day box ticked.

- **Food portions:** 30 + 0.5 × 8 = **34**. **Drink portions:** 30 + 0.7 × 8 = **35.6**.
- **Finger food:** 6 + 4 × 3 = 18 pieces per portion. 34 × 18 × 1.1 = 673.2, so **674 pieces**.
- **Dips and nibbles:** 50 g per portion per hour, halved: 34 × 50 × 4 × 1.1 ÷ 2 = **3.7 kg**.
- **Desserts:** 1 piece per portion: 34 × 1.1 = 37.4, so **38 pieces**.
- **Drinks:** 35.6 × 5 = **178 servings** of 250 ml = **44.5 litres**, about **23 bottles of 2 litres**.
- **Ice:** 38 guests × 0.45 kg × 1.5 = **25.7 kg**.

If the same party were a buffet instead, the length factor is 1.1 for 4 hours, so mains are 34 × 150 g × 1.1 × 1.1 = **6.2 kg cooked**, sides **8.2 kg** and desserts **57 pieces**.

## Checked with the tools

A script (`scripts/blog-figures/party-food-calculator-guide.mjs`) ran the example through the calculator's own `plan()` in `src/lib/everyday/party-food-calculator.ts`. It gave 674 pieces, 3.7 kg, 38 pieces, 44.5 L (178 servings), 23 bottles and 25.7 kg for the snacks party, and 6.2 kg, 8.2 kg and 57 pieces for the buffet. It then worked out the amounts for one adult at every length from 1 to 12 hours.

<!-- fig:hours -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="One adult needs 6 finger-food pieces for a 1 hour party, 18 for 4 hours and 50 for 12 hours, and 2 drinks for 1 hour rising by one each hour to 13." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Per adult: finger-food pieces and drinks by party length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Per adult: finger-food pieces and drinks by party length</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="165.8" y2="165.8" style="stroke:var(--line)"/><text x="52" y="169.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="99.6" y2="99.6" style="stroke:var(--line)"/><text x="52" y="103.6" text-anchor="end" style="fill:var(--muted)">40</text><line x1="102.4" x2="102.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="102.4" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="191.1" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="279.8" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="232" y2="236" style="stroke:var(--muted)"/><text x="368.5" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="457.3" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Party length (hours)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pieces or 250 ml servings</text><path d="M58 212.1L80.2 205.5L102.4 198.9L124.5 192.3L146.7 185.7L168.9 179.1L191.1 172.4L213.3 165.8L235.5 159.2L257.6 152.6L279.8 146L302 139.3L324.2 132.7L346.4 126.1L368.5 119.5L390.7 112.9L412.9 106.3L435.1 99.6L457.3 93L479.5 86.4L501.6 79.8L523.8 73.2L546 66.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 225.4L80.2 223.7L102.4 222.1L124.5 220.4L146.7 218.8L168.9 217.1L191.1 215.5L213.3 213.8L235.5 212.1L257.6 210.5L279.8 208.8L302 207.2L324.2 205.5L346.4 203.9L368.5 202.2L390.7 200.6L412.9 198.9L435.1 197.3L457.3 195.6L479.5 193.9L501.6 192.3L523.8 190.6L546 189" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Finger-food pieces (snacks party)</text><line x1="321.6" x2="333.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="337.6" y="40" style="fill:var(--muted)">Drinks (250 ml servings)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>One adult guest run through the calculator's plan() for a snacks party of 1 to 12 hours, with no extra for seconds. Children count as 0.5 for food and 0.7 for drinks.</figcaption></figure>
<!-- /fig:hours -->

<!-- fig:buffet -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 240" role="img" aria-label="A buffet main is 150 grams per adult for 3 hours, never less than 120 grams for short events and never more than 210 grams for long ones." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Buffet: cooked main per adult by party length</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Buffet: cooked main per adult by party length</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--line)"/><text x="52" y="198" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="161.6" y2="161.6" style="stroke:var(--line)"/><text x="52" y="165.6" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="129.2" y2="129.2" style="stroke:var(--line)"/><text x="52" y="133.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="96.8" y2="96.8" style="stroke:var(--line)"/><text x="52" y="100.8" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="64.4" y2="64.4" style="stroke:var(--line)"/><text x="52" y="68.4" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">250</text><line x1="102.4" x2="102.4" y1="194" y2="198" style="stroke:var(--muted)"/><text x="102.4" y="211" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="191.1" x2="191.1" y1="194" y2="198" style="stroke:var(--muted)"/><text x="191.1" y="211" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="279.8" x2="279.8" y1="194" y2="198" style="stroke:var(--muted)"/><text x="279.8" y="211" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="368.5" x2="368.5" y1="194" y2="198" style="stroke:var(--muted)"/><text x="368.5" y="211" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="457.3" x2="457.3" y1="194" y2="198" style="stroke:var(--muted)"/><text x="457.3" y="211" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="194" y2="198" style="stroke:var(--muted)"/><text x="546" y="211" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="194" y2="194" style="stroke:var(--muted)"/><text x="302" y="232" text-anchor="middle" style="fill:var(--ink)">Party length (hours)</text><text transform="translate(14 113) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cooked main (g)</text><path d="M58 116.2L80.2 111.1L102.4 106.5L124.5 101.3L146.7 96.8L168.9 91.6L191.1 87.1L213.3 81.9L235.5 77.4L257.6 72.2L279.8 67.6L302 62.5L324.2 57.9L346.4 57.9L368.5 57.9L390.7 57.9L412.9 57.9L435.1 57.9L457.3 57.9L479.5 57.9L501.6 57.9L523.8 57.9L546 57.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="232" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Buffet mains per adult from plan(): 150 g at 3 hours, 10 % more or less for each hour longer or shorter, held between 120 g and 210 g.</figcaption></figure>
<!-- /fig:buffet -->

The two charts show the key difference: snacks and drinks keep rising for as long as the party runs, while a buffet main levels off, because guests eat one meal however long they stay.

## Where it is used

- **Birthdays and family gatherings**, where the host does the shopping.
- **Office and school events**, where a budget needs a number before the order goes in.
- **Community kitchens and charity dinners**, which cook for large, mixed crowds.
- **Catering quotes.** Caterers price per head with the same portion rules, so you can check a quote.

## Common mistakes

- **Buying raw weight to match the cooked figure.** Meat and fish shrink in cooking. Buy about a third more raw weight.
- **Ignoring the clock.** A 6-hour open house needs far more nibbles and drinks than a 2-hour lunch, even with the same guests.
- **Counting teenagers as children.** Teenagers often eat more than adults. Count them as adults.
- **Too many kinds of dish.** Split the sides over two or three dishes, not eight, or each one runs short while others are left.
- **Forgetting the guests who do not drink alcohol.** Plan plenty of water and soft drinks within the drink servings.

## Questions people ask

**How much rice per person?** As a side at a buffet, about 75 g of uncooked rice per adult, which cooks to roughly 200 g. Treat it as part of the sides total.

**What if guests bring dishes?** Count what is promised and reduce the matching line. Keep a little extra in case a dish does not arrive.

**How many cakes for 40 people?** At one or two slices each, a large round cake cut into 16 to 20 slices serves about 16 to 20, so plan two or three.
