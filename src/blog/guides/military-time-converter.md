---
title: "Why the 24-hour clock exists and how to read military time"
seoTitle: "How to read military time and say it aloud"
summary: "Why the 24-hour clock avoids AM and PM mix-ups, how four-digit times are read and spoken, and what the letter on the end of a time means."
tools: [military-time-converter, world-clock, time-decimal-converter, date-calculator]
updated: 2026-12-08
sources:
  - "24-hour clock and spoken forms: common military, aviation and healthcare practice; standard arithmetic, no outside rates. Not re-opened on 2026-12-08."
  - "Time zone letters: the NATO military time zone designators (A to M without J, N to Y, Z for UTC). Not re-opened on 2026-12-08; check the official source for operational use."
---

If you have ever read a rota, a flight ticket or a hospital chart that says 1930, you have met the 24-hour clock, which armed forces, pilots, nurses and railways use because it cannot be misread. This guide explains how it works and why. When you need an answer straight away, the [[military-time-converter]] does both directions at once; to line a time up with another city use the [[world-clock]], and to add up a shift in hours and minutes use the [[time-decimal-converter]].

## What it is

An ordinary 12-hour clock repeats itself: 7 o'clock happens twice a day, so we add AM or PM to tell them apart. People forget the letters, mishear them, or miss them on a bad photocopy. The 24-hour clock fixes this by counting the hours once, from 00 at midnight to 23 an hour before the next midnight. Every time of day then has exactly one name.

The written form is four digits, hours then minutes: **0745** is 7:45 in the morning, **1945** is 7:45 in the evening. For hours before 10 you keep the leading zero, so 7 AM is 0700 and not 700. The rule to go from 24-hour to 12-hour is short:

- Hours 00 is 12 AM (midnight).
- Hours 01 to 11 are the same hour, AM.
- Hour 12 is 12 PM (noon).
- Hours 13 to 23: subtract 12 and call it PM.

Going back, 12 AM becomes 00, 12 PM stays 12, and any other PM hour adds 12. Minutes never change.

**Saying it aloud.** On the hour the form is "hundred hours": 1500 is "fifteen hundred hours", 0800 is "zero eight hundred hours". With minutes you read the two pairs of digits: 1830 is "eighteen thirty", 0745 is "zero seven forty-five". A zero in the minutes is spoken as "oh": 1405 is "fourteen oh five". Midnight is "zero hundred hours".

**The letter on the end.** Military times are often followed by a zone letter, such as 1830Z. Z ("Zulu") means UTC. The letters A to M (J is skipped) run one to twelve hours east of UTC, and N to Y run one to twelve hours west. The letters count whole hours and ignore daylight saving, and what matters operationally should be checked with the official source.

## How to use it

1. Type the 24-hour time in the first box, as 1830 or 18:30. Leading zeros are optional.
2. Read the 12-hour answer under it, with midnight or noon named when it is one.
3. To go the other way, set the hour, minute and AM or PM in the second box.
4. Pick your hours from UTC if you need a zone letter.
5. Use the 24-row chart at the bottom to check any hour at a glance.

## A worked example

A night nurse starts at 1915 and finishes at 0730 the next morning. 1915 is 19 minus 12 = 7, so 7:15 PM. 0730 is 7:30 AM. The shift runs from 1915 to 2400, which is 4 hours 45 minutes, and then 0000 to 0730, which is 7 hours 30 minutes: 12 hours 15 minutes in total. In words the start is "nineteen fifteen hours" and the finish "zero seven thirty hours". Written in UTC it would carry a Z, for example 0730Z.

## Checked with the tools

The converter's own function, `to12()` in `src/lib/everyday/military-time-converter.ts`, was used for every hour. The chart shows the clock hour a 12-hour clock displays at each of the 24 hours, which is why every number from 1 to 12 appears twice and why AM and PM are needed. The checks returned 12 at 0000, 12 at 1200, 7 at 1900 and 11 at 2300, and the converter said 0000 as "zero hundred hours", matching the rules above.

<!-- fig:hours -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Hours 0 and 12 both show as 12 (12 and 12), and 7 appears at 7 and at 19 (7 and 7)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The 12-hour clock repeats; the 24-hour clock does not</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The 12-hour clock repeats; the 24-hour clock does not</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="191.9" y2="191.9" style="stroke:var(--line)"/><text x="52" y="195.9" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="149.8" y2="149.8" style="stroke:var(--line)"/><text x="52" y="153.8" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="65.7" y2="65.7" style="stroke:var(--line)"/><text x="52" y="69.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="121.7" x2="121.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="121.7" y="251" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="185.3" x2="185.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="185.3" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="249" x2="249" y1="234" y2="238" style="stroke:var(--muted)"/><text x="249" y="251" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="312.6" x2="312.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="312.6" y="251" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="376.3" x2="376.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="376.3" y="251" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="439.9" x2="439.9" y1="234" y2="238" style="stroke:var(--muted)"/><text x="439.9" y="251" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="503.6" x2="503.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="503.6" y="251" text-anchor="middle" style="fill:var(--muted)">21</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">23</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">24-hour time (hour)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hour shown on a 12-hour clock</text><path d="M58 32L79.2 217.2L100.4 200.3L121.7 183.5L142.9 166.7L164.1 149.8L185.3 133L206.5 116.2L227.7 99.3L249 82.5L270.2 65.7L291.4 48.8L312.6 32L333.8 217.2L355 200.3L376.3 183.5L397.5 166.7L418.7 149.8L439.9 133L461.1 116.2L482.3 99.3L503.6 82.5L524.8 65.7L546 48.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From to12() in the military time converter's code. Each 12-hour reading appears twice a day, once in the morning and once in the evening, so a 24-hour hour is needed to tell them apart.</figcaption></figure>
<!-- /fig:hours -->

## Where it is used

- **Armed forces and emergency services**, where a misheard AM or PM could send help to the wrong time.
- **Aviation and shipping**, which also use UTC with the Z letter so crews in different zones share one clock.
- **Hospitals**, for medicine rounds and charts that must be exact.
- **Railways, buses and event schedules** in most of the world, where the 24-hour clock is the everyday norm.
- **Computers and logs**, where times are stored as 24-hour values so they sort correctly.

## Common mistakes

- **Treating 12 AM as noon.** 12 AM is midnight (0000) and 12 PM is noon (1200). Check by remembering that the 12-hour clock restarts at 12, not at 0.
- **Forgetting to subtract 12.** 1530 is 3:30 PM, not 15:30 PM. Subtract 12 from any hour above 12.
- **Writing 7:00 as 700.** Keep four digits: 0700. Without the zero people may read it as 7 hundred.
- **Mixing 0000 and 2400.** 0000 is the start of a day, and 2400 is only used for the end of a day.
- **Ignoring daylight saving with zone letters.** The letters follow standard whole-hour offsets, so check them in summer.

## Questions people ask

**Is military time the same as the 24-hour clock?** The clock is the same. The "military" part is the four-digit writing without a colon and the spoken style such as "hundred hours".

**Why is there no 2401?** The day ends at 2400, which is the same instant as 0000 the next day, so minutes after midnight belong to 0001 and onward.

**How do I read 0000Z?** It means midnight UTC: the first minute of the day in Zulu time.
