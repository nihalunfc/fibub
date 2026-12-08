---
name: Wigner function
num: 3971
shelf: science
code: T1672
section: quantum-mechanics
title: "Wigner function plotter: Husimi Q, cat states, Fock and squeezed states online"
summary: "Draw the Wigner function and Husimi Q function of a Fock, coherent, squeezed, cat or thermal state, or of your own amplitudes or density matrix. See negativity, quadrature distributions and a cat state decohere under Kerr and loss."
seoTitle: "Wigner function plotter: cat, Fock, squeezed states"
status: live
ads: true
order: 3969
icon: sliders
works: offline
updated: 2026-12-08
related: [quantum-dynamics, bloch-sphere, schrodinger-2d, quantum-circuit, quantum-statistics, photonic-circuits]
sources:
  - "Wigner, E. (1932), On the quantum correction for thermodynamic equilibrium, Phys. Rev. 40, 749; Husimi, K. (1940), Proc. Phys.-Math. Soc. Japan 22, 264; Cahill, K. E. and Glauber, R. J. (1969), Density operators and quasiprobability distributions, Phys. Rev. 177, 1882."
  - "Method: Laguerre expansion of the Wigner matrix elements summed with Clenshaw's recurrence, the same approach as QuTiP's wigner() (Johansson, Nation and Nori, 2012-2013, Comput. Phys. Commun. 183, 1760 and 184, 1234). Negativity volume: Kenfack, A. and Zyczkowski, K. (2004), J. Opt. B 6, 396. Checked against QuTiP 5.3.1 (wigner, qfunc, mesolve) and closed-form cat-state formulas in tests/research2/wigner-function.mjs."
flow:
  - { icon: flask, label: "Pick state" }
  - { icon: sliders, label: "Set N, t" }
  - { icon: curve, label: "See W" }
  - { icon: download, label: "Save" }
---

## What it does

This tool does the everyday jobs people open QuTiP's wigner and qfunc functions for. Pick a state of one bosonic mode (a Fock state, coherent state, squeezed vacuum, displaced squeezed state, even, odd or Yurke-Stoler cat state, thermal state, a superposition you type as Fock amplitudes, or a density matrix you type or paste) and it draws the **Wigner function** as a heat map and as a surface, the **Husimi Q function**, the two **quadrature distributions** and the **photon-number distribution**. It reports purity, mean photon number, Mandel Q, quadrature means and variances, squeezing in dB, the parity W(0), and the **negativity volume**, the standard number for how non-classical a state is.

You can also let the state evolve: a **Kerr** term and **photon loss** act together for a time t, and a button traces the negativity, purity and parity against time, so you can watch a cat state lose its interference fringes. Everything runs in your browser. Follow a state under any Hamiltonian in [[quantum-dynamics]], look at a two-level system on the [[bloch-sphere]], or build circuits in [[quantum-circuit]].

## How to use it

1. Pick an **Example** (the even cat state loads first) or choose a **State** and set its numbers.
2. Raise **Fock levels kept, N** if you use a large α or squeezing. The tool warns you when too much probability sits in the top levels.
3. Optionally set the Kerr strength K, the loss rate γ and the time t (a slider and a number box).
4. Read the figures and the numbers. Use the **quadrature angle** to rotate the marginals, and **Axes** to switch between (x, p) and (Re α, Im α).
5. Copy the result, download the W and Q grid as CSV, the W heat map as PNG, or the whole report as an image, PDF or Word file.

## What each setting does

- **Fock levels kept, N**: the size of the truncated Fock basis (4 to 80). Everything is exact inside it; states that reach higher levels are cut off.
- **Fock state |n>**: n photons. W(0) = (−1)^n/π.
- **Coherent state |α>**: a displaced vacuum, a Gaussian blob centred at (√2 Re α, √2 Im α).
- **Squeezed vacuum**: S(ξ)|0> with ξ = r e^(iφ); r > 0 and φ = 0 squeezes x.
- **Displaced squeezed**: D(α) S(ξ)|0>.
- **Cat state**: (|α> + e^(iθ)|−α>), normalised. θ = 0 is even, 180 degrees is odd, 90 degrees is the Yurke-Stoler state.
- **Thermal state**: mean photon number n̄, a mixed Gaussian.
- **Amplitudes**: type c0, c1, c2 ... (complex like 0.5i or 1+i); the state is normalised for you.
- **Density matrix**: rows of entries; it is symmetrised, scaled to trace 1 and checked for obvious errors.
- **Kerr K**: H = (K/2) a†a†aa, which turns a coherent state into cat states and revives it at Kt = 2π.
- **Loss γ**: zero-temperature amplitude damping, η = e^(−γt), applied exactly (and interleaved with Kerr in small steps).
- **Half width / Grid points**: the plot window (automatic by default) and its resolution.

## Method and equations

Units are ħ = 1 with x = (a + a†)/√2, p = (a − a†)/(i√2) and α = (x + ip)/√2, which is QuTiP's default (g = √2). The vacuum then has W = exp(−x² − p²)/π, W is normalised so that ∫∫ W dx dp = 1, and the vacuum variance of x and p is 1/2. With **g = 2** (Re α, Im α axes) W and Q are rescaled so they still integrate to 1 over the axes shown.

The Wigner function is W(α) = Σ ρ_mn W_mn(α), where W_mn is a Laguerre-polynomial expression: e^(−2|α|²)/π · (−1)^m √(m!/n!) (2α)^(n−m) L_m^(n−m)(4|α|²) for m ≤ n. The tool sums it diagonal by diagonal with Clenshaw's recurrence, which stays accurate for large |α| where the plain recurrence loses digits. The Husimi function is Q = <α|ρ|α>/(2π) in (x, p) axes. Quadrature distributions use Hermite functions, with a phase e^(i(m−n)θ) for a rotated quadrature. The negativity volume is δ = (∫|W| − 1)/2, found on the grid, so it is a little rough where W changes sign. Time evolution applies the Kerr phase e^(−iK[m(m−1) − n(n−1)]t/2) to ρ_mn and the amplitude-damping map with Kraus operators A_k|n> = √(C(n,k) η^(n−k) (1−η)^k) |n−k>.

## Worked example

Load the **even cat state, α = 2**. It is pure (purity 1) with mean photon number α² tanh α² = 3.997 and W(0) = 1/π = 0.3183 at the centre. The two Gaussian lobes sit at x = ±2√2 = ±2.83, and between them W oscillates with negative fringes down to W = −0.237; the negativity volume is about 0.294. Now choose **Cat state losing photons** (γ = 1, t = 0.3, so η = e^(−0.3) = 0.741): the purity drops to 0.508, the fringes shrink to about −0.024 and the negativity volume to about 0.025. These values match QuTiP's mesolve to better than 10⁻⁷. Press "Trace it against time" to see the negativity die away faster than the purity: after t = 1 only a classical mixture of the two lobes is left.

## Limits

QuTiP also handles several modes, arbitrary Hamiltonians and collapse operators, thermal baths and time-dependent drives; this tool covers one mode with Kerr, loss and a typed state. Evolution is at zero temperature (no thermal photons). The negativity volume is computed on the plotted grid. States that reach beyond N levels are truncated, and the page warns you.

## FAQs

**Why is the Wigner function allowed to be negative?** It is a quasi-probability distribution: its marginals are real probabilities, but W itself can dip below zero. Negative regions mean the state has no classical description, and they are a signature of quantum interference, as in Fock and cat states.

**What is W(0) telling me?** W(0) = <(−1)^n>/π, the photon-number parity divided by π. An even cat has +1/π, an odd cat −1/π, and a single photon −1/π.

**Why do my plot and QuTiP's differ by a factor or scale?** QuTiP's default g = √2 matches the (x, p) axes here. If you use g = 2 in QuTiP, choose the Re α / Im α axes here.

**Why does the picture look cut off?** Increase N, or widen the plot window by typing a half width.

**Is anything sent anywhere?** No. All maths runs in your browser and works offline once the page has loaded.
