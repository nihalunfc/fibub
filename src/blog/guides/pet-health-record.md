---
title: "How to keep track of your pet's vaccines, medicines and weight"
summary: "Why a single pet record beats loose papers: how due dates become overdue, due soon and later, how weight trends show change, and what to ask your vet."
tools: [pet-health-record, pet-food-calculator, dog-age-calculator, ics-calendar-tool]
updated: 2026-12-06
sources:
  - "Due dates are the dates you type, taken from your vet's advice. The page does not know which vaccines or treatments your pet needs. Calendar file: iCalendar format, RFC 5545 (IETF)."
  - "Ask your vet which vaccines, medicines and check-ups suit your pet and your country, and check the official source. This is a record keeper, not medical advice."
---

A pet's care is a pile of small dates: a vaccine this spring, a flea treatment every few weeks, a check-up next autumn, and a weight that slowly changes. Most people keep these in a drawer, a phone photo or the vet's memory. This guide explains how a simple shared record turns those scraps into a list you can act on, and it is for anyone who looks after a dog, cat, rabbit or other pet. When the record shows a weight, the [[pet-food-calculator]] can help you rethink portions, the [[dog-age-calculator]] gives a rough idea of life stage, and the [[ics-calendar-tool]] is there if you want to build a reminder by hand.

## What it is

A health record is a list of events, each with a **pet**, a **type** (vaccine, medicine, vet visit, weight or other), the **date it happened**, a short **note** such as "Rabies", and sometimes a **next due** date. The date it happened is history. The next due date is the useful part, because it says when the next action is needed.

Each next due date is turned into days left by simple counting:

**days left = next due date − today**

- A negative number means **overdue**.
- 0 to 30 days means **due soon**.
- More than 30 days means **later**.

One rule keeps the list tidy: when two records share the same pet, type and note, only the newest one's due date counts. So adding this year's rabies shot quietly replaces last year's reminder, and you never see a stale overdue line for something already done.

Weights are collected for each pet and sorted by date. The record reports the first weight, the latest weight and the change between them. A single weigh-in tells you little; a series tells you whether the number is steady, rising or falling.

The dates are always ones you type from your vet's advice. The page does not know what your pet needs. It keeps score of what you were told.

## How to use it

1. Add a record for each past event: choose the pet's name, the type, the date and a note. If the vet gave a next date, type it in the next due box.
2. For a weigh-in, choose Weight and type the number, using kg or lb throughout.
3. Read **Coming up** to see the due and overdue items, with the days left for each.
4. Read **Weights** for each pet's change and **History** for the full list, newest first.
5. Press **Print** to take the record to the vet, or **Download reminders (.ics)** to add the future dates to your calendar, with an alarm a few days ahead.
6. Tick "Remember my records on this device" only if you want them kept here next time. Do not type microchip or licence numbers.

## A worked example

Take a made-up dog, Milo, and fix "today" as 8 December 2026. The record has six next due dates:

- Rabies vaccine, due 15 days ago: **overdue**.
- Dental check, due 3 days ago: **overdue**.
- Flea treatment, due in 5 days: **due soon**.
- Worming, due in 30 days: **due soon** (30 days counts).
- Check-up, due in 165 days: **later**.
- Booster, due in 335 days: **later**.

The page's summary line would read "4 things to do: 2 overdue, 2 due within 30 days." Milo's eight weigh-ins went from 9.1 kg to 19.6 kg, a change of **+10.5 kg** over 8 weigh-ins, which is what you expect from a growing dog.

## Checked with the tools

Every number above came from the record's own code (`src/lib/pet-health-record.ts`) run in Node: `dues()` produced the days left and the overdue, soon and later labels, including the 30-day boundary, and `weights()` gave the first weight, latest weight and change. The records are made up, not real pets.

<!-- fig:due -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Six made-up pet records through dues(): Rabies -15 days (overdue), Dental -3 days (overdue), Flea 5 days (soon), Worming 30 days (soon), Check-up 165 days (later), Booster 335 days (later)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Days left until each next due date</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Days left until each next due date</text><line x1="58" x2="546" y1="213.8" y2="213.8" style="stroke:var(--line)"/><text x="52" y="217.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="163.3" y2="163.3" style="stroke:var(--line)"/><text x="52" y="167.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="62.3" y2="62.3" style="stroke:var(--line)"/><text x="52" y="66.3" text-anchor="end" style="fill:var(--muted)">300</text><line x1="98.7" x2="98.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="98.7" y="251" text-anchor="middle" style="fill:var(--muted)">Rabies</text><line x1="180" x2="180" y1="234" y2="238" style="stroke:var(--muted)"/><text x="180" y="251" text-anchor="middle" style="fill:var(--muted)">Dental</text><line x1="261.3" x2="261.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="261.3" y="251" text-anchor="middle" style="fill:var(--muted)">Flea</text><line x1="342.7" x2="342.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="342.7" y="251" text-anchor="middle" style="fill:var(--muted)">Worming</text><line x1="424" x2="424" y1="234" y2="238" style="stroke:var(--muted)"/><text x="424" y="251" text-anchor="middle" style="fill:var(--muted)">Check-up</text><line x1="505.3" x2="505.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="505.3" y="251" text-anchor="middle" style="fill:var(--muted)">Booster</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Records, soonest first</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Days left (below 0 = overdue)</text><line x1="58" x2="546" y1="213.8" y2="213.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="208.8" text-anchor="end" style="fill:var(--muted)">due today</text><line x1="58" x2="546" y1="198.7" y2="198.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="98.7" cy="221.4" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="215.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="261.3" cy="211.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="342.7" cy="198.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="130.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="505.3" cy="44.6" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Six made-up records for a dog, sorted and labelled by dues(). The dashed lines mark today and the 30-day "due soon" line. Dental and rabies are overdue, flea and worming are due soon, the rest are later.</figcaption></figure>
<!-- /fig:due -->

The chart shows each due date as days left, with a line at today and another at the 30-day "due soon" mark. Next, the weigh-ins as `weights()` reads them.

<!-- fig:weights -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="Eight made-up weigh-ins; weights() reports 9.1 kg to 19.6 kg, a change of +10.5 kg over 8 weigh-ins." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Milo's weight, as the Weights section reads it</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Milo's weight, as the Weights section reads it</text><line x1="58" x2="546" y1="186" y2="186" style="stroke:var(--line)"/><text x="52" y="190" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="116" y2="116" style="stroke:var(--line)"/><text x="52" y="120" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="46" y2="46" style="stroke:var(--line)"/><text x="52" y="50" text-anchor="end" style="fill:var(--muted)">20</text><line x1="110.3" x2="110.3" y1="214" y2="218" style="stroke:var(--muted)"/><text x="110.3" y="231" text-anchor="middle" style="fill:var(--muted)">-250</text><line x1="197.4" x2="197.4" y1="214" y2="218" style="stroke:var(--muted)"/><text x="197.4" y="231" text-anchor="middle" style="fill:var(--muted)">-200</text><line x1="284.6" x2="284.6" y1="214" y2="218" style="stroke:var(--muted)"/><text x="284.6" y="231" text-anchor="middle" style="fill:var(--muted)">-150</text><line x1="371.7" x2="371.7" y1="214" y2="218" style="stroke:var(--muted)"/><text x="371.7" y="231" text-anchor="middle" style="fill:var(--muted)">-100</text><line x1="458.9" x2="458.9" y1="214" y2="218" style="stroke:var(--muted)"/><text x="458.9" y="231" text-anchor="middle" style="fill:var(--muted)">-50</text><line x1="546" x2="546" y1="214" y2="218" style="stroke:var(--muted)"/><text x="546" y="231" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Days before today</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Weight (kg)</text><path d="M75.4 198.6L127.7 166.4L180 135.6L232.3 113.2L284.6 89.4L336.9 74L441.4 58.6L537.3 51.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="75.4" cy="198.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="127.7" cy="166.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="180" cy="135.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="232.3" cy="113.2" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="284.6" cy="89.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="336.9" cy="74" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="441.4" cy="58.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="537.3" cy="51.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Eight made-up weigh-ins for a growing dog. weights() keeps the first and latest and reports 9.1 kg to 19.6 kg, +10.5 kg over 8 weigh-ins. Growth slows as the dog nears full size.</figcaption></figure>
<!-- /fig:weights -->

## Where it is used

- **Everyday pet care.** One list for vaccines, worming, flea and tick treatment and check-ups, so none slip by.
- **Boarding and travel.** Kennels, groomers and airlines often ask for proof of vaccination. A printed record is easy to hand over. Always check the official source for what a given country or kennel requires.
- **Several pets or a family.** Each pet's records stay grouped by name, and anyone in the home can see what is due.
- **Weight watching.** Slow, steady weight gain in an adult pet is worth raising with your vet, and a record makes the trend clear. It is an estimate of change, not a diagnosis.

## Common mistakes

- **Typing the date the vet said, not the date due.** The next due box wants the day the next dose or visit is needed.
- **Different spellings for one thing.** "Rabies" and "rabies shot" count as different notes, so the old due date stays. Use the same words each time.
- **Mixing kg and lb.** Pick one unit for all weigh-ins, otherwise the change is meaningless.
- **Treating the page as medical advice.** It cannot tell which vaccines or treatments your pet needs. Ask your vet.
- **Forgetting the pet's name on a record.** Weights are grouped by name, so a blank name goes under "My pet".

## Questions people ask

**Why does an old rabies reminder disappear?** Because a newer record with the same pet, type and note replaces it. This keeps only the latest due date for each thing.

**Is "due soon" the same for every item?** Yes, it is 30 days for all of them. The calendar reminder, which you set separately, can ring earlier or later.

**Is the record stored online?** No. It stays in your browser, and only if you tick the box to remember it.
