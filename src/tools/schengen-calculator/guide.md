---
name: Schengen calculator
num: 4140
shelf: everyday
code: T1840
section: reminders-travel
title: "Schengen 90/180 day calculator: how many days can I stay in Europe?"
summary: "Enter your past and planned trips to the Schengen area. See the days used in any 180-day window, your latest legal exit and the earliest date you can come back."
status: live
ads: false
order: 4140
icon: calendar
works: offline
updated: 2026-12-08
related: [tax-residency-days, citizenship-days, flight-time-calculator]
sources:
  - "European Commission, Migration and Home Affairs, border crossing and short-stay calculator pages (home-affairs.ec.europa.eu and ec.europa.eu/assets/home/visa-calculator, checked 2026-12-08 through a stored copy of each page): short stays are limited to 90 days in any 180-day period, and the Entry/Exit System has been fully operational since 10 April 2026. Check the official source."
  - "The EU page says its own calculator 'is a helping tool only' and gives no right to stay. Same here. ETIAS start date: the page opened gave none, so it is not stated here; check the official source."
  - "The day-by-day counting is fibub's own arithmetic: entry and exit days both count, the window is the 180 days ending on the day checked."
flow:
  - { icon: calendar, label: "Add trips" }
  - { icon: clock, label: "Pick date" }
  - { icon: calculator, label: "Count" }
  - { icon: check, label: "Exit date" }
---

## What it does

The Schengen short-stay rule lets many visitors spend up to 90 days in any rolling 180-day period in the Schengen area. "Rolling" is the part that trips people up: on every single day, the border looks back 179 days and counts how many days you were inside. This tool does that count for you.

Add your past and planned trips with entry and exit dates. It shows the days used in the 180 days ending on the date you choose, how long you may stay if you enter on a planned date, your latest legal exit day, and the earliest date you could return for a stay of a length you choose. Trips that already break the rule are flagged. If you also track days for tax, [[tax-residency-days]] and [[citizenship-days]] count other kinds of days away.

## How to use it

1. Press **Add a trip** for each visit and pick the day you entered and the day you left. Overlapping trips count each day once.
2. Choose the date to check (today by default) and the date you plan to enter.
3. Type how many days you would like to stay. Read the days used, the latest exit and the earliest entry.
4. **Try an example** loads two trips so you can see how it looks; **Copy result** copies the summary.

## What each setting does

- **Check the 180 days ending on**: the day the window ends. The window is that day and the 179 days before it.
- **New trip: entering on**: the day you plan to arrive. The tool works out how many days in a row you may stay from there.
- **Days I want to stay**: used only for the earliest-entry line.

## Worked example

Trips: 1 Sep to 15 Oct 2026 (45 days) and 10 to 29 Nov 2026 (20 days). On 8 Dec 2026 that is 65 days used, so 25 are left. Entering on 8 Dec you may stay 25 days, with a latest exit on 1 Jan 2027. A 30-day stay does not fit until 3 Feb 2027, because the September days only drop out of the window then.

## FAQs

**Do entry and exit days count?** Yes, both count as days in the area. Part of a day counts as a whole day.

**Does this apply to my passport?** Only if you are a short-stay visitor. Citizens of Schengen countries, residents with a permit and long-stay visa holders follow other rules. Some bilateral agreements allow extra time in one country. Check the official source.

**What about EES and ETIAS?** The Entry/Exit System records your entries and exits automatically, so an overstay is visible to officers. Check the official source for ETIAS timing.

**Is this legal advice?** No. It is a planning aid; border officers make the decision.
