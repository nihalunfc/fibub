---
name: Hopf fibration
num: 3615
shelf: science
code: T1391
section: geometry-and-topology
title: "Hopf fibration: see the linked circles of the 3-sphere (free)"
summary: "Pick points on a sphere and watch their circles in 3D: the Hopf fibration of the 3-sphere by stereographic projection. Latitude rings become nested tori, every pair of circles links exactly once, and the linking number is worked out for you."
seoTitle: "Hopf fibration viewer: linked circles of S³ (free)"
status: live
ads: false
order: 3615
icon: sliders
works: offline
updated: 2026-12-08
related: [four-d-viewer, quaternion-julia, riemann-surfaces, curved-space-plotter, vector-lab-3d]
sources:
  - "Hopf (1931), the map (z1, z2) to (2 Re z1 z̄2, 2 Im z1 z̄2, |z1|² − |z2|²) from the 3-sphere in C² to the 2-sphere, drawn through stereographic projection from (0, 0, 0, 1). Textbook facts: fibres are great circles of S³, the preimage of a latitude is a torus with R = 1/cos(α/2) and r = tan(α/2), each fibre is a Villarceau circle, and any two fibres have linking number ±1."
  - "The linking number is computed numerically from Gauss's double integral over the two drawn circles (200 to 240 points each). Checked in tests/eqviz2/hopf-fibration.mjs."
flow:
  - { icon: pointer, label: "Pick points" }
  - { icon: curve, label: "Turn it" }
  - { icon: check, label: "Link number" }
  - { icon: target, label: "Break it" }
---

## What it does

Take a point on an ordinary sphere. The Hopf fibration says there is a whole circle "above" it, in a bigger, four-dimensional sphere called S³ (all points at distance 1 from the origin in 4D). Every point of S³ sits on exactly one of these circles, and different points of the small sphere give different circles. So S³ is a stack of circles, one for each point of a sphere. The trick is that these circles are not parallel: any two of them are linked together once, like two rings of a chain.

We cannot look at 4D, so the tool squashes S³ into our 3D space with stereographic projection (like peeling an orange and flattening it, but keeping every circle round). Tap the small sphere to choose points, and their circles appear in the big picture, which you can turn with a finger or the mouse. Circles over one latitude of the small sphere lie on one doughnut (a torus), and the doughnuts for different latitudes nest inside one another. The tool also works out the linking number of two circles from the drawing itself, using Gauss's linking integral, and it always comes out as 1. To see 4D itself, try the [[four-d-viewer]] or the [[quaternion-julia]] set.

## How to use it

1. Pick an example from the list, or tap the small sphere to add points (up to 40). Drag a point to move it.
2. Drag in the big picture to turn it; the Zoom slider and the mouse wheel change the size.
3. Use "Add the ring" to put several fibres on one latitude circle: a torus of circles appears.
4. Read the Numbers card: the radii of the circle and its torus and the linking number of the last two points.
5. Download a PNG or copy the numbers.

## What each setting does

- **Colatitude** (the angle of a point from the north pole, 0° to 180°): sets which torus the circle lies on. Near 0° the torus is thin and close to the central circle; at 90° (the equator) it is the symmetric Clifford torus.
- **Longitude**: slides the circle around its torus; it does not change the torus.
- **Show the torus**: draws a wire doughnut for the last point, so you can see the circle sitting on it.
- **Spin slowly**: turns the picture by itself (off when your device asks for less motion).
- **Number of fibres on the ring**: more circles make the torus look solid.

## Worked example

Choose "Two fibres, linked once": points at colatitude 60° and 100°. The first circle has radius R = 1/cos(30°) = 1.1547 and lies on a torus with tube radius r = tan(30°) = 0.5774; R² − r² = 1.3333 − 0.3333 = 1, which holds for every torus in the family. The Gauss integral for the pair comes out as 1.0001, so the circles link exactly once. Now choose "The Clifford torus": at 90° the radii are R = √2 and r = 1.

## Open and broken cases

Two examples show where the picture fails. "The fibre through the projection pole" puts a point at the south pole of the small sphere; its circle passes through the point we project from, so it is stretched into an infinite straight line (the vertical axis). In 4D it is a normal circle, and it still links once with every other fibre. "Points near the pole" shows circles growing without bound as the point gets closer to the pole; the picture cuts them off at its edge.

## FAQs

**What is the Hopf fibration used for?** It appears in quantum mechanics (the states of a two-level system or "qubit" live on the Bloch sphere, with a phase circle above each state), in the study of magnetism and liquid crystals, and in topology, where it was the first example of a map from a higher sphere to a lower one that cannot be shrunk to a point.

**Why are the circles linked?** Their linking number is a topological fact: no way of moving the circles apart without cutting one can unlink them. The tool checks it numerically each time.

**Why do some circles look like straight lines or huge?** That is the projection, not the circles. Projecting from a point of S³ sends circles through that point to lines and circles near it to very big circles.

**What can't it do?** It shows the standard fibration only (one family of circles). It does not draw the fibration of S⁷ or other cases, and it does not show the 4D rotations that move the fibres.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline once the page has loaded.
