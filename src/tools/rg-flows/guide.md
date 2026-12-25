---
name: RG flows
num: 3958
shelf: science
code: T1659
section: thermodynamics-and-statistical-physics
title: "RG flows: running couplings, beta functions, fixed points and real-space renormalisation online"
seoTitle: "RG flow calculator: running alpha_s and fixed points"
seoDescription: "Free renormalisation group tool: running alpha_s to four loops, QED, gauge unification, beta-function fixed points, epsilon expansion, real-space RG maps."
summary: "Run couplings with the renormalisation group: alpha_s to four loops with quark thresholds, the QED coupling, gauge-coupling unification, the flow and fixed points of any beta function (with the epsilon expansion), and real-space RG maps for Ising and percolation."
status: live
ads: true
order: 3958
icon: curve
works: offline
updated: 2026-12-08
related: [ising-model, lattice-monte-carlo, percolation-simulator, spin-chains, special-functions]
sources:
  - "Gross and Wilczek (1973), Physical Review Letters 30, 1343; Politzer (1973), Physical Review Letters 30, 1346. Four-loop beta function: van Ritbergen, Vermaseren and Larin (1997), Physics Letters B 400, 379."
  - "Wilson and Fisher (1972), Physical Review Letters 28, 240; Wilson and Kogut (1974), Physics Reports 12, 75 (epsilon expansion; exponents to order epsilon squared)."
  - "Niemeijer and van Leeuwen (1973), Physical Review Letters 31, 1411; Kadanoff (1976), Annals of Physics 100, 359 (Migdal-Kadanoff); Reynolds, Klein and Stanley (1977), Journal of Physics C 10, L167 (percolation cells)."
  - "Georgi, Quinn and Weinberg (1974), Physical Review Letters 33, 451 (gauge unification). Checked against scipy solve_ivp, brentq and sympy (tests/research2/rg-flows.mjs)."
flow:
  - { icon: sliders, label: "Choose" }
  - { icon: curve, label: "Flow" }
  - { icon: target, label: "Fixed points" }
  - { icon: table, label: "Exponents" }
---

## What it does

The renormalisation group describes how the effective strength of an interaction changes with the energy or length scale at which you look. This tool has four parts. It runs the strong coupling alpha_s and the electromagnetic coupling with energy, using the QCD beta function to four loops and the right number of active quark flavours at each energy. It runs the three gauge couplings of the Standard Model up to very high energy and compares them with the supersymmetric slopes. It takes any one-coupling beta function you type, finds its fixed points, tells you whether each attracts the flow in the infrared or the ultraviolet, and follows a trajectory; the O(n) model preset also gives the critical exponents of the epsilon expansion. And it applies real-space RG maps (Ising chain decimation, Migdal-Kadanoff, Niemeijer-van Leeuwen, percolation cells) and finds the critical point and the exponent nu. It covers the textbook and teaching uses of the renormalisation group, not the heavy machinery of a full lattice or field-theory code.

Next, the models whose critical behaviour these maps estimate can be simulated with [[ising-model]], [[lattice-monte-carlo]] and [[percolation-simulator]].

## How to use it

1. Pick a task.
2. For couplings, type alpha_s at the Z mass, the evaluation scale, the plot range and the quark thresholds; read alpha_s at every loop order and the QED coupling.
3. For unification, type the three couplings at the Z mass and the supersymmetry scale and read where the lines cross.
4. For a beta function, choose an example or type beta(g) in terms of g with named parameters, set the plotting range and a starting value of g, and read the fixed points and the flow.
5. For a real-space map, choose a scheme, a start value and the number of steps; read the critical point, the eigenvalue and nu, and look at the map and the flow.
6. Copy the result, download the data as CSV, or save the figures as PNG, PDF or Word.

## What each setting does

- **Loop order**: how many terms of the QCD beta function are kept. More loops make the running more accurate, especially at low energy.
- **Thresholds**: the energies at which a quark stops contributing (charm, bottom, top). The number of flavours n_f changes there.
- **Active quark flavours**: automatic (n_f changes at the thresholds) or fixed at 3, 4, 5 or 6 for the whole range. The results list the beta coefficients b0 to b3 that follow from n_f.
- **Matching at a threshold**: none (alpha_s continuous), one loop (the logarithm only, which vanishes when the matching scale equals the quark mass) or two loops (adds the constant 11/72 (alpha_s/pi)^2 for MS-bar masses). **Matching scale / quark mass** moves the matching point to k times the mass; the result depends on k only at higher order.
- **Fermions in the QED running**: leptons only, or leptons plus quarks with effective masses that stand in for the hadronic vacuum polarisation. The second option only mimics the measured running (1/alpha at the Z mass about 127.8 against the measured 127.95).
- **M_SUSY**: above this scale the supersymmetric one-loop slopes (33/5, 1, -3) replace the Standard Model ones (41/10, -19/6, -7).
- **beta(g) and parameters**: the formula for dg / d ln(mu), with the coupling called g. A positive range of ln(mu/mu0) runs to the ultraviolet, a negative one to the infrared.
- **Dimension d and scale factor b**: for the Migdal-Kadanoff map, the bond-moving factor b^(d-1) and the decimation by b.

## The method

QCD: with a = alpha_s / 4 pi, d a / d ln mu^2 = -(b0 a^2 + b1 a^3 + b2 a^4 + b3 a^5) with b0 = 11 - 2 n_f / 3, b1 = 102 - 38 n_f / 3, and the known three- and four-loop coefficients; the equation is integrated with a fourth-order Runge-Kutta scheme through the thresholds. QED at one loop in the leading-log form: 1/alpha(mu) = 1/alpha(0) - (2 / 3 pi) sum N_c Q^2 ln(mu / m) over fermions lighter than mu. Unification at one loop: 1/alpha_i(mu) = 1/alpha_i(M_Z) - (b_i / 2 pi) ln(mu / M_Z). Fixed points of a beta function are found by scanning for sign changes and bisection; the slope beta' at a fixed point gives infrared stability when positive. For a real-space map x' = R(x), a fixed point has eigenvalue lambda = R'(x*) and the correlation-length exponent is nu = ln b / ln lambda. For the O(n) model in d = 4 - eps: eta = (n + 2) eps^2 / 2(n + 8)^2 and 1/nu = 2 - (n + 2) eps / (n + 8) - (n + 2)(13 n + 44) eps^2 / 2 (n + 8)^3.

## Worked example

With alpha_s(M_Z) = 0.1180 the four-loop flow gives alpha_s(10 GeV) = 0.1782, alpha_s(4.18 GeV) = 0.2246 and alpha_s(1.777 GeV) = 0.3191 with alpha_s continuous at the thresholds (the default) and 0.3195 with two-loop matching at the charm and bottom masses, which matches a separate python RunDec-style run and the known value of 0.32 to 0.33 for alpha_s(m_tau). At 2 GeV the continuous loop orders give 0.2677 (one loop), 0.2966 (two) and 0.3011 (four), which shows how the series settles; the coupling reaches 1 at about 0.65 GeV. Choosing a fixed n_f = 5 for the whole range instead gives the five-flavour coefficients b0 = 7.667, b1 = 38.67, b2 = 180.9, b3 = 4826. For the QED coupling the leptons alone move 1/alpha from 137.036 to 132.2 at the Z mass, and adding quarks with effective masses brings it to 127.8 (the measured value is about 127.95).

For unification, start from 1/alpha at M_Z of 59.02, 29.59 and 8.48. In the Standard Model the pairs cross at 1.0 x 10^13 GeV (alpha_1 = alpha_2), 2.4 x 10^14 GeV (alpha_1 = alpha_3) and 9.6 x 10^16 GeV (alpha_2 = alpha_3): no common point. With the supersymmetric slopes above 1 TeV they cross at 9.9 x 10^15, 1.5 x 10^16 and 2.5 x 10^16 GeV, within a factor 2.6 of each other.

For a beta function, two-loop QCD with 16 flavours has a second zero at alpha* = 0.0416 (the Banks-Zaks fixed point). For phi^4 theory with n = 1 and eps = 1 the epsilon expansion gives eta = 0.0185 and nu = 0.6265 (0.6454 from the inverse series) against the accepted three-dimensional Ising values of about 0.036 and 0.630.

For real-space maps, the Migdal-Kadanoff map in two dimensions has K* = 0.3047 and nu = 1.338 (exact: 0.4407 and 1), the Niemeijer-van Leeuwen triangular map has K* = 0.3356 and nu = 1.134 (exact 0.2747 and 1), and the triangular-lattice percolation cell has p* = 1/2 and nu = 1.355 (exact 4/3). The tool states these exact values beside each result.

## Limits

The QCD running uses a fixed number of flavours in each segment with decoupling of alpha_s at the quark masses up to two loops (the three-loop constant and the running of the quark masses themselves are not included, and the thresholds are the MS-bar masses you type, not on-shell masses). QED running is one loop (leading logarithm) only; the hadronic contribution is a rough effective-mass stand-in, so for precision work use a measured hadronic vacuum polarisation. Unification is one loop with no threshold corrections, and no two-loop or Yukawa effects. The beta-function part handles one coupling; flows with several couplings (such as Kosterlitz-Thouless) need a two-dimensional flow, which is not here. The epsilon-expansion exponents stop at order eps^2 and the series is asymptotic, so eps = 1 values are rough. Real-space maps are uncontrolled approximations: they show the idea of fixed points and eigenvalues but do not give exact exponents. There is no functional or exact (Wetterich) renormalisation group and no lattice calculation of the running.

## FAQs

**What does "infrared stable" mean?** A fixed point is infrared stable if the coupling approaches it when you look at longer distances (lower energies). Critical points sit at infrared fixed points of the flow of the other couplings.

**Why is the exact beta function not "unique"?** Beyond two loops the coefficients depend on the renormalisation scheme. The ones used here are the MS-bar coefficients.

**Why does alpha_s run backwards below 1 GeV?** It does not stop; the series is no longer trustworthy as alpha_s approaches 1, and the tool says so.

**Is anything uploaded?** No. Everything is computed in your browser and works offline.
