---
name: Tidal disruption
num: 4516
shelf: science
code: T2216
section: galactic-and-extragalactic-astronomy
title: "Tidal disruption event calculator: tidal radius, Hills mass and fallback rate"
summary: "Work out a tidal disruption event from the star and the black hole: tidal radius, Hills mass with spin, fallback time, the t^-5/3 fallback rate and the hydrodynamic peak fits, peak luminosity against Eddington, partial disruptions and the rate per galaxy."
status: live
ads: true
order: 4516
icon: sliders
works: offline
seoTitle: "Tidal disruption event calculator: Hills mass, fallback"
updated: 2026-12-08
related: [accretion-disks, kerr-orbits, schwarzschild-orbits, black-hole-imager, galactic-orbits]
sources:
  - "Rees, M. J. (1988), Nature 333, 523: tidal radius, the frozen-in energy spread and the t^-5/3 fallback law; Phinney, E. S. (1989), IAU Symposium 136, 543."
  - "Guillochon, J. and Ramirez-Ruiz, E. (2013), ApJ 767, 25 (arXiv:1206.2350), appendix A, equations A5 to A10: peak fallback rate, peak time and stripped mass against β for γ = 4/3 and 5/3 polytropes, and β_d = 0.9 and 1.85 for full disruption."
  - "Bardeen, J. M., Press, W. H. and Teukolsky, S. A. (1972), ApJ 178, 347: marginally bound orbit radius and the ISCO of a Kerr black hole; the spin-dependent Hills mass as in Kesden, M. (2012), PRD 85, 024037."
  - "Mummery, A. (2024), arXiv:2312.00557, equation 64: equatorial Hills mass with the relativistic tidal tensor, √5 times the Newtonian capture value."
  - "Stone, N. C. and Metzger, B. D. (2016), MNRAS 455, 859 (arXiv:1410.7772), equation 27: rate per galaxy 2.9 × 10⁻⁵ per year × (M/10⁸ M☉)^−0.404. Solar radius: IAU 2015 nominal value."
  - "Checked against scipy (root finding for the Hills mass, Kepler period of the most bound debris, Kerr ISCO efficiency) and exact identities."
flow:
  - { icon: star, label: "Star" }
  - { icon: target, label: "Encounter" }
  - { icon: curve, label: "Fallback" }
  - { icon: chart, label: "Light curve" }
---

## What it does

A star that wanders too close to a supermassive black hole is pulled apart by the tide: the hole's gravity on the near side of the star beats the star's own gravity. About half of the gas is flung out and the other half stays bound, falls back over weeks to years and lights up the galaxy's centre as a tidal disruption event (TDE). This calculator does the back-of-the-envelope and the simulation-calibrated numbers that people usually work out by hand or with a few lines of Python, or take from the TDE models inside fitting packages such as MOSFiT or TDEmass: where the star breaks up, whether the hole swallows it whole instead, when the debris returns, how fast it rains back, how bright the flare can get compared with the Eddington limit, and how often a galaxy should see one.

You set the black hole mass, the star's mass and radius, how deep the orbit goes (the impact parameter β) and the star's structure, and every number updates as you type. Two plots show the fallback rate over time and the tidal radius against black hole mass. For the disc that forms from the debris, carry on with [[accretion-disks]]; for the orbits themselves near a spinning or non-spinning hole, use [[kerr-orbits]] and [[schwarzschild-orbits]].

## How to use it

1. Pick a preset or type your own black hole mass, star mass and radius (in solar units).
2. Set β, the ratio of the tidal radius to the pericentre distance. β = 1 grazes the tidal radius; bigger β is a deeper plunge.
3. Choose the star's structure: γ = 4/3 for Sun-like and heavier stars, γ = 5/3 for low-mass fully convective stars.
4. Add the black hole spin if you want the spin-dependent Hills mass and efficiency, or type an efficiency yourself.
5. Read the summary line, the facts and the two plots. Copy the result, download the fallback curve as CSV, or the whole report as PNG, PDF or Word.
6. To go the other way, type the time from disruption to peak in the last box to estimate the black hole mass.

## What each setting does

- **Black hole mass**: sets the tidal radius (grows as M^1/3) and the horizon (grows as M). Their crossing is the Hills mass.
- **Star mass and radius**: a fluffier star is disrupted further out and returns more slowly.
- **Impact parameter β**: r_t / r_p. Below β_d (0.9 for γ = 5/3, 1.85 for γ = 4/3) only the outer layers are stripped: a partial disruption.
- **Star structure γ**: the polytropic index of the star model. Centrally concentrated stars (4/3) are harder to destroy completely.
- **Spin a**: from −1 to 1. Positive means the star orbits with the spin (prograde), which lets the hole disrupt stars at larger masses.
- **Efficiency η**: the fraction of rest-mass energy radiated. Leave it empty to use the thin-disc value at the ISCO for the spin (0.057 with no spin).

## Method and equations

The tidal radius is r_t = R* (M_BH / M*)^(1/3). The pericentre is r_p = r_t / β. The star is swallowed whole when r_p is inside the marginally bound orbit r_mb = (2 − a + 2√(1 − a)) GM/c² of a parabolic orbit around a Kerr hole (4 GM/c² with no spin). Setting r_t equal to f GM/c² gives the Hills mass M_H = (R* c² / (f G))^(3/2) M*^(−1/2); f = 2 (the Schwarzschild radius) gives the classic 1.1 × 10⁸ M☉ for the Sun. Evaluating the full relativistic tidal tensor at r_mb (Mummery 2024) raises the capture value by √5: 9.0 × 10⁷ M☉ for the Sun without spin and 8 times more for a maximally spinning hole, which the tool also shows.

In the frozen-in picture the star keeps its shape until the tidal radius, so the debris has a spread of specific orbital energy Δε = G M R* / r_t². The most bound gas returns after one orbital period, t_min = 2π G M / (2Δε)^(3/2). With mass spread evenly in energy, Kepler's third law gives Ṁ(t) = M* / (3 t_min) × (t / t_min)^(−5/3).

Real stars are not uniform in energy, and the peak is lower and later. Guillochon and Ramirez-Ruiz (2013) fitted their hydrodynamic simulations: Ṁ_peak = A_γ(β) M₆^(−1/2) m*² r*^(−3/2) M☉/yr, t_peak = B_γ(β) M₆^(1/2) m*^(−1) r*^(3/2) yr and ΔM = C_γ(β) M*, with M₆ the hole mass in 10⁶ M☉ and m*, r* the star in solar units. The tool uses these fits inside their β range and the frozen-in model outside it. Peak luminosity is η Ṁ c²; the Eddington luminosity is 4π G M m_p c / σ_T.

## Worked example

A Sun-like star (1 M☉, 1 R☉, γ = 4/3) on a β = 1 orbit around a non-spinning 10⁶ M☉ black hole. The tidal radius is 6.96 × 10¹² cm, 23.6 Schwarzschild radii, so the star is torn apart outside the horizon. The energy spread gives t_min = 40.95 days and a frozen-in peak of 2.97 M☉/yr. The hydrodynamic fit says that at β = 1 a γ = 4/3 star only loses 0.081 M☉ (8 per cent: a partial disruption), and the fallback peaks at 0.371 M☉/yr after 39.2 days. With η = 0.0572 that is 1.20 × 10⁴⁵ erg/s, 9.6 times the Eddington luminosity of 1.26 × 10⁴⁴ erg/s, and the fallback stays above the Eddington rate for about 113 days after the peak. The Hills mass of this star is 1.1 × 10⁸ M☉ for r_t = r_s and 4.0 × 10⁷ M☉ for capture at r_mb = 4 GM/c². All of these numbers were checked with scipy.

## Limits

- Newtonian tidal radius and equatorial-orbit capture; general-relativistic disruption (as in the full simulations) shifts β_d and the peak for holes near the Hills mass.
- The fits were made for main-sequence-like polytropes around a 10⁶ M☉ hole and scale analytically; giants, white dwarfs and stars with realistic MESA structures need their own simulations.
- No light-curve fitting: MOSFiT and TDEmass fit observed photometry with circularisation, reprocessing and viewing delays; this tool gives the fallback rate and the luminosity it could power.
- The rate per galaxy is one population-average fit; individual nuclei can differ by orders of magnitude.

## FAQs

**Why does a heavier black hole make a fainter, slower flare?** The tidal radius grows only as M^1/3 while the energy spread falls, so the debris returns later (t_min ∝ M^1/2) and the peak rate drops as M^−1/2.

**Why is the Sun at β = 1 only partially disrupted?** A γ = 4/3 star has a dense core that survives a grazing passage; the simulations need β of about 1.85 to destroy it completely.

**Is a super-Eddington peak real?** The fallback can exceed the Eddington rate, but the light probably does not by much: the excess goes into outflows or is advected. Read the Eddington ratio as how much gas is available, not as the observed luminosity.

**Where does the t^−5/3 law come from?** Kepler's third law: gas with orbital energy ε returns after t ∝ |ε|^(−3/2), so dε/dt ∝ t^(−5/3), and a flat mass distribution in energy turns that directly into the fallback rate.
