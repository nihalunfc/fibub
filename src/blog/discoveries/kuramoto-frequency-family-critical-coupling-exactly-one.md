---
title: "A Kuramoto paper's width rule sets the critical coupling to exactly 1 for every distribution"
summary: "A 2023 study compares synchronisation across a family of frequency distributions. Its width rule, printed only in a figure caption, pins the density at zero to 2/pi and the critical coupling to exactly 1 for every member."
tools: [kuramoto-model, ode-solver, distribution-explorer]
updated: 2026-12-08
sources:
  - "Klinshov, V. V. and Zlobin, A. A. (2023), Kuramoto Model with Delay: The Role of the Frequency Distribution, Mathematics 11(10): 2325, doi:10.3390/math11102325, https://www.mdpi.com/2227-7390/11/10/2325. Licence: Crossref gives CC BY 4.0 (content version: vor) and no update-to record; the MDPI page's own rights metadata says CC BY 3.0, so we take Crossref as authoritative. Checked 2026-12-08. Values used here: the rational family g_n(omega) = c_n/((omega - Omega)^(2n) + Delta^(2n)) with half-width Delta, n = 1 the Cauchy or Lorentzian case and n to infinity the uniform limit; the classical critical coupling Kc = 2/(pi g(0)); the half-width rule Delta = (n/2) sin(pi/2n) stated in the caption of Figure 4a for n = 1, 2 and 5; Figure 1 at n = 1, Delta = 1, Omega = 1, delay 0, N = 1000 oscillators, with couplings K = 1 and K = 4; Figure 2 at delay 0 and 1.5; Figure 3 at Delta = 0.1."
  - "The critical coupling and the self-consistency relation: Kuramoto, Y. (1975/1984), Chemical Oscillations, Waves and Turbulence, Springer. The Lorentzian result r = sqrt(1 - 2 gamma/K): Ott, E. and Antonsen, T. M. (2008), Chaos 18: 037113."
paper:
  title: "Kuramoto Model with Delay: The Role of the Frequency Distribution"
  authors: "Klinshov VV, Zlobin AA"
  journal: "Mathematics"
  year: 2023
  doi: "10.3390/math11102325"
  url: "https://www.mdpi.com/2227-7390/11/10/2325"
  licence: "CC BY 4.0"
  reviewed: true
---

Thousands of fireflies, a row of metronomes on a board and a power grid full of generators all do the same thing: below a certain coupling strength they drift apart, and above it they fall into step. The **Kuramoto model** is the standard description, and the coupling at which the switch happens depends on just one number, how many oscillators sit at the middle of the frequency spread. A 2023 paper in *Mathematics* asks how much the *shape* of that spread matters, using a family of distributions that runs smoothly from a Lorentzian to a flat one. We put the family through fibub's [[kuramoto-model]] tool and found that the width rule the paper prints in a figure caption, and never comments on, fixes the no-delay critical coupling at **exactly 1 for every member of the family**. For the time courses and the shapes of the distributions themselves, see the [[ode-solver]] and the [[distribution-explorer]].

## The paper in brief

Each oscillator *i* has its own natural frequency ωᵢ and its phase obeys θᵢ′ = ωᵢ + (K/N) Σⱼ sin(θⱼ − θᵢ − delay term). The **order parameter** *r* measures how bunched the phases are: 0 for scattered, 1 for identical. For a single-humped symmetric spread of frequencies with density g, the classical result is that *r* leaves zero at the **critical coupling**

> Kc = 2 / (π g(0)),

where g(0) is the density of frequencies at the middle of the spread. The paper's question is what a **delay** in the coupling does to that, and to answer it fairly across shapes it uses the rational family

> gₙ(ω) = cₙ / ((ω − Ω)^(2n) + Δ^(2n)),

with half-width Δ. At n = 1 this is the Cauchy, or Lorentzian, distribution; as n grows it becomes more and more box-shaped, approaching a uniform distribution on [Ω − Δ, Ω + Δ]. The paper's Figure 1 uses n = 1, Δ = 1, Ω = 1 and N = 1000 oscillators with no delay, at K = 1 and K = 4. Its Figure 4a draws the synchronisation borders for n = 1, 2 and 5 together, and its caption states the half-width used: **Δ = (n/2) sin(π/2n)**.

## Checked with the tools

This is a **recomputation** from the paper's printed formulas. No measurement or figure of the paper's is used.

**What the width rule does.** Normalising gₙ to total probability 1 fixes cₙ: the integral of 1/(ω^(2n) + Δ^(2n)) over the whole line is π / (n Δ^(2n−1) sin(π/2n)), so cₙ = n Δ^(2n−1) sin(π/2n) / π, and therefore

> gₙ(0) = cₙ / Δ^(2n) = n sin(π/2n) / (π Δ),  so  Kc = 2Δ / (n sin(π/2n)).

Put the paper's own Δ = (n/2) sin(π/2n) into that and the sines cancel completely:

> Kc = 2 × (n/2) sin(π/2n) / (n sin(π/2n)) = **1, for every n**.

The density at zero comes out at **2/π = 0.6366198** for every member, while the half-width itself climbs from 0.5 at n = 1 to π/4 = 0.7853982 in the uniform limit. That is the point of the rule: it is a normalisation that makes the three borders in Figure 4a directly comparable, because each family member starts synchronising at the same coupling. The paper never says so.

<!-- fig:family -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="With the width rule Delta = (n/2) sin(pi/2n) the critical coupling stays at exactly 1 and the density at zero stays at 2/pi for every member of the family, while the half-width itself rises from 0.5 towards pi/4." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The paper’s width rule holds the critical coupling at 1</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The paper’s width rule holds the critical coupling at 1</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="215.9" y2="215.9" style="stroke:var(--line)"/><text x="52" y="219.9" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="169.8" y2="169.8" style="stroke:var(--line)"/><text x="52" y="173.8" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="123.7" y2="123.7" style="stroke:var(--line)"/><text x="52" y="127.7" text-anchor="end" style="fill:var(--muted)">0.75</text><line x1="58" x2="546" y1="77.7" y2="77.7" style="stroke:var(--line)"/><text x="52" y="81.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="142.9" x2="142.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="142.9" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="249" x2="249" y1="262" y2="266" style="stroke:var(--muted)"/><text x="249" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="355" x2="355" y1="262" y2="266" style="stroke:var(--muted)"/><text x="355" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="461.1" x2="461.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="461.1" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Family index n</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Value</text><line x1="58" x2="546" y1="117.2" y2="117.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="112.2" text-anchor="end" style="fill:var(--muted)">π/4 = 0.7854</text><path d="M58 77.7L79.2 77.7L100.4 77.7L121.7 77.7L142.9 77.7L164.1 77.7L185.3 77.7L206.5 77.7L227.7 77.7L249 77.7L270.2 77.7L291.4 77.7L312.6 77.7L333.8 77.7L355 77.7L376.3 77.7L397.5 77.7L418.7 77.7L439.9 77.7L461.1 77.7L482.3 77.7L503.6 77.7L524.8 77.7L546 77.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 169.8L79.2 131.6L100.4 123.7L121.7 120.9L142.9 119.6L164.1 118.9L185.3 118.4L206.5 118.1L227.7 118L249 117.8L270.2 117.7L291.4 117.6L312.6 117.6L333.8 117.5L355 117.5L376.3 117.5L397.5 117.4L418.7 117.4L439.9 117.4L461.1 117.4L482.3 117.3L503.6 117.3L524.8 117.3L546 117.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 144.6L79.2 144.6L100.4 144.6L121.7 144.6L142.9 144.6L164.1 144.6L185.3 144.6L206.5 144.6L227.7 144.6L249 144.6L270.2 144.6L291.4 144.6L312.6 144.6L333.8 144.6L355 144.6L376.3 144.6L397.5 144.6L418.7 144.6L439.9 144.6L461.1 144.6L482.3 144.6L503.6 144.6L524.8 144.6L546 144.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Critical coupling Kc</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">Half-width Δ(n)</text><line x1="362" x2="374" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/><text x="378" y="40" style="fill:var(--muted)">Density at zero g(0)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper's own width rule Δ = (n/2) sin(π/2n), from its Figure 4 caption, worked through the critical-coupling formula Kc = 2/(π g(0)). The density at zero comes out at 2/π = 0.63662 and the critical coupling at exactly 1 for every n, while the half-width itself climbs from 0.5 at n = 1 towards π/4 in the uniform limit.</figcaption></figure>
<!-- /fig:family -->

**The two end members, from the tool.** fibub's Kuramoto tool implements the Lorentzian and uniform cases directly, so both ends can be checked against the rule independently:

| Family member | Δ from the rule | Tool's g(0) | Tool's Kc | Closed form |
| --- | --- | --- | --- | --- |
| n = 1, Lorentzian | 0.5 | 0.6368225 | 0.9996817 | Kc = 2γ = 1 |
| n → ∞, uniform on ±Δ | π/4 = 0.7853982 | 0.6366198 | 1.0000000 | Kc = 4w/π = 1 |

The uniform case lands on 1 to ten decimal places, with the density at zero exactly 2/π. The Lorentzian (read at a cut-off of 2000 widths) is 0.03 % low for a reason worth knowing: the tool cuts the Lorentzian's long tails off at a chosen multiple of the width and renormalises, so g(0) is raised by 1/mass where mass = (2/π) arctan(cut-off). At the tool's **default cut-off of 20 widths** that is a 3.18 % effect — Kc comes out 0.9681955 rather than 1. Typing 200 into *Cut-off (× width)* gives 0.9968169 and 2000 gives 0.9996817. Anyone comparing a published Lorentzian threshold with this tool needs to raise that box first.

**The paper's Figure 1, in numbers it does not print.** At n = 1, Δ = 1 and no delay, Kc = 2γ = 2, so the paper's K = 1 is below the threshold and K = 4 above it. The exact Ott–Antonsen result for a Lorentzian, r = √(1 − 2γ/K), then gives r = **0** at K = 1 and r = **1/√2 = 0.7071068** at K = 4. The tool's self-consistency integral reproduces 0.707444 at a cut-off of 2000 widths, and `rLorentz` gives 1/√2 to the last digit.

<!-- fig:order -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="The long-time order parameter against the coupling for a Lorentzian of half-width 1. The exact curve starts at K = 2 and reaches 0.7071 at K = 4. The tool default cut-off of 20 widths lifts the curve slightly, and a 1000-oscillator simulation lands on the cut-off curve, not the exact one." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Order parameter against coupling, Lorentzian of half-width 1</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Order parameter against coupling, Lorentzian of half-width 1</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">0.6</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">0.8</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Coupling K</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Order parameter r</text><line x1="155.6" x2="155.6" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="159.6" y="62" text-anchor="start" style="fill:var(--muted)">Kc = 2γ = 2</text><path d="M106.8 262L116.6 262L126.3 262L136.1 262L145.8 262L155.6 262L165.4 198.1L175.1 175.5L184.9 160.2L194.6 148.7L204.4 139.6L214.2 132.2L223.9 126L233.7 120.7L243.4 116.1L253.2 112.1L263 108.6L272.7 105.4L282.5 102.6L292.2 100.1L302 97.8L311.8 95.7L321.5 93.8L331.3 92L341 90.4L350.8 88.9L360.6 87.5L370.3 86.2L380.1 85L389.8 83.9L399.6 82.8L409.4 81.8L419.1 80.9L428.9 80L438.6 79.2L448.4 78.4L458.2 77.7L467.9 76.9L477.7 76.3L487.4 75.7L497.2 75L507 74.4L516.7 73.9L526.5 73.4L536.2 72.9L546 72.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M106.8 262L116.6 262L126.3 262L136.1 262L145.8 262L155.6 222.9L165.4 186.2L175.1 165.8L184.9 151.4L194.6 140.4L204.4 131.6L214.2 124.4L223.9 118.3L233.7 113.2L243.4 108.7L253.2 104.7L263 101.2L272.7 98.1L282.5 95.4L292.2 92.9L302 90.6L311.8 88.5L321.5 86.6L331.3 84.9L341 83.3L350.8 81.8L360.6 80.4L370.3 79.1L380.1 77.9L389.8 76.8L399.6 75.8L409.4 74.8L419.1 73.9L428.9 73L438.6 72.2L448.4 71.4L458.2 70.6L467.9 69.9L477.7 69.2L487.4 68.6L497.2 68L507 67.4L516.7 66.9L526.5 66.4L536.2 65.9L546 65.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 3"/><circle cx="106.8" cy="253.5" r="4" style="fill:var(--ink);opacity:1"/><circle cx="155.6" cy="222.8" r="4" style="fill:var(--ink);opacity:1"/><circle cx="204.4" cy="131.6" r="4" style="fill:var(--ink);opacity:1"/><circle cx="253.2" cy="104.7" r="4" style="fill:var(--ink);opacity:1"/><circle cx="350.8" cy="81.8" r="4" style="fill:var(--ink);opacity:1"/><circle cx="448.4" cy="71.3" r="4" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Exact √(1 − 2γ/K)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 3"/><text x="222.4" y="40" style="fill:var(--muted)">Cut-off 20 × width</text><circle cx="367" cy="36" r="4" style="fill:var(--ink)"/><text x="378" y="40" style="fill:var(--muted)">N = 1000 run</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The order parameter against coupling for the paper's Figure 1 case (n = 1, half-width 1, no delay). Solid: the exact result √(1 − 2γ/K), which gives 0 at K = 1 and 0.70711 at K = 4. Dashed: the same self-consistency integral with fibub's default Lorentzian cut-off of 20 widths. Dots: a 1000-oscillator run, which follows the dashed curve, so the whole gap is the cut-off and not finite size.</figcaption></figure>
<!-- /fig:order -->

**A 1000-oscillator run says the cut-off, not finite size, is the whole gap.** Running the tool's own integrator at the paper's N = 1000, all-to-all, with frequencies placed at even probabilities:

| K | Simulation, N = 1000 | Self-consistency at cut-off 20 | Exact √(1 − 2γ/K) |
| --- | --- | --- | --- |
| 1 | 0.0400 | 0 | 0 |
| 2 | 0.1849 | 0.1842 | 0 |
| 3 | 0.6150 | 0.6150 | 0.5774 |
| 4 | 0.7418 | 0.7419 | 0.7071 |
| 6 | 0.8502 | 0.8500 | 0.8165 |
| 8 | 0.8993 | 0.8992 | 0.8660 |

Every row from K = 2 up agrees with the truncated-Lorentzian theory to 0.0002 and sits about 0.035 above the untruncated result. So the simulation is not noisy and the integrator is not wrong: clipping the tails at 20 widths genuinely moves the curve, by rather more than one might guess, and it also lifts the threshold from 2 to 1.9364 (which is why K = 2 already shows r = 0.18). The residual 0.04 at K = 1 is the finite-size floor, close to the 1/√N = 0.0316 expected from 1000 random phases.

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/kuramoto-frequency-family-critical-coupling-exactly-one.mjs` in fibub's public code. It calls `freqPdf`, `g0`, `kcTheory`, `rTheory`, `rLorentz`, `sampleFreqs`, `buildNetwork` and the `Kuramoto` integrator from `src/lib/sci/kuramoto-model.ts`, the maths behind the [[kuramoto-model]] tool. The family, its half-width rule, Kc = 2/(π g(0)), N = 1000 and the couplings K = 1 and 4 come from the paper. The normalisation constant cₙ, and therefore gₙ(0) and Kc as functions of n, are **our derivation** from the paper's printed density. The simulation uses a time step of 0.01, 40 time units of relaxation and 40 of averaging, with random starting phases — **our choices**, not the paper's, which it does not state.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs the per-tool checks. `tests/sci-tools/kuramoto-model.mjs` already pinned the tool to three published results: the parabolic density (3/2)(1 − 4ω²) must give Kc = 4/(3π), a rectangular spread must give Kc = 4/π per unit half-width with a jump to r = π/4 at the threshold, and a Lorentzian of half-width 1 must give Kc = 2 with r = √((K − 2)/K). Added with this article, in the same file:

- Kc for a Lorentzian of half-width γ must be 2γ, for a uniform spread of half-width w must be 4w/π, for a parabola 8w/(3π), and for a Gaussian of width σ must be 2σ√(2π)/π — each to one part in 10⁵ once the Lorentzian cut-off is taken far out.
- The whole rational family must give Kc = 1 under the paper's width rule, for n = 1, 2, 5, 10 and 1000, to one part in 10¹².
- `rLorentz(γ, 4γ)` must be exactly 1/√2, and the self-consistency integral `rTheory` must agree with `rLorentz` to 0.001 over a sweep of couplings when the tails are kept.
- The order parameter must be 0 below Kc and must rise monotonically above it.

## Check it yourself

On the [[kuramoto-model]] page:

1. Set *Oscillators N (2 to 2000)* to **1000**, *Natural frequencies* to **Lorentzian (width gamma)** and the width box to **1**.
2. Set *Cut-off (× width)* to **2000**, so the tails are not clipped. *Choose frequencies* **Evenly spaced (smooth)**, *Start from* **Random phases**.
3. Set *Coupling K* to **4**, with *Phase lag alpha* **0**, *Noise strength D* **0** and *Inertia m* **0**. Let *Order parameter r(t)* settle: it averages close to **0.707**.
4. Drop *Coupling K* to **1** and watch r fall to a jitter near **0.03**: below the threshold Kc = 2 there is no synchronisation, only finite-size noise.
5. Now put *Cut-off (× width)* back to **20** and return to K = 4. r rises to about **0.742**. That difference is the clipped tails, not the model.
6. For the flat end of the family, choose *Natural frequencies* **Uniform on [-w, w]** with width **0.7854** (= π/4) and run the sweep from *K from* **0.5** *to* **2**: synchronisation starts at K = 1.

## What researchers can use it for

- **Normalise a comparison across distribution shapes** before claiming a shape effect: match g(0), not the width, or the thresholds move for a trivial reason.
- **Read a critical coupling straight off a density**: Kc = 2/(π g(0)) needs one number, so any published histogram gives an immediate prediction.
- **Separate finite-size noise from a real transition** by comparing a run with the 1/√N floor rather than looking at the curve.
- **Price a numerical truncation** before blaming a model: here clipping Lorentzian tails at 20 widths moved the threshold by 3.2 % and the order parameter by 0.035.
- **Test a network effect honestly**, by running the same frequencies all-to-all first, which the tool's *Coupling network* menu makes a one-click comparison.

## The fine print

- We checked the **no-delay** limit of the paper's family. The paper's subject is the effect of a delay, which fibub's tool does not model; nothing here supports or contradicts its delay results.
- The width rule is printed in a figure caption that reaches us through MDPI's MathML rendering. We re-fetched the page with the opposite assumption (that no such formula is printed) and the page contradicted it, naming Figure 4a, so we are confident of the reading — but it is a caption, not a displayed equation.
- The MDPI page's own rights metadata says CC BY 3.0 while Crossref says CC BY 4.0. We take Crossref as authoritative, as fibub does for all MDPI articles.
- The tool's `rTheory` and `kcTheory` return NaN for bimodal and two-point spreads, which are not single-humped, so this method says nothing about those.
- Our simulation settings (time step, relaxation time, seed) are ours; the paper states none of them, so the table compares our run with our theory, both at the same cut-off.
