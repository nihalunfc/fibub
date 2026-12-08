---
title: "How long should a hockey stick be? Chin rule, flex and cutting down"
seoTitle: "How long should a hockey stick be? Chin rule, flex"
summary: "Why hockey stick length follows your height in skates, what flex means, when to go shorter or longer, and how cutting a stick changes it."
tools: [hockey-stick-size, skate-size, helmet-size, ski-size-calculator]
updated: 2026-12-08
sources:
  - "Stick length: Hockey Monkey stick sizing guide (hockeymonkey.com/learn/hockey-stick-sizing-buying-guide), checked 2026-12-08: in skates the stick reaches 1 to 2 inches below or above the chin; its chart gives youth 38 to 49 in, junior 50 to 54 in, intermediate 55 to 58 in and senior 57 to 63 in."
  - "Chin height as 87% of height, 2.5 cm for skates, and the 2 inch shorter and longer choices are fibub's own rounding. Flex of about half your weight in pounds is a widely quoted rule of thumb, not re-opened on 2026-12-08; check the maker's chart. Not professional fitting advice."
---

Choosing a stick is mostly about two numbers: how long it is and how stiff it is. The right length keeps your head up and your hands in front of you; the right flex lets you load the shaft on a shot. This guide explains both, so the [[hockey-stick-size]] tool's answer is easy to trust and adjust. Gear that goes with it: [[skate-size]] for the skates that change your standing height, [[helmet-size]] for the head, and the [[ski-size-calculator]] for the same kind of sizing on the slopes.

## What it is

**Length** is measured from the heel of the blade to the top of the shaft. The classic test is to stand in skates with the stick upright in front of you, blade on the floor: the top should reach about your chin (1 to 2 inches either way is common). A common shop tip is that in shoes the stick reaches about your nose, which comes to much the same length because skates add roughly an inch.

**Flex** is the force in pounds needed to bend the shaft one inch. A common rule is a flex of about half your bodyweight in pounds, so a 160 lb player starts at around 80. Lighter flex is easier to load; stiffer suits stronger players who can bend it.

**Class** is the shelf: youth, junior, intermediate, senior. The classes overlap by size.

Why does the chin rule work? A stick that reaches your chin lets you hold it with a slight bend at the waist and your hands about a forearm apart, with the blade flat on the ice in front of you. A longer stick pulls your top hand high and your head up, which is good for reach but makes tight stickhandling harder. A shorter one keeps the puck close but tends to bend you over. Players who like to poke check and shoot from a distance lean long; those who work the puck in tight lean short. Skates matter because the blade and holder lift you by roughly an inch, so a stick sized in shoes will feel an inch too short on the ice.

## How to use it

1. Type height and weight, in feet and inches or metric.
2. Say whether you measured in shoes or skates.
3. Pick standard, shorter (about 2 inches less, for puck control) or longer (about 2 inches more, for reach).
4. Read length, fine range, flex and class.
5. Take the answer to a shop; try the stick in your skates.

## A worked example

A player 5 ft 10 in (177.8 cm) tall weighing 165 lb, measured in shoes. Chin height in skates is 177.8 x 0.87 + 2.5 = 157.2 cm, about 62 inches. Fine range 60 to 64 inches, senior class, flex 165 / 2 = 82.5, rounded to 85. For a 150 cm, 40 kg junior the answer is 52 inches and flex 45 (88 lb halved is 44, rounded to 45).

## Checked with the tools

The numbers above come from `stickSize()` in `src/lib/everyday/hockey-stick-size.ts`, run in Node: 62 in and flex 85 for the adult, 52 in and flex 45 for the junior, and 60 and 64 in for the shorter and longer choices. The chart plots standard, shorter and longer length against height.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Standard stick length rises from 42 inches at 120 cm to 69 inches at 200 cm; the shorter and longer fits sit about 2 inches either side." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Stick length by height (in skates, to the chin)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Stick length by height (in skates, to the chin)</text><line x1="58" x2="546" y1="240.3" y2="240.3" style="stroke:var(--line)"/><text x="52" y="244.3" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="176.9" y2="176.9" style="stroke:var(--line)"/><text x="52" y="180.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">70</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">120</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">140</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">160</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">180</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Height in shoes (cm)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Stick length (inches)</text><line x1="58" x2="546" y1="148.3" y2="148.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="143.3" text-anchor="end" style="fill:var(--muted)">junior / intermediate</text><path d="M58 240.3L88.5 227.6L119 214.9L149.5 208.6L180 195.9L210.5 183.2L241 176.9L271.5 164.2L302 151.5L332.5 145.1L363 132.5L393.5 119.8L424 107.1L454.5 100.7L485 88.1L515.5 75.4L546 69" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 227.6L88.5 214.9L119 202.2L149.5 195.9L180 183.2L210.5 170.5L241 164.2L271.5 151.5L302 138.8L332.5 126.1L363 119.8L393.5 107.1L424 94.4L454.5 88.1L485 75.4L515.5 62.7L546 56.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 214.9L88.5 202.2L119 189.5L149.5 183.2L180 170.5L210.5 157.8L241 151.5L271.5 138.8L302 126.1L332.5 113.4L363 107.1L393.5 94.4L424 81.7L454.5 75.4L485 62.7L515.5 50L546 43.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Shorter</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="150.4" y="40" style="fill:var(--muted)">Standard</text><line x1="218" x2="230" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="234" y="40" style="fill:var(--muted)">Longer</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Stick length from stickSize() for heights of 120 to 200 cm, measured in shoes (the tool adds 2.5 cm for skates). The shorter and longer options sit about 2 inches either side of standard, matching the 1 to 2 inch rule of thumb.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Parents buying for growing kids**, when a stick that is a little long can be cut later.
- **Defencemen**, who often choose longer for reach.
- **Forwards**, who often go shorter for handling.
- **Shops and online orders**, to check a size before buying.

## Common mistakes

- **Measuring in socks, forgetting skates.** The blades add about an inch.
- **Buying a stick too long "to grow into".** A bit is fine; a lot hurts technique.
- **Copying a pro's flex.** Pros are heavier and stronger.
- **Cutting too much.** Cutting stiffens the shaft, so a heavy cut acts like a higher flex.
- **Treating the class as a rule.** Use your own length and flex.

## Questions people ask

**Does flex change if I cut it?** Yes, it gets stiffer, roughly a few points per inch.

**Is shorter always better for control?** Shorter helps with handling, but you give up reach and power.

**What if I am between two lengths?** Pick the shorter if you handle the puck a lot, the longer if you defend.
