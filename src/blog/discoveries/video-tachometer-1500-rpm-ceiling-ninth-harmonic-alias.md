---
title: "A video tachometer's 1500 RPM ceiling is an exact alias collision, not a Nyquist limit"
summary: "A 2020 paper measures wind-turbine rotor speed from video and finds its method breaks above about 1500 RPM. The Aliasing explorer shows the blade-passing frequency is nowhere near Nyquist there, and that 1500 RPM is exactly where the 9-per-revolution component folds onto the imbalance peak."
tools: [aliasing-demo, fft-workbench, oscilloscope-viewer]
updated: 2026-11-30
sources:
  - "Natili, F., Castellani, F., Astolfi, D. and Becchetti, M. (2020), Video-Tachometer Methodology for Wind Turbine Rotor Speed Measurement, Sensors 20(24): 7314, doi:10.3390/s20247314. Licence CC BY 4.0 from Crossref (version of record, from 2020-12-19), checked 2026-11-30; note that MDPI's own page metadata states CC BY 3.0 for this article, which is wrong, so Crossref is the source used here. Crossref shows no correction or retraction. Values used here: frame rate reaching 250 frames per second in the wind tunnel; image 450 x 200 pixels at 4 ms exposure; blade-passing frequency three times the rotational frequency (a three-bladed rotor); spectrogram on 256-sample segments with 200-sample overlap and a Tukey window of shape 0.25; stated frequency resolution 0.977 Hz; zero padding 'at least 744 points' needed and 9744 points used; a worked example at 745.7 RPM with the stated 3/60 = 0.05 Hz per RPM; field speeds of 27 RPM nominal and an alternating 27 and 16 RPM; wind-tunnel speeds up to about 1500 RPM and a ramp reaching 1900 RPM in about 50 s; target RMSE below 1.4 RPM; noise-test RMSE 0.256, 0.259, 0.255 and 17.136 RPM; and the statement that above about 1500 RPM the spectrogram maximum moves to the first lower harmonic, which the paper attributes to the acquisition frame rate rather than the analysis."
  - "Nyquist-Shannon sampling: a sampled sine at f appears at |f - k fs| for the whole number k nearest f / fs, so every component above fs / 2 is folded into the band below it."
paper:
  title: "Video-Tachometer Methodology for Wind Turbine Rotor Speed Measurement"
  authors: "Natili F, Castellani F, Astolfi D, Becchetti M"
  journal: "Sensors"
  year: 2020
  doi: "10.3390/s20247314"
  url: "https://www.mdpi.com/1424-8220/20/24/7314"
  licence: "CC BY 4.0"
  reviewed: true
---

Point a camera at a wind turbine, watch the brightness of one small patch of sky flicker as the blades go past, and you have a tachometer with no cable, no sensor on the machine and no permission needed from its owner. A 2020 paper in *Sensors* builds exactly that, tests it in a wind tunnel and on a real turbine, and reports one limit: above about **1500 RPM** the strongest peak in its spectrogram jumps down to a lower harmonic, which the authors attribute to "the frame rate of the acquisition rather than the data analysis method". That attribution is right in spirit and wrong in detail, and the difference is checkable with nothing but the paper's own numbers. At 250 frames a second and three blades, the blade-passing frequency does not reach the sampling limit until 2500 RPM — but 1500 RPM is exactly, to the revolution, the speed at which the ninth-per-revolution component folds back onto the once-per-revolution peak. This article does that arithmetic with the [[aliasing-demo]]; to take it further, the [[fft-workbench]] handles the windowing and resolution side and the [[oscilloscope-viewer]] reads frequency and period off a recorded trace.

## The paper in brief

The method is simple and that is its strength. A camera records a small region of the image — 450 by 200 pixels, 4 ms exposure — and each frame is reduced to a single number, the average intensity of that patch. A three-bladed rotor turning at *n* revolutions per second makes that number dip three times per revolution, so the intensity signal carries a strong line at the **blade-passing frequency**, three times the rotational frequency. Divide by three and you have the rotor speed.

The authors then compute a **spectrogram**: 256-sample segments with 200-sample overlap, a Tukey window of shape 0.25, and heavy zero padding, and they track the strongest peak over time. They quote a frequency resolution of 0.977 Hz, say that at least 744 points of padding are needed and that 9744 were used, and report an RMSE target below 1.4 RPM. In a wind tunnel they ran the rotor up to "the order of 1500 RPM", with a ramp reaching 1900 RPM in about 50 s. In the field the turbine ran at a nominal 27 RPM, alternating between 27 and 16 RPM. Noise tests gave RMSE around 0.26 RPM for moderate added noise and 17.1 RPM for the worst case. The frame rate is stated once: "a frame rate reaching 250 FPS".

That one frame rate, the blade count and the stated window length over-determine the whole measurement chain — which is what makes the 1500 RPM ceiling checkable.

## Checked with the tools

The [[aliasing-demo]] does one thing: given a signal frequency *f* and a sample rate *f*ₛ, it reports where the samples actually put that signal, |*f* − *k f*ₛ| for the nearest whole *k*, along with its Nyquist zone and whether it comes out running backwards. A video is a sampler at *f*ₛ = 250 Hz, so every frequency in the rotor's signal can be pushed through it.

**Step 1: the blade-passing frequency is not the problem.** With three blades, the blade-passing frequency in hertz is 3 × RPM / 60 = **RPM / 20**, which is the paper's own 0.05 Hz per RPM (it checks its worked example at 745.7 RPM, giving 37.285 Hz). Nyquist is 125 Hz, so the blade-passing line reaches the sampling limit at

> 125 Hz × 20 = **2500 RPM**.

At 1500 RPM the blade-passing line is at 75 Hz, only 60 % of the way to Nyquist; even the 1900 RPM ramp only reaches 95 Hz. **The whole tested range sits inside the first Nyquist zone for the frequency the method measures.** Whatever breaks at 1500 RPM, it is not the fundamental being undersampled.

**Step 2: but the pulse train has harmonics, and they are not safe.** An intensity trace that dips sharply three times a revolution is a pulse train, not a sine, so it carries components at 6, 9, 12 … per revolution as well. (How strong each one is depends on the blade shape, the exposure time and the patch size, and the paper does not report a spectrum, so treating them as present and non-negligible is **our assumption** — a safe one for any pulse-like signal.) Each of those crosses Nyquist at its own speed:

| Component | Crosses 125 Hz at |
|---|---|
| 3/rev (blade passing) | 2500 RPM |
| 6/rev | 1250 RPM |
| 9/rev | 833 RPM |
| 12/rev | 625 RPM |

So from 625 RPM upwards the spectrum below 125 Hz is already contaminated by folded harmonics. Figure 1 traces each one.

<!-- fig:fold -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 328" role="img" aria-label="Apparent frequency of the 3, 6, 9 and 12 per revolution components of a three-bladed rotor against rotor speed, when the video runs at 250 frames a second. Above 833 RPM the 9 per revolution component folds back below Nyquist, and at 1500 RPM it lands exactly on the 1 per revolution line." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Three-bladed rotor filmed at 250 frames a second</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Three-bladed rotor filmed at 250 frames a second</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--line)"/><text x="52" y="286" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="192.8" y2="192.8" style="stroke:var(--line)"/><text x="52" y="196.8" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="103.5" y2="103.5" style="stroke:var(--line)"/><text x="52" y="107.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="282" y2="286" style="stroke:var(--muted)"/><text x="58" y="299" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="282" y2="286" style="stroke:var(--muted)"/><text x="180" y="299" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="302" x2="302" y1="282" y2="286" style="stroke:var(--muted)"/><text x="302" y="299" text-anchor="middle" style="fill:var(--muted)">1e+3</text><line x1="424" x2="424" y1="282" y2="286" style="stroke:var(--muted)"/><text x="424" y="299" text-anchor="middle" style="fill:var(--muted)">1.5e+3</text><line x1="546" x2="546" y1="282" y2="286" style="stroke:var(--muted)"/><text x="546" y="299" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="282" y2="282" style="stroke:var(--muted)"/><text x="302" y="320" text-anchor="middle" style="fill:var(--ink)">Rotor speed (RPM)</text><text transform="translate(14 166) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Frequency in the spectrum (Hz)</text><line x1="58" x2="546" y1="58.9" y2="58.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="53.9" text-anchor="end" style="fill:var(--muted)">Nyquist, 125 Hz</text><line x1="424" x2="424" y1="50" y2="282" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="428" y="62" text-anchor="start" style="fill:var(--muted)">1500 RPM</text><path d="M58 282L546 222.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 282L82.4 273.1L106.8 264.2L131.2 255.2L155.6 246.3L180 237.4L204.4 228.5L228.8 219.5L253.2 210.6L277.6 201.7L302 192.8L326.4 183.8L350.8 174.9L375.2 166L399.6 157.1L424 148.2L448.4 139.2L472.8 130.3L497.2 121.4L521.6 112.5L546 103.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 282L82.4 264.2L106.8 246.3L131.2 228.5L155.6 210.6L180 192.8L204.4 174.9L228.8 157.1L253.2 139.2L277.6 121.4L302 103.5L326.4 85.7L350.8 67.8L363 58.9L375.2 67.8L399.6 85.7L424 103.5L448.4 121.4L472.8 139.2L497.2 157.1L521.6 174.9L546 192.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:3 3"/><path d="M58 282L82.4 255.2L106.8 228.5L131.2 201.7L155.6 174.9L180 148.2L204.4 121.4L228.8 94.6L253.2 67.8L261.3 58.9L277.6 76.8L302 103.5L326.4 130.3L350.8 157.1L375.2 183.8L399.6 210.6L424 237.4L448.4 264.2L464.7 282L472.8 273.1L497.2 246.3L521.6 219.5L546 192.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 282L82.4 246.3L106.8 210.6L131.2 174.9L155.6 139.2L180 103.5L204.4 67.8L210.5 58.9L228.8 85.7L253.2 121.4L277.6 157.1L302 192.8L326.4 228.5L350.8 264.2L363 282L375.2 264.2L399.6 228.5L424 192.8L448.4 157.1L472.8 121.4L497.2 85.7L515.5 58.9L521.6 67.8L546 103.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:3 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">1/rev (imbalance)</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="222.4" y="40" style="fill:var(--muted)">3/rev as sampled</text><line x1="347.6" x2="359.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:3 3"/><text x="363.6" y="40" style="fill:var(--muted)">6/rev as sampled</text><line x1="488.8" x2="500.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="504.8" y="40" style="fill:var(--muted)">9/rev as sampled</text><line x1="630" x2="642" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:3 3"/><text x="646" y="40" style="fill:var(--muted)">12/rev as sampled</text><text class="fibub-mark" x="546" y="320" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Where each harmonic of a three-bladed rotor turns up in a 250-frames-a-second video, worked out with the Aliasing explorer. The blade-passing frequency itself (3/rev) stays below Nyquist until 2500 RPM, but the 9/rev component folds back from 833 RPM on, and at 1500 RPM it lands on exactly the frequency of the 1/rev imbalance peak. The 1/rev line is shown dashed.</figcaption></figure>
<!-- /fig:fold -->

**Step 3: 1500 RPM is where a fold lands exactly on a real peak.** A folded harmonic is only dangerous when it sits on top of something the method is looking at. Write the rotational frequency as *f*₁ = RPM / 60. The *k*-per-revolution component appears at |*k f*₁ − *f*ₛ| once it is in the second Nyquist zone, and that equals the *m*-per-revolution peak when

> *f*ₛ − *k f*₁ = *m f*₁, that is RPM = 60 *f*ₛ / (*k* + *m*).

Every collision up to 2000 RPM, for a 250 Hz frame rate:

| Folded component | Lands on | Rotor speed |
|---|---|---|
| 15/rev | 3/rev (blade passing) | 833.3 RPM |
| 15/rev | 1/rev | 937.5 RPM |
| 12/rev | 3/rev | 1000 RPM |
| 12/rev | 1/rev | 1153.8 RPM |
| 9/rev | 3/rev | 1250 RPM |
| **9/rev** | **1/rev** | **1500.0 RPM** |
| 6/rev | 3/rev | 1666.7 RPM |

The strongest harmonic that is still folded at these speeds is the 9/rev, and it lands on the **1/rev** peak at 60 × 250 / 10 = **exactly 1500 RPM**. The 1/rev peak is the rotor's once-per-revolution imbalance signature, always present in a real machine, and it is precisely the "first lower harmonic" the paper says the spectrogram maximum moves to. At 1500 RPM the 9/rev component sits at 225 Hz, folds to 250 − 225 = **25.000 Hz**, and 25.000 Hz is the rotational frequency itself. The two are not merely close; in the spectrum they are the same number.

Figure 2 reads the same thing as a miss distance. The 9/rev fold passes through the 1/rev peak at 1500 RPM and the 6/rev fold passes through the blade-passing peak at 1667 RPM.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The difference in hertz between a folded harmonic and the real peak nearest it, against rotor speed. The 9 per revolution fold crosses zero on the 1 per revolution peak at 1500 RPM, and the 6 per revolution fold crosses zero on the blade-passing peak at 1667 RPM." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How close a folded harmonic comes to a real peak</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How close a folded harmonic comes to a real peak</text><line x1="58" x2="546" y1="242.4" y2="242.4" style="stroke:var(--line)"/><text x="52" y="246.4" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="64.8" y2="64.8" style="stroke:var(--line)"/><text x="52" y="68.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1.2e+3</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">1.4e+3</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">1.6e+3</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">1.8e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Rotor speed (RPM)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Folded harmonic minus real peak (Hz)</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="178.2" text-anchor="end" style="fill:var(--muted)">exactly on top</text><line x1="267.1" x2="267.1" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="263.1" y="62" text-anchor="end" style="fill:var(--muted)">1500 RPM</text><line x1="383.4" x2="383.4" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="387.4" y="62" text-anchor="start" style="fill:var(--muted)">1667 RPM</text><path d="M58 35.2L92.9 59.9L127.7 84.5L162.6 109.2L197.4 133.9L232.3 158.5L267.1 183.2L302 207.9L336.9 232.5L371.7 257.2L383.3 265.4L406.6 252.3L441.4 232.5L476.3 212.8L511.1 193.1L528.6 183.2L546 173.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 5.6L92.9 -1.8L127.7 20.4L162.6 42.6L197.4 64.8L232.3 87L267.1 109.2L302 131.4L336.9 153.6L371.7 175.8L383.3 183.2L406.6 198L441.4 220.2L476.3 242.4L511.1 264.6L528.6 275.7L546 286.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">9/rev folded, minus 1/rev</text><line x1="264" x2="276" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="280" y="40" style="fill:var(--muted)">6/rev folded, minus 3/rev</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The same thing read as a miss distance. Each line is a folded harmonic minus the real peak it is approaching; a crossing of zero means the two are indistinguishable in the spectrum. The 9/rev fold crosses the 1/rev peak at exactly 1500 RPM.</figcaption></figure>
<!-- /fig:gap -->

**Step 4: where everything is at 1500 RPM.** Pushing each component through the Aliasing explorer at *f*ₛ = 250 Hz:

| Component | True frequency | Where the samples put it | Nyquist zone |
|---|---|---|---|
| 1/rev | 25.000 Hz | 25.000 Hz | 1 |
| 3/rev (blade passing) | 75.000 Hz | 75.000 Hz | 1 |
| 6/rev | 150.000 Hz | 100.000 Hz, reversed | 2 |
| 9/rev | 225.000 Hz | **25.000 Hz**, reversed | 2 |
| 12/rev | 300.000 Hz | 50.000 Hz | 3 |
| 15/rev | 375.000 Hz | 125.000 Hz | 3 |

Five of the six components are in the wrong place, two of them collide with real peaks, and one of those two reinforces the harmonic the paper watched its tracker jump to. "Reversed" means the fold also flips the component's phase, which matters for anything that tracks phase but not for a magnitude spectrogram.

**Step 5: the resolution numbers, checked.** The paper's stated 0.977 Hz is 250 / 256 = **0.97656 Hz**, exactly a 256-sample segment at 250 frames a second, so the window length and the frame rate agree. Translated to the quantity the paper reports, one bin on the blade-passing peak is

> 0.97656 Hz ÷ 0.05 Hz per RPM = **19.53 RPM**.

The RMSE target is 1.4 RPM, a fourteenth of a bin, so the whole accuracy claim rests on interpolating inside a bin rather than resolving within one. The 9744-point padding the paper used gives a grid spacing of 250 / 9744 = 0.02566 Hz = **0.513 RPM**, comfortably fine enough for a 1.4 RPM target. But the stated minimum of 744 points does not: 250 / 744 = 0.336 Hz = **6.72 RPM** per grid point, and if 744 means zeros added to the 256 samples then 250 / 1000 = 0.25 Hz = 5.00 RPM. **Either reading of "at least 744 points" leaves the grid three to five times coarser than the reported accuracy**, so it is the 9744 that the result depends on, not the stated minimum. For a 1.4 RPM grid you need at least 3572 points.

**Step 6: the field measurement needs a window the paper does not describe.** On the real turbine the rotor turns at 16 to 27 RPM, so the blade-passing frequency is 0.80 to 1.35 Hz. At the only frame rate the paper states and the only segment length it states, one bin is 0.977 Hz, so 27 RPM sits **1.38 bins** from zero frequency and 16 RPM sits **0.82 bins** — below the resolution. A 256-sample segment at 250 frames a second is 1.024 s of video, which contains 1.4 blade passes at 27 RPM and 0.8 at 16 RPM. Zero padding interpolates a spectrum; it cannot make a window see a cycle it did not record. The field analysis must therefore have used a much longer segment, a much lower frame rate, or both. That is a reporting gap rather than an error, but it means the field result cannot be reproduced from the paper as printed.

| Check | Paper | Tool result |
|---|---|---|
| Hz per RPM, three blades | 3/60 = 0.05 | 0.05 |
| Blade-passing frequency at 745.7 RPM | not stated | 37.285 Hz |
| Speed at which blade passing reaches Nyquist | implied ~1500 RPM | 2500 RPM |
| Speed at which 9/rev folds onto 1/rev | – | 1500.0 RPM |
| Spectrogram resolution | 0.977 Hz | 250/256 = 0.97656 Hz (19.53 RPM) |
| Padding that meets a 1.4 RPM target | "at least 744", used 9744 | 3572 minimum; 9744 gives 0.513 RPM; 744 gives 6.72 RPM |
| Blade passing at the field's 16 RPM | measured | 0.80 Hz, 0.82 of one bin |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/video-tachometer-1500-rpm-ceiling-ninth-harmonic-alias.mjs` in fibub's public code. It calls `alias` and `fold` from `src/lib/sci/eng-alias.ts`, the maths behind the [[aliasing-demo]], and otherwise uses only the paper's stated frame rate, blade count and window length.

Nothing here is a simulation of the paper's video or a reanalysis of its data: we have no access to either, and the paper's own results live in figures rather than tables. Everything is sampling arithmetic on frequencies the paper states, plus the **assumption** that a three-times-per-revolution pulse train carries harmonics at 6, 9 and 12 per revolution strong enough to matter. The rotor's 1/rev imbalance peak is likewise assumed present, as it is in any real machine; the paper's own observation that the maximum moves to "the first lower harmonic" is evidence that it is.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs `tests/sci-tools/aliasing-demo.mjs`, which pins the folding arithmetic against the peak of NumPy's FFT of the sampled sine for twelve cases, and checks that the alias sine passes through every sample and that the ideal sinc reconstruction between samples reproduces it.

New with this article:

- Each harmonic of a three-bladed rotor at 1500 RPM filmed at 250 frames a second must land where the table above says: 3/rev at 75 Hz unaliased, 6/rev at 100 Hz reversed, 9/rev at exactly 25 Hz reversed, 12/rev at 50 Hz, 15/rev at 125 Hz on the edge.
- The collision condition RPM = 60 *f*ₛ / (*k* + *m*) must hold for all seven collisions below 2000 RPM, each confirmed against `fold` rather than the formula.
- The 9/rev fold must equal the 1/rev frequency to better than 10⁻⁹ Hz at 1500 RPM, and must miss it by more than 1.6 Hz at 1490 and 1510 RPM, so the coincidence is sharp and not a rounding artefact.
- The blade-passing frequency must stay unaliased at every speed up to 2500 RPM and must alias above it, and must come out reversed between 2500 and 5000 RPM.

## Check it yourself

On the [[aliasing-demo]], in the *Signal and sampling* card:

1. Set *Sample rate fs (Hz)* to **250** and *Signal frequency f (Hz)* to **225** — the 9/rev component of a three-bladed rotor at 1500 RPM. Leave *Starting phase (degrees)* at 0 and *Samples shown* at 40.
2. *What the samples show* reports an apparent frequency of **25 Hz**, *Nyquist zone* **2**, and that the apparent frequency runs backwards (the fold in an even zone flips the sign). Divide 25 Hz by the rotational frequency 25 Hz: the fold is sitting exactly on the once-per-revolution peak.
3. Now set *Signal frequency f (Hz)* to **75**, the blade-passing frequency at the same speed. It reports 75 Hz, zone 1, no aliasing. The measurement the paper wants is fine; the interference is not.
4. Use *Slide the signal frequency, from 0 to 3 × fs* and watch the *Folding diagram*. Each time the line touches the bottom of the triangle, a component has folded down to 0 Hz; each time it touches the top, it has folded onto Nyquist. The folding diagram is the same picture as our Figure 1 with the axes swapped.
5. For the speed at which the rotor would look frozen, set *f* to **250** (the blade-passing frequency at 5000 RPM): the apparent frequency is **0 Hz**, the wagon-wheel effect. Between 2500 and 5000 RPM, where blade passing lies between 125 and 250 Hz, the rotor appears to turn backwards — the paper's method would report a falling speed as the real speed rises.
6. The built-in example *Wagon wheel: 23 turns/s filmed at 24 frames/s* is the same arithmetic at cinema frame rates: 23 turns a second becomes one turn a second, backwards.

## What researchers can use it for

**A sampling limit is not one number.** "Our method works up to the Nyquist frequency" is only true for a pure tone. For any pulse-like signal — blade passes, gear teeth, commutator segments, heartbeats, footfalls — the thing you measure is the fundamental of a harmonic series, and the series aliases long before the fundamental does. The useful ceiling is set by the strongest harmonic you cannot filter, which for a *q*-per-revolution pulse train and a camera is roughly *f*ₛ / (2 × 3*q*) rather than *f*ₛ / 2. A video tachometer has no anti-alias filter at all: the shutter integrates over the exposure time, which rolls off harmonics gently, so the 4 ms exposure in this paper is the only low-pass in the chain. A longer exposure, deliberately chosen to put its first null on the first harmonic you want to kill, is free anti-aliasing. At 1500 RPM the 9/rev component is at 225 Hz, and a 1/225 s = 4.4 ms exposure would null it outright — a 10 % change from the exposure the paper used.

**Check the collision speeds before you trust a peak tracker.** RPM = 60 *f*ₛ / (*k* + *m*) takes a second to evaluate and tells you exactly which running speeds will put a ghost on a real line. A tracker that follows the largest peak will jump at those speeds and nowhere else, which is a far more specific prediction than "it degrades at high speed" — and it is testable, because the jump should vanish if you change the frame rate. Going from 250 to 240 frames a second moves the 9-onto-1 collision from 1500 to 1440 RPM; if the ceiling moves with it, the diagnosis is confirmed.

**Separate resolution from precision, and report both.** The resolution of a spectrum is set by how long you watched (here 1.024 s, giving 0.977 Hz); the precision with which you can place a peak inside that resolution is set by the signal-to-noise ratio and the interpolation. Zero padding changes only the second. Quoting a 1.4 RPM accuracy beside a 19.5 RPM bin is not a contradiction, but it needs saying which is which, and a padding figure that would leave the grid coarser than the claimed accuracy is worth re-checking before publication. The [[fft-workbench]] shows both at once for a signal you paste in.

## The fine print

We did not reanalyse the paper's video, reproduce its spectrograms or test its software. Everything here is sampling arithmetic on the frame rate, blade count, window length and speeds the paper's text states, and the one physical assumption that a blade-passing pulse train carries measurable 6, 9 and 12 per revolution harmonics along with a 1/rev imbalance line.

The paper reports its results in figures rather than tables, so the per-run speeds, the spectrogram amplitudes and the harmonic content are not available to us; we take the 1500 RPM ceiling and the jump to "the first lower harmonic" from the paper's own words. If the maximum in fact jumps to the 6/rev fold at 100 Hz rather than to the 1/rev line, the mechanism is still aliasing but the exact 1500 RPM coincidence would be chance; we think that unlikely, because 1500 is where the fold is exact and the paper's threshold is stated as about 1500.

The frame rate is quoted once, as "a frame rate reaching 250 FPS", and no frame rate at all is given for the field campaign. Our step 6 therefore shows only that the stated wind-tunnel settings cannot have been used in the field, not what was used instead. Nothing here questions the method itself, which is a good idea cleanly executed; the point is that its one reported limit has an exact and fixable cause.
