---
name: Bank details checker
num: 3511
shelf: money
code: T1411
section: budgeting
title: "Bank Details Checker: validate an IBAN, SWIFT/BIC, IFSC, routing number, sort code or card number"
summary: "Check the format of an IBAN, SWIFT/BIC, India IFSC, US routing number, Canadian transit number, UK sort code or card number on your device, and see what each part means. Nothing is looked up or sent."
status: live
ads: false
order: 3511
icon: bank
works: offline
updated: 2026-12-07
related: [remittance-cost-calculator, invoice-maker, salary-breakdown]
sources:
  - "IBAN: ISO 13616 mod 97 check and the SWIFT IBAN registry length table. SWIFT/BIC: ISO 9362. IFSC: Reserve Bank of India format. ABA: the 3-7-1 checksum used for US routing numbers. Card: Luhn algorithm (ISO/IEC 7812) and network prefixes. Checked 2026-12-07. Formats can change: check the official source."
flow:
  - { icon: pencil, label: "Type it" }
  - { icon: check, label: "Check" }
  - { icon: eye, label: "See parts" }
---

## What it does

Before you send money, a typo is easy to make and costly to fix. Many bank numbers carry a built-in check that catches most typing mistakes without needing to ask the bank. This tool runs those checks right in your browser: the mod 97 test for IBANs, the 3-7-1 sum for US routing numbers, the Luhn test for card numbers, and the length and layout rules for the rest.

It then breaks the number into its parts and says what each one means. It checks the shape only. It cannot say an account exists, is open or belongs to a certain person. Compare transfer costs with [[remittance-cost-calculator]], put the details on a bill with [[invoice-maker]], and see what lands in the account with [[salary-breakdown]].

## How to use it

1. Pick what you want to check.
2. Type or paste the number. Spaces and dashes are fine.
3. Read the result and the table of parts. Fix the number if it says it is not valid.

## What each setting does

- **IBAN**: country code, 2 check digits, then the national bank and account number. Each country has a fixed length. The USA, Canada and India do not use IBANs.
- **SWIFT / BIC**: 8 or 11 characters: bank, country, place and an optional branch.
- **IFSC**: India, 4 letters, a zero, 6 characters for the branch.
- **ABA routing number**: 9 digits for US banks, with a checksum.
- **Canada**: 5-digit transit number and 3-digit institution number. They have no checksum, so only the format is checked.
- **UK sort code**: 6 digits, with an optional account number of 8 digits.
- **Card number**: 12 to 19 digits with the Luhn check, plus the network guessed from the first digits.

## Worked example

Type GB82 WEST 1234 5698 7654 32. It is 22 characters, the right length for GB. Move the first four characters to the end, turn letters into numbers (A = 10 to Z = 35), and the remainder when divided by 97 is 1, so it is valid. Change one digit and the check fails.

The US routing number 011000015 passes: 3 x (0 + 0 + 0) + 7 x (1 + 0 + 1) + (1 + 0 + 5) = 20, a multiple of 10.

## FAQs

**Does a valid result mean the account exists?** No. It means the number is well formed. Only your bank can confirm an account.

**Is my number sent or stored?** No. The check runs on your device and the page forgets the number when you close it. For a real card, a test number such as 4111 1111 1111 1111 is enough to try the tool.

**Why does my card network show as unknown?** Only common networks are recognised by prefix, and some cards use other ranges.

**Why are Canadian numbers not checked more?** They have no checksum, so a wrong number with the right shape cannot be caught.

**Where do I find my IBAN or IFSC?** On your bank statement, in your online banking, or on a cheque (transit and institution numbers).
