---
title: "How car service intervals work: distance or months, whichever comes first"
seoTitle: "Car service intervals: distance or months, whichever first"
summary: "Why service schedules give both a distance and a time, how to work out the next due date and reading, and what servicing costs per mile or km."
tools: [car-maintenance-log, cost-per-mile, tyre-pressure, used-car-checklist]
updated: 2026-12-06
sources:
  - "The starting intervals (engine oil 10,000 km or 12 months, tyre rotation 10,000 km or 6 months, brake fluid every 24 months, air filter 20,000 km or 24 months, coolant 48 months) are generic examples chosen by fibub, not a manufacturer's schedule. Car makers differ widely and many give shorter or longer intervals. Always follow your owner's manual; every interval here is editable. Checked 2026-12-05: no single official figure exists for these."
  - "Everything else is arithmetic on what you type: next due = last service odometer + distance interval, and last service date + months interval; cost per km = total cost / distance between the first logged odometer reading and your current reading."
---

Owner's manuals rarely give one number for a service. They say "every 10,000 km or 12 months, whichever comes first", and many drivers only watch the first half. This article explains why schedules use both distance and time, how to work out when each job is next due, how to turn a pile of receipts into a cost per mile or kilometre, and why a tidy record is worth keeping. For the full cost of driving, fuel and depreciation included, use [[cost-per-mile]]; to check the tyres between services, [[tyre-pressure]]; and when you sell or buy, the [[used-car-checklist]] shows what a buyer will ask to see.

## What it is

Parts of a car wear in two ways. Some wear with **use**: brake pads, tyres and engine oil break down as the engine turns and the wheels roll. Others age with **time**, even when the car sits still: brake fluid soaks up water from the air, rubber hoses harden, and oil slowly degrades. A schedule therefore gives two limits, and the job is due at whichever you reach first.

For each job:

next due reading = odometer at the last service + distance interval

next due date = date of the last service + months interval

Someone who drives a lot reaches the distance first; someone who drives little reaches the date first. Some jobs, such as brake fluid or coolant, have only a time limit.

A **due soon** warning is useful before either limit. The fibub log marks a job "due soon" within 10 % of the distance interval or 30 days of the date, and "overdue" once either limit is passed.

Adding months to a date has one trap: months have different lengths. Six months after 31 August is the end of February, not 3 March, so the log moves to the month's last day when the day does not exist.

**Servicing cost per distance** is the total spent on servicing divided by the distance driven since the first logged service:

cost per mile (or km) = total servicing cost ÷ (odometer now − first logged odometer)

Times 100, that is the cost per 100 miles or km.

## How to use it

1. Choose **Distance in** kilometres or miles, type **Odometer now**, and add a **Currency symbol** if you want one.
2. Under **Add a service**, type the **Date**, **Odometer**, **Job**, **Cost** and **Garage**, and press **Add service**.
3. In **Reminders**, change the distance and months boxes for each job to match your manual. Leave one blank if the job repeats only by the other.
4. Read when each job was last done, when it is next due, and whether it is OK, due soon or overdue.
5. Read the total and the cost per 100 km or miles under the log.
6. Press **Download CSV** to keep a copy, or **Import CSV** to load one. Tick **Keep on this device** only if you want the log kept in this browser.

## A worked example

A car driven in miles, with the odometer now at **33,400 mi**. The log holds three services:

- 2 Apr 2025, 24,000 mi: brake fluid, 95
- 15 Oct 2025, 27,800 mi: tyre rotation, 60
- 31 Aug 2026, 31,200 mi: engine oil and filter, 110

The manual says oil every 5,000 miles or 6 months, so the owner types those numbers into the oil row.

- **Oil:** 31,200 + 5,000 = **36,200 mi**, or 31 Aug 2026 + 6 months = **28 Feb 2027**, whichever comes first.
- **Brake fluid** (24 months, no distance): due **2 Apr 2027**.
- **Servicing cost:** 95 + 60 + 110 = **265** over 33,400 − 24,000 = 9,400 miles, which is **0.0282 per mile**, or **2.82 per 100 miles**.

If the owner drives 600 miles a month, the 5,000 miles take about 8 months, so the 6-month date in February comes first.

## Checked with the tools

The log's arithmetic lives inside `src/tools/car-maintenance-log/Tool.astro`, so the chart script copies its `addMonths()`, the due rules and the cost line by line and names that file. Run in Node, they gave 36,200 mi and 28 Feb 2027 for the oil, 2 Apr 2027 for brake fluid and 2.82 per 100 miles. The chart uses the log's starting oil interval, 10,000 km or 12 months, and shows how many months pass before the change is due for drivers covering 5,000 to 30,000 km a year. Below 10,000 km a year the date comes first; above it, the distance does.

<!-- fig:first -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Below 10,000 km a year the 12-month limit comes first; at 20,000 km a year the oil is due after 6 months, at 30,000 km after 4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Oil change at 10,000 km or 12 months: when is it due?</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Oil change at 10,000 km or 12 months: when is it due?</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="168.2" y2="168.2" style="stroke:var(--line)"/><text x="52" y="172.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="94.3" y2="94.3" style="stroke:var(--line)"/><text x="52" y="98.3" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">5k</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">10k</text><line x1="253.2" x2="253.2" y1="242" y2="246" style="stroke:var(--muted)"/><text x="253.2" y="259" text-anchor="middle" style="fill:var(--muted)">15k</text><line x1="350.8" x2="350.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="350.8" y="259" text-anchor="middle" style="fill:var(--muted)">20k</text><line x1="448.4" x2="448.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="448.4" y="259" text-anchor="middle" style="fill:var(--muted)">25k</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">30k</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Distance driven a year (km)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Months until due</text><line x1="58" x2="546" y1="153.4" y2="153.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="148.4" text-anchor="end" style="fill:var(--muted)">12-month limit</text><path d="M58 153.4L77.5 153.4L97 153.4L116.6 153.4L136.1 153.4L155.6 153.4L175.1 161.4L194.6 168.2L214.2 173.8L233.7 178.7L253.2 182.9L272.7 186.6L292.2 189.9L311.8 192.7L331.3 195.3L350.8 197.7L370.3 199.8L389.8 201.8L409.4 203.5L428.9 205.1L448.4 206.6L467.9 207.9L487.4 209.2L507 210.3L526.5 211.4L546 212.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 64.8L77.5 94.3L97 115.4L116.6 131.2L136.1 143.6L155.6 153.4L175.1 161.4L194.6 168.2L214.2 173.8L233.7 178.7L253.2 182.9L272.7 186.6L292.2 189.9L311.8 192.7L331.3 195.3L350.8 197.7L370.3 199.8L389.8 201.8L409.4 203.5L428.9 205.1L448.4 206.6L467.9 207.9L487.4 209.2L507 210.3L526.5 211.4L546 212.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Due (whichever first)</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="251.2" y="40" style="fill:var(--muted)">Distance limit alone</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The log's starting oil interval, 10,000 km or 12 months, for steady drivers of 5,000 to 30,000 km a year. Follow your own manual; these intervals are examples.</figcaption></figure>
<!-- /fig:first -->

While checking, we found that adding months to a date at the end of a month ran over into the next month (31 August plus 6 months gave 3 March). It now stops at the last day of the month, as above.

## Where it is used

- **Selling a car.** A full service record usually helps a used car sell faster and for more.
- **Warranty claims.** Makers may ask for proof that servicing was done on time.
- **Small fleets.** A business with a few vans can see at a glance which is due next.

## Common mistakes

- **Watching only the miles.** A car driven little still needs oil and brake fluid on time.
- **Using generic intervals.** The starting numbers are examples. Your manual may say more or less, and severe use (towing, dust, short trips) often means shorter intervals.
- **Mixing units.** Switching between km and miles changes only the label; the numbers are not converted.
- **Losing the record.** Download the CSV now and then, or tick the keep box on a device you own.

## Questions people ask

**What counts as severe use?** Many manuals list short trips, towing, dusty roads and extreme heat or cold. Check yours; it often gives a shorter schedule for these.

**Can I add jobs that are not on the list?** Yes. Type any job name; it is added to the reminders, where you set its interval.
