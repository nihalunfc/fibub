---
title: "What decides how much of a photo is in focus: aperture, distance and hyperfocal focusing"
seoTitle: "What Decides How Much of a Photo Is in Focus"
summary: "Why a wide aperture blurs the background, how focal length, distance and sensor size change the sharp zone, and how hyperfocal focusing keeps landscapes sharp."
tools: [depth-of-field-calculator, photo-print-sizer, image-resizer, aspect-ratio-calculator]
updated: 2026-12-08
sources:
  - "Standard thin-lens depth of field formulas: hyperfocal H = f squared / (N x c) + f; near = s(H - f) / (H + s - 2f); far = s(H - f) / (H - s). Textbook optics, no outside rates."
  - "Circle of confusion c = sensor diagonal / 1500, a widely used convention (makers differ). Sensor sizes are nominal and editable. A guide, not a measurement."
---

Portrait photographers want a soft background; landscape photographers want everything sharp. Both are controlling depth of field, the zone in front of and behind the focus point that looks sharp enough. This guide explains what sets that zone and how to use it, for beginners and for anyone who has wondered why a phone photo and a big camera photo look different. When you plan a print, [[photo-print-sizer]] shows what size it can reach; to resize files afterwards, use the [[image-resizer]]; and the [[aspect-ratio-calculator]] helps you crop to a standard shape.

## What it is

A lens focuses exactly on one distance only. Points nearer or farther are spread into small discs. If a disc is smaller than the **circle of confusion**, about the smallest blur the eye can see at normal viewing, the point still looks sharp. The zone where that holds is the depth of field.

The size of the zone depends on four things.

- **Aperture.** A bigger f-number (a smaller opening) gives a deeper zone. f/8 is deeper than f/1.8.
- **Distance.** The farther the subject, the deeper the zone. Close-ups are always shallow.
- **Focal length.** For the same subject size on the frame, longer lenses are shallower; for the same distance they are shallower too.
- **Sensor size.** A bigger sensor needs a longer lens for the same view, so it gives a shallower zone, which is why large cameras make softer backgrounds.

**Hyperfocal distance** is the focus distance that puts the far limit at infinity. In symbols, H = f x f / (N x c) + f, where f is the focal length, N the f-number and c the circle of confusion, all in the same unit. Focus there and everything from H/2 to infinity is sharp.

The near limit is s(H - f) / (H + s - 2f) and the far limit is s(H - f) / (H - s), with s the subject distance. If s is at or beyond H, the far limit is infinity.

## How to use it

1. Choose the sensor so the circle of confusion is right, or type your own.
2. Type the focal length (the real one on the lens, not the "35 mm equivalent") and the f-number.
3. Type the distance to the subject.
4. Read the near and far limits and the total depth. Check the hyperfocal distance for landscapes.
5. Try a smaller f-number for a blurrier background, or a bigger one for more in focus.

## A worked example

Full frame, 50 mm lens, focus at 3 m. The circle of confusion is 43.27 mm / 1500 = 0.0288 mm.

- At f/1.8 the hyperfocal distance is 48.28 m. The zone runs from 2.83 m to 3.20 m: only 0.37 m deep. Anything outside that is soft.
- At f/8 the hyperfocal distance is 10.90 m, and the zone runs from 2.36 m to 4.12 m, 1.76 m deep.
- With an 85 mm lens at f/1.8 and the same 3 m, the zone is only 0.13 m deep, which is why long portrait lenses give such a soft background.

For a landscape, a 24 mm lens at f/8 has a hyperfocal distance of 2.52 m. Focus there, and everything from about 1.26 m to infinity is acceptably sharp.

## Checked with the tools

Every number above comes from the calculator's own code (`src/lib/everyday/depth-of-field-calculator.ts`) run in Node with `cocFor()` and `dof()`. The chart runs `dof()` for a 50 mm lens on full frame at f/1.4 to f/16 with the subject at 2, 3 and 4 m, and plots the total depth.

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="On full frame, a 50 mm lens focused at 3 m is sharp over 0.37 m at f/1.8 and 1.76 m at f/8. The zone deepens quickly with the f-number and with distance." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Depth of field of a 50 mm lens by aperture</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Depth of field of a 50 mm lens by aperture</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="217.8" y2="217.8" style="stroke:var(--line)"/><text x="52" y="221.8" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="173.7" y2="173.7" style="stroke:var(--line)"/><text x="52" y="177.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="85.3" y2="85.3" style="stroke:var(--line)"/><text x="52" y="89.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="78.1" x2="78.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="78.1" y="279" text-anchor="middle" style="fill:var(--muted)">f/2</text><line x1="144.9" x2="144.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="144.9" y="279" text-anchor="middle" style="fill:var(--muted)">f/4</text><line x1="278.6" x2="278.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="278.6" y="279" text-anchor="middle" style="fill:var(--muted)">f/8</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">f/16</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Aperture (f-number)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Total depth (m)</text><path d="M58 259.7L71.4 259.2L104.8 257.6L144.9 255.6L198.4 253L278.6 248.9L378.9 243.5L546 232.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 256.9L71.4 255.5L104.8 251.8L144.9 247.3L198.4 241.2L278.6 230.9L378.9 215.9L546 180.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 253L71.4 250.3L104.8 243.6L144.9 235.3L198.4 223.5L278.6 202.6L378.9 167.7L546 43.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Subject at 2 m</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="200.8" y="40" style="fill:var(--muted)">Subject at 3 m</text><line x1="311.6" x2="323.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="327.6" y="40" style="fill:var(--muted)">Subject at 4 m</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Total depth of field from dof() for a 50 mm lens on full frame (circle of confusion 0.0288 mm). Each line grows with the f-number and with distance. A line stops where the far limit reaches infinity.</figcaption></figure>
<!-- /fig:depth -->

## Where it is used

- **Portraits.** A wide aperture and a longer lens isolate a face from a busy background.
- **Landscapes and streets.** Hyperfocal focusing keeps the foreground and the horizon sharp without refocusing.
- **Product and macro work.** Close-ups have very thin zones, so photographers stop down or combine several shots.
- **Video.** Pulling focus between subjects depends on how thin the zone is.

## Common mistakes

- **Trusting depth of field as a hard edge.** Sharpness falls off gradually; the limits are a convention.
- **Using the equivalent focal length.** Type the lens's real focal length and pick the sensor.
- **Using the wrong units.** Focal length is in millimetres and the subject distance in metres or feet.
- **Forgetting the print or screen size.** A small circle of confusion is stricter for big prints.
- **Closing down too far.** Beyond about f/16, diffraction softens the whole picture.

## Questions people ask

**Why do phones show so much in focus?** Their tiny sensors use very short lenses, which give a deep zone. Portrait mode blurs the background with software.

**Should I focus at the hyperfocal distance for every landscape?** It is a good starting point. If something nearby matters, check the near limit.

**Is the circle of confusion a fixed value?** No, it is a convention. Using a smaller value makes the numbers stricter.
