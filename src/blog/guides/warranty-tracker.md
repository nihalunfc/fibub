---
title: "How warranty end dates are counted, and when to make a claim"
seoTitle: "How warranty end dates are counted and when to claim"
summary: "How a warranty of N months becomes an end date, why a purchase on the 31st moves, what a warranty usually covers, and how to be reminded before cover runs out."
tools: [warranty-tracker, document-expiry, subscription-tracker, bill-calendar]
updated: 2026-12-06
sources:
  - "End date = purchase date plus the warranty months (a purchase on the 31st moves to the month's last day). Calendar file: iCalendar format, RFC 5545 (IETF)."
  - "A maker's or shop's warranty can start on another date or have its own terms, and consumer law may add more cover. Check your receipt and the official source for your country."
---

A warranty is a promise that a maker or seller will repair or replace something that fails within a set time. The time is usually given in months, and most people only remember it when the item has already broken. This article explains how an end date is worked out from a purchase date, what to watch for, and how to be reminded in time. Warranty terms differ by product and country, so always check your receipt and the official source. To track other dates that expire, use [[document-expiry]]; for repeating subscriptions, the [[subscription-tracker]]; and for bills due on set days, the [[bill-calendar]].

## What it is

The end date is the purchase date plus the warranty months, counted in calendar months, not in blocks of 30 days:

end date = purchase date + N calendar months.

A purchase on 15 January with a 12-month warranty ends on 15 January a year later. If the next month is too short for the day number, the end moves to the last day of that month, so a purchase on 31 January with a 1-month warranty ends on 28 February (29 in a leap year).

Days left is the end date minus today. The tool calls a warranty "ending soon" when 60 days or fewer remain, "expired" once the date has passed, and "active" otherwise. It lists the soonest end first.

The date on your receipt and the date the maker counts from may differ. Some warranties start on delivery, on registration or on installation, and some products come with legal rights on top of the warranty. Treat the date here as your own reminder, and check the document for the real one.

## How to use it

1. Edit the sample items or choose "Add an item".
2. Type the item, the purchase date and the warranty months.
3. Choose how long before the end you want a reminder.
4. Read the table, soonest end first. Anything ending soon is worth testing now, while you can still claim.
5. Download the calendar file (.ics) and open it to add the reminders to your calendar.

## A worked example

Take today as 6 December 2026.

- **Oven**, bought 31 December 2025, 12 months: ends 31 December 2026, **25 days left**, so it is "ending soon".
- **Blender**, bought 31 August 2026, 6 months: 31 February does not exist, so it ends **28 February 2027**, 84 days left.
- **Headphones**, bought 10 May 2024, 24 months: ended 10 May 2026, **210 days ago**.
- **Washing machine**, bought 14 March 2026, 60 months: ends 14 March 2031, 1,559 days left.

In the calendar file each warranty still running is an all-day event on its end date with an alarm set days before it, such as 14 days for the oven and 7 for the blender. The ended headphones are left out.

## Checked with the tools

These dates came from the tracker's own code (`src/lib/warranty-tracker.ts`) in Node with today fixed at 6 December 2026: `rows()` gave the end dates, days left and states above, `leftText()` gave "25 days left" and "ended 210 days ago", `addMonths()` moved 31 January to 28 February, and `warrantyIcs()` wrote one event per running warranty with `TRIGGER:-P14D` and `-P7D` alarms.

<!-- fig:months -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The number of days in N months differs from N times 30.44 by at most 2.7 days for these three purchase dates; 12 months is 365 days from 15 January 2026 and 366 days from 1 December 2027." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days in "N months" of warranty</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days in "N months" of warranty</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">-4</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">-2</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="211.4" x2="211.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="211.4" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="295" x2="295" y1="272" y2="276" style="stroke:var(--muted)"/><text x="295" y="289" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="378.7" x2="378.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="378.7" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="462.3" x2="462.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="462.3" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">36</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Warranty length (months)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days from purchase to end date, minus N x 30.44</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 145.5L71.9 213.2L85.9 197.4L99.8 209.6L113.8 194L127.7 206.2L141.7 190.4L155.6 174.9L169.5 187.1L183.5 171.5L197.4 183.5L211.4 167.9L225.3 152.4L239.3 220.1L253.2 204.3L267.1 216.5L281.1 201L295 213.2L309 197.4L322.9 181.8L336.9 194L350.8 178.5L364.7 190.4L378.7 174.9L392.6 159.3L406.6 199.3L420.5 183.5L434.5 195.7L448.4 180.1L462.3 192.4L476.3 176.5L490.2 161L504.2 173.2L518.1 157.4L532.1 169.6L546 154.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 228.7L71.9 213.2L85.9 225.1L99.8 209.6L113.8 221.8L127.7 206.2L141.7 190.4L155.6 202.6L169.5 187.1L183.5 199.3L197.4 183.5L211.4 167.9L225.3 235.6L239.3 220.1L253.2 232L267.1 216.5L281.1 228.7L295 213.2L309 197.4L322.9 209.6L336.9 194L350.8 206.2L364.7 190.4L378.7 174.9L392.6 214.8L406.6 199.3L420.5 211.2L434.5 195.7L448.4 207.9L462.3 192.4L476.3 176.5L490.2 188.8L504.2 173.2L518.1 185.4L532.1 169.6L546 154.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 145.5L71.9 129.6L85.9 169.6L99.8 154.1L113.8 166.3L127.7 150.5L141.7 162.7L155.6 147.1L169.5 131.6L183.5 143.5L197.4 128L211.4 140.2L225.3 124.6L239.3 108.8L253.2 176.5L267.1 161L281.1 173.2L295 157.4L309 169.6L322.9 154.1L336.9 138.5L350.8 150.5L364.7 134.9L378.7 147.1L392.6 131.6L406.6 115.8L420.5 183.5L434.5 167.9L448.4 180.1L462.3 164.6L476.3 176.5L490.2 161L504.2 145.5L518.1 157.4L532.1 141.9L546 154.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Bought 15 Jan 2026</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="229.6" y="40" style="fill:var(--muted)">Bought 31 Jan 2026</text><line x1="369.2" x2="381.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="385.2" y="40" style="fill:var(--muted)">Bought 1 Dec 2027</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>How far the real day count of an N-month warranty sits from N x 30.44 days, from addMonths() for three purchase dates. A month is a calendar month, not 30 days, so the end date lands on the same day number; a purchase on the 31st is moved to the last day of a shorter month. The wobble is only a few days, but it is the reason to type months and let the page count.</figcaption></figure>
<!-- /fig:months -->

The chart shows why months are better than days. For three purchase dates it plots the real number of days in N months minus N x 30.44. The gap stays within about 3 days, but it is never zero: 12 months is 365 days from 15 January 2026 and 366 days from 1 December 2027, because that year covers 29 February 2028.

## Where it is used

- **Household appliances and electronics**: when to test everything before cover ends.
- **Cars and bikes**: service plans and extended warranties.
- **Small businesses**: equipment cover for tools and computers.
- **Landlords**: boilers, white goods and fixtures in rented homes.

## Common mistakes

- **Counting 30 days a month.** Use calendar months, as the page does.
- **Using the wrong start date.** If cover starts on delivery or registration, enter that date.
- **Storing the receipt nowhere.** A claim usually needs proof of purchase. Photograph it and keep it with the item's name.
- **Setting no reminder.** A reminder 30 days before the end leaves time to check the item.
- **Ignoring legal rights.** Consumer law may give extra cover beyond the warranty. Check the official source for your country.

## Questions people ask

**What happens when a warranty has expired?** It shows as "expired", and the calendar file leaves it out. Check your rights as a buyer before you assume nothing is covered.

**Do repairs extend the warranty?** That depends on the terms. Read the document.

**Should I enter serial or account numbers?** No. Keep the list to names and dates. Only tick the remember box on a device you trust.
