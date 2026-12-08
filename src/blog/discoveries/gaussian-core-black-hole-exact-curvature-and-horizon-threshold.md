---
title: "A regular black hole's curvature checked exactly, and the mass it needs for a horizon"
summary: "A 2026 Quantum Reports paper gives a single-scale regular black hole and its central curvature. fibub's tensor calculator confirms both values exactly and supplies the horizon threshold the paper leaves open."
tools: [tensor-calculator, schwarzschild-orbits, black-hole-imager, kerr-orbits]
updated: 2026-12-08
sources:
  - "Albanese, L. (2026), A Single-Scale Regular Black-Hole Background for Black-Hole Quantum Information, Quantum Reports 8(2): 53, doi:10.3390/quantum8020053. Licence CC BY 4.0 (taken from the Crossref record, checked 2026-12-08; the MDPI page prints no licence sentence of its own). No retraction or correction in Crossref. Values and expressions used here, all from the paper's own text: the line element ds^2 with lapse f(r) = 1 - 2 G m(r)/r and mass function m(r) = M (1 - exp(-(r/r_c)^3)); the density rho(r) = 3M/(4 pi r_c^3) exp(-(r/r_c)^3); the dimensionless groups alpha = 2 G M / r_c and x = r / r_c; the horizon condition x = alpha (1 - exp(-x^3)) with two roots, one degenerate root or none depending on alpha; Lambda_eff = 6 G M / r_c^3; R(0) = 4 Lambda_eff = 24 G M / r_c^3; K(0) = (8/3) Lambda_eff^2 = 96 G^2 M^2 / r_c^6; the statement that the pressures are isotropic at the centre and that the strong energy condition is violated there; T_H = |f'(r_h)|/(4 pi)."
  - "Conventions: Misner, Thorne and Wheeler (1973), Gravitation, as used by src/lib/sci/tensor-calculator.ts (R^a_bcd, R_bd = R^a_bad, G_ab = R_ab - R g_ab / 2). Signature (-,+,+,+); the paper writes (+,...) but the curvature scalars do not depend on that choice."
paper:
  title: "A Single-Scale Regular Black-Hole Background for Black-Hole Quantum Information"
  authors: "Albanese L"
  journal: "Quantum Reports"
  year: 2026
  doi: "10.3390/quantum8020053"
  url: "https://www.mdpi.com/2624-960X/8/2/53"
  licence: "CC BY 4.0"
  reviewed: true
---

In general relativity a Schwarzschild black hole has a genuine singularity at its centre: the curvature grows without limit. A **regular** black hole replaces that centre with a smooth core of finite curvature, usually by making the enclosed mass fall to zero fast enough as the radius shrinks. A 2026 paper in *Quantum Reports* proposes one with a single length scale r_c and a Gaussian-like core, and quotes two numbers for the curvature at the centre. This article types that metric into fibub's [[tensor-calculator]], which does exact symbolic differential geometry in the browser, and checks both numbers — then works out the thing the paper states only qualitatively: **how massive the object has to be to have a horizon at all**. For orbits around such a metric see [[schwarzschild-orbits]], and for the shadow it would cast [[black-hole-imager]].

## The paper in brief

The metric is spherically symmetric, with the usual form

> ds² = −f(r) dt² + dr²/f(r) + r² dΩ²,  f(r) = 1 − 2 G m(r)/r,

and a mass function that switches off inside r_c:

> m(r) = M [1 − exp(−(r/r_c)³)].

Far away m → M and the metric is Schwarzschild. Near the centre m ≈ M (r/r_c)³, so f ≈ 1 − (2GM/r_c³) r², which is **de Sitter**: a constant-curvature core instead of a singularity. The paper writes that core curvature as an effective cosmological constant Λ_eff = 6GM/r_c³ and states

> R(0) = 4 Λ_eff = **24 G M / r_c³**,  K(0) = (8/3) Λ_eff² = **96 G² M² / r_c⁶**,

the second being the Kretschmann scalar, the full contraction R_abcd R^abcd, which is the standard test of whether a geometry is really regular (the Ricci scalar can vanish while the geometry is singular). The paper also gives the matter content as a density ρ(r) = 3M/(4π r_c³) exp(−(r/r_c)³), notes the pressures are isotropic at the centre and the strong energy condition is violated there, and says the horizon condition x = α(1 − e^{−x³}), with x = r/r_c and α = 2GM/r_c, has **two roots, one degenerate root, or none** depending on α — without giving the value of α where that changes. Everything in the paper is symbolic; there are no numeric tables.

## Checked with the tools

What follows is **exact symbolic computation**, not a fit or a simulation. We typed the paper's own lapse into the [[tensor-calculator]] with G = 1 and `b` standing for r_c, and the tool returned closed forms for every curvature object, each of which it also verifies against finite differences of the metric (its self-check reported a worst error of 4.4 × 10⁻⁹).

**1. The exact Ricci scalar — which the paper never prints.** The tool gives

> R = −6 M e^(−r³/r_c³) (3 r³ − 4 r_c³) / r_c⁶.

Put r = 0 and that is **24 M / r_c³**, the paper's value, exactly. Two things the paper does not say fall straight out. First, R **changes sign** at 3r³ = 4r_c³, that is at

> r = (4/3)^(1/3) r_c = **1.1006 r_c**,

so the core is de Sitter-like only inside that radius. Second, R falls off with a factor e^(−(r/r_c)³), which is the fastest-dying correction you can write: by r = 3 r_c the metric is Schwarzschild to one part in 10¹¹.

**2. The exact Kretschmann scalar, and its limit.** The tool returns K as a ratio of polynomials in r and e^(−r³/r_c³) over r_c¹² r⁶. Taken naively at r = 0 it is 0/0, which is why the paper quotes the de Sitter limit instead. Grouping the numerator as

> 4(e−1)² + 8u e(e−1) + 12u² e(2e−1) + 27u⁴ e²  with u = r³/r_c³, e = e^(−u),

the leading term is 8u², which cancels the r⁶ exactly and leaves **96 M²/r_c⁶** — the paper's value, exactly. Evaluating the tool's own expression at r = 0.01 r_c gives 95.9959, confirming the limit numerically as well as algebraically. One warning for anyone repeating this: the expression is written with e^(−u) rather than with expm1, so **evaluating it numerically below about 0.005 r_c loses the limit to cancellation** — it returns 9.7 × 10⁶ at r = 3 × 10⁻⁴ r_c and −96 at 10⁻³ r_c. The symbolic answer is exact; it is the floating-point substitution that fails, and the cure is to take the limit algebraically, as above, or to stay above a hundredth of the core radius. Figure 1 shows both scalars across the core: **K is largest exactly at r = 0** and falls monotonically, so the paper's regularity claim is being tested at the worst point, which is the honest place to test it.

<!-- fig:curv -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Both curvature scalars are largest at the centre and fall smoothly outwards; the Ricci scalar crosses zero at 1.1006 radii while the Kretschmann scalar stays positive." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Curvature of the Gaussian core, as a share of its central value</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Curvature of the Gaussian core, as a share of its central value</text><line x1="58" x2="546" y1="249.4" y2="249.4" style="stroke:var(--line)"/><text x="52" y="253.4" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202.4" y2="202.4" style="stroke:var(--line)"/><text x="52" y="206.4" text-anchor="end" style="fill:var(--muted)">0.25</text><line x1="58" x2="546" y1="155.4" y2="155.4" style="stroke:var(--line)"/><text x="52" y="159.4" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="108.3" y2="108.3" style="stroke:var(--line)"/><text x="52" y="112.3" text-anchor="end" style="fill:var(--muted)">0.75</text><line x1="58" x2="546" y1="61.3" y2="61.3" style="stroke:var(--line)"/><text x="52" y="65.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="132.4" x2="132.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="132.4" y="289" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="215.2" x2="215.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="215.2" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="297.9" x2="297.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="297.9" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="380.6" x2="380.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="380.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="463.3" x2="463.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="463.3" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Radius r / r_c</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">R / R(0)  and  K / K(0)</text><line x1="58" x2="546" y1="249.4" y2="249.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="231.8" x2="231.8" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="235.8" y="62" text-anchor="start" style="fill:var(--muted)">R = 0 at (4/3)^(1/3)</text><path d="M58 61.3L66.3 61.6L74.5 62.4L82.8 63.9L91.1 66.4L99.4 70L107.6 75L115.9 81.4L124.2 89.4L132.4 99L140.7 110L149 122.4L157.3 135.9L165.5 150.3L173.8 165.1L182.1 180L190.3 194.5L198.6 208.3L206.9 220.9L215.2 232.1L223.4 241.6L231.7 249.3L240 255.2L248.2 259.3L256.5 261.8L264.8 263L273.1 263L281.3 262.2L289.6 260.9L297.9 259.3L306.1 257.6L314.4 255.9L322.7 254.4L330.9 253.1L339.2 252.1L347.5 251.3L355.8 250.7L364 250.3L372.3 249.9L380.6 249.7L388.8 249.6L397.1 249.5L405.4 249.5L413.7 249.5L421.9 249.4L430.2 249.4L438.5 249.4L446.7 249.4L455 249.4L463.3 249.4L471.6 249.4L479.8 249.4L488.1 249.4L496.4 249.4L504.6 249.4L512.9 249.4L521.2 249.4L529.5 249.4L537.7 249.4L546 249.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 61.4L66.3 61.9L74.5 63.5L82.8 66.5L91.1 71.2L99.4 78L107.6 87L115.9 97.9L124.2 110.5L132.4 124.1L140.7 138L149 151.4L157.3 163.4L165.5 173.5L173.8 181.2L182.1 186.7L190.3 190.3L198.6 192.7L206.9 194.7L215.2 197.1L223.4 200.4L231.7 204.8L240 210.3L248.2 216.5L256.5 222.9L264.8 229L273.1 234.4L281.3 238.6L289.6 241.9L297.9 244.1L306.1 245.5L314.4 246.3L322.7 246.8L330.9 247.1L339.2 247.3L347.5 247.4L355.8 247.6L364 247.7L372.3 247.9L380.6 248.1L388.8 248.2L397.1 248.4L405.4 248.5L413.7 248.6L421.9 248.7L430.2 248.8L438.5 248.9L446.7 248.9L455 249L463.3 249L471.6 249.1L479.8 249.1L488.1 249.2L496.4 249.2L504.6 249.2L512.9 249.2L521.2 249.3L529.5 249.3L537.7 249.3L546 249.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ricci scalar R / 24</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="236.8" y="40" style="fill:var(--muted)">Kretschmann K / 96</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The two curvature scalars of the metric, from the tool's own exact expressions evaluated at 60 radii, divided by their central values R(0) = 24 GM/r_c³ and K(0) = 96 G²M²/r_c⁶. K is largest exactly at the centre, so the paper's regularity claim is tested at the worst point. R changes sign at r = (4/3)^(1/3) r_c = 1.1006 r_c: the core is de Sitter-like inside that radius and anti-de Sitter-like outside it.</figcaption></figure>
<!-- /fig:curv -->

**3. The matter content, and one sign.** The Einstein tensor comes back as

> G_tt = 6 M e^(−u) (r − 2M + 2M e^(−u)) / (r_c³ r),  G_rr = −6 M r e^(−u) / (r_c³ (r − 2M + 2M e^(−u))),  G_θθ = 3 M r² e^(−u) (3r³ − 2r_c³)/r_c⁶.

Raising one index (the lapse cancels in both cases), the tool's result is

> 8π ρ = 6 M e^(−u)/r_c³,  p_r = **−ρ** exactly,  p_t = −ρ (1 − (3/2) u).

The density is the paper's ρ(r) = 3M/(4π r_c³) e^(−(r/r_c)³), to the factor. The radial pressure is **minus** the density — the "vacuum-like" equation of state that every metric of this form has — and the tangential pressure is the paper's expression with the same overall sign. As the paper's own energy-condition sentence requires p_r = −ρ, we read the version we extracted without the minus sign as a typesetting loss rather than a physics error; the exact Einstein tensor settles which sign it has to be. A free check that needs no assumptions: in four dimensions R = −8π(−ρ + p_r + 2p_t), and feeding the three expressions above into that gives back 24 e^(−u) − 18 u e^(−u), which is the tool's R to the last term. The trace closes.

The paper says the strong energy condition fails at the centre. The exact result says where it stops failing: ρ + p_r + 2p_t = 2p_t = −2ρ(1 − (3/2)u), which is negative for u < 2/3, that is for

> r < (2/3)^(1/3) r_c = **0.8736 r_c**.

**4. The horizon threshold the paper leaves open — in closed form.** The paper's own condition is x = α(1 − e^(−x³)). A degenerate root needs the derivative to match too, 1 = 3α x² e^(−x³). Dividing one by the other eliminates α and leaves, with u = x³,

> **e^u = 1 + 3u**,

a one-line transcendental equation whose positive root is u_c = **1.9038137**. So the horizons merge at

> r_h = u_c^(1/3) r_c = **1.23939 r_c**,  α_c = x_c (1 + 3u_c)/(3u_c) = **1.4563918**,

that is a mass **M_c = 0.7281959 r_c / G**. Below that mass the metric has no horizon at all; above it there are two, and Figure 2 shows both branches. The outer one joins the Schwarzschild radius 2GM almost immediately: at α = 2.5 the two agree to one part in 10⁷.

<!-- fig:horizons -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Two horizons exist above alpha equal to 1.4564 and merge at 1.2394 core radii; below that mass there is no horizon at all. The outer horizon joins the Schwarzschild line by alpha equal to 2.5." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Horizons against mass: nothing below α = 1.4564</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Horizons against mass: nothing below α = 1.4564</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.1" y2="219.1" style="stroke:var(--line)"/><text x="52" y="223.1" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="166.3" y2="166.3" style="stroke:var(--line)"/><text x="52" y="170.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="60.6" y2="60.6" style="stroke:var(--line)"/><text x="52" y="64.6" text-anchor="end" style="fill:var(--muted)">4</text><line x1="76.8" x2="76.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="76.8" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="170.6" x2="170.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="170.6" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="264.5" x2="264.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="264.5" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="358.3" x2="358.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="358.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="452.2" x2="452.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="452.2" y="289" text-anchor="middle" style="fill:var(--muted)">3.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">α = 2 G M / r_c</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Horizon radius r / r_c</text><line x1="68.6" x2="68.6" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="72.6" y="62" text-anchor="start" style="fill:var(--muted)">α = 1.4564</text><path d="M73 200.1L80.5 195.6L88 192.2L95.5 189.3L103 186.6L110.6 184.1L118.1 181.7L125.6 179.4L133.1 177.2L140.6 174.9L148.1 172.8L155.6 170.6L163.1 168.5L170.6 166.3L178.1 164.2L185.6 162.1L193.1 160L200.6 157.8L208.2 155.7L215.7 153.6L223.2 151.5L230.7 149.4L238.2 147.3L245.7 145.1L253.2 143L260.7 140.9L268.2 138.8L275.7 136.7L283.2 134.6L290.7 132.5L298.2 130.3L305.8 128.2L313.3 126.1L320.8 124L328.3 121.9L335.8 119.8L343.3 117.7L350.8 115.5L358.3 113.4L365.8 111.3L373.3 109.2L380.8 107.1L388.3 105L395.8 102.9L403.4 100.7L410.9 98.6L418.4 96.5L425.9 241.8L433.4 242L440.9 242.2L448.4 242.4L455.9 242.6L463.4 242.8L470.9 243L478.4 243.2L485.9 243.3L493.4 243.5L501 73.3L508.5 71.1L516 244L523.5 244.2L531 244.3L538.5 244.5L546 244.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M73 212.3L80.5 215.8L88 218.1L95.5 219.9L103 221.4L110.6 222.8L118.1 223.9L125.6 225L133.1 225.9L140.6 226.8L148.1 227.6L155.6 228.4L163.1 229.1L170.6 229.8L178.1 230.4L185.6 231L193.1 231.6L200.6 232.1L208.2 232.6L215.7 233.1L223.2 233.6L230.7 234L238.2 234.5L245.7 234.9L253.2 235.3L260.7 235.7L268.2 236.1L275.7 236.4L283.2 236.8L290.7 237.1L298.2 237.4L305.8 237.7L313.3 238.1L320.8 238.4L328.3 238.6L335.8 238.9L343.3 239.2L350.8 239.5L358.3 239.7L365.8 240L373.3 240.2L380.8 240.5L388.3 240.7L395.8 240.9L403.4 241.2L410.9 241.4L418.4 241.6L501 243.7L508.5 243.9" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 198L65.5 195.9L73 193.8L80.5 191.7L88 189.5L95.5 187.4L103 185.3L110.6 183.2L118.1 181.1L125.6 179L133.1 176.9L140.6 174.7L148.1 172.6L155.6 170.5L163.1 168.4L170.6 166.3L178.1 164.2L185.6 162.1L193.1 159.9L200.6 157.8L208.2 155.7L215.7 153.6L223.2 151.5L230.7 149.4L238.2 147.3L245.7 145.1L253.2 143L260.7 140.9L268.2 138.8L275.7 136.7L283.2 134.6L290.7 132.5L298.2 130.3L305.8 128.2L313.3 126.1L320.8 124L328.3 121.9L335.8 119.8L343.3 117.7L350.8 115.5L358.3 113.4L365.8 111.3L373.3 109.2L380.8 107.1L388.3 105L395.8 102.9L403.4 100.7L410.9 98.6L418.4 96.5L425.9 94.4L433.4 92.3L440.9 90.2L448.4 88.1L455.9 85.9L463.4 83.8L470.9 81.7L478.4 79.6L485.9 77.5L493.4 75.4L501 73.3L508.5 71.1L516 69L523.5 66.9L531 64.8L538.5 62.7L546 60.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">outer horizon</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">inner horizon</text><line x1="297.2" x2="309.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="313.2" y="40" style="fill:var(--muted)">Schwarzschild 2GM</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The metric has two horizons, one, or none, depending on the single dimensionless mass α = 2GM/r_c. They merge at α = 1.4564, where r = 1.2394 r_c; below that there is no horizon. By α = 2.5 the outer horizon has already joined the Schwarzschild value to one part in ten million, because the whole deviation carries a factor exp(−(r/r_c)³).</figcaption></figure>
<!-- /fig:horizons -->

**5. Units and scaling, stated plainly.** The metric has one free length, r_c, and one mass, so only the ratio α = 2GM/r_c matters: there is no second dimensionless group to tune. The tool works in whatever units you give it — we set G = 1 and typed `M` and `b` as symbols, so R comes out as GM/r_c³ **(1/length²)** and K as G²M²/r_c⁶ **(1/length⁴)**. If you want numbers for a real object, remember GM/c² is a length: for one solar mass it is 1.4766 km, so a core scale equal to that gives R(0) = 24/r_c² with r_c in kilometres — and the horizon threshold α_c = 1.4564 says the core radius can be at most 2/1.4564 = 1.3732 GM/c², that is **0.6866 of the Schwarzschild radius**, before the horizon disappears.

## How we made the graphs

Both charts and every expression above come from `scripts/blog-figures/gaussian-core-black-hole-exact-curvature-and-horizon-threshold.mjs` in fibub's public code. It calls `computeTensors` from `src/lib/sci/tensor-calculator.ts`, the maths behind the [[tensor-calculator]] tool, once for the symbolic results and then once per plotted radius with the tool's own point-evaluation path, so Figure 1 is the tool's exact expressions evaluated at 60 radii rather than a formula we retyped.

The only input is the paper's lapse f(r), typed as `1-2*M/r*(1-exp(-r^3/b^3))`. The plots use M = r_c = 1 and G = 1, which is a **choice of units**, not an assumption: every curve scales as stated in point 5. The horizon curves in Figure 2 are roots of the paper's own lapse, found by bisection, and the extremal point is the root of e^u = 1 + 3u.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/tensor-calculator.mjs` on every change to fibub, and the tool checks itself numerically on every run:

- Schwarzschild must give a vanishing Ricci tensor and the textbook Kretschmann scalar 48M²/r⁶; the 2-sphere must give R = 2/a² and the de Sitter static patch R = 12/L².
- Twelve metrics, including ones with sqrt, ln, atan and sinh, are pinned component by component against SymPy to better than 10⁻⁹.
- **New with this article**: the Gaussian-core lapse must return R = 24 GM/r_c³ and K = 96 G²M²/r_c⁶ in the limit r → 0, pinned to those closed forms (not to a printed decimal), together with the sign change of R at (4/3)^(1/3) r_c, the exact relation p_r = −ρ, and the extremal root e^u = 1 + 3u.

## Check it yourself

On the [[tensor-calculator]] tool page, in the *Your metric* card:

1. Leave the *Example* select on anything, then set *Coordinates (2 to 4, separated by commas)* to **t, r, θ, φ** and the kind to **Diagonal: one entry per coordinate**.
2. In *Diagonal entries g_tt, g_rr, ..., separated by commas* paste, in one line:
   `-(1-2*M/r*(1-exp(-r^3/b^3))), 1/(1-2*M/r*(1-exp(-r^3/b^3))), r^2, r^2 sin(θ)^2`
3. Press **Work it out**. Under *Ricci tensor, Ricci scalar and Einstein tensor* the scalar reads **−6M e^(−r³/b³)(3r³ − 4b³)/b⁶**. Set r = 0 in your head: 24M/b³.
4. Under *Kretschmann scalar*, K is a long ratio over b¹² r⁶. The r⁶ in the denominator is why the centre needs a limit rather than a substitution.
5. The Einstein tensor row G_rr is **−6 M r e^(−r³/b³) / (b³ (r + 2M e^(−r³/b³) − 2M))**. Its denominator is r f(r), so dividing by g_rr = 1/f gives exactly minus the G_tt value divided by f: that is p_r = −ρ.
6. For a sanity check, change the *Example* select to **Schwarzschild (black hole)** and press *Work it out* again: the Ricci scalar is 0 and K is 48M²/r⁶. Then try **de Sitter static patch**: R = 12/L², and 4Λ with Λ = 3/L² is the same thing — the identity behind the paper's R(0) = 4Λ_eff.

## What researchers can use it for

- **Check a published curvature invariant before building on it.** Typing the lapse takes a minute and the tool's answer is exact, with its own numerical self-check.
- **Find the limits a paper quotes but does not derive**: a Kretschmann scalar at r = 0 is usually 0/0, and the grouping that resolves it is worth printing.
- **Recover a missing threshold.** An "it has two roots, one, or none" statement almost always hides a solvable extremal condition; dividing the root equation by its derivative eliminates the mass and leaves one transcendental equation.
- **Settle a sign.** Raising an index on the Einstein tensor decides between p_r = ρ and p_r = −ρ with no appeal to the text.
- **Teach regular black holes**: Figure 1 and Figure 2 together show the two things that make a core "regular" — bounded curvature, and a mass below which no horizon forms.

## The fine print

- This is **exact symbolic geometry on the paper's own metric**. We fitted nothing, simulated nothing, and used no observational data.
- We used the signature (−,+,+,+) and the Misner-Thorne-Wheeler conventions of the tool. The paper writes a (+,...) line element; R and K do not depend on that, and the matter interpretation we quote follows the standard G_ab = 8π T_ab with those conventions.
- We cannot see the paper's own typesetting. Our reading of its radial pressure came through text extraction, so point 3 states what the exact Einstein tensor requires and treats the printed sign as probably lost in extraction, not as an error by the author.
- The quantum-information argument that is the paper's main purpose — a single-scale background for black-hole information questions — is not something a classical geometry tool can test. What we have checked is the background itself.
- The Kretschmann scalar is 0/0 at the origin, and its printed form cannot be evaluated in floating point very close to r = 0 (see point 2). Every K value plotted in Figure 1 is at r ≥ 0.05 r_c, well inside the safe range.
- Nothing here says this metric describes a real object. Regular black holes of this kind are models for what quantum gravity might do to the centre, and the Gaussian core is one choice among many.
