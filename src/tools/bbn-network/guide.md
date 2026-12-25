---
name: BBN network
num: 4044
shelf: science
code: T1744
section: nuclear-and-particle-physics
title: "BBN network: primordial helium, deuterium and lithium against baryon density and N_eff online"
seoTitle: "BBN calculator: Yp, D/H, Li-7 vs baryon density and N_eff"
summary: "Run Big Bang nucleosynthesis in your browser: neutron-proton freeze-out and an 8-nucleus, 29-reaction network give Yp, D/H, helium-3 and lithium-7 against baryon density, N_eff and the neutron lifetime."
status: live
ads: true
order: 4044
icon: sliders
works: offline
updated: 2026-12-08
related: [cosmology-calculator, cosmic-recombination, nuclear-levels, stopping-power, nuclear-burning]
sources:
  - "Wagoner, R. V., Fowler, W. A. and Hoyle, F. (1967), On the synthesis of elements at very high temperatures, The Astrophysical Journal 148, 3; Smith, M. S., Kawano, L. H. and Malaney, R. A. (1993), Experimental, computational and observational analysis of primordial nucleosynthesis, ApJS 85, 219; Kawano, L. (1992), Let's go: early universe II, Fermilab-Pub-92/04-A (the structure of such codes)."
  - "Cyburt, R. H. et al. (2010), The JINA REACLIB database, The Astrophysical Journal Supplement 189, 240 (thermonuclear rates; BBN evaluations from Descouvemont et al. 2004, Atomic Data and Nuclear Data Tables 88, 203, Ando et al. 2006, Cyburt and Davids 2008 and Gianluca et al. 2017)."
  - "Pitrou, C., Coc, A., Uzan, J.-P. and Vangioni, E. (2018), Precision big bang nucleosynthesis with improved helium-4 predictions, Physics Reports 754, 1 (PRIMAT); Pisanti, O. et al. (2008), PArthENoPE: public algorithm evaluating the nucleosynthesis of primordial elements, Computer Physics Communications 178, 956; Fields, B. D., Olive, K. A., Yeh, T.-H. and Young, C. (2020), Big-bang nucleosynthesis after Planck, JCAP 03, 010 (eta to omega_b conversion)."
  - "Observed abundances: Cooke, R. J. et al. (2018), Precision measures of the primordial abundance of deuterium, ApJ 855, 102; Aver, E., Olive, K. A. and Skillman, E. D. (2015), The effects of He I 10830 on helium abundance determinations, JCAP 07, 011; Sbordone, L. et al. (2010), The metal-poor end of the Spite plateau, A&A 522, A26 (rounded)."
  - "Checked against an independent Python implementation (scipy Radau) of the same equations and against PRIMAT 2024 predictions shipped with CAMB; see tests/research2/bbn-network.mjs."
flow:
  - { icon: sliders, label: "η, N_eff" }
  - { icon: chart, label: "Network" }
  - { icon: target, label: "D/H, Yp" }
---

## What it does

In the first few minutes of the universe the neutron-proton balance froze out and the light nuclei formed. The result, about 25 percent helium-4 by mass, a few parts in a hundred thousand deuterium and a trace of lithium-7, depends on only three things: the baryon-to-photon ratio η, the expansion rate (set by N_eff) and the neutron lifetime. This tool runs that calculation: weak neutron-proton rates with Pauli blocking and Coulomb corrections, the radiation-dominated expansion with electron-positron annihilation, and a nuclear network of eight nuclei (n, p, ²H, ³H, ³He, ⁴He, ⁷Li, ⁷Be) with 29 thermonuclear reactions and their reverses. It does the basic jobs people open AlterBBN or PRIMAT for, in a few hundred milliseconds. Nothing is uploaded.

With the standard Planck baryon density it gives Yp = 0.2471, D/H = 2.5 × 10⁻⁵ and ⁷Li/H = 4.7 × 10⁻¹⁰, which you can set against the observed values in the table; the helium matches the full code PRIMAT to 0.0002 and deuterium is about 3 percent above it (see Limits). To follow what comes after, see [[cosmic-recombination]]; ages and distances are in the [[cosmology-calculator]], and the nuclei involved in [[nuclear-levels]].

## How to use it

1. Pick a preset or type η10 (baryons per photon in units of 10⁻¹⁰) or the baryon density Ωb h²; the two update each other (η10 = 273.9 Ωb h²).
2. Set N_eff (3.044 is the standard value) and the neutron lifetime τ_n (878.4 s is the PDG average).
3. Read Yp, D/H, ³He/H and ⁷Li/H in the result and the table that compares them with observations.
4. Look at the abundance history, the freeze-out of n/p, the abundances against η10 (the Schramm plot) and Yp against N_eff.
5. Open "Multiply individual nuclear rates" to see how a result responds to a single reaction. Download CSV tables or the report.

## What each setting does

- **η10 / Ωb h²**: more baryons make deuterium burn more completely, so D/H falls steeply and Yp rises slowly; lithium-7 has a minimum near η10 = 2.5.
- **N_eff**: extra relativistic species make the universe expand faster, so weak interactions freeze out earlier at a higher n/p, giving more helium (about +0.013 in Yp per extra species) and slightly more deuterium.
- **Neutron lifetime**: sets the strength of all the n ↔ p weak rates; a longer lifetime means weaker rates, earlier freeze-out and more helium.
- **Rate multipliers**: scale one reaction and its reverse. D/H is most sensitive to ²H(p,γ)³He, ²H(d,n)³He and ²H(d,p)³H; lithium-7 to ³He(α,γ)⁷Be.

## Method

The weak rates are Λ(n→p) = K[∫ e⁺ capture + ∫ ν capture + ∫ decay] and the reverse for p → n, with K = 1/(τ_n λ₀) fixed by the free-neutron lifetime, Fermi-Dirac blocking for electrons and neutrinos, the neutrinos at their own temperature after electron-positron annihilation, and the Coulomb factor x/(1 − e^(−x)), x = ±2πα/β, for electrons and positrons. The photon-electron plasma conserves entropy, which fixes T(a) and the neutrino temperature, and H² = 8πGρ/3 includes N_eff species. Abundances Y_i (per baryon) obey dY_i/dt = Σ (rate) with two-body rates ρ_b N_A⟨σv⟩ from REACLIB coefficients; the stiff system is advanced by a second-order Rosenbrock method with an analytic Jacobian on 6000 steps in ln T from T9 = 30 to 0.01, started from n/p equilibrium. Final ⁷Li includes ⁷Be (it captures an electron later) and ³He includes tritium.

## Worked example

The default run (η10 = 6.12, N_eff = 3.044, τ_n = 878.4 s) gives n/p = 0.1417 when ⁴He reaches 1 percent (T9 = 0.903, 210 s), Yp = 0.2471, D/H = 2.52 × 10⁻⁵, ³He/H = 1.04 × 10⁻⁵ and ⁷Li/H = 4.74 × 10⁻¹⁰ (of which ⁷Be 4.4 × 10⁻¹⁰). PRIMAT 2024 gives Yp = 0.2470 and D/H = 2.44 × 10⁻⁵ at the same η. With N_eff = 4.044 the tool gives Yp = 0.2596 and D/H = 2.85 × 10⁻⁵; with η10 = 3, Yp = 0.2397 and D/H = 7.7 × 10⁻⁵. Multiplying ²H(p,γ)³He by 1.05 lowers D/H to 2.48 × 10⁻⁵. The observed D/H of 2.527 × 10⁻⁵ then pins down η10 to within a few percent.

## Limits

- Eight nuclei: no ⁶Li, no heavier elements, no tritium or ⁷Be decay in flight, no small-effect corrections such as finite nucleon mass, radiative corrections to weak rates and non-thermal neutrino distortions (they matter at the 0.0003 level in Yp). The network is the same size as the classic codes, not as large as PRIMAT.
- The nuclear rates are REACLIB fits with no uncertainty propagation; D/H comes out about 3 percent above PRIMAT 2024, which uses the newer LUNA ²H(p,γ)³He cross section. Multiply that rate by about 1.05 to mimic it. Lithium-7 differs between codes by 10 to 20 percent for the same reason.
- ⁷Li/H is predicted about three times higher than observed in old stars; this "lithium problem" is real and not a bug in the tool.
- η is the final baryon-to-photon ratio; Planck conversions assume standard thermal history.

## FAQs

**Why is helium so insensitive to η but deuterium so sensitive?** Nearly every neutron present when deuterium forms ends up in helium-4, so Yp is set mainly by the n/p ratio; deuterium is what is left over, and more baryons burn it more completely.

**Why does N_eff change Yp?** A faster expansion freezes the weak reactions earlier, when n/p is higher, and less time passes for neutrons to decay before deuterium forms.

**What is the neutron lifetime puzzle?** Measurements with beams and with bottles differ by about 9 seconds; the PDG value is 878.4 s. In this tool 10 s moves Yp by about 0.002.

**What is the lithium problem?** BBN predicts about 5 × 10⁻¹⁰ lithium-7 per hydrogen, but old halo stars show about 1.6 × 10⁻¹⁰. Nuclear physics changes have not removed the gap.
