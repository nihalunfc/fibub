---
title: "Where to put the middle of the screen: eye level, neck angle and the fireplace problem"
seoTitle: "Eye Level, Neck Angle and Hanging a TV Over a Fireplace"
summary: "Why the middle of a TV should sit near seated eye level, how much looking up is too much, how tilt works, and what to check before mounting over a fireplace."
tools: [tv-mount-height, screen-size-calculator, projector-throw-calculator, aspect-ratio-calculator]
updated: 2026-12-08
sources:
  - "Geometry only: screen height = diagonal / sqrt(1 + ratio squared); angles are arctangents of height difference over distance. No outside rates."
  - "Middle of the screen at seated eye level is a common installer rule of thumb; the 10 degree look-up warning is fibub's own rule of thumb, not a standard. For heat above a fireplace, your TV and mount manuals are the official source."
---

Most TVs are hung too high. They end up above the sofa at the height of a picture frame, and the people below look up for the whole film. This guide explains the thinking behind a good height, for anyone about to drill into a wall. The [[tv-mount-height]] calculator gives you the marks; the [[screen-size-calculator]] helps you choose the size; and if you are going for a projector instead, see the [[projector-throw-calculator]].

## What it is

**Eye level.** Seated, your eyes are lower than most people expect: often 40 to 44 inches (100 to 110 cm) from the floor on a sofa. The usual rule is to put the **middle of the screen** at that height, so the natural gaze falls on the centre and your head stays level.

**The screen's size.** A 16:9 TV has a height of diagonal / sqrt(1 + 1.78 squared), which is 49 percent of the diagonal. Half of that goes above the middle and half below, so the **bottom edge** is the middle minus half the height and the **top edge** the middle plus half.

**Look-up angle.** If the middle is higher than your eyes by a rise, the angle you look up is arctan(rise / distance). It depends on how far you sit as well as how high the screen is: the same wall height is gentler from 12 ft than from 6 ft.

**Tilt.** A tilting mount rotates the top of the TV toward you. Pointing the screen face at your eyes needs a downward tilt equal to the look-up angle at the middle. It also improves the picture on some panels, which lose contrast when seen from steeply below.

## How to use it

1. Measure your seated eye height, with the floor to your eyes while you sit as normal.
2. Measure the distance from your eyes to the wall where the TV goes.
3. Type the TV size and shape. The middle of the screen defaults to eye level.
4. If you need it higher, type the middle height you want; the tool gives the angle and the tilt.
5. Mark the bottom and top edges on the wall, and check the mount's own hole position for the final marks.

## A worked example

A 55 inch 16:9 TV is 47.9 in wide and 27.0 in high. With eyes at 42 in, the middle goes at 42 in: the bottom edge is 28.5 in and the top 55.5 in from the floor. That is lower than most people expect, and usually lower than the top of a console, which is fine because the TV stand is often 20 to 24 in tall.

Now a 65 inch TV (56.7 in wide, 31.9 in high) must go over a fireplace with the middle at 66 in, seated 120 in (10 ft) away. The rise is 24 in, so you look up arctan(24 / 120) = 11.3 degrees, a little over the 10 degree rule of thumb. The bottom edge is 66 - 15.95 = 50.1 in. If the mantel is at 54 in, the screen is 3.9 in too low to clear it, so it must go higher or be smaller.

## Checked with the tools

Every number above comes from the calculator's own code (`src/lib/everyday/tv-mount-height.ts`) run in Node: `screenSize()`, `placement()`, `lookAngle()` and `tiltFor()`. The chart runs `lookAngle()` for a screen middle between 42 and 90 inches with eyes at 42 inches, seen from 6, 9 and 12 feet.

<!-- fig:angle -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With eyes at 42 in, a screen middle at 66 in is 18 degrees up from 6 ft, 13 from 9 ft and 9 from 12 ft." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How far you look up, by height of the screen middle</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How far you look up, by height of the screen middle</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.4" y2="201.4" style="stroke:var(--line)"/><text x="52" y="205.4" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="140.9" y2="140.9" style="stroke:var(--line)"/><text x="52" y="144.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">30</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="241" x2="241" y1="262" y2="266" style="stroke:var(--muted)"/><text x="241" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="342.7" x2="342.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="342.7" y="279" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="444.3" x2="444.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="444.3" y="279" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Middle of the screen above the floor (in), eyes at 42 in</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Look-up angle (degrees)</text><line x1="58" x2="546" y1="201.4" y2="201.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="196.4" text-anchor="end" style="fill:var(--muted)">about 10 degrees</text><path d="M58 262L98.7 242.7L139.3 223.6L180 204.7L220.7 186.1L261.3 168L302 150.4L342.7 133.3L383.3 116.9L424 101.1L464.7 86L505.3 71.6L546 57.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 262L98.7 249.2L139.3 236.3L180 223.6L220.7 210.9L261.3 198.5L302 186.1L342.7 174L383.3 162.1L424 150.4L464.7 138.9L505.3 127.7L546 116.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L98.7 252.4L139.3 242.7L180 233.2L220.7 223.6L261.3 214.1L302 204.7L342.7 195.4L383.3 186.1L424 177L464.7 168L505.3 159.1L546 150.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">6 ft away</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">9 ft away</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">12 ft away</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Angle you look up to the middle of the screen from seated eyes at 42 in, from lookAngle() in the calculator, for three viewing distances. The dashed line marks the tool's 10 degree rule of thumb: sitting farther back lets you hang a TV higher.</figcaption></figure>
<!-- /fig:angle -->

## Where it is used

- **Living rooms.** Setting a height before drilling into plaster.
- **Bedrooms.** The eyes are lower when lying or sitting up in bed, so measure from there.
- **Offices and shops.** Screens hung for people who stand need a different eye height.
- **Fireplaces.** Weighing a TV over the mantel against the heat and the neck angle.

## Common mistakes

- **Measuring standing eye height.** Seated eyes are much lower, and that is what counts.
- **Forgetting the mount's own offset.** Bracket holes are not at the middle of the TV, so measure from the holes.
- **Ignoring distance.** A height that is fine from 12 ft can strain the neck from 6 ft.
- **Mounting over a fireplace without checking heat.** Many TV makers advise against places where heat or smoke reaches the set. Read your manuals.
- **Skipping the studs.** Fix mounts to studs or anchors rated for the weight, not to plain plasterboard.

## Questions people ask

**Is a higher TV ever better?** Over a very wide room or when viewers stand, yes. For a seated family, lower is easier on the neck.

**Do I always need a tilting mount?** Not at eye level. Above it, a tilt keeps the picture facing you and cuts glare.

**What if people sit at different heights?** Aim for the middle of the seated group, and favour the main seat.
