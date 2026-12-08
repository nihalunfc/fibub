---
name: Timeline maker
num: 3588
shelf: documents
code: T1488
section: templates
title: "Timeline maker: make a timeline online from dates and events"
summary: "Type events with dates, including BC years, and get a clean timeline in horizontal or vertical layout, coloured by category. Download as PNG or SVG, or print it. Free, no sign-up, nothing uploaded."
status: live
ads: false
order: 3588
icon: calendar
works: offline
updated: 2026-12-07
related: [gantt-chart, mind-map-maker, calendar-maker, family-tree-maker]
sources:
  - "Dates are read in the usual year-month-day order (ISO 8601 style) and BC years count backwards from 1 AD with no year zero; checked 2026-12-07. Layout and drawings are fibub's own."
flow:
  - { icon: calendar, label: "Set" }
  - { icon: curve, label: "Timeline" }
  - { icon: download, label: "Save" }
---

## What it does

This tool turns a list of events into a timeline. Each row has a date, a title, an optional note and an optional category. The page sorts the rows for you, draws a line with a dot for every event, and gives each category its own colour. It suits school history projects, project histories, family trees of events, product roadmaps in the past tense and anything else that happens in order.

Dates can be a plain year, a year and month, or a full date, and BC years are fine, so you can mix 44 BC with 1969 on one line. Choose a horizontal layout for wide pages and slides, or a vertical layout for phones and tall printouts. When you are happy, download a PNG or SVG, or print it. Nothing is uploaded. For planning future work with bars and dependencies use the [[gantt-chart]]; to hang ideas off a central topic try the [[mind-map-maker]]; and for a month-by-month grid there is the [[calendar-maker]].

## How to use it

1. Fill in the rows: date, title, and if you like a note and a category. Press Add a row for more.
2. Pick Horizontal or Vertical, and By date or Even spacing.
3. Type a title for the top of the picture if you want one.
4. Check the preview. Rows with a date the page cannot read are marked in red.
5. Download the PNG or SVG, or press Print and choose Save as PDF in the print box.

## What each setting does

- **Date**: 1969, 1969-07, 1969-07-20, 20 Jul 1969 or 44 BC. Later dates go further along the line.
- **Category**: any word. Events with the same word share a colour, and a small key appears under the picture.
- **Spacing by date**: gaps on the line match the real time between events, with tick marks at round years. Events that fall very close together are nudged apart so the text stays readable.
- **Even spacing**: every event gets the same gap, whatever the dates. Useful when one long gap would squash everything else.
- **Direction**: horizontal staggers the cards above and below the line so they do not overlap. Vertical lists them down the page.

## Worked example

Add five rows: 1914 First World War begins (War), 1918 War ends (War), 1928 Penicillin discovered (Science), 1945 Second World War ends (War) and 1969 Moon landing (Science). With spacing by date the line covers 55 years, so 1918 sits 4 of 55 years along (about 7 per cent) and 1928 about 25 per cent. War events are one colour and Science events another. Switch to even spacing and the five dots are equally spaced instead.

## FAQs

**Can I use BC dates?** Yes. Write 44 BC, 44 BCE or -44. There is no year zero, so 1 BC comes just before 1 AD.

**Why is a row red?** The date is not in a format the tool knows. Use a year, a year-month or a full date.

**How do I get a PDF?** Press Print and choose Save as PDF as the printer. Only the timeline is printed.

**Can I save my timeline and edit it later?** The page does not store anything. Download the SVG to keep the picture, and keep your rows in your own notes if you want to rebuild it.

**Do events on the same day work?** Yes. They are kept in the order you typed them, and the layout moves them apart.
