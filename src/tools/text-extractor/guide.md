---
name: Text extractor
num: 3539
shelf: documents
code: T1439
section: text-tools
title: "Text extractor: pull emails, links, phone numbers and dates from text"
summary: "Paste any text and pull out every email address, link, phone number, number, hashtag, @mention, date and IPv4 address. Remove repeats, sort, count and copy each list."
status: live
ads: false
order: 3539
icon: search
works: offline
updated: 2026-12-07
related: [text-cleaner, find-replace, regex-tester]
sources:
  - "Email, link, date and IPv4 shapes follow the common formats in RFC 5322 (email), RFC 3986 (links) and RFC 791 (IPv4), ISO 8601 (dates), checked 2026-12-07. Matching is by pattern only; check the official source for any rule that matters to you."
flow:
  - { icon: pencil, label: "Paste" }
  - { icon: search, label: "Extract" }
  - { icon: sliders, label: "Tidy" }
  - { icon: copy, label: "Copy" }
---

## What it does

Sometimes the facts you need are buried in a lot of text: the email addresses in a long thread, the links in a report, the phone numbers in a pasted web page. The text extractor scans what you paste and fills a separate box for each kind of item: email addresses, links, phone numbers, numbers, hashtags, @mentions, dates (2026-12-07 style and day/month/year style) and IPv4 addresses.

Each box shows how many it found, and has its own Copy button. You can remove repeats, sort the lists, and see how many times each item appears. A thing is only counted once: a date is not also listed as three numbers, and an address inside a link is not also listed as a mention. If you then need to tidy the text itself, [[text-cleaner]] and [[find-replace]] pick up where this leaves off, and [[regex-tester]] helps if you want to write your own pattern.

## How to use it

1. Paste your text into the box. The lists update as you type.
2. Choose whether to remove repeats and how to order each list.
3. Tick "Show how many times each appears" to see counts next to unique items.
4. Press Copy under the list you want.

## What each setting does

- **Remove repeats**: keeps each item once. Emails, links, hashtags and mentions ignore capital letters. Phone numbers match on their last 10 digits, so +1 416 555 0100 and 416-555-0100 are the same.
- **Order**: as found, A to Z, Z to A, or most repeated first. Numbers sort by value.
- **Show how many times**: adds (x2) and so on after each item. It needs "Remove repeats".

## Worked example

Paste: Mail a@x.io, B@y.io and a@x.io. Call 416-555-0100. Meet 2026-12-07 at 10.0.0.1. #fun @sam. The email box shows 2 unique of 3 (a@x.io and B@y.io), the phone box 416-555-0100, the dates box 2026-12-07, the IP box 10.0.0.1, the hashtag #fun and the mention @sam. The number 10 inside the IP address is not listed as a number.

## FAQs

**Is my text sent anywhere?** No. It is scanned in your browser and never leaves your device.

**Why was a phone number missed?** Numbers need 7 to 15 digits. Very unusual layouts can slip through, so check the result.

**Does it check that an email or date is real?** No. It only checks the shape. Dates must have a month of 1 to 12 and a day of 1 to 31.

**Can it handle thousands of lines?** Yes, pasted text of a few hundred thousand characters is fine on most devices.
