---
name: L-systems
num: 4109
shelf: science
code: T1809
section: geometry-and-topology
title: "L-systems: draw Koch, dragon, Hilbert curves and plants from rewriting rules (free)"
seoTitle: "L-system generator: fractal curves and plants, free online"
summary: "Type an axiom and rewriting rules, set the turn angle, and a turtle draws the Koch snowflake, dragon curve, Hilbert curve, ferns and random plants. Watch the string grow and see the fractal dimension."
status: live
ads: false
order: 4109
icon: sliders
works: offline
updated: 2026-12-08
related: [fractal-builder, fractal-explorer, mandelbrot-anatomy, phyllotaxis, equation-atlas, space-filling-curves]
sources:
  - "Lindenmayer, A. (1968), Mathematical models for cellular interactions in development, Journal of Theoretical Biology 18, 280-315: the rewriting idea and the algae example A to AB, B to A."
  - "Prusinkiewicz, P. and Lindenmayer, A. (1990), The Algorithmic Beauty of Plants, Springer: the turtle interpretation, bracketed rules, random rules, the plant and fern examples. The book is free to read on the algorithmicbotany.org site."
  - "Mandelbrot, B. (1982), The Fractal Geometry of Nature: the similarity dimension log N / log s, the Koch curve (ln 4 / ln 3), the Sierpinski triangle (ln 3 / ln 2) and the Gosper (flowsnake) curve."
  - "Checked in tests/eqviz2/l-systems.mjs: Fibonacci lengths for the algae system, 4^n lines and end-to-end distance 3^n for the Koch curve, 2^n lines and distance 2^(n/2) for the dragon, 4^n - 1 lines visiting every point of a grid for Hilbert, dimension estimates near 1.262, 1.585 and 2, the growth cap, and seeded random rules. Drawings are fibub's own."
flow:
  - { icon: pencil, label: "Type rules" }
  - { icon: sliders, label: "Set angle" }
  - { icon: curve, label: "Step through" }
  - { icon: pointer, label: "Download" }
---
## What it does

An L-system is a way of growing a drawing from a few lines of text. You start with a short string, the **axiom**, for example `F`. Then you apply **rewriting rules** to every symbol at once: `F -> F+F--F+F` means every F is replaced by that longer string. Repeat the step a few times and the string becomes huge. Finally a **turtle** reads the string: F means "walk forward and draw", `+` means "turn left by the angle", `-` means "turn right", `[` means "remember where you are" and `]` means "go back there". With 60 degrees and the rule above you get the Koch snowflake. The biologist Aristid Lindenmayer invented the idea in 1968 to describe how plants and algae grow, one cell dividing at a time.

The tool shows the picture, how many symbols and lines each step makes, and, for curves that repeat themselves at every scale, the **fractal dimension** log N / log s: how many times more lines there are (N) against how much bigger the shape is (s). Try the examples to compare the curves, then change the rules to invent your own. To see the same self-similar idea in the complex plane use [[fractal-explorer]], to build fractals from affine maps use [[fractal-builder]], and for the spiral patterns of real plants see [[phyllotaxis]].

## How to use it

1. Pick an example. The line under it says what the rule does and the exact dimension, if the curve has one.
2. Move the **Steps** slider, or use the + Step and - Step buttons, to see the curve grow one rewrite at a time. Press **Animate drawing** to watch the turtle draw it.
3. Change the axiom, the rules, the angle or the symbols that draw. The picture and the numbers update as you type.
4. For plants, give a symbol several rules with weights. Each F then picks one by chance, and **New random draw** shows another plant from the same rules.
5. Download the picture as PNG or SVG, or copy the final string.

## What each setting does

- **Start (axiom)**: the string at step 0.
- **Turn angle**: how far `+` and `-` turn. Most curves need one exact angle (60, 90, 120 degrees); plants look natural at 20 to 30.
- **Start direction**: 0 points right, 90 points up. Plants use 90 so they grow upwards.
- **Symbols that draw**: letters that move forward and draw a line. Letters not in this list and without a use, like X in the fern, only steer the growth. `f` moves without drawing.
- **Rules**: one per line, `F -> F+F--F+F`. Several lines for the same symbol make a random choice; start the right-hand side with a weight and a colon, like `0.3 : F[+F]F`.
- **Steps**: how many times the rules are applied. The tool stops at 400,000 symbols and tells you.

## Worked example

The Koch curve at 4 steps: each step turns every F into four F's with turns between them (F+F--F+F), so after 4 steps there are 4^4 = 256 F's, each one a line, plus 340 turn symbols: 596 symbols in all. Each line is a third as long as the one before, so the whole curve stays the same width but its length is (4/3)^4 = 3.16 times longer than a straight line. Counting 4 times more lines (N = 4) when the size grows 3 times (s = 3) gives the dimension ln 4 / ln 3 = 1.2619. Read that last line in the tool: it works it out from the drawing itself.

## What can go wrong

- **Strings that grow too fast.** If every F becomes five or more F's, ten steps can mean millions of lines and twelve can mean hundreds of millions. The tool predicts the length first and stops at a step it can draw, and says so.
- **An angle that does not match the rules.** The Koch rule assumes 60 degrees so the bump closes into a triangle. At 50 degrees the pieces overlap and drift: a tangle. The page warns when you change the angle of a ready-made example.
- **The dimension is only for self-similar curves.** For plants, which have branches that keep growing, and for random rules, the page does not show one.

## FAQs

**Why does the dragon curve say its dimension is 2?** Each step doubles the lines and the size grows by the square root of 2, so log 2 / log sqrt 2 = 2. The limit really does fill area; it tiles the plane.

**How are the Hilbert and Peano curves different from the Koch curve?** They are space-filling: the path passes through every point of a square in the limit. Their dimension is 2, while the Koch curve is thinner than a surface but longer than a line.

**Can I write rules that depend on neighbours?** No. These are context-free rules: each symbol is replaced on its own. That covers the classic curves and plants.

**What is a fractal dimension for a plant?** None that is simple. Real plants are only fractal over a range of sizes, so the tool leaves it out.
