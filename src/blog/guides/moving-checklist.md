---
title: "When to start planning a move: a moving timeline from eight weeks out"
seoTitle: "When to start planning a move, week by week"
summary: "Why eight weeks is a good start for a house move, which jobs cannot wait, what to do in the last week and on the day, and who needs your new address."
tools: [moving-checklist, moving-box-calculator, moving-truck-size, storage-unit-size]
updated: 2026-12-08
sources:
  - "Task list and timing are fibub's own planning suggestions, not an official checklist. Notice periods, address-change deadlines and utility rules vary by country, province and state: check your lease and the official source."
---

Moving house is less about one big day than about forty small jobs, each with its own lead time. Most moving stress comes from a handful of them left too late: the movers fully booked, the internet not connected for three weeks, the landlord who needed written notice a month earlier. This guide explains a simple timeline that starts eight weeks before moving day, why each job sits where it does, and who needs your new address. To get the same plan dated from your own moving day, with ticks and a calendar file, use the [[moving-checklist|week-by-week moving checklist]]. When you get to packing, the [[moving-box-calculator]] estimates boxes, [[moving-truck-size]] picks a van, and the [[storage-unit-size]] tool helps if your things arrive before you do.

## What it is

A moving timeline works backwards from one fixed date: moving day. Each job goes into the latest week that still leaves enough time for whatever it depends on. That gives eight groups:

- **8 weeks before**: decisions with long lead times. Budget, notice to a landlord (or a closing date if you own), quotes from movers or a van booking, and sorting what to keep.
- **6 weeks before**: book the movers, get boxes, ask for medical and vet records if you are moving far.
- **4 weeks before**: start packing rarely used things, set up mail forwarding, arrange insurance, and check where the van can park.
- **2 weeks before**: book utilities and internet, confirm the date, refill prescriptions, eat down the freezer.
- **1 week before**: pack most rooms, prepare an essentials box, plan cleaning and key handovers.
- **The day before**: defrost the freezer, pack overnight bags, charge phones.
- **Moving day**: meter photos, a last walk through every room, keys, and checking items as they arrive.
- **The week after**: unpack the rooms you live in first, test alarms, update your address for voting and your licence.

The two things that decide the timeline are notice periods (set by your lease, contract or local law) and bookings (movers, vans, internet installers). Everything else fits around them.

## How to use it

1. Fix your moving day, even if the exact time comes later.
2. Count back eight weeks and put that date in your calendar as "start".
3. Each week, open the group for that week and work through it.
4. If you start late, do the earlier groups first: notice and bookings before packing.
5. Keep a change-of-address list going from four weeks out, ticking each one as you tell them.
6. In the week after, finish the address list and get any deposit back.

## A worked example

Say you rent and are moving on Tuesday 1 June 2027 with a moving company. Counting back, the groups fall on Tuesday 6 April (8 weeks), 20 April (6 weeks), 4 May (4 weeks), 18 May (2 weeks), 25 May (1 week), Monday 31 May (the day before), Tuesday 1 June (moving day) and 8 June (the week after).

For this move the plan has 4, 3, 5, 5, 4, 4, 5 and 4 tasks in those groups, 34 in all, plus 12 places to send your new address and 7 utilities. If you start on 1 March 2027 you have 92 days, so there is time to sell or give away furniture before the 8-week mark.

An owner moving themselves, with children, pets and a move to a new town, gets a different list: no landlord notice or deposit, but a van to reserve, school and vet records, a new doctor, and new locks. That plan has 35 tasks.

## Checked with the tools

The dates and counts above come from `plan()` and `addDays()` in `src/lib/everyday/moving-checklist.ts`, the same code the checklist page runs, called in Node by the chart script for a move on 1 June 2027. It returned 34 tasks for renting with movers and 35 for the owner's move, and the dates listed above. The tool's tests check the dates for a move on 1 March 2027.

The chart shows how many tasks are done by each point if you keep to the plan.

<!-- fig:tasks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Running total of tasks by group: renting with movers 4, 7, 12, 17, 21, 25, 30, 34; owner moving themselves with children, pets and a long-distance move 5, 9, 14, 19, 23, 27, 30, 35. Groups fall 56, 42, 28, 14, 7 and 1 days before, on the day and 7 days after." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Tasks done by each point if you keep to the plan</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Tasks done by each point if you keep to the plan</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">-56</text><line x1="166.4" x2="166.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="166.4" y="289" text-anchor="middle" style="fill:var(--muted)">-42</text><line x1="274.9" x2="274.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="274.9" y="289" text-anchor="middle" style="fill:var(--muted)">-28</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">-14</text><line x1="437.6" x2="437.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="437.6" y="289" text-anchor="middle" style="fill:var(--muted)">-7</text><line x1="491.8" x2="491.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="491.8" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Days from moving day (0 = moving day)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tasks done</text><path d="M58 249.8L166.4 249.8L166.4 233.2L274.9 233.2L274.9 205.4L383.3 205.4L383.3 177.7L437.6 177.7L437.6 155.5L484 155.5L484 133.3L491.8 133.3L491.8 105.5L546 105.5L546 83.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.3L166.4 244.3L166.4 222.1L274.9 222.1L274.9 194.3L383.3 194.3L383.3 166.6L437.6 166.6L437.6 144.4L484 144.4L484 122.1L491.8 122.1L491.8 105.5L546 105.5L546 77.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Renting, with movers</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="244" y="40" style="fill:var(--muted)">Owner, DIY move, kids, pets, long distance</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Running task totals from plan() in src/lib/everyday/moving-checklist.ts for two kinds of move; the change-of-address and utilities lists are not included.</figcaption></figure>
<!-- /fig:tasks -->

Both lines climb steadily: no single week holds more than five tasks. That is the point of starting early. Squeeze the same jobs into two weeks and each week holds around fifteen.

## Where it is used

- **Renters** changing flats, who must time notice, cleaning and deposit.
- **Home buyers and sellers**, who work around a closing or completion date.
- **Students** moving into or out of halls or shared houses.
- **Families relocating for work**, where schools and doctors add lead time.
- **Offices** moving desks and equipment, which follow the same backwards plan.

## Common mistakes

- **Booking the internet last.** Installers can be booked weeks ahead. Book two weeks out or sooner.
- **Packing everything into unlabelled boxes.** Write the room and the main contents on each box, and keep an essentials box apart.
- **Forgetting meter readings.** Photograph every meter at both homes on moving day, so the bills are split fairly.
- **Telling only the bank.** The change-of-address list is long: employer, tax office, doctor, insurers, subscriptions, voter registration and licence. Mail forwarding covers the gap while you work through it.
- **Missing the notice date.** Check your lease or contract for the notice period and how notice must be given; local rules differ, so check the official source.

## Questions people ask

**Can I move in less than eight weeks?** Yes. Do the groups in order and start with anything that needs booking or notice. A two-week move is possible, just busier.

**What goes in the essentials box?** Kettle, mugs, toilet paper, phone chargers, basic tools, bedding, towels, medicines and snacks: what you need on the first night before anything is unpacked.

**Is my moving date kept anywhere?** In the checklist tool, only if you tick the keep box, and only in your own browser.
