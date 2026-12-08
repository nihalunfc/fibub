---
title: "What a work order is and what to put on one"
seoTitle: "What a work order is and what to put on one"
summary: "What a work order records, how it differs from a quote, purchase order and invoice, and how the total is built from parts, labour and tax."
tools: [work-order-maker, invoice-maker, purchase-order-maker, timesheet]
updated: 2026-12-08
sources:
  - "Standard arithmetic, no outside rates. Tax is whatever rate the user types; check the official source (your tax office) for the rate and for whether labour is taxed where you work."
---

Anyone who does jobs for other people, from a plumber to an office cleaner or a facilities team, needs one page that says what will be done, where, by whom and what it used. That page is the work order. This guide explains what goes on one, how it differs from the other business documents, and how its total is worked out. To make your own, try the [[work-order-maker]]; the finished job can be billed with [[invoice-maker]], materials bought in for it with [[purchase-order-maker]], and hours tracked in [[timesheet]].

## What it is

A **work order** is an instruction and a record at the same time. Before the job it tells the worker what to do; after the job it shows what was done, what was used and who agreed it was complete. A good one has:

- a **number and date**, so it can be found again;
- the **customer** and the **job location**, which are often different;
- a **checklist of tasks**, so nothing is missed;
- **parts and materials**, with quantity and price;
- **labour**, in hours at a rate;
- a **priority**, a scheduled day and who is assigned;
- **notes**, such as access instructions or warranty;
- a **sign-off**, where the customer confirms the work is done.

It is not an invoice. A quote or estimate says what the job might cost; a work order authorises and records the job; a purchase order buys materials from a supplier; the invoice asks for payment. Many small firms use the work order as the base for the invoice, copying the lines across.

## How to use it

1. Fill in your company, the customer and the job address.
2. Give the order a number and a date, and set the priority and who is assigned.
3. Type each task on its own line to get a checklist.
4. Add every part with quantity and price, and each labour line with hours and rate.
5. Enter the tax rate and say whether it covers labour, then add notes.
6. Download or print it, and have the customer sign at the bottom when done.

## A worked example

A repair uses 3 fittings at 18.40 each (55.20) and one valve at 65.00, so parts are 120.20. Labour is 3.5 hours at 55.00, which is 192.50. The subtotal is 312.70. With 8% tax on parts and labour the tax is 25.02 and the total is 337.72. If labour is not taxed where you work, tax is 8% of 120.20 = 9.62 and the total is 322.32.

## Checked with the tools

The numbers above come from the tool's own code, `src/lib/everyday/work-order-maker.ts`, run in Node: `woTotals()` gave parts 120.20, labour 192.50, tax 25.02 and total 337.72, and 322.32 with tax on parts only. The chart runs `woTotals()` for a job with two taps and rising hours of labour under both tax choices.

<!-- fig:total -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With two taps at 24.50 and 10 percent tax, 2.5 hours of labour gives a total of 218.90 if tax is on parts and labour and 203.90 if tax is on parts only; the gap grows by 6.00 for every hour." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Job total by hours worked</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Job total by hours worked</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="192.7" y2="192.7" style="stroke:var(--line)"/><text x="52" y="196.7" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Labour (hours at 60.00)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total with 10% tax (dollars)</text><path d="M58 250.6L88.5 237.6L119 224.5L149.5 211.4L180 198.3L210.5 185.2L241 172.1L271.5 159.1L302 146L332.5 132.9L363 119.8L393.5 106.7L424 93.6L454.5 80.6L485 67.5L515.5 54.4L546 41.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250.6L88.5 238.7L119 226.8L149.5 215L180 203.1L210.5 191.2L241 179.3L271.5 167.4L302 155.5L332.5 143.6L363 131.7L393.5 119.8L424 107.9L454.5 96L485 84.1L515.5 72.2L546 60.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">tax on parts and labour</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="265.6" y="40" style="fill:var(--muted)">tax on parts only</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Totals from woTotals() in src/lib/everyday/work-order-maker.ts for two taps at 24.50 each plus labour at 60.00 an hour. Where labour is taxed, each extra hour adds 66.00; where it is not, each hour adds 60.00.</figcaption></figure>
<!-- /fig:total -->

## Where it is used

- **Trades and repairs:** plumbers, electricians, HVAC and appliance engineers.
- **Property and facilities:** maintenance requests from tenants, passed to a contractor.
- **Workshops and garages:** one sheet per vehicle or machine.
- **Events and installs:** set-up jobs with a team, a place and a sign-off.
- **Cleaning and grounds care:** a repeatable checklist for each visit, with the customer's initials as proof.

## Common mistakes

- **Vague tasks.** "Fix leak" is hard to sign off; "Replace kitchen tap and test" is clear.
- **No sign-off.** Without it, a disagreement about whether the job was finished has no record.
- **Mixing estimate and final price.** Say on the page when the total is an estimate and what could change it.
- **Wrong tax base.** Labour is taxed in some places and not in others; check the official source.
- **Reusing the number.** Each order needs its own number, so use the next one every time.

## Questions people ask

**Should the customer get a copy before the work starts?** Yes, it helps both sides agree what is included. Extra work can be added to a new order.

**Who keeps the signed copy?** Both. A photo or scan of the signed page is enough for most small jobs.

**Can I use one for work I do for myself?** Yes. Landlords, clubs and teams use work orders to log repairs and show who did what and when.

**Does a work order replace a contract?** No. For big jobs use a written contract and keep the work order as the job record.
