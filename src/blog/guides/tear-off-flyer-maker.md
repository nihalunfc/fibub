---
title: "What makes a tear-off flyer work: tab width, text size and where to put it"
seoTitle: "What makes a tear-off flyer work: tab size and layout"
summary: "Why tear-off tabs work, how wide they should be, how big the text must be to read from a metre away, and what to write on a lost pet or for-sale notice."
tools: [tear-off-flyer-maker, qr-code-generator, label-maker, sign-up-sheet-maker]
updated: 2026-12-08
sources:
  - "Paper sizes: ISO 216 A4 and US Letter. Tab sizes and text rules of thumb are fibub's own, not a published standard. Checked 2026-12-08."
---

A notice on a board gets a few seconds of a passer-by's attention. The tear-off tabs let that person take your number with them without a pen. This guide explains how the page is divided, how many tabs make sense and what to write, so your notice gets read and torn. The [[tear-off-flyer-maker]] draws the layout for you; if you would like people to scan a link instead of copying a number, add a code from the [[qr-code-generator]], and for helpers or volunteers use the [[sign-up-sheet-maker]].

## What it is

A tear-off flyer has two parts. The **body** is read from a metre or more away: a short headline in very large type, one line saying what it is, a few sentences, the key facts in bold and one big line saying how to reach you. The **strip** is a row of narrow tabs along the bottom, each carrying your contact details turned sideways. Dashed lines between the tabs show where to cut, and one dashed line across the top of the strip lets you cut from the bottom edge up to it.

**Tab width follows from the count.** The strip runs the page width minus a margin on each side, so tab width = (paper width - 24 mm) / number of tabs. On A4 that is 186 mm in total, so 10 tabs are 18.6 mm each. Text turned sideways needs roughly its font height in width per line: a 12 pt line is about 4.2 mm tall, so two lines fit side by side on a 10-tab strip with room to spare.

**Tab height decides how much can be written.** A 55 mm strip fits about 25 characters of 10 pt text along its length. Shorter text prints larger. If it does not fit, the tool shrinks it down to a floor and then warns you.

## How to use it

1. Pick the closest starting point and rewrite every line in your own words.
2. Keep the headline to one or two words: LOST DOG, FOR SALE, MATHS TUTOR.
3. Put the single thing a reader must know in bold on its own line, such as a reward or a price.
4. Set the tab text to a name and a number. Two short lines read better than one long one.
5. Choose 8 to 12 tabs for a phone number; use fewer, wider tabs for longer text.
6. Print on plain paper at 100% and cut the tabs partway up, leaving the strip attached to the notice.

## A worked example

A lost-dog notice on A4 with 10 tabs: each tab is (210 - 24) / 10 = 18.6 mm wide. With 8 tabs they grow to 23.3 mm, and on US Letter 10 tabs are 19.2 mm. At 20 tabs each is 9.3 mm wide, which only fits one narrow line of small text. For a phone number of 12 characters, 10 tabs is the sweet spot: wide enough for two lines, and enough copies for a busy week.

## Checked with the tools

Each number above comes from `tabLayout()` in `src/lib/everyday/tear-off-flyer-maker.ts`, run in Node for 1 to 20 tabs on A4 and US Letter. The default lost-dog flyer also lays out without overflow, with 20 rotated text lines (two on each of the 10 tabs). The chart shows tab width against the number of tabs, with the 9 mm floor the tool enforces.

<!-- fig:tabs -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Tab width falls from 186 mm with 1 tab to 18.6 mm with 10 and 9.3 mm with 20 on A4 (US Letter: 19.2 mm with 10)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Width of each tab by number of tabs</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Width of each tab by number of tabs</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">200</text><line x1="160.7" x2="160.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="160.7" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="289.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="417.6" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Tabs across the page</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Width of one tab (mm)</text><line x1="58" x2="546" y1="242.9" y2="242.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="237.9" text-anchor="end" style="fill:var(--muted)">9 mm: the narrowest the tool allows</text><path d="M58 64.1L83.7 158.1L109.4 189.4L135.1 205L160.7 214.4L186.4 220.7L212.1 225.1L237.8 228.5L263.5 231.1L289.2 233.2L314.8 234.9L340.5 236.3L366.2 237.6L391.9 238.6L417.6 239.5L443.3 240.3L468.9 241L494.6 241.6L520.3 242.1L546 242.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 58.2L83.7 155L109.4 187.4L135.1 203.5L160.7 213.2L186.4 219.7L212.1 224.3L237.8 227.8L263.5 230.5L289.2 232.6L314.8 234.4L340.5 235.8L366.2 237.1L391.9 238.2L417.6 239.1L443.3 239.9L468.9 240.6L494.6 241.2L520.3 241.8L546 242.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">A4</text><line x1="98.4" x2="110.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="114.4" y="40" style="fill:var(--muted)">US Letter</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Tab width from tabLayout(): (paper width minus 12 mm margins each side) divided by the number of tabs, for A4 and US Letter. Ten tabs are 18.6 mm wide on A4, enough for two short lines of 12 pt text turned sideways; twenty tabs are 9.3 mm, just over the 9 mm minimum, and fit one narrow line.</figcaption></figure>
<!-- /fig:tabs -->

## Where it is used

- **Lost and found pets.** Tabs let neighbours take a number home.
- **Selling and renting.** Rooms, bikes, furniture and cars.
- **Lessons and services.** Tutoring, music, cleaning and childcare.
- **Community notices.** Clubs, classes and lost property.

## Common mistakes

- **Too many words in the body.** If it does not fit, cut sentences instead of shrinking the type.
- **Only a phone number.** Add what the notice is about on the tab, so a torn tab still makes sense in a pocket.
- **Tabs too narrow.** Under about 12 mm, sideways text becomes hard to read and hard to tear neatly.
- **Printing scaled to fit.** Choose Actual size, or the cut lines move and the tabs shrink.
- **No date.** An old notice looks abandoned; mention the date or take it down.

## Questions people ask

**Should I use a photo?** For a lost pet, yes: a clear face photo is the most useful thing on the page. The tool shrinks it to fit under the headline.

**How many copies do I print?** One notice per board. Print a spare in case the first is taken down.

**Can I use my own wording in another language?** Yes. Letters with accents are handled; characters the PDF font cannot show are named in a warning.
