---
title: "A simulated drumhead's sixteen partials are ideal Bessel modes, and one is labelled wrongly"
summary: "A 2023 Acoustics paper prints the first sixteen partial ratios of a simulated membrane. Matching them to Bessel zeros shows eleven are the azimuthal-order 0 and 1 modes in strict order, every one within 0.36 per cent, and that the fifth is mode (0,3), not the (3,2) the paper names."
tools: [drum-modes, special-functions, fem-solver, vibration-test]
updated: 2026-12-08
sources:
  - "Alexandraki, C., Starakis, M., Zervas, P. and Bader, R. (2023), Inferring Drumhead Damping and Tuning from Sound Using Finite Difference Time Domain (FDTD) Models, Acoustics 5(3): 798-816, doi:10.3390/acoustics5030047. Licence CC BY 4.0, taken from Crossref (one licence entry, creativecommons.org/licenses/by/4.0/, version of record), checked 2026-12-08; the MDPI page's own rights metadata says CC BY 3.0, which MDPI reports for many CC BY 4.0 articles, so Crossref is used here. No update-to or updated-by field, and no retraction or correction notice on the page. Values used here: membrane radius r = 0.25 m, thickness 3 mm, volume density 300 kg/m3, uniform tension T = 800 N, total mass 177.24 g, grid spacing 4.76 mm, cell mass 0.0204 g, fundamental f0 = 45 Hz, the ring-damped case's 37.47 Hz, the reference membrane's first sixteen partial ratios (1.00, 1.60, 2.31, 2.93, 3.62, 4.24, 4.93, 5.42, 5.56, 6.22, 6.76, 6.87, 7.36, 7.53, 7.89, 8.09), and the sentence 'The first five frequency ratios approximate those of modes (0, 1), (1, 1), (0, 2), (1, 2), (3, 2) of Figure 2.'"
  - "Zeros of the Bessel functions J_n, which set the modes of an ideal circular membrane: Abramowitz, M. and Stegun, I. A. (1964), Handbook of Mathematical Functions, chapter 9, as implemented in fibub's src/lib/sci/drum-modes.ts (besselZero) and src/lib/sci/special-functions.ts."
paper:
  title: "Inferring Drumhead Damping and Tuning from Sound Using Finite Difference Time Domain (FDTD) Models"
  authors: "Alexandraki C, Starakis M, Zervas P, Bader R"
  journal: "Acoustics"
  year: 2023
  doi: "10.3390/acoustics5030047"
  url: "https://www.mdpi.com/2624-599X/5/3/47"
  licence: "CC BY 4.0"
  reviewed: true
---

An ideal drumhead is one of the few shapes whose pitches are known exactly: they are the zeros of the Bessel functions, and because those are not whole-number multiples of each other, a drum has no single note. A 2023 paper in *Acoustics* builds a finite-difference simulation of a drumhead, trains a neural network to read damping and tuning back out of the sound, and along the way prints something very useful — the ratios of the first sixteen partials of its undamped reference membrane. Those sixteen numbers can be matched against the exact Bessel ratios with the [[drum-modes]] tool. Eleven of them turn out to be two whole families of modes in strict order, each within 0.36 per cent of exact, and the paper's own label for one of them is wrong. The Bessel zeros themselves come from [[special-functions]]; the same eigenvalue problem on an arbitrary outline is what the [[fem-solver]] does, and measured spectra of real objects are the business of [[vibration-test]].

## The paper in brief

The authors simulate a circular membrane with a finite-difference time-domain scheme: the head is a square grid of masses joined by springs, struck at a chosen point, and run at 96 kHz to produce a sound file. The reference head has radius **0.25 m**, thickness **3 mm**, volume density **300 kg/m³** and a uniform tension of **800 N** per metre of edge, which the paper says corresponds to a total mass of **177.24 g**, a grid spacing of **4.76 mm**, a cell mass of **0.0204 g** and a fundamental of **45 Hz**. They then add a damping ring (as drummers do with tape or a gel pad), which drops the fundamental to **37.47 Hz** and changes the partials, and they train a convolutional network on 8,335 such sounds, reaching 97.4 per cent accuracy on 2,779 test sounds.

Their Figure 8 discussion prints the first sixteen partial ratios of the reference head and says the first five "approximate those of modes (0, 1), (1, 1), (0, 2), (1, 2), (3, 2)". The ideal ratios themselves are only in a picture, and the paper gives no table of them.

## Checked with the tools

**Step 1: the parameter chain closes, with one entry explained.** The paper's numbers over-determine each other, so they can be checked against one another. Areal density is 300 kg/m³ × 3 mm = **0.9 kg/m²**; the wave speed is √(T/μ) = **29.8142 m/s**; and the ideal fundamental of a circular membrane, j(0,1)·c/(2πr) with j(0,1) = 2.404826, is **45.644 Hz**. The cell mass follows exactly: 300 × 0.003 × 0.00476² = **0.02039 g**, the printed 0.0204 g.

The total mass does not. A true disc of radius 0.25 m at 0.9 kg/m² weighs **176.71 g**, not the printed 177.24 g. Divide the printed mass by the printed cell mass and you get **8,692 cells**, whose area is 0.196933 m² — **0.30 per cent more** than the disc's 0.19635 m². So the printed mass is the mass of the *staircase grid*, not of the circle it approximates. (The tool's own circular grid at the same spacing holds 8,628 interior nodes, the small difference being which edge cells you count.) Nothing is wrong here; it is simply worth knowing which of the two a quoted mass is, because the difference is the same size as many of the effects such papers measure.

**Step 2: eleven of the sixteen partials are two families of modes, in order.** An ideal circular membrane's modes are labelled (n, m): n is the number of diameters along which the head stays still, m the number of circles. Their frequencies are in the ratio j(n,m)/j(0,1). Matching the paper's printed ratios against every ideal ratio below 8.8 gives this:

| Partial | Printed ratio | Mode | Ideal ratio | Difference |
|---|---|---|---|---|
| 1 | 1.00 | (0,1) | 1.0000 | — |
| 2 | 1.60 | (1,1) | 1.5933 | +0.42 % |
| 3 | 2.31 | (0,2) | 2.2954 | +0.64 % |
| 4 | 2.93 | (1,2) | 2.9173 | +0.44 % |
| 5 | 3.62 | (0,3) | 3.5985 | +0.60 % |
| 6 | 4.24 | (1,3) | 4.2304 | +0.23 % |
| 7 | 4.93 | (0,4) | 4.9033 | +0.54 % |
| 9 | 5.56 | (1,4) | 5.5404 | +0.35 % |
| 10 | 6.22 | (0,5) | 6.2087 | +0.18 % |
| 12 | 6.87 | (1,5) | 6.8490 | +0.31 % |
| 14 | 7.53 | (0,6) | 7.5145 | +0.21 % |

That is the **(0,m) and (1,m) families interleaved perfectly**, six of one and five of the other, with nothing out of place. Every difference is positive, between +0.18 and +0.64 per cent, which says the discrepancy is one common scale factor and not eleven separate errors. Dividing all sixteen printed ratios by a single factor of **1.00355** brings every one of them inside **0.4 per cent**, and the eleven above inside 0.36 per cent (the worst is 0.354).

<!-- fig:partials -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 293" role="img" aria-label="How far each of the sixteen printed partial ratios is from the nearest ideal circular-membrane mode, as printed and after dividing them all by a single factor of 1.00355. Every partial then sits within 0.4 per cent." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Each partial against the nearest ideal drum mode</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Each partial against the nearest ideal drum mode</text><line x1="58" x2="546" y1="222.4" y2="222.4" style="stroke:var(--line)"/><text x="52" y="226.4" text-anchor="end" style="fill:var(--muted)">-0.5</text><line x1="58" x2="546" y1="160.8" y2="160.8" style="stroke:var(--line)"/><text x="52" y="164.8" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="99.3" y2="99.3" style="stroke:var(--line)"/><text x="52" y="103.3" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="73.3" x2="73.3" y1="247" y2="251" style="stroke:var(--muted)"/><text x="73.3" y="264" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="164.8" x2="164.8" y1="247" y2="251" style="stroke:var(--muted)"/><text x="164.8" y="264" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="286.8" x2="286.8" y1="247" y2="251" style="stroke:var(--muted)"/><text x="286.8" y="264" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="408.8" x2="408.8" y1="247" y2="251" style="stroke:var(--muted)"/><text x="408.8" y="264" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="530.8" x2="530.8" y1="247" y2="251" style="stroke:var(--muted)"/><text x="530.8" y="264" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="247" y2="247" style="stroke:var(--muted)"/><text x="302" y="285" text-anchor="middle" style="fill:var(--ink)">Partial number</text><text transform="translate(14 148.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Difference from the ideal mode (%)</text><line x1="58" x2="546" y1="160.8" y2="160.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="73.3" cy="160.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="103.8" cy="109.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="134.3" cy="82" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="164.8" cy="106.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="195.3" cy="86.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="225.8" cy="132.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="256.3" cy="94.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="286.8" cy="142.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="317.3" cy="146" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="347.8" cy="138.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="378.3" cy="136.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="408.8" cy="122.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="439.3" cy="102.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="469.8" cy="135" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="500.3" cy="164.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="530.8" cy="131.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="73.3" cy="203.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="103.8" cy="153.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="134.3" cy="126.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="164.8" cy="151" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="195.3" cy="131.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="225.8" cy="176.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="256.3" cy="137.4" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="286.8" cy="186.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="317.3" cy="160.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="347.8" cy="181.7" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="378.3" cy="179.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="408.8" cy="167" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="439.3" cy="146" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="469.8" cy="179.3" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="500.3" cy="208.8" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="530.8" cy="175.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">As printed</text><circle cx="161" cy="36" r="4" style="fill:var(--c-tools)"/><text x="172" y="40" style="fill:var(--muted)">One scale factor</text><text class="fibub-mark" x="546" y="285" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Each of the paper's sixteen printed partial ratios against the nearest exact mode of an ideal circular membrane, before and after dividing every ratio by one common factor of 1.00355. Recomputed from the paper's printed ratios with the Drum modes tool's Bessel zeros.</figcaption></figure>
<!-- /fig:partials -->

**Step 3: is the matching real, or is the ideal spectrum just crowded?** This is the control the match needs. There are 51 ideal ratios below 8.8, so a value picked at random in that range lands within 0.5 per cent of *some* ideal ratio **30.7 per cent** of the time. That alone would make "all sixteen match something" unimpressive one partial at a time — though sixteen independent hits at that rate is about one chance in a hundred million. The stronger statement is the families: only **12** of those 51 ratios belong to azimuthal orders 0 and 1, and the chance of a random value landing within 0.5 per cent of one of *those* is **7.2 per cent**. Eleven partials doing it, in the right order, is not a coincidence.

**Step 4: the fifth partial is mode (0,3), not (3,2).** The paper's sentence names the fifth mode (3, 2). Mode (3,2) sits at a ratio of **4.0589**; the printed fifth partial is 3.62, which is **10.8 per cent** away. Mode (0,3) sits at 3.5985, **0.60 per cent** away, and it is also exactly where the interleaved pattern of the first four says the fifth should be. Ratio 4.0589 has no counterpart among any of the sixteen printed partials. The label reads like a transposition of (0,3), and the paper's other four labels are right.

**Step 5: the low asymmetric modes are missing, and that is a loose end.** The paper says the head was struck off-centre, at three different points, which should set the one-diameter, two-diameter and three-diameter modes ringing. The (1,m) family is certainly there. But (2,1) at 2.1355, (3,1) at 2.6531, (4,1) at 3.1555 and (2,2) at 3.5001 have no printed partial within 3 per cent of them. That matters for the five partials we have not accounted for — 5.42, 6.76, 7.36, 7.89 and 8.09 — whose nearest ideal ratios are (3,3), (3,4), (4,4), (5,4) and (3,5). It is hard to believe a spectrum that shows three- and five-diameter modes at the thirteenth partial but not at the eighth, and up there the ideal spectrum is crowded enough (mean spacing about 2 per cent) that a 0.3 per cent match proves little. We identify eleven partials and leave five open.

**Step 6: which way does the grid push?** It is tempting to blame the +0.37 per cent bias on the finite-difference grid, so we measured it. Solving the same membrane on the tool's circular grids at several spacings:

| Grid spacing | Staircase edge | Round-edge correction |
|---|---|---|
| 25 mm | 44.552 Hz | 45.577 Hz |
| 12.5 mm | 44.989 Hz | 45.628 Hz |
| 4.76 mm (the paper's) | 45.401 Hz | 45.642 Hz |
| Richardson extrapolation | — | 45.6444 Hz |

<!-- fig:grid -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 293" role="img" aria-label="The fundamental of a 0.25 m membrane under 800 N per metre of tension, solved on circular grids of several spacings with a staircase edge and with the round-edge correction, against the ideal 45.644 Hz and the 45 Hz the paper reports." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What the grid does to the fundamental</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What the grid does to the fundamental</text><line x1="58" x2="546" y1="222.4" y2="222.4" style="stroke:var(--line)"/><text x="52" y="226.4" text-anchor="end" style="fill:var(--muted)">44.5</text><line x1="58" x2="546" y1="160.8" y2="160.8" style="stroke:var(--line)"/><text x="52" y="164.8" text-anchor="end" style="fill:var(--muted)">45</text><line x1="58" x2="546" y1="99.2" y2="99.2" style="stroke:var(--line)"/><text x="52" y="103.2" text-anchor="end" style="fill:var(--muted)">45.5</text><line x1="58" x2="58" y1="247" y2="251" style="stroke:var(--muted)"/><text x="58" y="264" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="151.8" x2="151.8" y1="247" y2="251" style="stroke:var(--muted)"/><text x="151.8" y="264" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="245.7" x2="245.7" y1="247" y2="251" style="stroke:var(--muted)"/><text x="245.7" y="264" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="339.5" x2="339.5" y1="247" y2="251" style="stroke:var(--muted)"/><text x="339.5" y="264" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="433.4" x2="433.4" y1="247" y2="251" style="stroke:var(--muted)"/><text x="433.4" y="264" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="527.2" x2="527.2" y1="247" y2="251" style="stroke:var(--muted)"/><text x="527.2" y="264" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="247" y2="247" style="stroke:var(--muted)"/><text x="302" y="285" text-anchor="middle" style="fill:var(--ink)">Grid spacing (mm)</text><text transform="translate(14 148.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Fundamental (Hz)</text><line x1="58" x2="546" y1="81.5" y2="81.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="76.5" text-anchor="end" style="fill:var(--muted)">ideal 45.644 Hz</text><line x1="58" x2="546" y1="160.8" y2="160.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="155.8" text-anchor="end" style="fill:var(--muted)">the paper's 45 Hz</text><line x1="147.3" x2="147.3" y1="50" y2="247" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="151.3" y="62" text-anchor="start" style="fill:var(--muted)">the paper's 4.76 mm</text><path d="M527.2 89.8L370.8 85.1L292.6 83.5L236.8 82.6L192.1 82.3L147.4 81.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M527.2 216L370.8 185.2L292.6 162.2L236.8 151.2L192.1 136.4L147.4 111.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Round edge</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Staircase</text><text class="fibub-mark" x="546" y="285" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The fundamental of the paper's membrane solved on circular finite-difference grids of several spacings, with a staircase edge and with the round-edge correction, against the ideal value and the paper's reported 45 Hz.</figcaption></figure>
<!-- /fig:grid -->

Richardson extrapolation on the two finest round-edge grids returns an eigenvalue of **92.5310**, which is (j(0,1)/r)² to six figures, and a frequency of **45.6444 Hz** — the exact answer, recovered by a method that knows nothing about Bessel functions. At the paper's own spacing a staircase circle gives **45.401 Hz**, about 0.53 per cent below ideal, which covers roughly a third of the gap down to the reported 45 Hz; the rest will be the time-stepping scheme and reading a peak off a spectrum.

But the grid cannot explain the *ratios*, and the direction is why. On the unit circle at fine resolution the tool's error grows with mode number: −0.008 per cent at the first mode, −0.022 at the second, −0.047 at the sixth, −0.074 at the ninth. A grid lowers the higher modes **more** than the fundamental, so grid error would make the printed ratios slightly *low*. They are high. The bias therefore sits in the divisor: the fundamental used to form the ratios, 45 Hz, is about 0.35 per cent below the common scale of the other fifteen partials, which put it at about **45.16 Hz**. One number read a little low, not fifteen partials drifting.

| Check | Paper | Tool |
|---|---|---|
| Areal density and wave speed | not printed | 0.9 kg/m², 29.8142 m/s |
| Ideal fundamental | 45 Hz reported | 45.644 Hz from the paper's own r, T, thickness and density |
| Cell mass | 0.0204 g | 0.02039 g |
| Total mass | 177.24 g | 176.71 g for the disc; 177.24 g is the 8,692-cell grid |
| Fifth partial's mode | (3,2) | (0,3); (3,2) is 10.8 % away |
| First seven partials | "approximate" the ideal modes | (0,1), (1,1), (0,2), (1,2), (0,3), (1,3), (0,4), all within 0.65 % |
| Fundamental implied by the other partials | — | about 45.16 Hz |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/drumhead-partials-are-axisymmetric-and-first-order-bessel-modes.mjs` in fibub's public code. It imports `src/lib/sci/drum-modes.ts`, the maths behind the Drum modes tool, and calls `besselZero` for the exact mode ratios, `circleEigenvalues` for the ideal eigenvalues of a disc, `circleGrid` (with and without the round-edge correction) and `eigenmodes` for the finite-difference solves, `count` for the grid's cell count and `richardson` for the extrapolation.

Every input is a number printed in the paper: the radius, tension, thickness, density, total mass, grid spacing, cell mass, fundamental and the sixteen partial ratios. The scale factor 1.00355 is fitted to the eleven identified partials and is **our own** single-parameter fit; the coincidence rates in step 3 come from 200,000 random draws in our script, also ours. Nothing is taken from the paper's figures, and no sound was synthesised.

## How we test the maths

On every change to fibub, `npm test` runs `tests/research2/fem-solver.mjs`, which pins the same eigenvalue problem from the other direction, with reference values computed in SciPy:

- A meshed disc's first four membrane eigenvalues must come out as **5.783185962946784, 14.682197059, 14.682197059 and 26.374616427** — the squares of the Bessel zeros j(0,1), j(1,1) twice and j(2,1) — to two parts in a thousand, so the doubling of every mode after the first is tested as well as its value.
- A square membrane's first six eigenvalues must be π²(m² + n²) to four parts in ten thousand, and the L-shaped membrane's lowest must be 9.6397238, a value with no closed form.
- The finite-element error must fall as h² for linear elements and h³ for quadratic ones, which is what makes an extrapolated eigenvalue trustworthy.

The checks specific to this article are in the figure script itself, which fails loudly if any of them stops holding: that the round-edge circular grids extrapolate to (j(0,1)/0.25)² = 92.5310, that the eleven identified partials sit within 0.36 per cent of their modes after one scale factor of 1.00355, and that mode (3,2) is more than 10 per cent from the printed fifth partial while (0,3) is within 1 per cent.

## Check it yourself

On the [[drum-modes]] tool:

1. Set *Shape* to **Circle**.
2. Leave *Round edge: 1 = exact, 0 = staircase* at **1** and drag *Grid detail* up to **64** cells per unit.
3. Open **Eigenvalues: computed and exact**. The *Pitch above the lowest* column reads **1.0000, 1.5932, 1.5932, 2.1351, 2.1353, 2.2950, 2.6524, 2.6524, 2.9163, 2.9163** — the ideal drum's ratios, each within 0.08 per cent of exact. Every mode after the first comes in a pair, because a pattern with diameters can be turned by any angle.
4. Read down the pitch column and pick out the paper's partials: 1.00, 1.5932 (its 1.60), 2.2950 (its 2.31) and 2.9163 (its 2.93). Note that 2.1351, the two-diameter mode, has no partial in the paper at all.
5. Now set *Round edge* to **0** and watch the fundamental's eigenvalue fall by about half a per cent while the exact column stays put: that is the staircase error, and it is bigger for the higher modes.
6. Press **Hear the drum** to hear why these ratios matter — they are not a harmonic series, which is exactly why a drum sounds like a drum.

## What researchers can use it for

- **Identify the partials in a measured or simulated spectrum** by matching ratios to Bessel zeros, and say which azimuthal orders the strike actually excited.
- **Fit one scale factor before blaming the physics.** Eleven partials all high by a third of a per cent is one wrong divisor, not eleven wrong modes.
- **Quantify your mesh error separately** with the staircase-versus-round-edge comparison and Richardson extrapolation, so it can be subtracted rather than guessed at.
- **Check a published parameter chain**: tension, thickness, density, radius, cell mass and total mass are six numbers for three degrees of freedom, and the leftover tells you whether a quoted mass belongs to the shape or to the grid.
- **Give a coincidence rate for any mode identification.** A 0.5 per cent match to a crowded spectrum means little; the same match inside a named family means a great deal.

## The fine print

- The paper's membrane is **simulated**, not measured, so the "partials" are its scheme's own, and nothing here says what a real drumhead of these dimensions would do.
- The paper's tension is printed as 800 "Nt". We read it as 800 N per metre of edge, which is what makes the stated 45 Hz come out near right; read as a total force it would give a different speed entirely.
- The sixteen ratios are printed to two decimals, so a rounding of ±0.005 at a ratio of 1.6 is already ±0.3 per cent. Our 0.35 per cent residuals are at that level, and we claim no better.
- Five partials (the 8th, 11th, 13th, 15th and 16th) are not identified here. Their nearest ideal modes have three to five diameters, which conflicts with the absence of the much lower (2,1) and (3,1) modes, so we leave them open rather than guess.
- The (3,2) label is in the paper's running text. We fetched the sentence twice, verbatim, before writing this, and it reads "(3, 2)".
