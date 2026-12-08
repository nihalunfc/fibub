---
name: Tokamak equilibrium
num: 3954
shelf: science
code: T1655
section: plasma-physics
title: "Tokamak equilibrium: Grad-Shafranov solver, flux surfaces and q profile online"
seoTitle: "Tokamak equilibrium solver: Grad-Shafranov, q profile, beta"
seoDescription: "Free Grad-Shafranov solver for a D-shaped tokamak: flux surfaces, safety factor q, beta, normalised beta, internal inductance and Shafranov shift."
summary: "Solve the Grad-Shafranov equation for a tokamak with your own plasma shape, current, field and beta: see the flux surfaces, safety factor profile, betas, internal inductance and the Shafranov shift of the magnetic axis."
status: live
ads: true
order: 3954
icon: orbit
works: offline
updated: 2026-12-08
related: [plasma-parameters, plasma-waves, particle-drifts, pic-simulator, magnetic-field-mapper]
sources:
  - "Grad, H. and Rubin, H. (1958), Proc. 2nd U.N. Conf. on the Peaceful Uses of Atomic Energy 31, 190. Shafranov, V. D. (1958), Sov. Phys. JETP 6, 545: the equilibrium equation."
  - "Solov'ev, L. S. (1968), Sov. Phys. JETP 26, 400: the analytic solution used as a check. Freidberg, J. P. (2014), Ideal MHD, Cambridge University Press, chapters 6 and 7: the profile family, q, betas, Shafranov shift."
  - "Jardin, S. (2010), Computational Methods in Plasma Physics, CRC Press, chapter 5: fixed-boundary solvers. Troyon, F. et al. (1984), Plasma Phys. Control. Fusion 26, 209: the normalised beta limit. Miller, R. L. et al. (1998), Phys. Plasmas 5, 973: the shaped boundary."
  - "Separate p′ and FF′ shapes and the up-down asymmetric boundary checked against an independent python solver (own boundary, grid and direct sparse solves) in tests/research2/tokamak-equilibrium-separate.ref.py; the symmetric case equals the earlier results bit for bit."
  - "Checked against the analytic Solov'ev solution (psi, current, area, volume, perimeter, pressure and the q profile integrated with scipy) and the cylinder limits in tests/research2/tokamak-equilibrium.mjs."
flow:
  - { icon: sliders, label: "Shape" }
  - { icon: curve, label: "Solve" }
  - { icon: target, label: "Read q, beta" }
---

## What it does

A tokamak confines a hot plasma in a doughnut of nested magnetic surfaces. How those surfaces sit, and how the field lines wind around them, follows from one equation: the Grad-Shafranov equation, Δ*ψ = −μ₀R² p′(ψ) − FF′(ψ). ψ is the magnetic flux through the poloidal plane, p the pressure and F = R B_toroidal. This tool solves it with the boundary fixed to a D shape you choose (major radius, minor radius, elongation, triangularity), the total plasma current, the toroidal field and the poloidal beta. It does the everyday job that people open an equilibrium code such as FreeGS, CHEASE or HELENA for when they want a quick look: flux surfaces, the safety factor q, beta and normalised beta, internal inductance, volume, and how far the magnetic axis shifts outward.

You get seven presets (an ITER-like plasma, a DIII-D-like shape, a round large-aspect-ratio tokamak, a spherical tokamak, negative triangularity, and the exact Solov'ev solution) and a result you can read at once. For the plasma that sits inside these surfaces see [[plasma-parameters]], for waves that travel in it see [[plasma-waves]], and for single particles in the fields [[particle-drifts]].

## How to use it

1. Pick a preset, or edit the numbers: R₀, a, κ, δ, plasma current, toroidal field and the poloidal beta you want.
2. Read the result card: q on the axis and at 95 % flux, β_N, the axis shift, internal inductance, volume, stored energy.
3. Look at the flux surfaces and the q profile. Surfaces crowd on the outboard side: that is the Shafranov shift.
4. Change the profile exponents to make the plasma more peaked or flatter (for p′ and, if you tick the box, separately for FF′; either can be a polynomial in ψₙ), then copy the result, download the profiles as CSV, or download a report.

## What each setting does

- **R₀, a, κ, δ**: the boundary. κ is the height over the width, δ is how far the top and bottom of the D lean inward (negative flips the D).
- **Ip and B₀**: the plasma current and the vacuum toroidal field at R₀. Together they set q: roughly q ≈ 2π a² κ-ish B₀ / (μ₀ Ip R₀) for a round plasma.
- **βp**: poloidal beta, the plasma pressure compared with the pressure of its own poloidal field. The solver adjusts how much of the current is pressure-driven (the number β₀ in the result) until your βp is reached. The largest βp a shape can reach is reported if you ask for too much.
- **Different upper and lower halves**: tick the box to give the top (θ from 0 to π) its own κ and δ and the bottom its own. Both halves meet at the same inboard and outboard points, so a lower half that is taller and more pointed than the upper one imitates a plasma with its X-point at the bottom (the boundary is still closed, with no real X-point). The axis then sits off the midplane, toward the larger half.
- **α and γ**: p′ follows (1 − ψₙ^α)^γ, and so does FF′ unless you give it its own shape. γ = 0 gives constant source terms, the Solov'ev case. A larger γ peaks the current and pressure on the axis.
- **Shape of p′ and FF′**: each can be the power family above or a polynomial c₀ + c₁ψₙ + c₂ψₙ² + … (up to 8 coefficients, entered as "1, -0.5"; it must stay above 0 from the axis to the edge, and is scaled so its largest value is 1). Tick "Give FF′ its own shape" to set the two independently. The plasma current fixes the total drive; the **pressure share β₀** (0 to 1) says how much of it comes from p′. Leave β₀ empty and the solver finds the β₀ that gives your βp, or type a β₀ to set the amplitude of p′ against FF′ directly.
- **Grid**: cells across the plasma width. Finer is more accurate and slower; the error falls as the square of the cell size.

## How it works

Δ*ψ is discretised on a square grid with Shortley-Weller differences at the cut boundary cells, solved by successive over-relaxation with ψ = 0 on the boundary, and the nonlinear dependence of the source on ψₙ is handled by Picard iteration. The current is set by integrating the source, which scales ψ. The q profile comes from the toroidal flux, q = (1/2π) dΦ/dψ, summed over rays from the axis; li is ⟨B_p²⟩ over the volume divided by B_pa², with B_pa = μ₀ Ip divided by the boundary length.

## Worked example

The ITER-like preset (R₀ 6.2 m, a 2 m, κ 1.7, δ 0.33, 15 MA, 5.3 T, βp 0.65, α 2, γ 1.5) gives q₀ = 0.95, q₉₅ = 2.74, β_N = 1.94, li = 1.02 and an axis shift of 0.215 m. A round large-aspect-ratio check (R₀ 10 m, a 0.5 m, 1 MA, 2 T, uniform current) gives q = 0.2529 on the axis against the cylinder formula 0.25, and li = 0.502 against the exact 1/2. Separate shapes and an asymmetric boundary (R₀ 1.7 m, a 0.6 m, κ 1.6 above and 1.9 below, δ 0.3 above and 0.6 below, 1.2 MA, 2 T, β₀ = 0.45, p′ the polynomial 1 − 0.5ψₙ − 0.3ψₙ², FF′ the power law (1 − ψₙ^1.5)^1.3, 40-cell grid) gives a source amplitude λ = 2.65490 and an axis flux of −0.26303, with the axis at R = 1.7546 m and 1.3 cm below the midplane; an independent python solver (direct sparse solves) gives the same to 4 digits or better. With one shape for both profiles and a symmetric boundary the results are unchanged from before, and the Solov'ev case reproduces the analytic ψ to 0.03 % of its axis value at 60 cells, and its q profile matches scipy's integral to better than 1.5 %.

## Limits

Real equilibrium codes also solve free-boundary problems (with the coil currents), include X-points and divertors, plasma rotation, anisotropy and bootstrap-current models, and read measured data. This tool has a fixed boundary, no X-point (the boundary is a closed D, optionally with different upper and lower halves, not a diverted plasma), no coils, and profiles that are a power law or a polynomial in ψₙ. Treat q at the very edge as approximate: the last flux surface is thin and the grid is coarse there.

## FAQs

**Why does q₉₅ differ from q at the edge?** At the true boundary of a diverted plasma q goes to infinity; here the boundary is a closed D, so the last value is finite, and q₉₅ is the standard number.

**What does βN above 3.5 mean?** The Troyon limit: beyond roughly that, ideal kink modes make real tokamaks disrupt. The tool only warns; it does not test stability.

**Why does γ = 0 give the Solov'ev solution?** With constant p′ and FF′ the equation is linear and has an exact quartic solution, which is the standard test for these solvers.
