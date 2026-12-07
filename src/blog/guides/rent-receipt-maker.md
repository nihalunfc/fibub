---
title: "What a rent receipt needs for an HRA claim: PAN, revenue stamp and proof"
seoTitle: "What a rent receipt needs for HRA: PAN and revenue stamp"
summary: "What goes on a rent receipt for house rent allowance, when your employer asks for the landlord's PAN, when a revenue stamp is used, and how to keep proof tidy."
tools: [rent-receipt-maker, hra-exemption, india-income-tax, invoice-maker]
updated: 2026-12-07
sources:
  - "HRA and the landlord PAN: salaried employees claiming house rent allowance must give the employer the landlord's PAN when rent paid is more than Rs 1,00,000 in a year (Income-tax Act, 1961 section 10(13A) with Rule 2A, carried into the Income-tax Act, 2025 and Income-tax Rules, 2026; limit as stated on fibub's HRA exemption page, checked 2026-11-10; not re-confirmed against the official site on 2026-12-05). Check the official source: https://www.incometax.gov.in"
  - "Revenue stamp: a receipt for cash over Rs 5,000 is commonly stamped under the Indian Stamp Act, 1899. Stamp duty is a state matter and practice differs, so this tool only leaves a box and a note. Check the official source (your state's stamp office). Receipt wording is fibub's own."
---

A rent receipt is a short signed note from your landlord saying that you paid a stated amount of rent for a stated month. In India, salaried people hand these receipts to their employer to claim house rent allowance (HRA) under the old tax regime, so the receipts decide whether part of your HRA is left out of your taxable salary. This article explains what a good receipt says, the two limits that change what it needs (the landlord's PAN and the revenue stamp), and how the rent receipt maker builds a whole year of them in one go. It is general education, not tax advice. To see how much of your HRA is actually tax-free, use [[hra-exemption]]; to see whether the old regime is worth it at all, compare both in [[india-income-tax]].

## What it is

A receipt is evidence. Your employer cannot see your bank account, so before they cut the tax taken from your salary, they ask for papers that show rent was paid. A good receipt has:

- **Who paid and who was paid**: the tenant's and the landlord's names.
- **For what**: the address of the rented home, so the rent is tied to a place.
- **How much and when**: the amount in figures and in words, and the month it covers.
- **How it was paid**: bank transfer, UPI, cheque or cash.
- **A signature**: the landlord's, on every receipt.

Two limits change what a receipt needs:

**Landlord's PAN above Rs 1,00,000 a year.** Under the HRA rules (section 10(13A) and Rule 2A, carried into the new Act), an employee whose rent for the year is more than Rs 1,00,000 must give the employer the landlord's PAN. The test is on the yearly total, so Rs 8,334 a month or more takes you over it. The PAN has a fixed shape: five letters, four digits, one letter.

**Revenue stamp for cash over Rs 5,000.** Receipts for cash payments above Rs 5,000 are commonly stamped with a small revenue stamp under the Indian Stamp Act. Stamp duty is a state matter, so the practice varies; bank and UPI payments normally need no stamp because the transfer is its own record.

HRA is exempt only in the old regime, and only up to a limit worked from your salary and rent. Receipts prove rent; they do not raise that limit. Check the official source.

## How to use it

1. Type the landlord's and tenant's names, the rented address, and the landlord's address if you want it printed.
2. Pick the currency, type the rent for one month, and choose how it was paid.
3. Choose the first and last month, the date to print on each receipt (last day, first day or none) and a short prefix for the receipt numbers.
4. Read the messages: a PAN request appears when the monthly rent times 12 is over Rs 1,00,000, and a stamp note appears for cash rent over Rs 5,000.
5. Check the two receipts shown in the preview and the total, then press **Download PDF** (three receipts to a page) or copy the first receipt's text.
6. Print, and have the landlord sign each receipt, stamping the cash ones.

## A worked example

Ravi pays Rs 8,250 a month in cash for a flat, for April 2026 to March 2027.

- Months: April to March is **12 receipts**, numbered RR-01 to RR-12, on **4 PDF pages**.
- Total rent: 12 × Rs 8,250 = **Rs 99,000**.
- PAN: Rs 8,250 × 12 = Rs 99,000, which is **not more than Rs 1,00,000**, so the tool does not ask for it.
- Stamp: cash, and Rs 8,250 is more than Rs 5,000, so each receipt gets a **revenue stamp box**.
- Dates: with "last day of the month", April's receipt is dated **30 Apr 2026** and February's **28 Feb 2027**.
- Wording: "Received Rs. 8,250.00 (Rupees Eight Thousand Two Hundred Fifty Only) ... for the month of April 2026, paid by Cash."

If the landlord raised the rent to Rs 8,500, the yearly figure becomes Rs 1,02,000 and the PAN request appears.

## Checked with the tools

The numbers above were run through the tool's own code (`src/lib/money3/rent.ts`) in Node: `receipts()` returned 12 receipts with the dates and sentence shown, `needsPan(8250, 'INR')` returned false and `needsStamp(8250, 'INR', 'Cash')` true, and `rentPdf()` produced a 4-page PDF. A leap year is handled too: a February 2028 receipt is dated 29 Feb 2028.

The chart runs `needsPan()` and `needsStamp()` for monthly rents from Rs 2,000 to Rs 15,000, so you can see where each rule starts.

<!-- fig:limits -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="PAN is asked from Rs 8,500 a month in these steps (over Rs 1,00,000 a year); with cash, the stamp box appears above Rs 5,000. Ravi's Rs 8,250 makes Rs 99,000 a year (no PAN); Rs 8,500 makes Rs 1,02,000 (PAN asked)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>When the tool asks for PAN and a stamp box</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">When the tool asks for PAN and a stamp box</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198.8" y2="198.8" style="stroke:var(--line)"/><text x="52" y="202.8" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="145.7" y2="145.7" style="stroke:var(--line)"/><text x="52" y="149.7" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="92.5" y2="92.5" style="stroke:var(--line)"/><text x="52" y="96.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="76.8" x2="76.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="76.8" y="269" text-anchor="middle" style="fill:var(--muted)">2,500</text><line x1="170.6" x2="170.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="170.6" y="269" text-anchor="middle" style="fill:var(--muted)">5,000</text><line x1="264.5" x2="264.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="264.5" y="269" text-anchor="middle" style="fill:var(--muted)">7,500</text><line x1="358.3" x2="358.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="358.3" y="269" text-anchor="middle" style="fill:var(--muted)">10,000</text><line x1="452.2" x2="452.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="452.2" y="269" text-anchor="middle" style="fill:var(--muted)">12,500</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">15,000</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Monthly rent (Rs)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rent for 12 months (Rs thousand)</text><line x1="58" x2="546" y1="145.7" y2="145.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="140.7" text-anchor="end" style="fill:var(--muted)">Rs 1,00,000 a year</text><line x1="170.6" x2="170.6" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="174.6" y="62" text-anchor="start" style="fill:var(--muted)">cash over Rs 5,000: stamp box</text><circle cx="58" cy="226.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="67.4" cy="223.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="76.8" cy="220.1" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="86.2" cy="216.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="95.5" cy="213.7" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="104.9" cy="210.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="114.3" cy="207.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="123.7" cy="204.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="133.1" cy="201" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="142.5" cy="197.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="151.8" cy="194.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="161.2" cy="191.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="170.6" cy="188.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="180" cy="185" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="189.4" cy="181.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="198.8" cy="178.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="208.2" cy="175.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="217.5" cy="172.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="226.9" cy="169.1" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="236.3" cy="165.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="245.7" cy="162.7" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="255.1" cy="159.5" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="264.5" cy="156.3" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="273.8" cy="153.1" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="283.2" cy="149.9" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="292.6" cy="146.7" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="143.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="311.4" cy="140.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="320.8" cy="137.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="330.2" cy="134" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="339.5" cy="130.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="348.9" cy="127.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="358.3" cy="124.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="367.7" cy="121.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="377.1" cy="118" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="386.5" cy="114.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="395.8" cy="111.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="405.2" cy="108.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="414.6" cy="105.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="424" cy="102.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="433.4" cy="98.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="442.8" cy="95.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="452.2" cy="92.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="461.5" cy="89.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="470.9" cy="86.1" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="480.3" cy="83" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="489.7" cy="79.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="499.1" cy="76.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="508.5" cy="73.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="517.8" cy="70.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="527.2" cy="67" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="536.6" cy="63.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="546" cy="60.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="292.6" cy="146.7" r="5.5" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="143.6" r="5.5" style="fill:var(--ink);opacity:1"/><text x="284.6" y="136.7" text-anchor="end" style="fill:var(--ink)">Rs 8,250 and 8,500</text><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">No PAN asked</text><circle cx="175.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="186.4" y="40" style="fill:var(--muted)">PAN asked</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly rent for monthly rents from Rs 2,000 to Rs 15,000 in steps of Rs 250, coloured by needsPan() from the Rent receipt maker; the dashed upright line is where needsStamp() starts adding a revenue stamp box for cash. Ravi's Rs 8,250 sits just under the PAN line and Rs 8,500 just over it. Check the official source for the current rules.</figcaption></figure>
<!-- /fig:limits -->

## Where it is used

- **Payroll proof**: most employers collect receipts between January and March before the final tax deduction of the year.
- **Filing your return**: if you forgot to declare rent at work, you can still claim HRA in the old regime when you file, and the receipts are your backup if asked.
- **Landlords**: a numbered set is a clean record of rent received.
- **Outside India**: pick another currency and leave the PAN empty to give any tenant a monthly receipt; for a one-off bill, [[invoice-maker]] fits better.

## Common mistakes

- **Unsigned receipts.** A printout alone proves little. Have every receipt signed, ideally when the rent is paid.
- **Rent changed mid-year.** The tool uses one amount for the whole range. Make two batches (for example April to September, then October to March) and give the second a different prefix so the numbers do not repeat.
- **Cash with no trail.** Large cash rents invite questions. Paying by bank or UPI gives you a second record next to the receipt.
- **Paying rent to a close family member without a real arrangement.** It can be allowed, but the landlord must declare the rent as income. Check the official source.

## Questions people ask

**Is a rental agreement also needed?** Many employers ask for one, especially for larger rents. Keep a copy with the receipts.

**What if my landlord has no PAN?** The rules allow a declaration from the landlord in that case. Ask your payroll team for their form.

