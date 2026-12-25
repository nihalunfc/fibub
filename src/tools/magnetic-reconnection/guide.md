---
name: Magnetic reconnection
num: 4517
shelf: science
code: T2217
section: plasma-physics
title: "Magnetic reconnection calculator: Sweet-Parker, plasmoid and tearing rates"
summary: "Reconnection rates for a current sheet from B, density, temperature and length: Lundquist number, Sweet-Parker, Petschek, plasmoid and collisionless (Hall) rates on the Ji-Daughton phase diagram, Harris-sheet tearing growth from FKR, Coppi and an eigenvalue solver, and a 2D reduced-MHD reconnection run."
status: live
ads: true
order: 4517
icon: sliders
works: offline
seoTitle: "Magnetic reconnection rate: Sweet-Parker, plasmoids, tearing"
updated: 2026-12-08
related: [mhd-solver, plasma-parameters, plasma-waves, pic-simulator, tokamak-equilibrium]
sources:
  - "Sweet, P. A. (1958), IAU Symposium 6, 123; Parker, E. N. (1957), J. Geophys. Res. 62, 509: Sweet-Parker rate S^-1/2. Petschek, H. E. (1964), NASA SP-50, 425: maximum rate π / (8 ln S)."
  - "Furth, H. P., Killeen, J. and Rosenbluth, M. N. (1963), Phys. Fluids 6, 459 (FKR tearing); Coppi, B. et al. (1976), Sov. J. Plasma Phys. 2, 533 (large Δ′); Harris, E. G. (1962), Nuovo Cimento 23, 115."
  - "Loureiro, N. F., Schekochihin, A. A. and Cowley, S. C. (2007), Phys. Plasmas 14, 100703; Bhattacharjee, A. et al. (2009), Phys. Plasmas 16, 112102: plasmoid instability above S_c ~ 10⁴ and rate ~ 0.01. Birn, J. et al. (2001), J. Geophys. Res. 106, 3715 (GEM challenge, rate ~ 0.1)."
  - "Ji, H. and Daughton, W. (2011), Phys. Plasmas 18, 111207: phase diagram of reconnection regimes. Spitzer resistivity and Coulomb logarithm: NRL Plasma Formulary."
  - "Checked against an independent scipy.sparse solution of the linear tearing equations, scipy.special.gamma for the FKR coefficient and a numpy evaluation of the plasma scales."
flow:
  - { icon: sliders, label: "Plasma" }
  - { icon: calculator, label: "Rates" }
  - { icon: curve, label: "Tearing" }
  - { icon: play, label: "2D run" }
---

## What it does

Magnetic reconnection is how a plasma cuts and rejoins magnetic field lines, turning magnetic energy into heat, flows and fast particles. It drives solar flares, substorms in Earth's magnetotail and sawtooth crashes in tokamaks. The everyday questions are always the same: how fast does a current sheet reconnect, which regime is it in, how fast does a sheet tear, and what does the reconnection look like. This tool answers them in the browser: the order-of-magnitude rates people usually work out by hand from a formulary, plus a linear tearing eigenvalue solver and a small two-dimensional reduced-MHD run, the kind of first look that would otherwise mean setting up a code such as BOUT++ or a homemade MHD solver.

The first card turns field, density, temperatures and sheet length into the Lundquist number, the Sweet-Parker, Petschek, plasmoid and collisionless rates, and places the sheet on the Ji and Daughton phase diagram. The second solves resistive tearing of a Harris sheet, and the third runs reconnection in a periodic box. For the shocks and waves of ideal MHD go to the [[mhd-solver]], and for the basic plasma lengths and frequencies used here see [[plasma-parameters]].

## How to use it

1. Pick a preset (solar flare, magnetotail, laboratory, tokamak) or type your own field, density, temperatures, sheet length and ion mass.
2. Leave resistivity empty to use the Spitzer value, or type an anomalous resistivity. Change the plasmoid threshold S_c if you want to test another value.
3. Read the regime, the rate and the facts. The phase diagram shows where your sheet sits.
4. In the tearing card, set the Lundquist number on the sheet half-width and the wavenumber k a. The growth rate, the dispersion curve and the eigenfunctions update.
5. In the 2D run, choose S, k a, the magnetic Prandtl number and the grid, then press Run. Stop at any time. Download the history as CSV or the field picture as PNG.

## What each setting does

- **Reconnecting field B**: the field that reverses across the sheet; sets the Alfvén speed and the energy available.
- **Density and ion mass**: with B they give the Alfvén speed and the ion inertial length d_i = c / ω_pi.
- **Electron temperature**: sets the Spitzer resistivity (falls as T^−3/2), and so the Lundquist number.
- **Sheet length L**: the system size along the sheet. Longer sheets have larger S.
- **Plasmoid threshold S_c**: above this S a Sweet-Parker sheet breaks into a chain of plasmoids; simulations give about 10⁴.
- **S_a and k a** (tearing): the Lundquist number on the half-width a and the perturbation wavenumber; only k a < 1 can tear.
- **Prandtl number and grid** (2D run): viscosity relative to resistivity, and the resolution.

## Method and equations

The Alfvén speed is v_A = B / √(μ₀ ρ) and the Lundquist number S = μ₀ L v_A / η. The Sweet-Parker inflow is v_in / v_A = S^−1/2, with a sheet of thickness δ = L S^−1/2. Petschek's slow-shock model gives at most π / (8 ln S). Above S_c the sheet is plasmoid unstable and the rate becomes about 0.01, almost independent of S. When the sheet (or the critical plasmoid sheets, δ_c = L S_c^1/2 / S) would be thinner than d_i, the Hall effect takes over and the rate is about 0.1. The tool picks the regime with the boundaries of Ji and Daughton (2011).

For tearing, the equilibrium is B_y = B₀ tanh(x/a), with Δ′a = 2 (1/(ka) − ka). The linear reduced-MHD equations γ ψ = k B χ + S⁻¹ (ψ″ − k² ψ) and γ (χ″ − k² χ) = −k [B (ψ″ − k² ψ) − B″ ψ] are solved on a stretched finite-difference grid by shift-invert inverse iteration with a banded LU. FKR gives γ τ_A = 0.547 (Δ′a)^4/5 (ka)^2/5 S^−3/5; Coppi gives (ka)^2/3 S^−1/3 for long wavelengths.

The 2D run solves incompressible reduced MHD for the flux ψ and vorticity ω in a doubly periodic square box with two Harris sheets (half-width a = 1), pseudo-spectrally with 2/3 dealiasing and fourth-order Runge-Kutta with an integrating factor for diffusion. The equilibrium current is kept up by a source η∇²ψ₀.

## Worked example

The solar flare preset: B = 0.01 T, n = 10¹⁰ cm⁻³, T = 100 eV, L = 10⁴ km. The Alfvén speed is 2190 km/s and the Spitzer resistivity 9.0 × 10⁻⁷ Ω m (ln Λ = 17.1), so S = 3.1 × 10¹³. Sweet-Parker would give a rate of 1.8 × 10⁻⁷, a sheet 1.8 m thick and a reconnection time of 2.5 × 10⁷ s (almost a year), far slower than the minutes of a flare. The sheet is plasmoid unstable, and the critical plasmoid sheets (33 µm) are far thinner than d_i = 2.3 m, so the regime is collisionless with many X-lines, rate about 0.1 and a reconnection time of about 46 s. For tearing at S_a = 10⁴ and k a = 0.5 the solver gives γ τ_A = 0.003698, close to the FKR value 0.003978; scipy gives 0.003698 on an independent grid. The fastest mode is at k a = 0.128 with γ τ_A = 0.0060.

## Limits

- The rates in the first card are scaling laws with order-unity uncertainty; real sheets depend on geometry, guide field and boundary driving.
- Tearing is for the Harris sheet without guide field, flow, viscosity or compressibility; codes such as MARS or BOUT++ handle general equilibria and toroidal geometry.
- The 2D run is resistive reduced MHD at modest S; it shows Sweet-Parker-like reconnection and island saturation but cannot resolve a plasmoid chain (that needs S above 10⁴ and fine grids) and has no Hall or kinetic physics (those need Hall-MHD or particle-in-cell codes).

## FAQs

**Why is Sweet-Parker so slow for the Sun?** S is huge (10¹³ or more), and the Sweet-Parker rate falls as S^−1/2. Fast reconnection needs plasmoids or collisionless physics.

**What does the dot on the phase diagram mean?** Its horizontal position is S and its height the sheet length in ion inertial lengths; the lines split the plane into collisional, plasmoid and collisionless regimes.

**Why does the 2D run grow a little faster or slower than linear theory?** The box has two interacting sheets, a finite size and some viscosity, while the theory is for one isolated sheet without viscosity. Agreement within 10 to 15 per cent is normal.
