---
title: "Throw ratio explained: how far back a projector must sit for the picture you want"
seoTitle: "Throw Ratio Explained: How Far Back to Put a Projector"
summary: "What a projector's throw ratio means, why a bigger screen needs more distance, how zoom ranges and short-throw lenses change it, and what lens shift does."
tools: [projector-throw-calculator, screen-size-calculator, aspect-ratio-calculator, tv-mount-height]
updated: 2026-12-08
sources:
  - "Throw ratio = distance / picture width, the definition on projector spec sheets. Standard geometry, no outside rates. Use the ratio in your own model's manual."
  - "Brightness in lux = lumens / picture area on a plain white screen (gain 1): a simplification, not a rating."
---

You have a projector, a wall and a tape measure, and you want to know where the projector goes. The answer is one number on the spec sheet, the throw ratio. This guide explains what it means and how it behaves, for anyone setting up a home cinema, a classroom or a meeting room. The [[projector-throw-calculator]] does the sums for you; the [[screen-size-calculator]] helps compare with a TV, and the [[aspect-ratio-calculator]] explains the shape of the picture.

## What it is

The **throw ratio** is the distance from the lens to the screen divided by the width of the picture it makes:

throw ratio = distance / width

A ratio of 1.5 means the projector sits 1.5 m back for every 1 m of picture width. So a picture 2 m wide needs 3 m of distance. Rearranged, **width = distance / ratio** and **distance = width x ratio**.

Three things follow from that line.

- **Bigger picture, more distance.** For a fixed ratio, doubling the width doubles the distance.
- **A smaller ratio means a closer projector.** Short-throw projectors have ratios below about 1; ultra-short-throw ones around 0.3 or less sit almost against the wall. Standard ones are about 1.4 to 2.
- **Zoom is a range.** A lens may list 1.4 to 1.6. The short end gives the biggest picture from a given spot; the long end the smallest. Together they say how much you can move the projector and still fill the screen.

The ratio gives the **width**. The **height** comes from the shape of the picture: width divided by 1.78 for 16:9, by 1.6 for 16:10, by 1.33 for 4:3 and by 2.35 for a wide film shape. Screens are sold by their **diagonal**, which is the square root of width squared plus height squared.

**Lens shift** is separate. It moves the picture up, down or sideways without moving the projector, but it does not change the size. Check the manual before choosing a spot.

## How to use it

1. Look up the throw ratio (and the zoom range) for your model in the manual.
2. Choose whether you know the distance or the screen size.
3. Type the distance, or the diagonal in inches, and pick the picture shape.
4. If the lens zooms, type the long end of the range as well.
5. Read the picture size or the distance, and open "Show the working" to see each step.

## A worked example

A projector has throw ratio 1.4 to 1.6 and sits on a shelf 3.5 m from the wall, picture shape 16:9.

- At the short end (1.4) the width is 3.5 / 1.4 = 2.5 m, so the height is 1.41 m and the diagonal is 2.87 m, about 113 inches.
- At the long end (1.6) the width is 3.5 / 1.6 = 2.19 m, with a diagonal of about 99 inches.

So from that shelf you can get anything from a 99 inch to a 113 inch picture by zooming. If the screen is 100 inches, its width is 2.21 m, so the projector can go anywhere from 2.21 x 1.4 = 3.10 m to 2.21 x 1.6 = 3.54 m back.

**Brightness.** The same lamp over a bigger picture is dimmer. A 2,000 lumen projector gives about 725 lux on a 100 inch white screen but only about 504 lux on 120 inches, because the area is 44 percent bigger.

## Checked with the tools

Every number above comes from the calculator's own code (`src/lib/everyday/projector-throw-calculator.ts`) run in Node: `fromDistance()`, `widthFromDiagonal()`, `distanceFor()` and `lux()`. The chart asks `distanceFor()` for the distance that gives a 16:9 picture of 80, 100 and 120 inches at throw ratios from 0.4 to 2.5.

<!-- fig:throw -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For a 100 inch 16:9 picture the projector sits 1.1 m back at ratio 0.5, 3.3 m at 1.5 and 5.5 m at 2.5; 80 and 120 inch pictures scale in proportion." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Distance for a 16:9 picture by throw ratio</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Distance for a 16:9 picture by throw ratio</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6</text><line x1="81.2" x2="81.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="81.2" y="269" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="313.6" x2="313.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="313.6" y="269" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="429.8" x2="429.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="429.8" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Throw ratio</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Distance, lens to screen (m)</text><line x1="313.6" x2="313.6" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="317.6" y="62" text-anchor="start" style="fill:var(--muted)">ratio 1.5</text><path d="M58 228.1L81.2 222L104.5 216.3L127.7 210.3L151 204.2L174.2 198.5L197.4 192.4L220.7 186.4L243.9 180.3L267.1 174.6L290.4 168.5L313.6 162.4L336.9 156.7L360.1 150.7L383.3 144.6L406.6 138.9L429.8 132.8L453 126.8L476.3 120.7L499.5 115L522.8 108.9L546 102.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 222L81.2 214.6L104.5 207.2L127.7 199.8L151 192.4L174.2 185L197.4 177.6L220.7 169.9L243.9 162.4L267.1 155L290.4 147.6L313.6 140.2L336.9 132.8L360.1 125.4L383.3 118L406.6 110.3L429.8 102.9L453 95.4L476.3 88L499.5 80.6L522.8 73.2L546 65.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 216.3L81.2 207.2L104.5 198.5L127.7 189.4L151 180.3L174.2 171.5L197.4 162.4L220.7 153.7L243.9 144.6L267.1 135.8L290.4 126.8L313.6 118L336.9 108.9L360.1 99.8L383.3 91.1L406.6 82L429.8 73.2L453 64.1L476.3 55.4L499.5 46.3L522.8 37.2L546 28.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">80 inch</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">100 inch</text><line x1="218" x2="230" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="234" y="40" style="fill:var(--muted)">120 inch</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Distance from lens to screen for three 16:9 picture sizes, from distanceFor() in the calculator. Each line is straight: distance = width x ratio. At ratio 1.5 a 100 inch picture needs 3.3 m; a 120 inch one needs 4.0 m.</figcaption></figure>
<!-- /fig:throw -->

## Where it is used

- **Home cinema.** Deciding between a ceiling mount, a shelf behind the sofa or a short-throw model on a TV stand.
- **Classrooms and meeting rooms.** Checking a projector will fill the board from where it hangs, and where the cable must run.
- **Events and churches.** Planning screens in halls of different depths.
- **Garden screens.** Working out how far back to put a projector for a film night.

## Common mistakes

- **Using the diagonal as the width.** The ratio is against width. Convert a diagonal first, or let the calculator do it.
- **Ignoring zoom.** Using one end of the range makes the answer wrong by 10 percent or more; use both ends.
- **Mixing feet and metres.** The ratio has no units, but the distance does.
- **Forgetting lens shift.** The size can be right and the picture still land on the ceiling.
- **Trusting the box ratio for a different model.** Each lens has its own ratio.

## Questions people ask

**Can a projector be too close?** Yes. Below the minimum distance for the shortest ratio, the picture is smaller than you want, and some lenses cannot focus it.

**Does the shape of the screen change the distance?** Not for the same width. A 4:3 picture is taller than a 16:9 one of the same width, so the distance is the same but the diagonal is bigger.

**Does throw ratio change with resolution?** No. It depends only on the lens.
