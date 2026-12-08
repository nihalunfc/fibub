---
name: Phyllotaxis spirals
num: 3926
shelf: science
code: T1602
section: applied-mathematics
title: "Phyllotaxis spirals: why sunflowers use the golden angle, with spiral counts and packing (free)"
summary: "Place seeds with Vogel's model, turn the angle between them, and see why 137.508 degrees packs best: the Fibonacci spiral counts, packing efficiency, the continued fraction of the angle, and the straight spokes that rational angles make."
seoTitle: "Phyllotaxis and golden angle simulator"
status: live
ads: false
order: 3926
icon: curve
works: offline
updated: 2026-12-08
related: [continued-fractions, fractal-explorer, sequence-explorer, function-grapher, equation-atlas]
sources:
  - "Vogel's model: H. Vogel, A better way to construct the sunflower head, Mathematical Biosciences 44 (1979) 179-189. Seed n at distance c times the square root of n and angle n times the divergence angle."
  - "Golden angle 360 / phi^2 = 137.5077640500378 degrees; Fibonacci and Lucas spiral counts: P. Prusinkiewicz and A. Lindenmayer, The Algorithmic Beauty of Plants (1990), chapter 4; Douady and Couder, Phyllotaxis as a physical self-organized growth process, Physical Review Letters 68 (1992)."
  - "Everything is computed in your browser from the formulas above. The packing efficiency is this tool's own measure, described under 'What each setting does'."
flow:
  - { icon: sliders, label: "Set angle" }
  - { icon: curve, label: "See spirals" }
  - { icon: sigma, label: "Count them" }
  - { icon: check, label: "Compare" }
---

## What it does

A sunflower head, a pinecone and a cactus all grow new parts one at a time at the tip, each a fixed turn away from the one before. Vogel's model of this is two lines: seed number n sits at distance c times the square root of n from the centre, and its direction is n times the angle. The square root keeps the seeds evenly spread (each gets the same area), and the angle decides everything else. If the angle is the **golden angle**, 137.508 degrees (a full turn divided by the golden ratio squared), the seeds fill the disc with no gaps and you see two families of spirals, one turning each way. Their counts are two neighbouring Fibonacci numbers such as 34 and 55, which is exactly what botanists count on real sunflowers.

This tool lets you turn the angle yourself. A change of 0.2 degrees already opens gaps, and angles that are a simple fraction of a turn (90, 120, 144 degrees) put every seed on a few straight spokes. It also shows the same arrangement wrapped round a column as a pinecone or a cactus, counts the spirals, measures the packing and writes out the continued fraction of the angle, which is why the golden angle wins. To see where those fractions come from, open [[continued-fractions]]; for the number sequences behind the counts use [[sequence-explorer]], and for other self-similar pictures try [[fractal-explorer]].

## How to use it

1. Pick an example, or type the angle in degrees. Use the nudge buttons to move it by 1, 0.1 or 0.01 degree and watch the pattern break and recover.
2. Move the **Seeds** slider. More seeds show finer spirals.
3. Choose **Sunflower** (flat), **Pinecone** or **Cactus** (wrapped round a column, front half only).
4. Tap a seed to read its number, its turn count and the seeds it touches.
5. Read the numbers under the picture, then the table that compares nearby angles. Download the picture as a PNG or copy the result.

## What each setting does

- **Turn per seed**: the angle between one seed and the next, in degrees.
- **Seeds**: how many seeds are placed (20 to 3000).
- **Both spirals, One way, Other way**: which spiral family is drawn on top. Orange turns counter-clockwise, blue clockwise.
- **Colour by age**: dark purple is the oldest seed at the centre, yellow the newest at the rim.
- **Seeds round the column**: for the pinecone and cactus, how many seeds sit in one ring, which sets how steep the spirals look.
- **Spirals you see**: counted near the outside, by finding the nearest seed that is a small turn clockwise and the nearest that is a small turn counter-clockwise.
- **Packing efficiency**: in the outer three quarters, put an equal disc on every seed, as large as possible without overlapping; the share of area those discs cover, as a fraction of the best possible hexagonal packing (90.69 per cent).

## Worked example

Choose the golden angle with 600 seeds. The tool counts 55 spirals one way and 34 the other, which are neighbours in the Fibonacci sequence 1, 2, 3, 5, 8, 13, 21, 34, 55, 89. Packing efficiency is 77.4 per cent, and it stays at 77 per cent for every size from 300 to 3000 seeds. The angle divided by 360 is the continued fraction [0; 2, 1, 1, 1, ...], all ones after the 2, so it is the number hardest to approximate by fractions.

Now press the nudge button for +0.1 degree twice, to 137.708. Packing falls to about a third, because 0.2 degrees off is close to a fraction with a fairly small denominator and the seeds start to line up. Choose 137.5 exactly: it is 55/144 of a turn, so the efficiency is 66 per cent at 600 seeds, but with 144 or more seeds you can see 144 straight spokes appear, and the worst case over sizes falls to 49 per cent.

## FAQs

**Why does the golden angle pack best?** Seeds line up when the angle is close to a fraction p/q of a turn, and the closeness of such fractions is measured by the continued fraction. All ones is the slowest possible, so no fraction is ever very close.

**Is the exact angle 137.5 degrees on real plants?** Real plants vary a little around 137.5, and the spiral counts still come out as Fibonacci numbers because the pattern forms by growth rather than by a fixed rule. The tool shows that 137.5 exactly is the rational 55/144 and so gives spokes only for very large heads.

**What are the Lucas angle and other angles?** The Lucas angle 99.502 degrees (a full turn divided by the golden ratio plus 2) gives spirals counted by Lucas numbers 29, 47, 76, 123. A few plants do use it.

**Why do some angles look fine at one size?** Near-fractions with a denominator around your seed count can look even for that one count and break at another. The comparison table checks six sizes for this reason.

**What does it not do?** It draws the flat Vogel model, not the real growth process, and the cactus and pinecone are simple wrappings of it, not 3D models.
