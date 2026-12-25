---
name: Raster graphics
num: 4355
shelf: science
code: T2055
section: computer-science
title: "Raster graphics: Bresenham line, midpoint circle, scanline fill and triangle rasterisation"
summary: "See how a computer turns lines, circles, polygons and triangles into pixels on a zoomed grid: Bresenham and DDA lines, Wu antialiasing, midpoint circles, even-odd and nonzero fills, flood fill, supersampling and edge functions."
seoTitle: "Raster graphics visualiser: Bresenham, scanline, triangles"
status: live
ads: false
order: 4355
icon: sliders
works: offline
updated: 2026-12-08
related: [dithering, algorithm-visualiser, convex-hull, float-inspector, image-resizer]
sources:
  - "J. E. Bresenham, Algorithm for computer control of a digital plotter, IBM Systems Journal 4 (1965), 25-30, and A linear algorithm for incremental digital display of circular arcs, Communications of the ACM 20 (1977), 100-106. X. Wu, An efficient antialiasing technique, Computer Graphics (SIGGRAPH 91) 25 (1991), 143-152."
  - "J. Pineda, A parallel algorithm for polygon rasterization, Computer Graphics (SIGGRAPH 88) 22 (1988), 17-20: the edge function. The top-left rule is the fill convention of Direct3D and Vulkan; the pixel-centre sampling used here follows it. The fill rules even-odd and nonzero winding are those of PostScript, PDF and SVG. All algorithms on the page are checked in tests/eqviz2/raster-graphics.mjs."
flow:
  - { icon: pencil, label: "Drag points" }
  - { icon: curve, label: "See pixels" }
  - { icon: play, label: "Read steps" }
  - { icon: check, label: "Spot flaws" }
---

## What it does

Every picture on a screen is a grid of squares, so every line, circle and shape has to be turned into a choice of squares: rasterisation. This page blows the grid up so you can see each pixel, and lets you drag the ends of a line, the corners of a polygon or the corners of a triangle and watch which squares each classic method picks.

It covers six jobs: drawing a line with the DDA, Bresenham's integer algorithm and Xiaolin Wu's antialiased version; drawing circles and ellipses with the midpoint method; filling polygons by scanline with the even-odd and nonzero rules; flood filling with 4 or 8 neighbours; supersampling to hide jaggies; and rasterising triangles with edge functions, barycentric colours and the top-left rule. For dithering and other pixel tricks see [[dithering]], for the programs that run these steps see [[algorithm-visualiser]], and [[convex-hull]] works with the same left-or-right turn test as the edge functions here.

## How to use it

1. Choose an example or one of the six tabs, and set the grid size (coarser grids make each pixel easier to see).
2. Drag the dots on the picture. Lines have two end dots, circles a centre, polygons and triangles their corners. In flood fill, tap squares to draw walls and switch "Tap does" to place the seed.
3. Read the table below the picture: the decision variable of Bresenham, the crossings of a scanline, the order of a flood fill or the edge functions of a tapped pixel.
4. Press the PNG button to save the picture.

## What each setting does

- **Line method**: Bresenham uses only integer additions; DDA adds a decimal step and rounds; Wu shares the ink between two pixels. "Bresenham against DDA" shows the few pixels where they disagree.
- **Circle and ellipse**: the midpoint method decides each step from a decision variable that only needs integers (for the circle). One octant is computed, the rest come by symmetry.
- **Fill rule**: even-odd fills where a ray from the pixel crosses an odd number of edges; nonzero adds +1 or -1 by edge direction and fills while the sum is not zero. "Show both" paints the difference in orange.
- **Connectivity**: 4-connected uses the sides of a pixel, 8-connected also the corners.
- **Samples per pixel**: 1, 4 or 16 points per pixel; the pixel's shade is the share inside.
- **Edge rule**: what to do with a pixel centre exactly on an edge: top-left rule (each pixel once), inclusive (twice) or strict (never).

## Worked example

Bresenham for (0,0) to (10,4): the decision variable starts at 2·4 − 10 = −2 and the sequence is −2, 6, −6, 2, −10, −2, 6, −6, 2, −10, −2 for 11 pixels, which gives the heights 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4. Every pixel centre is within half a pixel of the true line. The midpoint circle of radius 7 starts at d = 1 − 7 = −6 and uses the decisions −6, −3, 2, −3, 6, 7 for the first octant (x = 0 to 5): the whole circle has 40 pixels. For the line (1,3) to (17,11) with slope 1/2, DDA and Bresenham differ at 8 of the 17 pixels, all of them exact halves. A 16 by 16 disc of radius 5.76 has an average error against a 1,024-sample reference of 0.042 with one sample per pixel, 0.0105 with four and 0.0014 with sixteen.

## What goes wrong

- **8-connected flood fill leaks**: a wall made of diagonal squares has gaps at its corners that a 4-connected fill cannot cross but an 8-connected fill can. Choose the connectivity to match the walls.
- **A thin triangle can miss every pixel centre**: a sliver between two rows of centres draws nothing at all, though it has area.
- **Even-odd leaves a pentagram's centre empty**: the outline winds twice round the middle, an even number of crossings. SVG and PDF let you choose; fonts use nonzero.
- **Pixels exactly on an edge**: two triangles that share an edge would draw those pixels twice (inclusive) or never (strict); the top-left rule makes each pixel belong to exactly one.
- **Bresenham is not mirror-symmetric on ties**: the same line drawn from the other end can pick different pixels where the exact line is halfway between two.

The page works with pixel-centre sampling on square pixels, up to 40 by 40. It does not cover wide lines, dashed lines, perspective-correct interpolation, or hardware tricks such as multisample patterns.

## FAQs

**Why not draw lines with y = mx + c?** It needs a multiplication and a rounding at every pixel. Bresenham needs two additions and a comparison, which mattered a lot on early hardware and still helps in hardware.

**Is antialiasing the same as supersampling?** Both smooth edges. Wu computes the coverage of a line directly; supersampling counts sample points and works for any shape.

**What are barycentric coordinates?** Three weights, one per corner, that add up to 1 and describe a point inside a triangle. They are the edge functions divided by the triangle's doubled area, and they blend colours, textures and depth.

**Does anything leave my device?** No, everything is drawn in your browser.
