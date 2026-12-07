---
name: Riemann surfaces
num: 3356
shelf: science
code: T1333
section: geometry-and-topology
title: "Riemann surfaces: see the sheets of sqrt z, log z and z^(1/3) in 3D (free)"
summary: "See the sheets of the square root, cube root and logarithm stacked in 3D, move the branch cut, and walk a dot round a branch point to watch it climb from sheet to sheet. Includes a surface with two branch points. Runs in your browser."
status: live
ads: false
order: 3356
icon: curve
works: offline
updated: 2026-12-07
related: [complex-plotter, function-grapher, surface-plotter, special-functions, poincare-disk, equation-atlas, four-d-viewer, curved-space-plotter]
sources:
  - "Riemann surfaces and monodromy: standard complex analysis (Needham, Visual Complex Analysis ch. 12; Ahlfors, Complex Analysis; DLMF section 4.2 for the logarithm and its principal branch). The tool checks that every point satisfies w^q = z^p and that a loop round 0 multiplies z^(1/n) by e^(2 pi i/n) and adds 2 pi i to log z. Pictures are fibub's own."
flow:
  - { icon: pencil, label: "Pick one" }
  - { icon: sliders, label: "Move cut" }
  - { icon: pointer, label: "Walk round" }
  - { icon: download, label: "PNG" }
---

## What it does

Take the square root of a complex number and you meet a problem: every number except 0 has two square roots, and there is no way to choose one of them for every z so that the choice varies smoothly. Walk once round 0 while following one root and you arrive back at z holding the *other* root. A **Riemann surface** is the cure. Instead of squeezing both roots into one plane, it lays out every value as its own sheet and glues the sheets together along cuts, so that the function becomes a single-valued, smooth function on the surface.

This tool draws those surfaces as 3D graphs over the z-plane. The floor is z = x + iy, and the height is the real part, the imaginary part or the size of w. Choose the square root (two sheets), the cube root and fourth root (three and four), z^(2/3), the logarithm (a spiral staircase of sheets that never ends), and √((z − a)(z − b)), which has two branch points that you can drag. The colour shows the sheet or the angle of w, and the black line is the branch cut. This completes [[complex-plotter]], which shows only the principal value, and it sits next to [[surface-plotter]] and [[special-functions]].

## How to use it

1. Pick an example. A note tells you what to look for.
2. Drag to turn the surface, pinch or scroll to zoom. Use **Show** to look at one sheet at a time.
3. Move **Cut angle** to rotate the branch cut: the surface itself does not change, only where one sheet is said to end and the next to begin.
4. Press **Walk** (or drag the slider) to send a dot round a circle in the z-plane. The reading under it gives z, w and the sheet number.

## What each setting does

- **Height shows**: the real part, imaginary part or size of w. Using the size |w| makes sheets coincide, which hides them.
- **Colour**: by sheet (colour-blind-friendly palette) or by the angle of w.
- **Sheets** (log only): how many sheets to draw; the true surface has infinitely many.
- **a and b** (two branch points): the two points where the root vanishes. The cut joins them.
- **Loop radius**: the size of the circle the walker follows. For the two-branch-point surface choose whether the loop goes round one or both.

## Worked example

Pick the cube root, set Cut angle to 0 and Loop radius to 1.2, then press Walk. The dot starts at z = 1.2 on the cut, where w = 1.2^(1/3) ≈ 1.063. After one turn of 360 degrees z is back at 1.2, but w has been multiplied by e^(2πi/3), a rotation of 120 degrees: w ≈ −0.532 + 0.921i. After two turns it is rotated by 240 degrees, and only after three turns is it back to 1.063. That is why the surface has three sheets, and why a branch point of order 3 needs three loops to close. For the logarithm one loop adds 2πi to w, so you never come back: there are infinitely many sheets.

## FAQs

**What are the broken examples?** Drawing only |w| makes the two sheets of √z overlap and so hides one. The principal-value example shows one sheet alone, whose edge at the cut jumps to a mirror image; move the cut and the jump moves, so it belongs to the choice of cut, not the function. With a = b the two branch points cancel and the root becomes single-valued. And log z can only be drawn with a few of its infinitely many sheets.

**Do the sheets really pass through each other?** In the picture they do, because we plot over the z-plane in 3D. A true Riemann surface sits in a higher-dimensional space where they stay apart; the crossing is only the shadow, as in the [[four-d-viewer]] Klein bottle.

**What can it not do?** It covers roots, the logarithm and the square root of a quadratic. Surfaces of general algebraic functions such as the solutions of w⁵ + w + z = 0, or surfaces of genus above 0 drawn as handles, are not included. The surface near a branch point is drawn with a small hole of radius 0.03.
