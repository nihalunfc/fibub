---
title: "A xenon-135 transient's 1-hour RK4 step rules out its own printed flux"
summary: "A 2018 paper solves the iodine-xenon equations with RK4 at one-hour steps and reports an error under 0.0003 per cent. fibub's ODE solver reproduces that error, and shows the step size caps the neutron flux a million-fold below the paper's table."
tools: [ode-solver, numerical-methods, decay-chain]
updated: 2026-11-30
sources:
  - "Ding, Z. (2018), Solving Bateman Equation for Xenon Transient Analysis Using Numerical Methods, MATEC Web of Conferences 186: 01004, doi:10.1051/matecconf/201818601004. Licence CC BY 4.0, from the PDF's own line (\"This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0\"), checked on matec-conferences.org, 2026-11-30. Values used here: Table 1 (iodine-135 fission yield 0.061, xenon-135 fission yield 0.003, iodine-135 decay constant 2.874e-5 per second, xenon-135 decay constant 2.027e-5 per second, xenon-135 microscopic absorption cross-section 2.75e-18 square centimetres, neutrons per fission 2.3, thermal flux 4.42e20 per square centimetre per second, macroscopic cross-section 0.008 per centimetre); the 70 steps of 3600 seconds; the methods (fourth-order Runge-Kutta and a matrix exponential); and the reported results (peak poisoning about 11 hours after shutdown, almost 5e5 pcm at full power, RK4 error within 0.0003 per cent, matrix-exponential error within 1.5e-13 per cent)."
  - "The iodine-xenon (Bateman) equations and the RK4 stability limit |lambda|h < 2.7853 are standard: Lamarsh and Baratta, Introduction to Nuclear Engineering, and Hairer, Norsett and Wanner, Solving Ordinary Differential Equations I."
paper:
  title: "Solving Bateman Equation for Xenon Transient Analysis Using Numerical Methods"
  authors: "Ding Z"
  journal: "MATEC Web of Conferences"
  year: 2018
  doi: "10.1051/matecconf/201818601004"
  url: "https://doi.org/10.1051/matecconf/201818601004"
  licence: "CC BY 4.0"
  reviewed: true
---

When a reactor shuts down, xenon-135 keeps being made for hours by the decay of iodine-135 while nothing is left to burn it away, so the core gets harder to restart before it gets easier. Working out how much harder, and when, means solving two coupled differential equations. A 2018 conference paper does that with fourth-order Runge-Kutta at one-hour steps and reports an error under 0.0003 per cent. This article checks that claim with the [[ode-solver]], and finds something the paper does not mention: the step size it chose is only stable for a neutron flux a million times smaller than the one in its own parameter table. For root finding and quadrature by hand see [[numerical-methods]], and for the decay chains themselves, [[decay-chain]].

## The paper in brief

The system is two equations. Iodine-135 is made by fission and decays; xenon-135 is made directly by fission and by that iodine decay, and is lost both by its own decay and by swallowing neutrons:

- **dI/dt = γ_I Σ φ − λ_I I**
- **dX/dt = γ_X Σ φ + λ_I I − λ_X X − σ_X φ X**

Here γ are fission yields, Σ is a macroscopic cross-section, φ the thermal neutron flux, λ the decay constants and σ_X the xenon absorption cross-section. The paper's Table 1 gives all of them: γ_I = 0.061, γ_X = 0.003, λ_I = 2.874 × 10⁻⁵ s⁻¹, λ_X = 2.027 × 10⁻⁵ s⁻¹, σ_X = 2.75 × 10⁻¹⁸ cm², Σ = 0.008 cm⁻¹ and φ = 4.42 × 10²⁰ cm⁻² s⁻¹.

It starts from equilibrium at power, runs **70 steps of 3600 s** (70 hours), and compares classic **RK4** against a **matrix exponential** computed with a Padé approximant. Its reported results: the poisoning peaks **about 11 hours** after shutdown at **almost 5 × 10⁵ pcm** at full power; RK4's error stays within **0.0003 %** and the matrix exponential's within 1.5 × 10⁻¹³ %; RK4 takes about 0.09 ms per run against 5 ms.

These equations are linear, so they have an exact solution, which is what makes the paper checkable to the last digit.

## Checked with the tools

Typed into the [[ode-solver]] the system is two lines:

```
I' = a - lI*I
X' = b + lI*I - lX*X - c*X
```

with `a = γ_I Σ φ`, `b = γ_X Σ φ` and `c = σ_X φ` as parameters. One practical note first: atom densities in a reactor are around 10¹⁴ per cm³, and the solver stops any solution that passes 10¹² (a guard against runaway systems). So we work in units of **10¹⁵ atoms per cm³**, which is what reactor codes do anyway, and every number below is converted back.

### The accuracy claim holds — for the decay half of the run

With the reactor shut off, the two equations have the closed solution

**I(t) = I₀e^(−λ_I t)**, **X(t) = X₀e^(−λ_X t) + λ_I I₀/(λ_I − λ_X) · (e^(−λ_X t) − e^(−λ_I t))**,

so we can measure RK4's error exactly rather than against another numerical run.

| Step size | Worst relative error over 70 hours |
| --- | --- |
| 3600 s (the paper's) | 7.540 × 10⁻⁴ % |
| 1800 s | 4.513 × 10⁻⁵ % |
| 900 s | 2.760 × 10⁻⁶ % |
| 450 s | 1.707 × 10⁻⁷ % |
| 225 s | 1.061 × 10⁻⁸ % |

Each halving divides the error by about 16.7, 16.4, 16.2 and 16.1 — converging on 2⁴ = 16, which is RK4's fourth order appearing in front of our eyes. The paper's "within 0.0003 %" is the right size: we get 0.00075 %, about two and a half times larger, which is exactly the sort of gap you would expect from a different error definition (last point against worst point, or one variable against both). So that claim stands, and the tool's adaptive **RK45** confirms the exact solution independently: 197 steps, none rejected, agreeing with the closed form to 2 × 10⁻¹².

### But at the printed flux, one-hour steps are impossible

The xenon equation's loss term is λ_X + σ_X φ. At the paper's flux that is

**σ_X φ = 2.75 × 10⁻¹⁸ × 4.42 × 10²⁰ = 1215.5 s⁻¹**,

so xenon has a time constant of 0.8 milliseconds. Classic RK4 is stable on y′ = −λy only while |λ|h < 2.7853. At the printed flux that means **h < 2.3 milliseconds**; the paper used 3600 seconds, which is 1.6 million times too long (|λ|h = 4.4 × 10⁶). The tool does not argue the point, it simply stops: starting the operating phase from zero with 70 steps of 3600 s, the solution blows up on the first step. Turning the question round, **the largest flux at which a 3600-second RK4 step is stable is 2.74 × 10¹⁴ cm⁻² s⁻¹** — and the tool completes the run at exactly that value:

| Flux (cm⁻² s⁻¹) | λh | RK4 at h = 3600 s |
| --- | --- | --- |
| 4.42 × 10²⁰ (printed) | 4.4 × 10⁶ | blows up on step 1 |
| 4.42 × 10¹⁵ | 43.8 | blows up |
| 4.42 × 10¹⁴ | 4.45 | blows up |
| 2.74 × 10¹⁴ | 2.785 | completes, at the stability edge |
| 4.42 × 10¹³ | 0.511 | completes, 0.09 % below equilibrium at 70 h |

The paper also writes the flux as "4.42 × 10²⁰ /s·m²" in its text while Table 1 has cm⁻². Reading it as per square metre would make it 4.42 × 10¹⁶ cm⁻² s⁻¹ — better by four orders, but still 160 times above what the step size allows. **Neither reading of the units works.**

### Three of the paper's own results pin the flux, and they do not agree

The reported peak time is the first lever. The time from shutdown to the xenon peak depends on the flux, because the flux sets how much iodine is banked up relative to the xenon already present. At a low flux the peak comes early and is barely a peak at all; as the flux rises it moves out towards a ceiling of

**ln(λ_I/λ_X)/(λ_I − λ_X) = 11.45 hours**,

which is flux-free: it is where λ_I I = λ_X X once the starting xenon is negligible. Figure 1 shows three cases, Figure 2 the whole curve.

<!-- fig:decay -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Xenon-135 after a shutdown, divided by its level while the reactor was running, for three thermal fluxes in neutrons per square centimetre per second. The dashed lines mark the peak. The higher the flux the later and the larger the peak." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Xenon-135 after shutdown, as a multiple of its operating level</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Xenon-135 after shutdown, as a multiple of its operating level</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="186.6" y2="186.6" style="stroke:var(--line)"/><text x="52" y="190.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Hours since shutdown</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Xenon ÷ xenon while running</text><line x1="82.5" x2="82.5" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="86.5" y="62" text-anchor="start" style="fill:var(--muted)">3.51 h</text><line x1="123.9" x2="123.9" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="127.9" y="77" text-anchor="start" style="fill:var(--muted)">9.46 h</text><line x1="135.2" x2="135.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="139.2" y="92" text-anchor="start" style="fill:var(--muted)">11.08 h</text><path d="M58 254.9L61.5 254.6L65 254.4L68.5 254.2L71.9 254.1L75.4 254L78.9 253.9L82.4 253.9L85.9 253.9L89.4 253.9L92.9 254L96.3 254.1L99.8 254.3L103.3 254.4L106.8 254.6L110.3 254.8L113.8 255L117.3 255.2L120.7 255.4L124.2 255.6L127.7 255.9L131.2 256.1L134.7 256.4L138.2 256.7L141.7 256.9L145.1 257.2L148.6 257.5L152.1 257.8L155.6 258.1L159.1 258.3L162.6 258.6L166.1 258.9L169.5 259.2L173 259.5L176.5 259.8L180 260.1L183.5 260.3L187 260.6L190.5 260.9L193.9 261.2L197.4 261.4L200.9 261.7L204.4 261.9L207.9 262.2L211.4 262.5L214.9 262.7L218.3 262.9L221.8 263.2L225.3 263.4L228.8 263.7L232.3 263.9L235.8 264.1L239.3 264.3L242.7 264.5L246.2 264.7L249.7 264.9L253.2 265.1L256.7 265.3L260.2 265.5L263.7 265.7L267.1 265.9L270.6 266.1L274.1 266.3L277.6 266.4L281.1 266.6L284.6 266.7L288.1 266.9L291.5 267.1L295 267.2L298.5 267.4L302 267.5L305.5 267.6L309 267.8L312.5 267.9L315.9 268L319.4 268.1L322.9 268.3L326.4 268.4L329.9 268.5L333.4 268.6L336.9 268.7L340.3 268.8L343.8 268.9L347.3 269L350.8 269.1L354.3 269.2L357.8 269.3L361.3 269.4L364.7 269.5L368.2 269.5L371.7 269.6L375.2 269.7L378.7 269.8L382.2 269.8L385.7 269.9L389.1 270L392.6 270L396.1 270.1L399.6 270.2L403.1 270.2L406.6 270.3L410.1 270.3L413.5 270.4L417 270.5L420.5 270.5L424 270.6L427.5 270.6L431 270.6L434.5 270.7L437.9 270.7L441.4 270.8L444.9 270.8L448.4 270.9L451.9 270.9L455.4 270.9L458.9 271L462.3 271L465.8 271L469.3 271.1L472.8 271.1L476.3 271.1L479.8 271.2L483.3 271.2L486.7 271.2L490.2 271.2L493.7 271.3L497.2 271.3L500.7 271.3L504.2 271.3L507.7 271.4L511.1 271.4L514.6 271.4L518.1 271.4L521.6 271.4L525.1 271.5L528.6 271.5L532.1 271.5L535.5 271.5L539 271.5L542.5 271.5L546 271.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 254.9L61.5 251.6L65 248.5L68.5 245.8L71.9 243.3L75.4 241.1L78.9 239.1L82.4 237.4L85.9 235.9L89.4 234.5L92.9 233.4L96.3 232.4L99.8 231.6L103.3 230.9L106.8 230.3L110.3 229.9L113.8 229.6L117.3 229.4L120.7 229.2L124.2 229.2L127.7 229.2L131.2 229.4L134.7 229.5L138.2 229.8L141.7 230.1L145.1 230.4L148.6 230.8L152.1 231.3L155.6 231.8L159.1 232.3L162.6 232.8L166.1 233.4L169.5 234L173 234.6L176.5 235.2L180 235.8L183.5 236.5L187 237.1L190.5 237.8L193.9 238.4L197.4 239.1L200.9 239.8L204.4 240.5L207.9 241.1L211.4 241.8L214.9 242.5L218.3 243.2L221.8 243.8L225.3 244.5L228.8 245.1L232.3 245.8L235.8 246.4L239.3 247.1L242.7 247.7L246.2 248.3L249.7 248.9L253.2 249.5L256.7 250.1L260.2 250.7L263.7 251.2L267.1 251.8L270.6 252.3L274.1 252.9L277.6 253.4L281.1 253.9L284.6 254.4L288.1 254.9L291.5 255.4L295 255.9L298.5 256.3L302 256.8L305.5 257.2L309 257.6L312.5 258.1L315.9 258.5L319.4 258.9L322.9 259.3L326.4 259.6L329.9 260L333.4 260.4L336.9 260.7L340.3 261.1L343.8 261.4L347.3 261.7L350.8 262L354.3 262.3L357.8 262.6L361.3 262.9L364.7 263.2L368.2 263.5L371.7 263.7L375.2 264L378.7 264.2L382.2 264.5L385.7 264.7L389.1 265L392.6 265.2L396.1 265.4L399.6 265.6L403.1 265.8L406.6 266L410.1 266.2L413.5 266.4L417 266.6L420.5 266.7L424 266.9L427.5 267.1L431 267.2L434.5 267.4L437.9 267.5L441.4 267.7L444.9 267.8L448.4 268L451.9 268.1L455.4 268.2L458.9 268.4L462.3 268.5L465.8 268.6L469.3 268.7L472.8 268.8L476.3 268.9L479.8 269L483.3 269.1L486.7 269.2L490.2 269.3L493.7 269.4L497.2 269.5L500.7 269.6L504.2 269.6L507.7 269.7L511.1 269.8L514.6 269.9L518.1 269.9L521.6 270L525.1 270.1L528.6 270.2L532.1 270.2L535.5 270.3L539 270.3L542.5 270.4L546 270.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 254.9L61.5 233.8L65 214.6L68.5 197.1L71.9 181.2L75.4 166.8L78.9 153.9L82.4 142.2L85.9 131.7L89.4 122.4L92.9 114.2L96.3 106.9L99.8 100.5L103.3 95L106.8 90.3L110.3 86.3L113.8 83L117.3 80.3L120.7 78.1L124.2 76.5L127.7 75.4L131.2 74.7L134.7 74.5L138.2 74.6L141.7 75.1L145.1 75.9L148.6 77L152.1 78.3L155.6 79.9L159.1 81.7L162.6 83.6L166.1 85.8L169.5 88.1L173 90.5L176.5 93.1L180 95.8L183.5 98.6L187 101.4L190.5 104.3L193.9 107.3L197.4 110.3L200.9 113.4L204.4 116.4L207.9 119.5L211.4 122.7L214.9 125.8L218.3 128.9L221.8 132L225.3 135.1L228.8 138.2L232.3 141.3L235.8 144.4L239.3 147.4L242.7 150.4L246.2 153.3L249.7 156.3L253.2 159.1L256.7 162L260.2 164.8L263.7 167.6L267.1 170.3L270.6 172.9L274.1 175.6L277.6 178.1L281.1 180.7L284.6 183.2L288.1 185.6L291.5 188L295 190.3L298.5 192.6L302 194.8L305.5 197L309 199.1L312.5 201.2L315.9 203.3L319.4 205.3L322.9 207.2L326.4 209.1L329.9 210.9L333.4 212.7L336.9 214.5L340.3 216.2L343.8 217.9L347.3 219.5L350.8 221.1L354.3 222.6L357.8 224.1L361.3 225.6L364.7 227L368.2 228.4L371.7 229.8L375.2 231.1L378.7 232.3L382.2 233.6L385.7 234.8L389.1 235.9L392.6 237.1L396.1 238.2L399.6 239.2L403.1 240.3L406.6 241.3L410.1 242.3L413.5 243.2L417 244.1L420.5 245L424 245.9L427.5 246.7L431 247.5L434.5 248.3L437.9 249.1L441.4 249.8L444.9 250.6L448.4 251.3L451.9 251.9L455.4 252.6L458.9 253.2L462.3 253.8L465.8 254.4L469.3 255L472.8 255.6L476.3 256.1L479.8 256.7L483.3 257.2L486.7 257.7L490.2 258.1L493.7 258.6L497.2 259L500.7 259.5L504.2 259.9L507.7 260.3L511.1 260.7L514.6 261.1L518.1 261.4L521.6 261.8L525.1 262.1L528.6 262.5L532.1 262.8L535.5 263.1L539 263.4L542.5 263.7L546 264" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">flux 4.42e+12</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">flux 4.42e+13</text><line x1="297.2" x2="309.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="313.2" y="40" style="fill:var(--muted)">flux 2.74e+14</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Xenon-135 after a shutdown, divided by its level while the reactor was running, worked out from the paper’s own decay constants and yields at three thermal fluxes. The dashed lines mark the peak. A low flux gives a small peak after about three and a half hours; only a flux above about 1e14 pushes the peak out to the “about 11 hours” the paper reports.</figcaption></figure>
<!-- /fig:decay -->

<!-- fig:peak -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Hours from shutdown to the xenon peak, against thermal flux. The peak time rises from about 3 hours at 1e12 to its limit of 11.45 hours. The dashed vertical line is the largest flux at which classic RK4 with a 3600 second step is stable." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>When the xenon peak comes, against the flux</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">When the xenon peak comes, against the flux</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="168.6" y2="168.6" style="stroke:var(--line)"/><text x="52" y="172.6" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="83.2" y2="83.2" style="stroke:var(--line)"/><text x="52" y="87.2" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">1e12</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">1e13</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">1e14</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">1e15</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">1e16</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">1e17</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Thermal flux (neutrons cm⁻² s⁻¹)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Hours from shutdown to the peak</text><line x1="58" x2="546" y1="58.5" y2="58.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="53.5" text-anchor="end" style="fill:var(--muted)">limit 11.45 h</text><line x1="58" x2="546" y1="66.2" y2="66.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="61.2" text-anchor="end" style="fill:var(--muted)">paper: about 11 h</text><line x1="295.9" x2="295.9" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="291.9" y="84" text-anchor="end" style="fill:var(--muted)">2.74e+14: the 3600 s step gives up</text><path d="M58 241.3L62.1 239.4L66.1 237.4L70.2 235.3L74.3 233L78.3 230.5L82.4 227.9L86.5 225L90.5 222L94.6 218.9L98.7 215.5L102.7 212L106.8 208.3L110.9 204.4L114.9 200.4L119 196.2L123.1 191.9L127.1 187.4L131.2 182.8L135.3 178.2L139.3 173.4L143.4 168.6L147.5 163.7L151.5 158.9L155.6 154L159.7 149.2L163.7 144.4L167.8 139.7L171.9 135.1L175.9 130.5L180 126.1L184.1 121.9L188.1 117.8L192.2 113.8L196.3 110.1L200.3 106.5L204.4 103.1L208.5 99.8L212.5 96.7L216.6 93.9L220.7 91.1L224.7 88.6L228.8 86.2L232.9 84L236.9 81.9L241 80L245.1 78.2L249.1 76.6L253.2 75.1L257.3 73.7L261.3 72.4L265.4 71.2L269.5 70.1L273.5 69.1L277.6 68.2L281.7 67.3L285.7 66.5L289.8 65.8L293.9 65.2L297.9 64.6L302 64L306.1 63.5L310.1 63.1L314.2 62.7L318.3 62.3L322.3 61.9L326.4 61.6L330.5 61.3L334.5 61.1L338.6 60.8L342.7 60.6L346.7 60.4L350.8 60.3L354.9 60.1L358.9 59.9L363 59.8L367.1 59.7L371.1 59.6L375.2 59.5L379.3 59.4L383.3 59.3L387.4 59.2L391.5 59.2L395.5 59.1L399.6 59L403.7 59L407.7 58.9L411.8 58.9L415.9 58.8L419.9 58.8L424 58.8L428.1 58.8L432.1 58.7L436.2 58.7L440.3 58.7L444.3 58.7L448.4 58.6L452.5 58.6L456.5 58.6L460.6 58.6L464.7 58.6L468.7 58.6L472.8 58.6L476.9 58.6L480.9 58.5L485 58.5L489.1 58.5L493.1 58.5L497.2 58.5L501.3 58.5L505.3 58.5L509.4 58.5L513.5 58.5L517.5 58.5L521.6 58.5L525.7 58.5L529.7 58.5L533.8 58.5L537.9 58.5L541.9 58.5L546 58.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Hours from shutdown to the xenon peak against thermal flux, from the paper’s decay constants. The peak time climbs to a ceiling of 11.45 hours, which is reached once xenon burn-up is much faster than iodine decay. The vertical line is the largest flux at which the paper’s own 3600-second RK4 step is stable, so the shaded region to its right is unavailable to the method it used.</figcaption></figure>
<!-- /fig:peak -->

So "about 11 hours" needs a flux of at least **2.26 × 10¹⁴**. Together with the step-size ceiling of 2.74 × 10¹⁴ that leaves a narrow window, **2.3 to 2.7 × 10¹⁴ cm⁻² s⁻¹** — a high-flux research reactor, and six orders of magnitude below Table 1.

The reported peak poisoning is the second lever, and it falls outside that window. Taking Σ = 0.008 cm⁻¹ as the absorption cross-section (Table 1's own label), the peak reactivity worth is σ_X X_peak/Σ:

| Flux (cm⁻² s⁻¹) | Peak at | Peak ÷ running level | Peak worth (pcm) |
| --- | --- | --- | --- |
| 4.42 × 10¹² | 3.51 h | 1.06 | 2,545 |
| 4.42 × 10¹³ | 9.46 h | 2.51 | 13,749 |
| 2.74 × 10¹⁴ | 11.08 h | 11.57 | 72,083 |
| 1.96 × 10¹⁵ | 11.40 h | 78.4 | 500,000 |
| 4.42 × 10²⁰ (printed) | 11.45 h | 1.7 × 10⁷ | 1.1 × 10¹¹ |

"Almost 5 × 10⁵ pcm" needs **1.96 × 10¹⁵**, seven times above the step-size ceiling. At the printed flux the same calculation gives 1.1 × 10¹¹ pcm, which is 200,000 times the paper's own figure. And 5 × 10⁵ pcm is 5 in Δk/k — a hundred times larger than the 3,000 to 5,000 pcm that xenon is actually worth in a power reactor, which is the value our 4.42 × 10¹² row gives.

The third lever is physical rather than numerical: in a real reactor the xenon peak is about two to three times the operating level. That needs a flux near **5.7 × 10¹³**, where the peak lands at about 10 hours and is worth about 17,000 pcm.

So no single flux satisfies all of the paper's statements. The step size and the 11-hour peak agree on a few times 10¹⁴; the reported 5 × 10⁵ pcm wants 2 × 10¹⁵; physical plausibility wants 5 × 10¹³. The printed 4.42 × 10²⁰ satisfies none of them. On top of that, Σ = 0.008 cm⁻¹ is labelled "macroscopic absorption" in Table 1 and called the macroscopic **fission** cross-section in the text, and the two cannot be the same number: it appears once as a source term (where it must be fission) and once in the denominator of the reactivity (where it must be absorption).

What survives is the paper's actual methodological point, and the tools confirm it cleanly. RK4 at one-hour steps really is fourth-order accurate and really does reproduce the decay transient to under a thousandth of a per cent — **provided** the flux is low enough that the step is stable. The matrix exponential has no such limit, which is the real reason to prefer it, and a much stronger argument than the speed comparison the paper makes.

## How we made the graphs

The script is `scripts/blog-figures/xenon-transient-rk4-step-size-caps-the-neutron-flux.mjs`, and every number in this article comes from running it.

- The system is built with **`parseSystem`** from `src/lib/sci/ode.ts`, from the same text you would type into the tool, and solved with **`rk4`** (equal steps) and **`rk45`** (adaptive Dormand-Prince). Those are the functions behind the [[ode-solver]] page.
- The closed-form solution of the shutdown phase, the peak time (found by bisection on dX/dt), the equilibrium values and the reactivity are worked out in the script from the paper's stated constants.
- **Inputs from the paper:** the seven Table 1 values, the 70 × 3600 s run, and its three reported results. Nothing else.
- **Our choices, stated plainly:** we scale concentrations by 10¹⁵ cm⁻³ so the solver's 10¹² guard does not trip (this changes no physics); we take Σ = 0.008 cm⁻¹ as the absorption cross-section in the reactivity, because that is Table 1's label; and the RK4 stability bound 2.7853 is the standard real-axis limit of the classic scheme, not something we fitted.

## How we test the maths

`tests/sci-tools/ode-solver.mjs` pins the library against **SciPy 1.18.1**. On the Van der Pol oscillator the adaptive solver takes the same 52 steps and 434 function evaluations as `solve_ivp(method="RK45")` and lands on the same end values to 10⁻⁹; its dense output matches SciPy's `t_eval` to 10⁻¹¹; the Lorenz system at t = 2 matches SciPy's DOP853 to 10⁻⁷, and RK4 with 20,000 steps matches the same point to 10⁻⁹.

New with this article: a check that the iodine-xenon system typed as two lines reproduces the exact solution, that RK4 with the paper's 70 steps of 3600 s has a worst relative error of 7.5398 × 10⁻⁴ % over the 70 hours, that halving the step divides it by about 16, that the xenon peak sits at 11.076 hours at a flux of 2.74 × 10¹⁴ and 3.507 hours at 4.42 × 10¹², and that RK4 blows up at a flux of 4.42 × 10¹⁴ with that step but completes at 2.74 × 10¹⁴. `node tests/sci.mjs` runs them on every change.

## Check it yourself

1. Open the [ODE solver](/science/ode-solver/).
2. In the equations box, type these seven lines (concentrations in units of 10¹⁵ atoms per cm³, flux 4.42 × 10¹³):

   ```
   lI = 2.874e-5
   lX = 2.027e-5
   a = 2.1570e-5
   b = 1.0608e-6
   c = 1.2155e-4
   I' = a - lI*I
   X' = b + lI*I - lX*X - c*X
   ```

3. Set the **start values** to `I = 0` and `X = 0`, the start time to 0 and the end time to **252000** seconds.
4. Choose **RK4** with **70** steps and press solve. The time plot climbs to equilibrium: I reaches 0.7500 and X reaches 0.1594 (that is 7.500 × 10¹⁴ and 1.594 × 10¹⁴ atoms per cm³).
5. Now shut the reactor down: change `a`, `b` and `c` all to **0**, and set the start values to **I = 0.7500, X = 0.1594**. Solve again.
6. Read the peak off the time plot: xenon rises to **0.39935** (3.99 × 10¹⁴ cm⁻³), highest at the 9-hour output point, then falls away. That is 2.51 times its running level; the exact peak is at 9.46 hours, between two of the hourly output times.
7. Change `c` back to **1.2155e-2** (a flux of 4.42 × 10¹⁵) with 70 steps and solve. The tool reports that the solution **blew up**: at that flux an hour-long step is far past RK4's stability limit.

## What researchers can use it for

- **Test a step size before trusting a result.** For any linear loss term, work out |λ|h and compare it with 2.7853 for RK4. [[ode-solver]] makes the test concrete: it either completes or tells you it blew up, and switching to the adaptive method shows what step the problem really needs.
- **Audit a parameter table against the method used.** A stated step size is a hidden upper bound on every rate constant in the system. As here, that bound can be tighter than anything else in the paper and can catch a units slip no dimensional check would find.
- **Recover an unprinted input from a reported outcome.** Peak times, peak heights and equilibrium ratios each invert to a flux. Running the inversion three ways, as we did, tells you whether a parameter set is consistent at all.
- **Separate accuracy from stability when choosing a solver.** The paper's own numbers show RK4 is accurate enough; what rules it out is stability. [[numerical-methods]] shows the same distinction for root finding and quadrature.
- **Teach the shutdown transient.** Two typed lines, an exact solution to compare against, and a peak that moves with the flux make this one of the neatest stiff-system examples there is; [[decay-chain]] handles the pure decay side for the same nuclides.

## The fine print

The paper is open access under CC BY 4.0, stated on its own PDF. We copied no table: the seven constants and three reported results are individual values from its text, used as facts and cited in `sources:`. Crossref carries no licence record for some older MATEC proceedings, so we cite the PDF's own line.

Our reactivity figures depend on reading Σ = 0.008 cm⁻¹ as the absorption cross-section; a larger Σ_a would scale the worth down in proportion, and we flag that the paper uses the same symbol two ways. The paper's figures are images, so we could not compare against its plotted curves; everything here is checked against its stated constants, its stated step size and its stated results. And the paper gives no initial concentrations, so we start from the equilibrium its text says it starts from.

The conclusion is not that RK4 fails. It is that a parameter table and a step size are not independent: one of them is always wrong if they disagree, and in this paper the step size is the one to believe.
