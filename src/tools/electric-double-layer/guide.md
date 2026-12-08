---
name: Electric double layer
num: 4514
shelf: science
code: T2214
section: physical-chemistry
title: "Electric double layer calculator: Debye length, Poisson-Boltzmann, Grahame, Stern, DLVO and zeta potential"
summary: "Debye length and the nonlinear Poisson-Boltzmann potential and ion profiles next to a charged wall, the Grahame equation and Gouy-Chapman-Stern capacitance, Debye-Hückel activity coefficients, DLVO energy with the critical coagulation concentration, and zeta potential to electrophoretic mobility."
seoTitle: "Debye length, Poisson-Boltzmann and DLVO calculator"
seoDescription: "Free double layer calculator: Debye length, Poisson-Boltzmann profiles, Grahame and Stern capacitance, Debye-Hückel activity, DLVO barriers and zeta potential."
status: live
ads: true
order: 4514
icon: sliders
works: offline
updated: 2026-12-08
related: [impedance-fitter, mott-schottky, nernst-calculator, colligative-properties, sorption-isotherm, cyclic-voltammetry]
sources:
  - "Gouy-Chapman-Stern theory, the Grahame equation, the Debye-Hückel laws, DLVO energies in the weak-overlap approximation (W = 64 n kT Γ² e^(−κD)/κ for plates, Derjaguin for spheres) and the critical coagulation concentration: Israelachvili, J. N., Intermolecular and Surface Forces (3rd edition, Academic Press, 2011), chapters 13 and 14; Hunter, R. J., Foundations of Colloid Science (2nd edition, Oxford, 2001)."
  - "Davies, C. W., Ion Association (Butterworths, 1962), for the Davies equation with 0.3 I."
  - "Henry's function: Ohshima, H. (1994), A simple expression for Henry's function for the retardation effect in electrophoresis of spherical colloidal particles, Journal of Colloid and Interface Science 168, 269; the closed form as quoted in PLOS ONE 12, e0181735 (2017)."
  - "Water at 25 °C: relative permittivity 78.54 and viscosity 0.8904 mPa·s, as tabulated in standard colloid texts. Constants: CODATA (e, k, N_A, ε₀). Check the values for your own solvent and temperature."
flow:
  - { icon: flask, label: "Electrolyte" }
  - { icon: curve, label: "PB profile" }
  - { icon: chart, label: "DLVO" }
  - { icon: wave, label: "Zeta" }
---

## What it does

Any charged surface in water (a colloid, an electrode, a membrane, a clay sheet, a protein) gathers a cloud of opposite ions: the electric double layer. This tool does the everyday double-layer sums people usually open a colloid-science textbook spreadsheet or a Poisson-Boltzmann solver for: the **Debye length**, the potential and ion profiles from the **nonlinear Poisson-Boltzmann** equation (for any of five salt types, including asymmetric 2:1 and 1:2 salts), the **Grahame equation** linking charge and potential, the **Gouy-Chapman-Stern** capacitance, **Debye-Hückel activity coefficients**, the **DLVO** interaction between spheres or plates with the **critical coagulation concentration** (Schulze-Hardy), and the step from **zeta potential to electrophoretic mobility** (Smoluchowski, Hückel and Henry). It is a teaching and estimation tool, not affiliated with any package.

To link these numbers to electrochemistry, take the capacitance to the [[impedance-fitter]] or [[mott-schottky]] tool, and use the [[nernst-calculator]] for the electrode potential side.

## How to use it

1. **Electrolyte and diffuse layer.** Pick an example or choose a salt, its concentration, the temperature and the solvent permittivity. Give the surface either as a potential ψ₀ (mV) or a charge σ (µC/cm²), and a Stern capacitance if you want an inner layer (0 = none). Read the Debye length, ψ_d, σ and capacitances; the plots show the potential and both ion concentrations against distance.
2. **Activity coefficients.** Type the charge product |z₊z₋| (1 for NaCl, 2 for CaCl₂, 4 for MgSO₄), the ionic strength and an ion size for the extended law.
3. **DLVO.** Choose spheres or plates, radius, Hamaker constant, surface potential (often the zeta potential is used), valence and salt. Read the energy barrier, the secondary minimum and the critical coagulation concentrations for z = 1, 2 and 3.
4. **Zeta.** Type ζ (or a measured mobility) and the particle radius; κ comes from the first card.
5. Every card has CSV and PNG downloads; Copy result copies the double-layer numbers.

## What each setting does

- **Salt and concentration**: sets the ions (an electroneutral mixture) and so the ionic strength I = ½ Σ cᵢ zᵢ².
- **Temperature, εᵣ**: thermal energy kT and the solvent's permittivity; both set the Debye length and the Debye-Hückel A and B.
- **C_H**: the Stern (Helmholtz) layer as a capacitor in series with the diffuse layer; 20 to 100 µF/cm² is typical on metals and oxides.
- **Hamaker constant**: strength of the van der Waals attraction across water; of order 10⁻²⁰ J for many materials (look up your pair).
- **Viscosity**: of the liquid, for the mobility.

## Method

Debye length: κ² = e² Σ nᵢ zᵢ² / (ε kT). The Poisson-Boltzmann equation d²ψ/dx² = −(e/ε) Σ nᵢ zᵢ e^(−zᵢeψ/kT) has the first integral (dψ/dx)² = (2kT/ε) Σ nᵢ (e^(−zᵢeψ/kT) − 1), which gives the Grahame equation σ = ε |dψ/dx| at the wall and is integrated outward with RK4. For a z:z salt it reduces to σ = √(8εkTn) sinh(zeψ/2kT) and tanh(zeψ/4kT) = tanh(zeψ₀/4kT) e^(−κx), which the checks compare against. Stern: ψ₀ = ψ_d + σ/C_H.

Debye-Hückel: log γ = −A z² √I (limiting), −A z² √I / (1 + B a √I) (extended), −A z² (√I/(1 + √I) − 0.3 I) (Davies), with A and B worked out from T and εᵣ (A = 0.509, B = 0.329 Å⁻¹ at 25 °C).

DLVO: W_DL = (64 n kT Γ²/κ) e^(−κD) per area for plates and (64π kT R n Γ²/κ²) e^(−κD) for two spheres, with Γ = tanh(zeψ₀/4kT); W_vdW = −A/(12πD²) or −AR/(12D). Setting W = 0 and dW/dD = 0 gives the critical coagulation concentration in closed form (κD = 2 for plates, 1 for spheres), which scales as Γ⁴/(A² z⁶).

Mobility: μ = (2εζ/3η) f(κa), with Ohshima's f(κa) = 1 + 1/(2(1 + δ)³), δ = 2.5/(κa(1 + 2e^(−κa))).

## Worked example

0.1 M NaCl at 25 °C (εᵣ = 78.54) with ψ₀ = 50 mV: Debye length 0.962 nm, surface charge 4.21 µC/cm² (0.263 charges per nm²), diffuse capacitance 109.3 µF/cm². Two 100 nm spheres at −25 mV in 10 mM 1:1 salt with A = 10⁻²⁰ J have a barrier of 26.1 kT at 1.20 nm and a secondary minimum of −0.95 kT at 17.5 nm; scipy on a fine grid gives the same barrier. At −25 mV the critical coagulation concentrations are 124.5, 24.9 and 7.9 mM for z = 1, 2 and 3. A 50 nm particle with ζ = −30 mV in 0.1 M salt has κa = 52.0, f = 1.434 and mobility −2.24 µm·cm/(V·s) (Smoluchowski would say −2.34).

## Limits

- Mean-field Poisson-Boltzmann with point ions: no ion size (Bikerman, modified PB), ion correlations or specific adsorption. Above about 0.1 M or 100 mV real double layers differ.
- DLVO uses weak overlap at constant potential, non-retarded van der Waals, and equal spheres; no charge regulation, hydration or hydrophobic forces.
- Henry's function has no relaxation correction (O'Brien-White), so mobilities for |ζ| above about 50 mV with κa near 1 to 100 are approximate.
- εᵣ and viscosity are typed, not computed from temperature.

## FAQs

**Why is the nonlinear profile steeper than e^(−κx)?** At high potential the Boltzmann factors grow exponentially, so counter-ions pile up and screen the wall faster than the linear theory says.

**Is the zeta potential the surface potential?** No: it is the potential at the slipping plane, a little way out. DLVO users often use ζ as the potential in the repulsion term.

**Why is the CCC ratio not 1/64?** z⁻⁶ holds when Γ → 1 (high potential). At moderate potential Γ depends on z too, so the ratio is milder; type a large potential to see the z⁻⁶ limit.
