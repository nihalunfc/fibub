---
name: Surface growth
num: 4418
shelf: science
code: T2118
section: thermodynamics-and-statistical-physics
title: "Surface growth: KPZ exponents, width scaling and Tracy-Widom online"
seoTitle: "Surface growth simulator: KPZ, Eden, ballistic deposition"
summary: "Grow a rough interface with random deposition, relaxation, ballistic deposition, RSOS, Eden or the KPZ equation, then measure the width, the growth and roughness exponents, the Family-Vicsek collapse and the Tracy-Widom height statistics."
status: live
ads: true
order: 4418
icon: sliders
works: offline
updated: 2026-12-08
related: [dla-growth, random-walk-diffusion, percolation-simulator, ising-model, lattice-monte-carlo]
sources:
  - "Models and scaling: Family, F. and Vicsek, T. (1985), J. Phys. A 18, L75 (dynamic scaling); Family, F. (1986), J. Phys. A 19, L441 (random deposition with relaxation); Vold, M. J. (1959), J. Colloid Sci. 14, 168 (ballistic deposition); Kim, J. M. and Kosterlitz, J. M. (1989), Phys. Rev. Lett. 62, 2289 (restricted solid-on-solid); Eden, M. (1961), Proc. 4th Berkeley Symp. 4, 223; Edwards, S. F. and Wilkinson, D. R. (1982), Proc. R. Soc. A 381, 17; Kardar, Parisi and Zhang (1986), Phys. Rev. Lett. 56, 889; Lam, C.-H. and Shin, F. G. (1998), Phys. Rev. E 57, 6506 (discretisation of the slope term). Reviews: Barabasi and Stanley (1995), Fractal Concepts in Surface Growth, Cambridge University Press; Halpin-Healy and Zhang (1995), Phys. Rep. 254, 215. Tracy-Widom: Tracy and Widom (1994, 1996), Commun. Math. Phys. 159, 151 and 177, 727; computed here by the Fredholm determinant method of Bornemann (2010), Math. Comp. 79, 871. KPZ height statistics: Prahofer and Spohn (2000), Phys. Rev. Lett. 84, 4882. Checked in tests/research2/surface-growth.mjs against scipy and exact results."
flow:
  - { icon: sliders, label: "Pick model" }
  - { icon: wave, label: "Grow it" }
  - { icon: curve, label: "Exponents" }
  - { icon: check, label: "Collapse" }
---

## What it does

Many rough surfaces grow by adding material at random: a film deposited from vapour, a bacterial colony, a burning paper front, a crack. Statistical physics describes them by a few numbers. The **width** w(L, t) of the surface grows as t^beta until it saturates at a value that grows with the system size as L^alpha, and the two exponents are tied by z = alpha / beta. This tool grows six standard models on a one-dimensional substrate: **random deposition**, **random deposition with relaxation** (the Edwards-Wilkinson class), **ballistic deposition**, the **restricted solid-on-solid** model, the **Eden model**, and the **discretised KPZ equation**. It averages over many runs and several sizes, fits beta and alpha, draws the **Family-Vicsek data collapse** and the height-difference correlation, and compares the one-point height statistics with the **Tracy-Widom** distribution. These are the everyday jobs people write a Monte Carlo script for when they study interface roughening. Everything runs in your browser, with a Stop button.

For another way a cluster can grow see [[dla-growth]], for the random steps behind the noise see [[random-walk-diffusion]], and for a model with the same kind of scaling see [[percolation-simulator]].

## How to use it

1. Pick an example. The model runs at once: the live picture shows the current surface, and the plots fill in as sizes finish.
2. In "Roughness" mode, type the sizes L (for example 16, 32, 64, 128) and the number of runs, then press **Run**. More runs give tighter exponents.
3. Read the exponents in the facts: beta from the early-time slope on the largest size, alpha from the saturated widths against L and from the correlation function, and z = alpha / beta. The theory values are shown beside them.
4. Change **collapse alpha** and **z** and watch the curves in the collapse plot come together or fall apart.
5. Switch to "Height fluctuations" to measure the one-point height distribution for many surfaces and compare it with Tracy-Widom and with a Gaussian.
6. Download the plots as PNG or SVG, or the numbers as CSV.

## What each setting does

- **Model**: the growth rule. Random deposition adds a block to a random column. Relaxation lets the block slide to the lowest nearby column. Ballistic deposition makes a block stick at first contact, even sideways. RSOS accepts a block only if neighbouring heights then differ by at most 1. Eden fills a random empty site on the edge of a growing cluster. The KPZ equation adds noise to a smoothing term (nu) and a slope-dependent growth term (lambda).
- **Sizes and runs**: the lengths L and the number of independent runs per size. Time is counted in layers: L attempted depositions make one layer.
- **KPZ lambda**: the strength of the nonlinear term. With lambda = 0 the equation is the linear Edwards-Wilkinson equation.
- **Collapse alpha and z**: exponents used to rescale the curves. They start at the theory values.
- **Time and number of surfaces** (height fluctuations): how long to grow and how many independent surfaces to collect.

## The method

For each size the tool runs the chosen number of independent surfaces from a flat start and records w(t)^2 at log-spaced times, averages it, and takes the square root. The growth exponent beta is the slope of log w against log t from t = 3 up to a tenth of the saturation time L^z of the largest size. The roughness exponent alpha is the slope of log w(saturation) against log L, and again from G(r) = the average of (h(x + r) - h(x))^2, which goes as r^(2 alpha) for r smaller than the correlation length. The expected exponents are beta = 1/2 for random deposition (no saturation), alpha = 1/2, beta = 1/4 for the Edwards-Wilkinson class and alpha = 1/2, beta = 1/3, z = 3/2 for the KPZ class. The Tracy-Widom distributions F1 (flat start) and F2 (curved start) are computed as Fredholm determinants of the Airy kernel with Gauss-Legendre quadrature, and the histogram is compared in standard units: for KPZ growth from a flat start the height is a mean growth plus (Gamma t)^(1/3) times a Tracy-Widom (GOE) number, with skewness 0.2935 and excess kurtosis 0.1652.

## Worked example

Random deposition: the width squared is t (1 - 1/L) exactly, since every column is an independent Poisson counter, and the tool's average at t = 100 on L = 64 agrees within 1 percent. The linear Edwards-Wilkinson equation (KPZ with lambda = 0, nu = 1, D = 1, step 0.05) on L = 16 saturates at w^2 = 0.6765, the value the Fourier-mode sum gives for the discrete scheme (the continuum formula D (L^2 - 1) / (24 nu L) gives 0.664); the simulation agrees within 1 percent. In the KPZ class the exponents settle near 0.33 and 0.5 only for sizes of about 100 and more and with many runs; a run of 12 surfaces on 16 to 128 sites typically gives beta between 0.25 and 0.33 and alpha between 0.45 and 0.55.

## Limits

One space dimension only; no two-dimensional surfaces. The tool does not give error bars from block resampling, only a note on the typical error. Lattice models approach their asymptotic exponents and the Tracy-Widom shape slowly, so modest sizes and times show corrections. The Eden model is grown on a flat substrate with overhangs allowed and column height taken as the highest filled site. Real experiments add anisotropy, conserved dynamics and long-range effects that are not included.

## FAQs

**What is the difference between alpha and beta?** Beta describes how fast the width grows in time before it saturates. Alpha describes how the saturated width depends on the system size. Their ratio is the dynamic exponent z = alpha / beta.

**Why does random deposition never saturate?** Columns do not interact, so differences between columns keep building up like a random walk in time.

**Why is the Tracy-Widom curve skewed?** KPZ heights are the largest of many correlated random paths, and the largest value of such systems follows the Tracy-Widom law instead of a bell curve. The sign of the skew follows the sign of lambda; for RSOS the heights are minus a Tracy-Widom number, and the tool flips them.

**Why can my exponents be off by 0.05?** Averages over a few small runs are noisy and the scaling window is short. Raise the number of runs and the sizes.
