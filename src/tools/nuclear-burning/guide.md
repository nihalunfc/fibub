---
name: Nuclear burning
num: 4381
shelf: science
code: T2081
section: stellar-astrophysics
title: "Nuclear burning calculator: Gamow peak, reaction rates, pp chain, CNO cycle and energy generation"
seoTitle: "Nuclear burning: Gamow peak, pp chain and CNO rates"
summary: "Compute stellar nuclear reaction rates: the Gamow peak and width, non-resonant rates from S-factors, published REACLIB fits for the pp chains, CN cycle and triple alpha, temperature sensitivity, CN equilibrium abundances, and energy generation and burning lifetimes at a given density, temperature and composition."
status: live
ads: true
order: 4321
icon: flask
works: offline
updated: 2026-12-08
related: [stellar-structure, bbn-network, nuclear-levels, binding-energy, decay-chain, hr-diagram]
sources:
  - "Rate fits: JINA REACLIB, Cyburt, R. H. et al. (2010), Astrophys. J. Suppl. 189, 240, reaclib.jinaweb.org; coefficients fetched 2026-12-08 for p(p,e+nu)d (bet+), d(p,g)3He (il16), 3He(3He,2p)4He (nacr), 3He(a,g)7Be (cd08), 7Be(e-,nu)7Li (ec), 7Li(p,a)4He (de04), 7Be(p,g)8B (nacr), 12C(p,g)13N (ls09), 13N(beta+)13C (wc12), 13C(p,g)14N (sk23), 14N(p,g)15O (im05), 15O(beta+)15N (wc12), 15N(p,a)12C (nacr), triple alpha (fy05) and 12C(a,g)16O (db17). Each rate's own reference is listed under its label on the REACLIB site; the NACRE labels are Angulo et al. (1999), Nucl. Phys. A 656, 3."
  - "S-factors: Adelberger, E. G. et al. (2011), Rev. Mod. Phys. 83, 195 (Solar Fusion II), Table I: p+p, 3He+3He, 3He+4He, 7Be+p and 14N+p."
  - "Gamow window and rate integral: Clayton, D. D. (1983), Principles of Stellar Evolution and Nucleosynthesis; Rolfs, C. E. and Rodney, W. S. (1988), Cauldrons in the Cosmos. Weak screening: Salpeter, E. E. (1954), Aust. J. Phys. 7, 373 (the coefficient 0.188 is recomputed from constants). Constants: CODATA 2022."
  - "Energy per helium nucleus 26.73 MeV; neutrinos carry 2.0 % (pp I), 4.0 % (pp II) and 28.3 % (pp III) of each branch, and about 1.7 MeV per CNO cycle: Wikipedia, Proton-proton chain and CNO cycle (checked 2026-12-08). The CN cycle crossover of about 17 million K for the Sun is from the same page."
flow:
  - { icon: flask, label: "Reaction" }
  - { icon: curve, label: "Gamow, rate" }
  - { icon: star, label: "ε(ρ, T, X)" }
  - { icon: check, label: "Lifetimes" }
---

## What it does

A star shines because nuclei tunnel through their mutual Coulomb repulsion and fuse. Nobody remembers the rate formulas; people open a reaction-rate library and a small script. This tool does the everyday jobs of that script. For any pair of nuclei it shows the **Gamow peak**: the narrow energy window, set by the Maxwell tail falling and the tunnelling probability rising, where nearly all reactions at a given temperature happen. From an **S-factor** it integrates the non-resonant rate and its **temperature sensitivity** ν (rate ∝ T^ν). It also holds **fifteen published rate fits from the REACLIB library** (the pp chains, the CN cycle, 7Be and weak decays, triple alpha and 12C(α,γ)16O) and uses them to compute the **energy generation rate ε(ρ, T, X, Y)** of a gas, the branches of the pp chain, the equilibrium abundances of the CN cycle, and burning lifetimes.

It is a calculator for one zone of gas, not a stellar evolution code and not a replacement for a full network such as the ones used with MESA; the rates are as good as the library's fits, and only a handful of reactions are included. For stellar structure see [[stellar-structure]], for the same kind of network in the early universe [[bbn-network]], and for nuclear binding and levels [[nuclear-levels]].

## How to use it

1. **Gamow window**: choose a preset reaction (the five Solar Fusion II reactions) or type Z and A of the two nuclei and S(0), S′(0), S″(0), and a temperature in million kelvin. You get E₀, the width, τ, ν and the rate; the plot shows the three curves.
2. **Rates from fits**: pick a reaction from the list, type a temperature and a plot range. You get the rate in cm³ mol⁻¹ s⁻¹ (per mole² for the triple alpha, per second for decays, with the half-life), its ν and the rate curve. Where an S-factor exists, the S-factor curve is drawn dashed so you can compare the two.
3. **Energy generation**: pick an example (the Sun's centre, illustrative cores) or type density, temperature and the mass fractions of hydrogen, helium and carbon plus nitrogen. You get ε from the pp chains, the CN cycle and the triple alpha, the pp branch shares, CN equilibrium ratios and lifetimes, and a plot of ε against temperature with the crossover where the CN cycle takes over from the pp chains.
4. **Copy result**, **Download the curves (CSV)**, save figures as PNG or SVG; the report buttons make an image, PDF or Word file.

## What each setting does

- **Z and A**: charges and mass numbers decide the Gamow energy E_G = 2μc²(παZ₁Z₂)²; the heavier or more charged, the higher the peak and the steeper the rate.
- **S(0), S′, S″**: the astrophysical S-factor S(E) = σ(E) E exp(√(E_G/E)) near zero energy, with its slope and curvature. The rate is integrated numerically.
- **ρ, T, X, Y, XCN**: the gas. Hydrogen X fuels the pp and CN burning; Y fuels the triple alpha; XCN is the total mass fraction of carbon and nitrogen that acts as the CN catalyst.
- **Screening**: the weak electron screening of Salpeter multiplies each rate by exp(H), H = Z₁Z₂ ζ √(4πN_Aρ) e³/(kT)^(3/2); it is good for H below about 0.1.

## The method and equations

Gamow peak: E₀ = (E_G (kT)²/4)^(1/3), full 1/e width Δ = 4√(E₀kT/3), τ = 3E₀/kT. Rate: N_A⟨σv⟩ = N_A √(8/(πμ)) (kT)^(−3/2) ∫ S(E) exp(−E/kT − √(E_G/E)) dE. REACLIB fit: rate = Σ exp(a₀ + a₁/T₉ + a₂T₉^(−1/3) + a₃T₉^(1/3) + a₄T₉ + a₅T₉^(5/3) + a₆ ln T₉) summed over the library's sets.

**pp chains**: each p+p makes one deuteron, which quickly becomes 3He. Its abundance settles where production (p+p) balances burning by 3He+3He and 3He+4He (a quadratic equation); 7Be then either captures an electron (pp II) or a proton (pp III). Every branch makes one ⁴He from four protons, 26.73 MeV, less the neutrino share. **CN cycle**: in equilibrium the abundance of each of ¹²C, ¹³C, ¹⁴N and ¹⁵N is proportional to 1/(its proton-capture rate); the slowest step, ¹⁴N(p,γ), makes ¹⁴N dominant, and the cycle flux is Y_total / Σ(1/λ). **Triple alpha**: r = ρ²Y_α³ N_A²⟨σv⟩/6 per gram, 7.275 MeV per ¹²C.

## Worked example

p + p at 15 million K: E_G = 489.57 keV, E₀ = 5.89 keV (the textbook 5.9 keV), Δ = 6.37 keV, τ = 13.7 and ν = 3.9. The Solar Fusion II S-factor gives N_A⟨σv⟩ = 8.3 × 10⁻²⁰ cm³ mol⁻¹ s⁻¹, the REACLIB fit 8.1 × 10⁻²⁰ (3 per cent apart). For the Sun's centre (ρ = 150 g/cm³, 15.7 million K, X = 0.34, Y = 0.64, XCN = 0.004) the pp chains give ε = 15.8 erg g⁻¹ s⁻¹ and the CN cycle 0.83, in local steady state about 40 per cent pp I and 60 per cent pp II (3He is scarce at the very centre, so 3He+4He competes; averaged over the whole Sun, pp I dominates), and the CN cycle would overtake the pp chains at 19.5 million K for this density and composition. The equilibrium ¹²C/¹³C ratio at these conditions is 2.9.. Temperature sensitivities: ν about 4 for p+p, about 18 for ¹⁴N(p,γ) at 20 million K and about 41 for the triple alpha at 100 million K.

## Limits

- No full network: no hot CNO, no NO cycle, no alpha chains beyond ¹²C(α,γ)¹⁶O, no carbon, neon, oxygen or silicon burning, no neutron captures; pp includes no pep or hep. The CN cycle is closed (no leak through ¹⁵N(p,γ)¹⁶O).
- Weak screening only; no strong or intermediate screening, no electron degeneracy, no plasma corrections, no neutrino cooling beyond the quoted shares.
- The local steady state of 3He and of the CN nuclei needs time to establish at low temperature; the tool does not integrate abundances in time.
- REACLIB fits are valid over a limited temperature range (roughly 10 to 10,000 million K): the tool warns below 10 million K. The ⁷Be electron-capture rate is taken per electron and multiplied by ρYₑ with Yₑ = (1+X)/2.
- Resonant rates are only as good as the library's fits; the library gives no uncertainties here.

## FAQs

**Why do rates depend so steeply on temperature?** Tunnelling through the Coulomb barrier is exponentially sensitive to the energy of the collision, so a small change of temperature shifts the Gamow peak and the number of particles in it. ν = (τ − 2)/3 grows with the nuclear charges.

**Why does the CN cycle take over in heavier stars?** Its ν of about 18 against about 4 for p+p means it wins above roughly 17 to 20 million K.

**What is the energy released per cycle?** 26.73 MeV per ⁴He made; the neutrinos escape, carrying 2 to 28 per cent depending on the branch and about 1.7 MeV in the CNO cycle.
