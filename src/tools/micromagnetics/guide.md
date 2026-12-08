---
name: Micromagnetics
num: 3955
shelf: science
code: T1656
section: condensed-matter-physics
title: "Micromagnetics: Stoner-Wohlfarth, LLG, FMR and domain wall calculator online"
seoTitle: "Micromagnetics calculator: Stoner-Wohlfarth, LLG, FMR, walls"
seoDescription: "Free micromagnetics tool: Stoner-Wohlfarth hysteresis and astroid, LLG switching, Kittel and FMR resonance for any ellipsoid, and domain wall width and energy."
summary: "Work out how a small magnet behaves: Stoner-Wohlfarth hysteresis loops and the astroid, macrospin Landau-Lifshitz-Gilbert switching, ferromagnetic resonance (Kittel and Smit-Beljers) for any shape and field direction, and Bloch domain walls."
status: live
ads: true
order: 3955
icon: curve
works: offline
updated: 2026-12-08
related: [magnetic-materials, spin-chains, ode-solver, ginzburg-landau, magnetic-circuit]
sources:
  - "Stoner, E. C. and Wohlfarth, E. P. (1948), Phil. Trans. R. Soc. A 240, 599. Smit, J. and Beljers, H. G. (1955), Philips Res. Rep. 10, 113. Kittel, C. (1948), Phys. Rev. 73, 155: ferromagnetic resonance."
  - "Landau, L. D. and Lifshitz, E. M. (1935), Phys. Z. Sowjetunion 8, 153. Gilbert, T. L. (2004), IEEE Trans. Magn. 40, 3443: the damped precession equation."
  - "Osborn, J. A. (1945), Phys. Rev. 67, 351: demagnetising factors of the general ellipsoid. Hubert, A. and Schaefer, R. (1998), Magnetic Domains, Springer: domain walls, exchange length, single-domain size."
  - "Material values are typical room-temperature numbers (Coey, Magnetism and Magnetic Materials, Cambridge University Press, 2010). Checked against scipy (Osborn integral, solve_ivp, solve_bvp), sympy (Smit-Beljers) and exact identities in tests/research2/micromagnetics.mjs."
flow:
  - { icon: sliders, label: "Magnet" }
  - { icon: curve, label: "Loop or f(B)" }
  - { icon: check, label: "Read fields" }
---

## What it does

Micromagnetics describes how the magnetisation of a small magnet turns, precesses and forms domain walls. This tool covers the four everyday pieces that people start with before turning to a full simulation package such as OOMMF or mumax: the Stoner-Wohlfarth model of a single-domain particle (hysteresis loops, switching fields and the astroid), macrospin dynamics from the Landau-Lifshitz-Gilbert equation, ferromagnetic resonance (the Kittel formulas and their general form for any ellipsoid, field direction and anisotropy), and a one-dimensional Bloch domain wall with its width and energy.

Choose a material (cobalt, permalloy, nickel, CoFeB, NdFeB, FePt, YIG or your own numbers) and a shape, then switch between the four tabs. For the materials themselves see [[magnetic-materials]], for the magnetic field around real magnets [[magnetic-circuit]], and for the quantum spin chains behind exchange [[spin-chains]].

## How to use it

1. Pick a material and a shape. Ms, K₁, A and damping fill in; edit any of them.
2. **Hysteresis**: set the field angle and read H_K, the switching field, the coercivity and the loop and astroid.
3. **Dynamics**: set a field (in mT) and its angle, and watch the magnetisation switch or ring.
4. **Resonance**: set the field direction and your microwave frequency, and read the resonance field and linewidth.
5. **Domain wall**: read the wall width, energy and the single-domain size of a particle. Add an interfacial DMI value D to see a Néel wall of fixed handedness: its energy is 4√(A K_eff) − π|D| (the width π√(A/K_eff) does not change) and the critical D_c = 4√(A K_eff)/π is where the wall costs nothing and the film breaks into spirals. For a thin film, K_eff is K₁ − μ₀Ms²/2 from the shape you picked.
6. **g-factor**: the box under the material sets γ = g μB/ħ for the dynamics, Kittel resonance and linewidth (2.0023 is a free electron; fitted films are often 1.99 to 2.1). In the code, put it in each configuration as `Cfg.g`: two configurations with different g never affect each other. `setGFactor(g)` still exists but is deprecated and **global** (it changes the module default for every later call in the session that has no `Cfg.g`); prefer `Cfg.g`.

## What each setting does

- **Ms, K₁**: saturation magnetisation and uniaxial anisotropy with z as the easy axis. H_K = 2K / (μ₀ Ms) is the field that overcomes the anisotropy.
- **K₁c (cubic anisotropy)**: the energy density K₁c (mx² my² + my² mz² + mz² mx²) in J/m³, with the crystal axes along the x, y and z of the tool. **Convention:** K₁c > 0 makes the three cube edges (the ⟨100⟩ directions, as in iron) the easy axes and the cube diagonals ⟨111⟩ cost K₁c/3; K₁c < 0 makes ⟨111⟩ easy (as in nickel). Leave it at 0 for none: the uniaxial results are then identical to before. It is used by the Dynamics and Resonance tabs; the Stoner-Wohlfarth hysteresis tab is the uniaxial model and ignores it. You can combine it with K₁ and any shape, so an epitaxial film with four-fold in-plane anisotropy is a thin-film shape, K₁c and a field direction in the film plane.
- **YIG preset**: Ms comes from the textbook room-temperature saturation induction of yttrium iron garnet, μ₀Ms = 0.176 T (1760 gauss), divided by μ₀: Ms = 0.176 / (4π × 10⁻⁷) = 140 056 A/m. Earlier versions of the tool typed 1.4 × 10⁵ A/m, 0.04 % lower; the computed value is used now.
- **A**: exchange stiffness, which sets wall width and exchange length.
- **α**: Gilbert damping. It sets how fast precession dies and the resonance linewidth, 2αω/γ.
- **Shape**: the demagnetising factors N along x, y, z. A film has N = 1 along its normal, a sphere 1/3 each. The tool adds the shape anisotropy ½ μ₀ Ms² (N⊥ − N∥) to the crystal anisotropy in the hysteresis tab.
- **Field angle**: from the easy axis in the x-z plane.

## How it works

The energy density is E = K₁ sin²θ + K₁c (mx² my² + my² mz² + mz² mx²) + ½ μ₀ Ms² (Nx mx² + Ny my² + Nz mz²) − μ₀ Ms m·H. The loop follows the local minimum as the field is swept, the way a real sample stays in a metastable state until the minimum vanishes. The dynamics integrate dm/dt = −γ₀/(1+α²) [m×H_eff + α m×(m×H_eff)] by fourth-order Runge-Kutta. The resonance frequency is ω = (γ/Ms) √(E_uu E_vv − E_uv²), where the second derivatives are taken at the energy minimum in a frame tangent to the magnetisation. A domain wall minimises ∫[A θ′² + K sin²θ] dx, giving θ = 2 arctan(e^(x/δ)) with δ = √(A/K) and energy 4√(AK); the tool also relaxes a chain of spins numerically to show it.

## Worked example

Cobalt as a sphere (Ms 1420 kA/m, K₁ 410 kJ/m³): H_K = 459.5 kA/m, that is μ₀H_K = 577.5 mT, and at 30 degrees the switching field is 0.5240 H_K = 302.6 mT. A permalloy thin film measured with the field in the plane at 9.5 GHz resonates at 103.6 mT (Kittel: f = γ/2π √(B(B + μ₀Ms))), with a linewidth of 5.4 mT for α = 0.008. The cobalt wall has δ = 5.63 nm, a width πδ = 17.7 nm, an energy of 9.23 mJ/m², and a sphere stays single-domain below about 33 nm.

## Checked values

With g = 2.05 the in-plane Kittel frequency rises by 2.4 % over g = 2.0023 (γ/2π = 28.69 GHz/T). Cobalt-like numbers A = 13 pJ/m, K_eff = 410 kJ/m³ with D = 1 mJ/m²: Bloch wall 9.235 mJ/m², Néel wall 6.093 mJ/m², D_c = 2.940 mJ/m². A separate python spin chain with free in-plane angle relaxes to the Néel wall (φ = 0) and gives 6.092 mJ/m².

## Cubic anisotropy example

A thin film (normal along y) with iron-like Ms = 1700 kA/m, K₁c = 48 kJ/m³ and g = 2.09, with the field of 50 mT in the film plane. Along the easy ⟨100⟩ direction (the x axis) the resonance is 14.294 GHz; along the in-plane diagonal (x + z)/√2 the field is along a hard direction and the magnetisation lags 12.5 degrees behind it, pulled toward the easy x axis (it sits 32.5 degrees from x), and the resonance drops to 4.856 GHz. The difference is the cubic term at work. Both numbers come from an independent python Smit-Beljers calculation (scipy minimiser, finite-difference second derivatives, g μB/ħ from scipy.constants).

## Limits

OOMMF, mumax and similar packages solve the full spatially varying problem on a grid: nonuniform magnetisation, demagnetising fields of arbitrary shapes, vortices, spin torque, thermal fields and interface anisotropy. Cubic anisotropy is included for the uniform magnet (K₁c above), but only with the crystal axes along x, y and z. This tool is uniform (macrospin) except for the one-dimensional wall, an ellipsoid with a uniaxial anisotropy, at zero temperature. The Néel wall energy leaves out the wall's own stray field (which favours Bloch walls in thick films) and the DMI sign is only a handedness label. It does not include cubic anisotropy, spin-transfer torque, exchange-coupled layers or stray fields between magnets.

## FAQs

**Why is the coercivity sometimes smaller than the switching field?** Beyond 45 degrees the magnetisation has rotated well past the field direction before the jump, so its component along the field crosses zero earlier.

**Why does the shape change the loop?** The demagnetising field acts like an extra anisotropy: a rod is easier to magnetise along its length. For a sphere it vanishes.

**Can a film switch at its calculated field?** Real films reverse by domain wall motion at much lower fields than a uniform magnet, so Stoner-Wohlfarth is an upper bound for extended samples and a good model for small particles.

**What is the exchange length?** √(2A/μ₀Ms²): the size below which exchange keeps the magnetisation nearly uniform.
