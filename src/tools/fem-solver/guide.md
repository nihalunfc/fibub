---
name: FEM solver
num: 3340
shelf: science
code: T1317
section: applied-mathematics
title: "FEM solver: 2D finite element analysis online (heat, Poisson, drum modes, stress)"
summary: "Draw or type a 2D shape with holes, mesh it automatically and solve heat flow, Poisson, membrane vibration modes or plane stress with linear or quadratic finite elements, in your browser."
status: live
ads: true
order: 3340
icon: sigma
works: offline
updated: 2026-12-07
related: [pde-explorer, heat-conduction, electrostatics-solver, beam-calculator, stress-strain-analyser, ode-solver, iterative-solvers]
sources:
  - "Hughes, T. J. R. (2000), The Finite Element Method: Linear Static and Dynamic Finite Element Analysis, Dover."
  - "Ruppert, J. (1995), A Delaunay refinement algorithm for quality 2-dimensional mesh generation, Journal of Algorithms 18, 548."
  - "Saad, Y. (2003), Iterative Methods for Sparse Linear Systems (2nd ed.), SIAM."
  - "Timoshenko, S. P. and Goodier, J. N. (1970), Theory of Elasticity (3rd ed.), McGraw-Hill: Kirsch solution for a hole in a plate."
flow:
  - { icon: pencil, label: "Draw shape" }
  - { icon: sliders, label: "Set edges" }
  - { icon: curve, label: "Solve" }
  - { icon: download, label: "Save" }
---

## What it does

This tool does the everyday jobs people open FEniCS or COMSOL for when they are learning finite elements or need a quick answer on a flat shape. You give it a 2D outline, with holes if you like. It builds a triangle mesh by itself and solves one of four problems: steady heat or Poisson's equation, heat that changes over time, the vibration modes of a membrane (a drum), or the stresses and movement of a thin plate. You see a colour map with contour lines, the mesh, the value at any point you click, a line plot, and a convergence study that shows how fast the error falls as the mesh gets finer. Everything runs in your browser, in a background thread, and nothing is uploaded.

Pick an example to start, then change the shape, the equation or any edge. Try the other tools for the step before or after: [[pde-explorer]] solves the same equations on a plain grid, [[heat-conduction]] is a ready-made heat model, and [[beam-calculator]] gives hand-calculation answers to compare a beam against.

## How to use it

1. Choose an **Example** or a **Problem** and a **Shape**. The numbers update after a short pause, or press **Solve**.
2. To use your own shape, click on the outline picture to add corner points, or open **Corner points** and type one "x y" pair per line. The first outline is the outside. A blank line starts a hole.
3. Set the **mesh**: how many elements along the long side, linear (P1) or quadratic (P2) elements, and how much finer to make the mesh near holes and sharp inside corners.
4. Set the equation and then **every outline edge**. Each edge has its own condition: a fixed value, a flux, or convection for heat; fixed, roller, pull or pressure for elasticity.
5. Read the **Results**: choose what to show, click the picture for a value at a point, and draw a line plot between two points. Download the numbers as CSV, or the whole solution as a VTK file for ParaView.

## What each setting does

- **Elements along the long side**: the mesh size, h = long side divided by this number. Smaller elements are more accurate and slower.
- **P1 or P2**: P1 elements have straight edges and a value at each corner; the solution is piecewise linear. P2 elements add a node in the middle of each edge, so the solution is piecewise quadratic and much more accurate for the same mesh.
- **Finer near holes and corners**: makes elements up to four times smaller close to holes and inside corners, where stresses and gradients are largest.
- **Fixed value (Dirichlet)**: the solution is forced to this value on the edge. **Flux (Neumann)**: the normal flux k du/dn is set; 0 means insulated or free. **Convection (Robin)**: k du/dn = -alpha (u - u outside), a surface film.
- **Theta**: 0.5 is Crank-Nicolson (second order, can ring on sharp starts); 1 is implicit Euler (very stable, first order). Values below 0.5 are refused because they can blow up.
- **Elasticity**: E is Young's modulus, the Poisson ratio and thickness describe the material; plane stress is for thin plates, plane strain for long bodies. Edges can be fixed, rollers (slide along a wall), loaded with a pull (traction) or with pressure.

## The method

The domain is meshed with a Delaunay triangulation that is refined (Ruppert's method): triangles that are too big or too thin get a new point at their circumcentre, and boundary edges that would be crossed are split. Interior points are then relaxed a little. The weak form of each equation is assembled over the triangles with a six-point degree-4 quadrature, giving a sparse symmetric matrix. Dirichlet values are imposed by elimination. Steady problems and elasticity use conjugate gradients with a Jacobi preconditioner. Transient heat factors the matrix once (banded Cholesky after reverse Cuthill-McKee ordering) and uses the theta method, (M/dt + theta K) u(n+1) = (M/dt - (1 - theta) K) u(n) + loads. The eigenproblem K u = lambda M u is solved by shift-invert subspace iteration with Rayleigh-Ritz, using the same factorization. Stresses are computed from the strains and averaged at the nodes, and von Mises stress is sqrt(sxx^2 - sxx syy + syy^2 + 3 sxy^2) in plane stress.

## Worked example

Choose **Drum modes: square** (24 elements along a side, P2). The solver finds lambda = 19.7392, 49.3483, 49.3483, 78.9580, 98.6982, 98.6983. The exact eigenvalues of a unit square drum are pi^2 (m^2 + n^2) = 19.7392, 49.3480, 49.3480, 78.9568, 98.6960, 98.6960, so the error is a few parts in a hundred thousand. Switch to the L-shape example: the lowest eigenvalue comes out as 9.641 against the accepted 9.6397.

For stresses, choose **Cantilever beam** (E = 200000, a force of 1 on the tip, beam 5 long and 1 high). Beam theory gives a tip drop P L^3 / (3 E I) = 0.0025; the finite element answer is 0.002559, about 2 percent more because beam theory ignores shear. The **Plate with a hole** example gives a peak stress near 3 times the pull, as Kirsch's solution says; the exact value for this width is 3.03 and nodal averaging gives between 2.9 and 3.2 depending on the mesh.

## Limits

- Two dimensions only, triangles only, one material per run; no 3D, no contact, plasticity or buckling.
- Elasticity is linear and static. No thermal stress coupling, no vibration modes of a plate (the drum modes are the scalar membrane equation).
- Curved edges are approximated by straight segments; a circle typed as a polygon is as round as its points.
- The mesh is unstructured and automatic: very thin parts or very sharp corners can fail to mesh (you get a message; use a larger element size).
- Stress peaks at sharp corners are smoothed by the averaging and depend on the mesh. Refine to see a trend, not one number.
- Capped at 30000 mesh points to keep the page responsive.

## FAQs

**What are the units?** None are assumed. Use any consistent set (metres, pascals, newtons) and the results come out in that set.

**Why is my L-shape stress so high at the inside corner?** The real stress there is infinite in the ideal model (a singularity). The number you see grows as the mesh gets finer, which is a warning not to trust the corner value.

**What does the convergence study do?** It solves a problem with a known answer on a series of meshes and plots the error against h. A straight line on the log-log plot with slope 2 (P1) or 3 (P2) is what theory predicts for the L2 error.

**Can I open the result in ParaView?** Yes: download the VTK file. Quadratic elements are saved as true quadratic triangles.
