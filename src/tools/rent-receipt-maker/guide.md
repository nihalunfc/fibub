---
name: Rent receipt maker
num: 3125
shelf: documents
code: T1106
section: templates
title: "Rent receipt maker: monthly rent receipts for HRA, free PDF"
summary: "Make rent receipts for every month in a date range, with landlord, tenant, address, amount and payment mode. Adds the landlord PAN when yearly rent is over Rs 1,00,000 for HRA claims and leaves a revenue stamp box for cash rent over Rs 5,000. Download as a PDF."
status: live
ads: false
order: 3125
icon: sliders
works: offline
updated: 2026-12-05
related: [invoice-maker, letter-builder, hra-exemption, india-income-tax, prorated-rent]
sources:
  - "HRA and the landlord PAN: salaried employees claiming house rent allowance must give the employer the landlord's PAN when rent paid is more than Rs 1,00,000 in a year (Income-tax Act, 1961 section 10(13A) with Rule 2A, carried into the Income-tax Act, 2025 and Income-tax Rules, 2026; limit as stated on fibub's HRA exemption page, checked 2026-11-10; not re-confirmed against the official site on 2026-12-05). Check the official source: https://www.incometax.gov.in"
  - "Revenue stamp: a receipt for cash over Rs 5,000 is commonly stamped under the Indian Stamp Act, 1899. Stamp duty is a state matter and practice differs, so this tool only leaves a box and a note. Check the official source (your state's stamp office). Receipt wording is fibub's own."
flow:
  - { icon: pencil, label: "Details" }
  - { icon: calendar, label: "Months" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "PDF" }
---

## What it does

Many employers ask for rent receipts as proof when you claim house rent allowance (HRA). This tool makes one receipt per month for any range of months you choose, such as April to March, and puts them on a PDF, three to a page, ready to print and sign. Each receipt says who paid how much, to whom, for which property and which month, with the amount in words and the payment mode.

When yearly rent is over Rs 1,00,000, the tool reminds you that your employer will want the landlord's PAN, and prints it on each receipt. For cash rent over Rs 5,000 a month it leaves a box for a revenue stamp. It works for any currency, so you can use it for rent anywhere. See how much HRA you can claim with [[hra-exemption]], work out your tax with [[india-income-tax]], or make a one-off receipt or invoice with [[invoice-maker]].

## How to use it

1. Type the landlord's and tenant's names, the rented address and, if needed, the landlord's PAN.
2. Pick the currency, the monthly rent, how it was paid, and the first and last month.
3. Check the preview, then press "Download PDF". Print the pages and ask your landlord to sign each receipt (and stamp the cash ones).

## What each setting does

- **Date on each receipt**: the last day, the first day, or no date, so you can match when rent was actually paid.
- **Receipt number**: a short prefix plus a running number (RR-01, RR-02 ...).
- **Paid by**: the wording on the receipt. Choose Cash to see the revenue stamp note.
- **PAN**: checked for the right shape (five letters, four digits, one letter). Only shown on the receipts, never sent anywhere.

## Worked example

Rent of Rs 15,000 a month for April to June: 3 receipts, Rs 45,000 in all, one page. The yearly rent is Rs 1,80,000, which is over Rs 1,00,000, so the page asks for the landlord's PAN. Each receipt reads "Received Rs. 15,000.00 (Rupees Fifteen Thousand Only) from the tenant as rent for the property at the address for the month of April ...".

## FAQs

**Are these receipts accepted by my employer?** Employers usually accept a signed receipt for each month, plus a rent agreement and the landlord's PAN above the limit. Ask your payroll team what they need.

**Do I need a revenue stamp?** For cash payments above Rs 5,000 a stamp is commonly used. For bank transfers it is normally not. Check the official source for your state.

**Can I use it outside India?** Yes. Pick your currency and leave the PAN empty.

**Is my data stored?** No. Names, addresses and the PAN stay in this page and are gone when you close it.
