---
name: Calling codes
num: 3546
shelf: everyday
code: T1446
section: reminders-travel
title: "Calling codes: country dialling codes, exit codes and how to dial abroad"
summary: "Search every country's calling code, international exit (IDD) prefix and trunk prefix, then type a number to see exactly how to dial it from another country. Works offline."
seoTitle: "Country calling codes and how to dial abroad"
status: live
ads: false
order: 3546
icon: phone
works: offline
updated: 2026-12-07
related: [world-clock, link-cleaner, qr-code-generator]
sources:
  - "ITU-T Recommendation E.164, the list of assigned country calling codes (itu.int, 'List of ITU-T Recommendation E.164 assigned country codes'), checked 2026-12-07."
  - "International exit prefixes and trunk prefixes: national numbering plans as published in the open libphonenumber metadata (Apache License 2.0), checked 2026-12-07. Plans change and some countries have several exit codes tied to phone companies, so check the official source (the country's telecom regulator) for numbers that matter."
flow:
  - { icon: search, label: "Search" }
  - { icon: phone, label: "Pick two" }
  - { icon: copy, label: "Dial" }
---

## What it does

To phone abroad you need three things: your own country's exit code (such as 00 in India and the UK or 011 in the US and Canada), the other country's calling code (such as 91 for India or 44 for the UK), and the number without its trunk prefix, the extra 0 or 1 used only for calls inside a country. This tool lists all three for about 240 countries and territories, and you can search by name, by code or by nickname such as UK or UAE.

The dial helper does the sums for you. Choose where you are calling from and where you are calling to, type the number as it is written locally, and it shows the number in the international + form and exactly what to press. Everything works offline. To check the time before you ring, use [[world-clock]] or [[world-clock]].

## How to use it

1. Type in the search box to find a country, then read its code, exit prefix and trunk prefix.
2. In the dial helper, choose the country you are calling from and the country you are calling to.
3. Type the number the way people there write it, trunk prefix and all.
4. Copy the plus form (works from any mobile) or the dialled form (works from a landline).

## What each setting does

- **Calling code**: the country's number after the +, from the ITU list. A few countries share one, such as +1 for the US, Canada and many Caribbean islands.
- **Exit code (IDD)**: what you dial first, from that country, to leave it. A + on a mobile phone replaces it.
- **Trunk prefix**: the digit used before a number inside a country, such as the 0 in 020 7946 0000. Leave it out when calling from abroad.
- **Plus form**: the number with + and the calling code, such as +44 20 7946 0958. It is the same from every country.

## Worked example

You are in the UK and want to call the Indian mobile number 098765 43210. India's calling code is 91 and its trunk prefix is 0. The 0 is dropped, so the plus form is +919876543210. The UK exit code is 00, so from a landline you dial 00919876543210. The other way, from India to the UK number 07911 123456, drop the 0 and dial 00 44 7911 123456.

## FAQs

**Why do I drop the 0?** The 0 is only for calls inside one country. Calling from abroad, the country code takes its place. Italy is an exception: it has no trunk prefix, so every digit stays.

**Is the + the same as the exit code?** On a mobile phone, yes: the phone swaps the + for the right exit code where you are. On many landlines you must dial the exit code yourself.

**Why do some countries show other exit codes?** In places like Australia and Brazil, you can pick a phone company by dialling its own code instead. The main code shown always works.

**How current is the list?** It was checked on 2026-12-07. Numbering plans change, so check the official source for important calls.
