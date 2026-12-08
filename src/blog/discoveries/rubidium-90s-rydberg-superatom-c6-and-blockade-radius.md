---
title: "Rubidium 90S superatoms: the paper's C6 is right to 1.2 %, and its blockade radius is 14.2 µm"
summary: "A 2022 Photonics paper on two interacting Rydberg superatoms quotes one van der Waals coefficient and no blockade radius. fibub's Rydberg atoms tool reproduces the coefficient from first principles and supplies the missing radius, plus the range where the C6 picture stops working."
tools: [rydberg-atoms, quantum-dynamics, zeeman-stark]
updated: 2026-12-08
sources:
  - "Yan, D., Bai, W., Bai, J., Chen, L., Han, H. and Wu, J. (2022), Dynamical Collective Excitations and Entanglement of Two Strongly Correlated Rydberg Superatoms, Photonics 9(4): 242, doi:10.3390/photonics9040242. Licence CC BY 4.0, taken from the Crossref record and checked on 2026-12-08; the MDPI page's own rights metadata says CC BY 3.0, the well-known MDPI metadata slip, so we used Crossref. Values used here, all from the paper's running text: cold rubidium-87 driven between the ground state 5S1/2 (F = 2, m_F = 1) and the Rydberg state 90S (J = 1/2, m_J = 1/2); van der Waals coefficient C6 of about 2 pi x 1.67e13 per second times cubic-micrometre-squared; single-atom Rabi frequency Omega = 2.0 MHz; spontaneous decay rate Gamma = 0.02 MHz; blockade radius given as the formula [C6 / sqrt(Omega squared + 4 Delta squared)] to the power one sixth, with no numeric value."
  - "Quantum defects, model potentials and dipole matrix elements as implemented in fibub's Rydberg atoms tool, following Sibalic, N., Pritchard, J. D., Adams, C. S. and Weatherill, K. J. (2017), Comput. Phys. Commun. 220: 319 (the Alkali Rydberg Calculator) and Marinescu, M., Sadeghpour, H. R. and Dalgarno, A. (1994), Phys. Rev. A 49: 982."
  - "Physical constants are CODATA 2022 as used throughout fibub."
paper:
  title: "Dynamical Collective Excitations and Entanglement of Two Strongly Correlated Rydberg Superatoms"
  authors: "Yan D, Bai W, Bai J, Chen L, Han H, Wu J"
  journal: "Photonics"
  year: 2022
  doi: "10.3390/photonics9040242"
  url: "https://www.mdpi.com/2304-6732/9/4/242"
  licence: "CC BY 4.0"
  reviewed: true
---

Excite one atom in a small cloud to a Rydberg state and the shift it puts on its neighbours can stop any of them being excited too. The whole cloud then behaves as a single two-level object — a **superatom** — and a 2022 paper in *Photonics* works out what happens when two such superatoms talk to each other. The physics rests on one number, the van der Waals coefficient C6 of the chosen Rydberg state, and on the **blockade radius** it implies. The paper prints the first and only the formula for the second, which makes it a clean target: [[rydberg-atoms]] computes both from the atom itself. For the same atom in electric and magnetic fields see [[zeeman-stark]], and for the driven two-level dynamics the superatom picture reduces to, [[quantum-dynamics]].

## The paper in brief

The authors take cold rubidium-87 and drive the ground state 5S₁/₂ (F = 2, m_F = 1) to the Rydberg state **90S** (J = 1/2, m_J = 1/2) with a single-atom Rabi frequency of **Ω = 2.0 MHz** and a decay rate of **Γ = 0.02 MHz**. The van der Waals coefficient is quoted as **C6 ≈ 2π × 1.67 × 10¹³ s⁻¹ µm⁶**. Inside the blockade radius R_b = [C6 / √(Ω² + 4Δ²)]^(1/6) only one atom can be excited, so a cloud of m atoms becomes one superatom whose Rabi frequency is √m Ω, and the paper studies how two such superatoms exchange excitation and become entangled.

So the whole calculation hangs on C6 at n = 90 — a state so large that, as the tool shows below, the electron's mean distance from the nucleus is **599 nm**, over half a micrometre.

## Checked with the tools

Everything here is a **first-principles computation for the paper's own state**, not a fit and not a simulation of the paper's dynamics. The tool integrates the radial wavefunctions numerically with a model potential, builds the dipole matrix elements and sums the second-order pair-state series.

**Step 1: C6 for Rb-87 90S₁/₂.** With the pair-state window set to n ± 5 and an energy cut-off of 25 GHz, the tool returns

**C6 = −16,502 GHz µm⁶ = 2π × 1.650 × 10¹³ s⁻¹ µm⁶**,

against the paper's 2π × 1.67 × 10¹³ — **1.2 % apart**, which is about what two different sets of published quantum defects and dipole data give for a state this high. The paper's main interaction constant is sound. (The tool's sign convention is V = −C6/R⁶, so a negative C6 means the pair is pushed apart; the paper quotes the magnitude, as most papers do.)

Figure 1 puts that single number in its family. Across n = 50 to 100 the tool's C6 follows a power law in the effective quantum number n\* = n − δ with an exponent of **11.29**, close to the textbook n¹¹, and the paper's n = 90 sits exactly on the line.

<!-- fig:c6n -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Magnitude of the van der Waals coefficient of rubidium-87 nS1/2 states from n = 50 to 100, on a log scale, with the fitted power law in the effective quantum number and the paper's quoted value at n = 90." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Van der Waals coefficient of rubidium nS states</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Van der Waals coefficient of rubidium nS states</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">1e1</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">1e2</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">1e3</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">1e4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1e5</text><line x1="84.1" x2="84.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="84.1" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="171.3" x2="171.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="171.3" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="258.4" x2="258.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="258.4" y="269" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="345.6" x2="345.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="345.6" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="432.7" x2="432.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="432.7" y="269" text-anchor="middle" style="fill:var(--muted)">90</text><line x1="519.9" x2="519.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="519.9" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Principal quantum number n</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">|C6| (GHz µm⁶)</text><line x1="345.6" x2="345.6" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="341.6" y="62" text-anchor="end" style="fill:var(--muted)">n = 80: gap 15 MHz</text><path d="M84.1 242.3L171.3 194.4L258.4 154.3L345.6 119.8L389.1 104.2L432.7 89.5L476.3 75.7L519.9 62.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="84.1" cy="242.5" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="171.3" cy="194.3" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="258.4" cy="154.2" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="345.6" cy="119.7" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="389.1" cy="104.2" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="432.7" cy="89.5" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="476.3" cy="75.7" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="519.9" cy="62.7" r="3.6" style="fill:var(--c-tools);opacity:1"/><circle cx="432.7" cy="89.3" r="5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Power law, n*^11.29</text><circle cx="225.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="236.8" y="40" style="fill:var(--muted)">Tool</text><circle cx="280.6" cy="36" r="4" style="fill:var(--ink)"/><text x="291.6" y="40" style="fill:var(--muted)">The paper (n = 90)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Magnitude of the van der Waals coefficient of rubidium-87 nS1/2 states, computed from the atom by the Rydberg atoms tool, with the fitted power law in the effective quantum number. The paper's quoted value at n = 90 sits on the line; n = 80 is lifted by a pair channel only 15 MHz away.</figcaption></figure>
<!-- /fig:c6n -->

One point does not: at **n = 80** a pair channel sits only **15 MHz** away, and that near-resonance pushes C6 about 4 % above the trend. The tool flags this by reporting the nearest pair-state gap beside C6, which is the number to check before trusting any van der Waals coefficient.

**Step 2: the blockade radius the paper never prints.** Put the tool's C6 and the paper's Ω = 2.0 MHz into the paper's own formula at zero detuning and the answer is

**R_b = 14.22 µm** (14.24 µm with the paper's own C6).

That is a useful number to have: it says the superatom in this proposal is about **28 µm across**, so at a typical cold-cloud density it holds thousands of atoms, and two superatoms must sit tens of micrometres apart to stay distinct.

**Mind the 2π.** The paper writes C6 with the 2π pulled out and Ω in MHz, so both are ordinary frequencies and the 2π cancels — that is the reading the tool's *Rabi frequency Ω/2π (MHz)* field implements. Read Ω instead as an angular rate of 2.0 rad/µs and the same C6 gives **19.31 µm**. The two readings differ by exactly **(2π)^(1/6) = 1.3584**, a 36 % difference in radius and a factor of six in blockaded volume, from one unstated convention. Figure 2 shows both.

<!-- fig:blockade -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Blockade radius of rubidium 90S against the Rabi frequency, on the two readings of the paper's 2.0 MHz, with the radius at which the van der Waals description meets the nearest pair-state gap." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Blockade radius of Rb 90S against Rabi frequency</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Blockade radius of Rb 90S against Rabi frequency</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="106.5" x2="106.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="106.5" y="269" text-anchor="middle" style="fill:var(--muted)">0.32</text><line x1="228.5" x2="228.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="228.5" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="350.5" x2="350.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.5" y="269" text-anchor="middle" style="fill:var(--muted)">3.2</text><line x1="472.5" x2="472.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="472.5" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Rabi frequency (MHz)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Blockade radius (µm)</text><line x1="58" x2="546" y1="242.5" y2="242.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="237.5" text-anchor="end" style="fill:var(--muted)">C6/R⁶ meets the 0.298 GHz gap at 6.17 µm</text><line x1="302" x2="302" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="306" y="62" text-anchor="start" style="fill:var(--muted)">the paper: 2.0</text><path d="M66.1 126L74.3 128.1L82.4 130.2L90.5 132.2L98.7 134.3L106.8 136.3L114.9 138.2L123.1 140.2L131.2 142.1L139.3 144.1L147.5 145.9L155.6 147.8L163.7 149.6L171.9 151.5L180 153.2L188.1 155L196.3 156.8L204.4 158.5L212.5 160.2L220.7 161.9L228.8 163.5L236.9 165.2L245.1 166.8L253.2 168.4L261.3 170L269.5 171.5L277.6 173.1L285.7 174.6L293.9 176.1L302 177.5L310.1 179L318.3 180.4L326.4 181.9L334.5 183.3L342.7 184.7L350.8 186L358.9 187.4L367.1 188.7L375.2 190L383.3 191.3L391.5 192.6L399.6 193.9L407.7 195.1L415.9 196.4L424 197.6L432.1 198.8L440.3 200L448.4 201.2L456.5 202.3L464.7 203.5L472.8 204.6L480.9 205.7L489.1 206.8L497.2 207.9L505.3 209L513.5 210L521.6 211.1L529.7 212.1L537.9 213.1L546 214.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M66.1 66.3L74.3 69.2L82.4 72L90.5 74.8L98.7 77.6L106.8 80.3L114.9 83L123.1 85.7L131.2 88.3L139.3 90.9L147.5 93.4L155.6 96L163.7 98.5L171.9 100.9L180 103.4L188.1 105.8L196.3 108.1L204.4 110.5L212.5 112.8L220.7 115.1L228.8 117.3L236.9 119.6L245.1 121.8L253.2 123.9L261.3 126.1L269.5 128.2L277.6 130.3L285.7 132.3L293.9 134.4L302 136.4L310.1 138.4L318.3 140.3L326.4 142.2L334.5 144.2L342.7 146L350.8 147.9L358.9 149.7L367.1 151.5L375.2 153.3L383.3 155.1L391.5 156.9L399.6 158.6L407.7 160.3L415.9 162L424 163.6L432.1 165.3L440.3 166.9L448.4 168.5L456.5 170L464.7 171.6L472.8 173.1L480.9 174.7L489.1 176.1L497.2 177.6L505.3 179.1L513.5 180.5L521.6 181.9L529.7 183.3L537.9 184.7L546 186.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ω/2π in MHz (the tool)</text><line x1="242.4" x2="254.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="258.4" y="40" style="fill:var(--muted)">Ω as 2.0 rad/µs</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Blockade radius of rubidium 90S against the Rabi frequency, on both readings of the paper's "Ω = 2.0 MHz". The horizontal line is the radius at which C6/R⁶ reaches the nearest pair-state gap, below which the van der Waals description fails.</figcaption></figure>
<!-- /fig:blockade -->

**Step 3: where the C6 picture stops working.** A second-order van der Waals shift only makes sense while C6/R⁶ stays smaller than the gap to the nearest pair state. For 90S₁/₂ the tool reports that gap as **0.2977 GHz** (the 89P₃/₂ + 90P₃/₂ channel, which alone supplies about a quarter of C6), and C6/R⁶ reaches it at

**R = 6.17 µm**.

The blockade radius is **2.30 times** larger than that, so the edge of the blockade sphere sits safely in the van der Waals regime — the paper's framework holds where it is used. Inside about 6 µm it does not, and a resonant dipole-dipole treatment is needed. That is a validity window the paper does not state and that anyone extending this work to closer superatoms needs.

**Step 4: the decay rate is not just radiative.** The tool's lifetime for 90S₁/₂ is **820 µs** with spontaneous emission alone and **293 µs** once blackbody photons at 300 K are included, so the radiative decay rate is **3.41 × 10³ s⁻¹**. The paper's Γ = 0.02 MHz is 1.26 × 10⁵ s⁻¹ read as an angular rate, or 2 × 10⁴ s⁻¹ read as a plain rate — **6 to 37 times** the radiative budget. So Γ in this paper is an effective dephasing rate (laser linewidth, residual motion, stray fields), not the state's radiative decay. That matters because the ratio Ω/Γ = 100 is what makes the coherent superatom dynamics visible, and a reader who takes Γ for the natural linewidth would conclude the state is far shorter-lived than it is.

| Check | Paper says | Tool gives |
|---|---|---|
| C6 of Rb-87 90S₁/₂ | 2π × 1.67 × 10¹³ s⁻¹ µm⁶ | 2π × 1.650 × 10¹³ s⁻¹ µm⁶ (1.2 % apart) |
| C6 of Rb-87 70S₁/₂ (control) | not given | 862.7 GHz µm⁶, matching a published 5,420,503 rad µs⁻¹ µm⁶ to 1 in 10⁴ |
| Power law in n\* over n = 50 to 100 | n¹¹ assumed | exponent 11.29 |
| Blockade radius at Ω = 2.0 MHz, Δ = 0 | formula only | 14.22 µm (19.31 µm on the angular reading) |
| Nearest pair-state gap at n = 90 | not given | 0.2977 GHz, 89P₃/₂ + 90P₃/₂ |
| Radius where C6/R⁶ meets that gap | not given | 6.17 µm, so R_b is 2.30 times outside it |
| Lifetime of 90S₁/₂ | Γ = 0.02 MHz | 820 µs at 0 K, 293 µs at 300 K (3.41 × 10³ s⁻¹) |
| Mean radius of the 90S electron | not given | 11,320 a₀ = 599 nm |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/rubidium-90s-rydberg-superatom-c6-and-blockade-radius.mjs` in fibub's public code. It calls `Atom`, `c6`, `blockadeC6`, `lifetime` and `evToCm` from `src/lib/sci/rydberg-atoms.ts`, the maths behind the [[rydberg-atoms]] tool, which integrates each radial wavefunction by the Numerov method in √r with the Marinescu model potential and sums the second-order pair-state series.

Inputs from the paper: the atom (rubidium-87), the state (90S, J = 1/2, m_J = 1/2), Ω = 2.0 MHz, Γ = 0.02 MHz, zero detuning and the blockade formula itself. **Our choices**, the same as the tool's defaults: a pair-state window of n ± 5, an energy cut-off of 25 GHz and a blackbody temperature of 300 K, since the paper states none of the three. The exponent in Figure 1 is a straight-line fit in logarithms over the eight values of n we computed, with n = 80 left in and marked.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/rydberg-atoms.mjs` on every change to fibub, pinning the tool against published numbers:

- C6 for Rb-87 70S₁/₂ must equal the 5,420,503 rad µs⁻¹ µm⁶ of the Amazon Braket Aquila guide to one part in 10⁴, and the blockade radius at 30 rad µs⁻¹ must be 7.51 µm;
- the quantum defects of caesium nS, nP and nD and rubidium-85 nS and nD at n = 60 must match a 2024 review's Table I to one part in a million;
- the mean radius must equal the closed form ½[3n\*² − l(l + 1)] to 3 parts in 100,000.
- New with this article: C6 for Rb-87 90S₁/₂ must be within 2 % of the paper's 2π × 1.67 × 10¹³ s⁻¹ µm⁶; the blockade radius there at Ω/2π = 2.0 MHz must be 14.22 µm; the ratio between the two 2π readings must equal the closed form (2π)^(1/6) exactly; and the radius at which C6/R⁶ equals the nearest pair-state gap must be 6.17 µm, below the blockade radius.

## Check it yourself

On the [[rydberg-atoms]] page, in the *Atom and state* card, choose *My own settings* and set:

1. *Atom*: **Rb87**. *n*: **90**. *l*: **S (0)**. *j*: **1/2**. *Temperature (K)*: **300**.
2. Under *Result*, the state facts read *Binding energy* **−0.00180298 eV** (**−14.542 cm⁻¹** below the ionisation limit), *Quantum defect δ* **3.13120** with n\* = **86.8688**, and *Mean radius ⟨r⟩* **11,319.5 a₀** = **599.0 nm**.
3. In *Pair interaction and polarisability* set *m_j of both atoms* to **1/2**, *Pair states within n ±* to **5**, *Largest energy gap (GHz)* to **25** and *Rabi frequency Ω/2π (MHz)* to **2**. Press **Ready**.
4. The *Van der Waals interaction and blockade* facts read *C6* **−16,502 GHz µm⁶**, *Blockade radius* **14.22 µm** and *Pair channels used* **192**, with *nearest gap* **0.298 GHz**.
5. In *Scaling with n* set *n from* **50** *to* **100** and press **Compute scaling table** to see the n¹¹ rise of Figure 1 for yourself. Then look at *Lifetime*: **820 µs** at 0 K and **293 µs** at 300 K.

## What researchers can use it for

- **Check a published C6 before building on it.** One number from the paper, one minute in the browser, and the agreement (or not) is settled from the atom itself rather than from another paper's table.
- **Read off the blockade radius a proposal implies**, which papers often leave as a formula, and with it the superatom size and the spacing two superatoms need.
- **Find the validity window of the van der Waals picture**: the tool prints the nearest pair-state gap, and C6/R⁶ against it gives the radius below which the second-order treatment fails.
- **Avoid near-resonant n.** Sweep n with the scaling table and skip any n whose nearest gap collapses, as n = 80 does here.
- **Separate dephasing from radiative decay** when you quote a Γ: the tool's lifetime at your real blackbody temperature says how much of it the atom itself can account for.

## The fine print

- This is a **first-principles computation for the paper's stated state and Rabi frequency**, compared with the values in the paper's running text. We did not reproduce the paper's dynamics, its entanglement measures or any figure.
- The paper's tables and equations were only partly readable through the web page; every value we used is from a sentence of running text, quoted in `sources:`.
- C6 from a second-order sum depends on the pair-state window and the energy cut-off; we used the tool's defaults and say so. Published C6 values for a given state commonly differ by one to a few per cent for this reason, which is why 1.2 % counts as agreement.
- The 2π reading of Ω is **our analysis of a convention the paper does not state**. We give both readings and the exact factor between them rather than choosing for the authors, though the tool's and the paper's shared "Ω in MHz" phrasing points to the 14.22 µm one.
- The remark about Γ is **arithmetic only**: it compares a stated rate with a computed radiative rate. It is not a criticism of the paper's model, where an effective decay rate is a normal and reasonable choice.
- The licence is from Crossref; the MDPI page's rights metadata disagrees, as it commonly does.
