---
title: "How a petty cash float works, and why the box should always add up"
summary: "What petty cash is, how the imprest float and the refill work, how to find why the box is over or short, and a checked running-balance example."
tools: [petty-cash-log, cash-counter, expense-tracker, daily-close]
updated: 2026-12-06
sources:
  - "The imprest method (a fixed float refilled to the same amount) is a standard bookkeeping practice. How petty cash is recorded for tax differs by country and business, so check the official source or ask your accountant."
  - "Balances are standard addition and subtraction in whole cents, with no outside rates."
---

Every office, shop and club has a tin of cash for small bills, and almost every tin has the same problem: nobody knows why it is short. This guide explains how a petty cash float works so the box and the book agree. Count the notes and coins with the [[cash-counter]], record bigger costs in the [[expense-tracker]], and for a shop's end-of-day totals try [[daily-close]].

## What it is

**Petty cash** is a small amount of cash kept for low-value costs such as stamps, tea, a taxi or a courier fee, so staff do not have to raise paperwork for each one. Because cash leaves no bank trail, the only protection is a good log.

The usual method is the **imprest system**:

1. Pick a fixed **float**, say 200.00. This is what the box holds when it is full.
2. Every time someone takes cash, they leave a **receipt** or voucher, and the spend is written in the log.
3. At any moment, **cash in the box + receipts = the float**.
4. When the cash runs low, **refill** the box by exactly the amount spent. Refilling is the same as adding up the receipts since the last refill.

The two numbers to know are:

- **Book balance** = opening float + top-ups - spends. This is what the box should hold.
- **Difference** = cash counted - book balance. Zero means the book is right. A negative number means the box is short, a positive one means it is over.

A short box usually means a missing receipt or an unrecorded spend. An over box usually means an unrecorded top-up or a wrong amount typed. Neither tells you to blame anyone; both tell you to check the receipts.

## How to use it

1. Open the [[petty-cash-log|petty cash book]] and type the opening float, the cash in the box on day one.
2. Add an entry for each movement: choose Spend or Top-up, then the amount, the category, the receipt number and a short note.
3. Watch the balance after every line. A line under it says how much to top up to get back to the float.
4. When you count the box, type the total under the count heading to see the difference.
5. Download a PDF, Word file, image or CSV to file with your records. Saving the log in the browser is off unless you tick the keep box.

## A worked example

A float of 150.00. During the week:

- 23.40 on printer paper (Office supplies)
- 18.00 on a courier (Postage and courier)
- 9.50 on milk and coffee (Refreshments)
- 32.00 on a replacement chair part (Office supplies)

Spends total 82.90, so the book balance is 150.00 - 82.90 = **67.10**. To get back to the float you refill **82.90**. By category, office supplies took 55.40, the courier 18.00 and refreshments 9.50.

Now count the box. If it holds 62.00, the difference is 62.00 - 67.10 = **-5.10**, so the cash is short and you look for a missing receipt. If it holds 70.00 you are **2.90 over**, so look for a top-up or a spend entered for too little.

## Checked with the tools

The example was run through the log's own code (`ledger()`, `reconcile()` and `toCents()` in `src/lib/money/petty-cash-log.ts`): the balance came to 67.10, the spend to 82.90, the categories to 55.40, 18.00 and 9.50, and a count of 62.00 gave a short-by-5.10 message. `toCents("1,200.5")` reads as 1200.50, and text that is not a number is rejected. The chart uses a different, longer made-up month on a 200.00 float, with eight spends and two top-ups, and plots the balance after each entry.

<!-- fig:balance -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="The balance falls from 200.00 to 63.00 at its lowest and ends at 63.00 after two top-ups." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Running balance of a 200.00 float</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Running balance of a 200.00 float</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="156.3" y2="156.3" style="stroke:var(--line)"/><text x="52" y="160.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="78.6" y2="78.6" style="stroke:var(--line)"/><text x="52" y="82.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="155.6" y="251" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="253.2" y="251" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="350.8" y="251" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="448.4" y="251" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Entry number (0 is the opening float)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Balance in the book</text><line x1="58" x2="546" y1="78.6" y2="78.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="73.6" text-anchor="end" style="fill:var(--muted)">Float 200.00</text><path d="M58 78.6L106.8 88.3L155.6 123.3L204.4 84.4L253.2 90.9L302 115.3L350.8 132.4L399.6 179L448.4 148L497.2 161.9L546 185.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="78.6" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="106.8" cy="88.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="155.6" cy="123.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="204.4" cy="84.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="253.2" cy="90.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="115.3" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="350.8" cy="132.4" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="399.6" cy="179" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="448.4" cy="148" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="497.2" cy="161.9" r="3.5" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="185.1" r="3.5" style="fill:var(--c-tools);opacity:1"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Ten made-up entries through ledger(): eight spends and two top-ups on a 200.00 float. The balance never goes below zero here; the two small rises are the top-ups.</figcaption></figure>
<!-- /fig:balance -->

The balance only falls on spends and rises on top-ups. The biggest single drop is the 60.00 repairs spend, which is the first line to question if the box is short. A log shows patterns like this far better than a pile of receipts.

## Where it is used

- **Shops and cafes.** Float for change, parcels and small supplies.
- **Offices.** Tea, postage and last-minute stationery.
- **Clubs and committees.** A small cash tin for events, with a treasurer who checks the book.
- **Site work.** A foreman's float for fuel and small tools.

## Common mistakes

- **Lending from the tin.** An IOU is not a receipt. Log it as a spend or keep the cash out of the box.
- **Spending without a receipt.** Ask for one, or write a short note and have it signed.
- **Letting the float grow.** If the float is topped up from unrelated cash, the count stops meaning anything. Refill exactly the amount spent.
- **Counting only now and then.** A count every week catches a problem while people still remember.
- **Mixing personal and business money.** Keep the tin for the business only.

## Questions people ask

**How big should a float be?** Big enough for a few weeks of small costs but small enough to be a minor loss if it goes missing. Many businesses choose something between one and four weeks of typical spending.

**Who should hold the tin?** One named person, with a second person to count it now and then. That keeps honest people honest and covers them if something goes missing.

**Should small spends go in the log at all?** Yes. Ten small spends without receipts are exactly how a box ends up short.
