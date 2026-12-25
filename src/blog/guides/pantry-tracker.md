---
title: "Use by or best before: how to read food dates and waste less"
summary: "What use-by and best-before dates mean, how days left and a use-soon warning are worked out, and how to keep a list of dates. Check the pack and official advice."
tools: [pantry-tracker, food-storage-times, meal-planner, grocery-list-maker]
updated: 2026-12-06
sources:
  - "Days left = date on the pack minus today. 'Use by' is a safety date; 'best before' is about quality. Calendar file: iCalendar format, RFC 5545 (IETF)."
  - "This article gives no storage times. Check the pack and the official food safety source for your country."
---

Most food is thrown out because nobody noticed the date until it was too late, not because it was bad. This article explains the two kinds of date on a pack and how a simple list of dates helps you eat things in the right order. For how long opened or cooked food keeps, see [[food-storage-times]]. Plan dinners around what is about to expire with the [[meal-planner]], and build the next shop with the [[grocery-list-maker]].

## What it is

Two dates look alike on a pack but mean different things.

- **Use by** is about safety. Do not eat the food after this date, even if it looks and smells fine.
- **Best before** is about quality. After the date the food may be less good, but often still safe. Look, smell, and check the pack instructions.

The tool does one simple sum: **days left = date on the pack - today**. The result sorts every item:

- fewer than 0 days: **past its date**
- 0 to 7 days: **use soon**
- more than 7 days: **fine**
- no date: shown last, as "no date"

The 7-day window is a reminder, not a safety rule. The tool knows no storage times, so you type the date from the pack. It also keeps where the food lives (pantry, fridge or freezer), because the same date matters differently for each.

## How to use it

1. Add an item with its name, place, date type, date and (if you like) amount.
2. Read **Use these first**; the soonest dates sit at the top. Filter by pantry, fridge or freezer.
3. Choose how many days before each date you want a calendar reminder.
4. Press **Download reminders (.ics)** to add events to your calendar app, or **Download CSV** for a spreadsheet.
5. Tick **Remember my list on this device** only if you want it kept in this browser. It is off by default and never sent anywhere.

## A worked example

Today is 8 December 2026. You have milk (fridge, use by 10 December), pasta (pantry, best before in 200 days) and chicken thighs (freezer, use by 5 December).

- Chicken: 3 days ago, **past its date**.
- Milk: 2 days left, **use soon**.
- Pasta: 200 days left, **fine**.

The summary reads 3 items: 1 past the date, 1 to use within 7 days. With a 1-day reminder, the calendar file holds **2 events** (milk and pasta). The chicken date has passed, so it is left out.

## Checked with the tools

The example was run through the tracker's own code (`prows()`, `leftText()` and `pantryIcs()` in `src/lib/pantry-tracker.ts`). It sorted the items chicken, milk, pasta with -3, 2 and 200 days left, states expired, soon and ok, and wrote two events in the calendar file.

The chart moves "today" forward by 0 to 14 days for three items with use-by or best-before dates 2, 12 and 30 days away, and plots days left from `prows()`. The dashed lines mark 7 days left (the use-soon line) and 0 (the date itself).

<!-- fig:days -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Milk is use soon from day 0 and past its date from day 3; yoghurt turns use soon on day 5; rice stays fine all 14 days." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days left as the days go by</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days left as the days go by</text><line x1="58" x2="546" y1="252.7" y2="252.7" style="stroke:var(--line)"/><text x="52" y="256.7" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="204.4" y2="204.4" style="stroke:var(--line)"/><text x="52" y="208.4" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="156.2" y2="156.2" style="stroke:var(--line)"/><text x="52" y="160.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="107.9" y2="107.9" style="stroke:var(--line)"/><text x="52" y="111.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="59.7" y2="59.7" style="stroke:var(--line)"/><text x="52" y="63.7" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="145.1" x2="145.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="145.1" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="232.3" x2="232.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="232.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="319.4" x2="319.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="319.4" y="289" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="493.7" x2="493.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="493.7" y="289" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days from today</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days left on the pack</text><line x1="58" x2="546" y1="170.7" y2="170.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="165.7" text-anchor="end" style="fill:var(--muted)">use soon below 7</text><line x1="58" x2="546" y1="204.4" y2="204.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="199.4" text-anchor="end" style="fill:var(--muted)">the date</text><path d="M58 194.8L92.9 199.6L127.7 204.4L162.6 209.3L197.4 214.1L232.3 218.9L267.1 223.7L302 228.6L336.9 233.4L371.7 238.2L406.6 243L441.4 247.9L476.3 252.7L511.1 257.5L546 262.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 146.5L92.9 151.3L127.7 156.2L162.6 161L197.4 165.8L232.3 170.7L267.1 175.5L302 180.3L336.9 185.1L371.7 190L406.6 194.8L441.4 199.6L476.3 204.4L511.1 209.3L546 214.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 59.7L92.9 64.5L127.7 69.3L162.6 74.1L197.4 79L232.3 83.8L267.1 88.6L302 93.4L336.9 98.3L371.7 103.1L406.6 107.9L441.4 112.7L476.3 117.6L511.1 122.4L546 127.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Milk (use by)</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="193.6" y="40" style="fill:var(--muted)">Yoghurt (best before)</text><line x1="354.8" x2="366.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="370.8" y="40" style="fill:var(--muted)">Rice (best before)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Days left from prows() for three items dated 2, 12 and 30 days away, as the day counter moves forward 14 days. An item drops into "use soon" at 7 days left and is past its date below 0. Dates here are made up to show the maths.</figcaption></figure>
<!-- /fig:days -->

## Where it is used

- **Households.** A weekly look at "use these first" before shopping.
- **Shared flats.** Everyone sees what is about to go off.
- **Food banks and community fridges.** The same date logic helps rotate stock.
- **Small kitchens and stalls.** The CSV works as a simple stock record.

## Common mistakes

- **Treating best before as a hard stop.** It is about quality. Check the food, and follow official advice.
- **Treating use by as a suggestion.** It is a safety date.
- **Typing the wrong year.** An item a year out will show as fine when it is not.
- **Assuming the page knows storage times.** It does not. After opening, the pack or the official food safety source tells you how long food keeps.

## Questions people ask

**Why is the freezer in the list?** Frozen food still has dates on the pack and still gets forgotten at the bottom.

**Why are past items left out of the calendar file?** A reminder for a date that has gone is no use. They stay in the CSV.

**Does the calendar file work in any app?** It follows the standard iCalendar format (RFC 5545), which most calendar apps open.
