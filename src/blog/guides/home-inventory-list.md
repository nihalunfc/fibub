---
title: "How to prove what you owned after a loss: what to record for each item"
seoTitle: "What to record for each belonging to prove what you owned"
summary: "What to write down for each belonging so you can show an insurer what you had: value, date, serial number, photos and receipts, and how room totals help."
tools: [home-inventory-list, home-inventory, underinsurance-check, insurance-terms]
updated: 2026-12-06
sources:
  - "Totals are simple sums of the values you type. How an insurer counts an item (replacement cost or its worn value) is set by the policy: check the policy wording and the official source."
---

After a fire, a flood or a burglary, most people cannot name everything they owned. A claim that says "some electronics and kitchen things" is slow to settle; one that lists the make, the serial number and what it would cost to buy again is much easier to check. This article explains what to record for each belonging and how a list by room is put together. It is general information; insurers and countries differ, so check your policy and the official source. To compare the total with your cover, use the [[underinsurance-check]]; for the words in a policy, read [[insurance-terms]]; and for a longer version that also works out wear and life of each item, see the [[home-inventory]] tool.

## What it is

An inventory is a list with the same few facts for every item.

- **Room**: it keeps the list in the order you walk through the house.
- **Item**: a short name, such as "Laptop".
- **Purchase date**: shows age, which may matter to how a policy pays.
- **Value**: usually what it would cost to buy the item again today. Which figure your insurer uses (replacement cost or a worn value) is set by the policy.
- **Serial number**: on a label, box or receipt. This is the strongest proof that you owned that exact item. Do not type ID or card numbers.
- **Notes**: brand, model, size and condition.

Totals are plain sums. The tool adds each room and then the whole home. Rooms are matched without regard to capital letters or stray spaces, and an item with no room goes under "No room". A negative or unreadable value counts as zero, and the page tells you which items still have none.

The list does not hold photos. Take them on your phone and keep them in a folder named after each room. Receipts and manuals can go in the same place.

## How to use it

1. Pick your currency.
2. Add an item for each thing, filling in the room, name, date, value, serial number and notes. A new row copies the room of the last one.
3. Read "Totals by room".
4. Download the CSV for a spreadsheet or the PDF to send, and keep a copy somewhere off your device, such as an email to yourself.

## A worked example

A made-up flat with 12 items gives these room totals (in any currency):

- Bedroom: laptop 1,100 + bed and mattress 850 + wardrobe 300 = **2,250**.
- Living room: television 640 + sofa 900 + bookshelf 120.50 = **1,660.50**.
- Kitchen: fridge 750 + microwave 95.99 + knife set 60 + coffee machine 180 = **1,085.99**. The coffee machine was typed with "kitchen " in lower case and a trailing space, and still counts under Kitchen.
- No room: bicycle **420**. Hall: coats and umbrella stand **145**.

The whole home is 2,250 + 1,660.50 + 1,085.99 + 420 + 145 = **5,561.49**. The CSV has 12 rows sorted by room and then name. A text that starts with an equals sign, such as `=SUM(A1)`, is saved as `'=SUM(A1)` so a spreadsheet does not run it as a formula.

## Checked with the tools

The totals above were run through the list's own code (`src/lib/home-inventory-list.ts`) in Node: `byRoom()` returned the five rooms in that order with their counts, `grand()` returned 5,561.49, and `csvRows()` returned 12 rows below the header (Room, Item, Purchase date, Value, Serial number, Notes) with the formula guard from `safe()`.

<!-- fig:rooms -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 290" role="img" aria-label="Room totals from byRoom(): Bedroom 2250, Living room 1660.5, Kitchen 1085.99, No room 420, Hall 145; whole home 5561.49." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where the value sits, room by room</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the value sits, room by room</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--line)"/><text x="52" y="248" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="162.5" y2="162.5" style="stroke:var(--line)"/><text x="52" y="166.5" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="80.9" y2="80.9" style="stroke:var(--line)"/><text x="52" y="84.9" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="106.8" x2="106.8" y1="244" y2="248" style="stroke:var(--muted)"/><text x="106.8" y="261" text-anchor="middle" style="fill:var(--muted)">Bedroom</text><line x1="204.4" x2="204.4" y1="244" y2="248" style="stroke:var(--muted)"/><text x="204.4" y="261" text-anchor="middle" style="fill:var(--muted)">Living room</text><line x1="302" x2="302" y1="244" y2="248" style="stroke:var(--muted)"/><text x="302" y="261" text-anchor="middle" style="fill:var(--muted)">Kitchen</text><line x1="399.6" x2="399.6" y1="244" y2="248" style="stroke:var(--muted)"/><text x="399.6" y="261" text-anchor="middle" style="fill:var(--muted)">No room</text><line x1="497.2" x2="497.2" y1="244" y2="248" style="stroke:var(--muted)"/><text x="497.2" y="261" text-anchor="middle" style="fill:var(--muted)">Hall</text><line x1="58" x2="546" y1="244" y2="244" style="stroke:var(--muted)"/><text x="302" y="282" text-anchor="middle" style="fill:var(--ink)">Room (largest total first)</text><text transform="translate(14 138) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Room total (replacement value)</text><circle cx="106.8" cy="60.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="108.6" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="155.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="399.6" cy="209.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="497.2" cy="232.2" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="282" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Room totals for a made-up flat of 12 items, from byRoom(). Rooms are grouped without regard to capitals or stray spaces ("Kitchen" and "kitchen " are one room), an item with no room goes under "No room", and the dots add up to the figure grand() gives for the whole home.</figcaption></figure>
<!-- /fig:rooms -->

The chart shows each room's total from largest to smallest. The bedroom, with the laptop and bed, is about 40 percent of the whole, which is where a missing item would hurt most.

## Where it is used

- **Home and contents insurance**: the list you give with a claim.
- **Moving house**: knowing what the movers carry and what it is worth.
- **Renting and sharing flats**: who owns which item.
- **Estates and downsizing**: a record of what a household holds.

## Common mistakes

- **Writing only a category.** "Electronics: 3,000" does not help. List each item.
- **Using the price you paid, not the price to replace.** Many policies pay by replacement cost or by a worn value. Read the wording.
- **Skipping serial numbers.** Take a photo of the label and write the number.
- **Keeping the only copy at home.** A fire takes the list too. Email it or store it in a cloud folder.
- **Never updating it.** Add new purchases and remove items you sold.

## Questions people ask

**Do I need to list cheap things?** You can list them by group, such as "kitchen utensils, 60", but give expensive items their own rows.

**Should the list be sent to my insurer?** Only if they ask. Keep it ready and check your policy and the official source for what a claim needs.

**Is the list stored anywhere?** Only in your browser, and only if you tick the box to remember it on this device. Serial numbers and notes are then kept there too, and Clear removes them.
