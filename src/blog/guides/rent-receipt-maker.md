---
title: "What a rent receipt needs for an HRA claim: PAN, revenue stamp and proof"
seoTitle: "What a rent receipt needs for HRA: PAN and revenue stamp"
summary: "What goes on a rent receipt for house rent allowance, when your employer asks for the landlord's PAN, when a revenue stamp is used, and how to keep proof tidy."
tools: [rent-receipt-maker, hra-exemption, india-income-tax, invoice-maker]
updated: 2026-12-05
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

