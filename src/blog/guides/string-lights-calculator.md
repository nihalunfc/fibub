---
title: "How many string lights does a tree or roofline need, and how many can you link?"
seoTitle: "How many string lights per tree or roofline, and links"
summary: "Rules of thumb for lights per foot, why LED sets can link dozens of strands when old sets allow three, and what a season of lights costs."
tools: [string-lights-calculator, extension-cord-gauge, circuit-load-calculator, electricity-cost]
updated: 2026-12-08
sources:
  - "Rules of thumb: about 100 mini lights per foot of tree height, bulbs at the stated spacing along an edge, about 100 lights for a small bush. Watts per light, lights per strand and end-to-end limits are typical pack values (not confirmed with a specific maker): read the pack. Circuit share uses a 15 A circuit. Check the product label and the official source."
---

Standing in the shop with a wall of boxes, it is hard to know whether you need two strands or twenty. A few rules of thumb settle it, and a little arithmetic keeps you safe once you plug it all in. The numbers here are the ones in [[string-lights-calculator]]. Before a long run outdoors, check the cord with [[extension-cord-gauge]] and the circuit with [[circuit-load-calculator]], and price the season with [[electricity-cost]].

## What it is

A display is counted in lights, grouped into strands. For a tree, the usual rule is about 100 mini lights per foot of height for a full look, 50 for a light one. For an edge such as a roofline, count one bulb per spacing: a 12 inch spacing is one bulb per foot, a 4 inch spacing three. Wrapping a rail uses about three times as many. A small bush takes about 100 lights.

Strands also have a limit. Each set can power a certain number of others plugged into its end, and the total is printed on the pack. Old incandescent mini sets allow about 3 strands end to end, while LED mini sets often allow around 40. The reason is current: the first plug and its wires carry the load of every set after it.

## How to use it

1. Measure the height, edge length or count the bushes.
2. Choose the density or spacing.
3. Pick LED or incandescent, mini or C9, and match watts per light and the limit to the pack.
4. Read lights, strands, watts and the number of separate plugs.
5. Check that the total sits well within the circuit, and use outdoor-rated lights and cords outside.

## A worked example

A 7 ft tree at 100 lights a foot needs 700 lights, so 7 strands of 100. In LED minis at 0.05 W each that is 35 W, or 0.29 A on 120 V, about 2% of a 15 A circuit. Six hours a night for 40 nights is 8.4 kWh, or 1.34 at 0.16 per kWh. In incandescent minis at 0.4 W each the same tree is 280 W, 2.33 A, and with a limit of 3 strands it needs 3 plugs. The season costs 10.75.

## Checked with the tools

The numbers above come from `plan()` in `src/lib/everyday/string-lights-calculator.ts`, run for a 7 ft tree. The chart runs it for trees from 3 to 12 ft in LED and incandescent minis.

<!-- fig:season -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 7 ft tree costs 1.34 a season in LED minis and 10.75 in incandescent minis (6 hours, 40 nights, 0.16 per kWh)." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Season cost of lighting a tree (100 lights a foot)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Season cost of lighting a tree (100 lights a foot)</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">10</text><line x1="112.2" x2="112.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="112.2" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="329.1" x2="329.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="329.1" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="437.6" x2="437.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="437.6" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Tree height (ft)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Season cost</text><path d="M58 185.5L112.2 163.4L166.4 141.2L220.7 119L274.9 96.9L329.1 74.7L383.3 52.6L437.6 30.4L546 -13.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 243.6L112.2 240.9L166.4 238.1L220.7 235.4L274.9 232.7L329.1 229.8L383.3 227L437.6 224.3L546 218.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Incandescent mini</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">LED mini</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Season cost from plan() in the string lights calculator. A 7 ft tree is 1.34 in LED minis and 10.75 in incandescent minis; the gap grows with every extra foot of tree.</figcaption></figure>
<!-- /fig:season -->

## Where it is used

- **Christmas and holiday trees**, inside and out.
- **Roofline and eave lights** for festivals and weddings.
- **Patio, deck and fence lights** all year.
- **Garden bushes and shrubs.**

## Common mistakes

- **Joining too many strands.** Never go past the pack's limit; use separate plugs.
- **Mixing LED and incandescent sets** in one run unless the pack says it is fine.
- **Buying by length alone.** Two strands of the same length can have 100 lights or 300.
- **Forgetting the wire's length.** Count the lit part only; the wire at both ends is dark.
- **Using indoor lights outside**, or plugging into a socket without ground-fault protection.

Always follow the pack and your local electrical code. This guide is not from an electrician, and typical watts are only typical.
