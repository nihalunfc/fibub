---
title: "A differentiable piano model: tiny pitch error, much larger inharmonicity error"
summary: "A piano synthesis model reports a fundamental accurate to 0.006 cents. Its inharmonicity error is 35 % of the average coefficient, which moves the 24th partial by about two semitones — and at 24 kHz ten of those partials do not fit anyway."
tools: [harmonics-analyser, tuning-calculator, audio-spectrum-analyser, standing-waves, uncertainty-calculator]
updated: 2026-11-30
sources:
  - "Simionato, R., Fasciani, S. and Holm, S. (2024), Physics-informed differentiable method for piano modeling, Frontiers in Signal Processing 3: 1276748, doi:10.3389/frsip.2023.1276748. Licence: the PDF states '© 2024 Simionato, Fasciani and Holm. This is an open-access article distributed under the terms of the Creative Commons Attribution License (CC BY)'; Crossref gives https://creativecommons.org/licenses/by/4.0/ for the version of record from 2024-02-13, with no correction or retraction record. Both checked 2026-11-30. Values used here: inharmonicity coefficient B from 0.0002 (bass) to 0.4 (treble); mean B over the data set 8.63 x 10^-3; 24 partials modelled; key range C3 to B4 (24 keys); reference pitch A4 = 440 Hz with F0 = 2^((MIDI-69)/12) x 440; recordings made at 48 kHz and modelled at 24 kHz; multi-resolution STFT windows of 512, 1024 and 2048 samples; a stated FFT resolution of 2 Hz; cent deviation 5.67 x 10^-3 cents and B mean squared error 9.34 x 10^-6 on the unseen-key split, and 1.12 x 10^-2 cents and 1.85 x 10^-5 on the unseen-velocity split; maximum cent deviation 4.46 x 10^-1 cents."
  - "Stiff-string partial frequencies f_n = n f_0 sqrt(1 + B n^2): Fletcher, H. (1964), Normal vibration frequencies of a stiff piano string, JASA 36: 203-209, as implemented in fibub's Instrument harmonics analyser."
  - "Cents = 1200 log2 of a frequency ratio; the just-noticeable pitch difference for sustained tones is around 5 to 10 cents, a standard psychoacoustic figure used here only as a scale of comparison."
paper:
  title: "Physics-informed differentiable method for piano modeling"
  authors: "Simionato R, Fasciani S, Holm S"
  journal: "Frontiers in Signal Processing"
  year: 2024
  doi: "10.3389/frsip.2023.1276748"
  url: "https://www.frontiersin.org/journals/signal-processing/articles/10.3389/frsip.2023.1276748/full"
  licence: "CC BY 4.0"
  reviewed: true
---

A piano string is stiff, so its overtones are not whole multiples of its fundamental: partial *n* sits at n·f₀·√(1 + B n²), where **B** is the inharmonicity coefficient. B is what makes a piano sound like a piano, and any model that gets the fundamental right but B wrong will be in tune and still sound wrong. A 2024 paper in *Frontiers in Signal Processing* trains a physics-informed, differentiable model of piano notes and reports both errors. This article takes the paper's own figures through the maths behind fibub's [[harmonics-analyser]] and finds that the reported pitch accuracy of 0.006 cents sits beside an inharmonicity error that moves the 24th partial by about two semitones — and that at the model's 24 kHz sampling rate, ten of the 24 partials it models do not fit under the Nyquist frequency at the top of its own key range. For the cent arithmetic see [[tuning-calculator]], and for the spectra themselves [[audio-spectrum-analyser]].

## The paper in brief

The authors build a hybrid model: a physical, differentiable description of the hammer-string interaction and of the string's partial frequencies, with small neural networks learning the parts that are hard to write down. Because the partial frequencies are computed from f₀ and B rather than learned freely, the model can be trained to match recordings while keeping a physical meaning for its parameters — the paper's "physics-informed" claim.

The data set is 168 recordings: **24 keys from C3 to B4**, each at seven MIDI velocities from 60 to 120, played for 2.5 seconds. The recordings were made at 48 kHz and the model works at **24 kHz**, so its usable band ends at 12 kHz. The model synthesises **24 partials** per note. The mean B over the data set is **8.63 × 10⁻³**, within a quoted instrument-wide range of 0.0002 in the bass to 0.4 in the treble.

Two error figures are reported for the frequency head of the model, on a split where a whole key is held out: a **cent deviation of 5.67 × 10⁻³ cents** and a **mean squared error in B of 9.34 × 10⁻⁶**. On a held-out-velocity split they are 1.12 × 10⁻² cents and 1.85 × 10⁻⁵. The paper reads these as showing the frequency head is accurate, and the worst case it quotes anywhere is 0.446 cents against the 100 cents between keys.

## Checked with the tools

Nothing here is a reimplementation of the paper's model. Everything is arithmetic on the numbers it prints, using the same stiff-string formula and the same spectrum code the [[harmonics-analyser]] runs.

### A mean squared error in B is not a small error

The cent figure and the B figure are quoted side by side, but they are not in the same units and they are not the same size. Take the square root: a mean squared error of 9.34 × 10⁻⁶ is a root-mean-square error of **3.056 × 10⁻³** in B. Against a data-set mean B of 8.63 × 10⁻³, that is **35 % of the average coefficient**.

What does a 35 % error in B do to the sound? Put both values through the stiff-string formula and read the difference in cents, 1200 log₂ of the frequency ratio:

| Partial | Shift from a B error of +3.056 × 10⁻³ |
|---|---|
| 1 | 2.6 cents |
| 2 | 10.2 cents |
| 4 | 36.4 cents |
| 8 | 102.7 cents |
| 12 | 155.1 cents |
| 16 | 188.8 cents |
| 20 | 210.0 cents |
| 24 | 223.7 cents |

The fundamental itself moves by 2.6 cents, which is already about half a just-noticeable pitch difference and 460 times the reported cent deviation. By the eighth partial the error is a full semitone, and by the 24th it is nearly two semitones. The reported "cent deviation" clearly refers to f₀ alone; the model's **partial** frequencies carry the B error on top, multiplied by the n² inside the square root.

<!-- fig:cents -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The cents by which each stiff-string partial moves when the inharmonicity coefficient is changed by the paper's root-mean-square error of 0.003056, about a mean of 0.00863. The fundamental moves 2.6 cents, the 24th partial about 224." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What a 35 % error in B costs, partial by partial</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What a 35 % error in B costs, partial by partial</text><line x1="58" x2="546" y1="246.4" y2="246.4" style="stroke:var(--line)"/><text x="52" y="250.4" text-anchor="end" style="fill:var(--muted)">-200</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--line)"/><text x="52" y="207.7" text-anchor="end" style="fill:var(--muted)">-100</text><line x1="58" x2="546" y1="163.1" y2="163.1" style="stroke:var(--line)"/><text x="52" y="167.1" text-anchor="end" style="fill:var(--muted)">-5</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="158.9" y2="158.9" style="stroke:var(--line)"/><text x="52" y="162.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--line)"/><text x="52" y="122.3" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="75.6" y2="75.6" style="stroke:var(--line)"/><text x="52" y="79.6" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="121.7" x2="121.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="121.7" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="206.5" x2="206.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="206.5" y="289" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="291.4" x2="291.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="291.4" y="289" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="376.3" x2="376.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="376.3" y="289" text-anchor="middle" style="fill:var(--muted)">16</text><line x1="461.1" x2="461.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="461.1" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Partial number n</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Frequency shift (cents)</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="58" x2="546" y1="118.3" y2="118.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="113.3" text-anchor="end" style="fill:var(--muted)">one semitone</text><line x1="58" x2="546" y1="203.7" y2="203.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><path d="M58 159.9L79.2 156.7L100.4 151.7L121.7 145.5L142.9 138.5L164.1 131.2L185.3 124L206.5 117.1L227.7 110.7L249 104.9L270.2 99.6L291.4 94.8L312.6 90.5L333.8 86.7L355 83.4L376.3 80.4L397.5 77.7L418.7 75.3L439.9 73.2L461.1 71.3L482.3 69.6L503.6 68.1L524.8 66.8L546 65.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 162.1L79.2 165.4L100.4 170.6L121.7 177.2L142.9 185L164.1 193.4L185.3 202.1L206.5 210.8L227.7 219.2L249 227.2L270.2 234.7L291.4 241.7L312.6 248.2L333.8 254L355 259.4L376.3 264.3L397.5 268.7L418.7 272.7L439.9 276.3L461.1 279.6L482.3 282.6L503.6 285.3L524.8 287.8L546 290.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">B error +3.056 × 10⁻³</text><line x1="235.2" x2="247.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="251.2" y="40" style="fill:var(--muted)">B error −3.056 × 10⁻³</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Changing the inharmonicity coefficient by the paper's root-mean-square error of 3.056 × 10⁻³, about the data set's mean of 8.63 × 10⁻³, and reading the result in cents for each of the 24 modelled partials. Computed from the stiff-string formula the Instrument harmonics analyser uses.</figcaption></figure>
<!-- /fig:cents -->

This is not a criticism of the model, which may well be better than its own summary statistic on most notes — an RMS error pools the whole data set, and the treble keys where B is largest will dominate it. It is a criticism of reporting a squared error in a parameter that enters a square root quadratically in *n*. One number in cents for the highest modelled partial would say more than either figure in the paper, and takes one line to compute.

### At 24 kHz, the 24th partial often does not exist

The model synthesises 24 partials and runs at 24 kHz, so everything must fit below the Nyquist frequency of 12 kHz. For a *harmonic* string that is comfortable: the highest key in the paper's range is B4 at 493.88 Hz, and its 24th harmonic would be 11,853 Hz — just inside. Across the whole C3-to-B4 range, all 24 harmonics fit, with 147 Hz to spare at the top.

Add the data set's own mean inharmonicity and that margin vanishes. At B = 8.63 × 10⁻³, partial 24 is stretched by √(1 + 576B) = 2.44, so:

| Key | f₀ | Partial 24 at B = 8.63 × 10⁻³ | Partials under 12 kHz |
|---|---|---|---|
| C3 (MIDI 48) | 130.81 Hz | 7,672 Hz | 24 |
| G♯3 (MIDI 56) | 207.65 Hz | 12,178 Hz | 23 |
| C4 (MIDI 60) | 261.63 Hz | 15,343 Hz | 20 |
| B4 (MIDI 71) | 493.88 Hz | 28,964 Hz | **14** |

The first key to lose a partial is MIDI 56, a third of the way up the range, and at the top key **ten of the 24 modelled partials are above the Nyquist frequency**. We checked this twice: once from the formula, and once by synthesising each note with the tool's own `synth`, taking its spectrum at 24 kHz with a 16,384-point Hann transform and asking the tool's `harmonicSeries` how many partials it can find. It found exactly 24, 20 and 14 for C3, C4 and B4 — the same answer, arrived at from the spectrum rather than from algebra.

<!-- fig:nyq -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Across the paper's key range all 24 harmonics of a perfectly harmonic string fit below 12 kHz, but with the data set's mean inharmonicity the count falls from 24 to 14." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How many of the 24 modelled partials fit under 12 kHz</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How many of the 24 modelled partials fit under 12 kHz</text><line x1="58" x2="546" y1="235.5" y2="235.5" style="stroke:var(--line)"/><text x="52" y="239.5" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="209" y2="209" style="stroke:var(--line)"/><text x="52" y="213" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="546" y1="182.5" y2="182.5" style="stroke:var(--line)"/><text x="52" y="186.5" text-anchor="end" style="fill:var(--muted)">16</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">18</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">22</text><line x1="58" x2="546" y1="76.5" y2="76.5" style="stroke:var(--line)"/><text x="52" y="80.5" text-anchor="end" style="fill:var(--muted)">24</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">48</text><line x1="142.9" x2="142.9" y1="262" y2="266" style="stroke:var(--muted)"/><text x="142.9" y="279" text-anchor="middle" style="fill:var(--muted)">52</text><line x1="227.7" x2="227.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="227.7" y="279" text-anchor="middle" style="fill:var(--muted)">56</text><line x1="312.6" x2="312.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="312.6" y="279" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="397.5" x2="397.5" y1="262" y2="266" style="stroke:var(--muted)"/><text x="397.5" y="279" text-anchor="middle" style="fill:var(--muted)">64</text><line x1="482.3" x2="482.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="482.3" y="279" text-anchor="middle" style="fill:var(--muted)">68</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">71</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">MIDI note number (C3 = 48 to B4 = 71)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Partials below the Nyquist frequency</text><line x1="227.7" x2="227.7" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="231.7" y="62" text-anchor="start" style="fill:var(--muted)">first key to lose one</text><path d="M58 76.5L79.2 76.5L100.4 76.5L121.7 76.5L142.9 76.5L164.1 76.5L185.3 76.5L206.5 76.5L227.7 76.5L249 76.5L270.2 76.5L291.4 76.5L312.6 76.5L333.8 76.5L355 76.5L376.3 76.5L397.5 76.5L418.7 76.5L439.9 76.5L461.1 76.5L482.3 76.5L503.6 76.5L524.8 76.5L546 76.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 76.5L79.2 76.5L100.4 76.5L121.7 76.5L142.9 76.5L164.1 76.5L185.3 76.5L206.5 76.5L227.7 89.8L249 89.8L270.2 103L291.4 116.3L312.6 129.5L333.8 129.5L355 142.8L376.3 142.8L397.5 156L418.7 169.3L439.9 169.3L461.1 182.5L482.3 182.5L503.6 195.8L524.8 195.8L546 209" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Harmonic string (B = 0)</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="265.6" y="40" style="fill:var(--muted)">Mean inharmonicity (B = 0.00863)</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. How many of the model's 24 partials fall below the 12 kHz Nyquist frequency of its 24 kHz working rate, across its own C3-to-B4 key range, with and without the data set's mean inharmonicity. A computation from the paper's stated parameters.</figcaption></figure>
<!-- /fig:nyq -->

This matters for the training as much as for the output. A loss computed on a 24-partial synthesis cannot constrain partials that the sample rate cannot represent, so for the upper half of the key range the model's B is being fitted from fewer and fewer partials — exactly where B is largest and hardest to pin down. It also explains why a mean squared error in B would be dominated by the treble.

### The tool recovers B exactly, when you tell it the fundamental

Run a synthesised note with the paper's mean B through the tool's whole chain — spectrum, peak picking with parabolic interpolation, then the straight-line fit of (fₙ/n)² against n² that gives f₀ and B — and the recovery is essentially perfect:

| Note | f₀ in | f₀ recovered | B in | B recovered | Partials found |
|---|---|---|---|---|---|
| C3 | 130.813 Hz | 130.810 Hz | 8.63 × 10⁻³ | 8.6305 × 10⁻³ | 24 |
| C4 | 261.626 Hz | 261.630 Hz | 8.63 × 10⁻³ | 8.6295 × 10⁻³ | 20 |
| B4 | 493.883 Hz | 493.878 Hz | 8.63 × 10⁻³ | 8.6304 × 10⁻³ | 14 |

There is one catch, and it is worth knowing before you point the tool at a real piano. The tool's automatic fundamental finder matches candidate harmonics within 3 % of whole multiples. At B = 8.63 × 10⁻³ the third partial is already 3.8 % sharp and the sixth is 14 % sharp, so the search loses them and settles on a fundamental that is **about 23.7 cents too high**, for C3 and for B4 alike. On a gently stretched string it is fine: the tool's own example tone has B = 3 × 10⁻⁴, and the automatic value is only 0.79 cents high. The cure is the field the tool provides for it — type the fundamental in, and B comes back to four figures. The three rows above used a typed fundamental.

### The stated FFT resolution checks out

A small consistency check, since the paper quotes both window lengths and a resolution. A transform's bin spacing is the sample rate over the number of points, so the quoted **2 Hz** resolution at 24 kHz needs 12,000 points, which is 0.5 s of audio — available, since the notes are 2.5 s long. The multi-resolution training loss uses 512, 1,024 and 2,048-point windows, which give 46.9, 23.4 and 11.7 Hz. Those are the training windows; the 2 Hz figure belongs to the figures. Both are self-consistent, and the gap between them is the usual one between a loss you can backpropagate and a spectrum you can look at.

| Check | Paper | Tool result |
|---|---|---|
| RMS error in B | MSE 9.34 × 10⁻⁶ | 3.056 × 10⁻³, i.e. 35 % of the mean B |
| Effect on the fundamental | cent deviation 0.00567 | 2.6 cents from the B error alone |
| Effect on partial 24 | not reported | 223.7 cents |
| Partials under 12 kHz at B4 | 24 modelled | 14 |
| First key to lose a partial | not reported | MIDI 56 (G♯3) |
| 24th harmonic of B4 if B = 0 | not reported | 11,853 Hz (fits) |
| 2 Hz FFT resolution at 24 kHz | stated | needs 12,000 points, 0.50 s |
| Training window resolutions | 512 / 1024 / 2048 points | 46.9 / 23.4 / 11.7 Hz |

## How we made the graphs

Both charts and every number come from `scripts/blog-figures/piano-model-inharmonicity-error-partials-cents-nyquist-limit.mjs` in fibub's public code. It imports `synth`, `spectrum`, `peaks`, `fundamental`, `harmonicSeries` and `noteOf` from `src/lib/sci/harmonics.ts`, the maths behind the [[harmonics-analyser]]: `synth` builds a stiff-string tone at a given f₀ and B, and `harmonicSeries` performs the straight-line fit that recovers them.

Where the inputs come from:

- B = 8.63 × 10⁻³, the B mean squared errors, the cent deviations, 24 partials, 24 kHz, the 512/1024/2048 windows, the 2 Hz resolution and the C3-to-B4 key range: all stated in the paper's text and Tables 1 and 2.
- The equal-tempered fundamentals come from the paper's own formula, 440 × 2^((MIDI − 69)/12).
- The synthesised notes are **our test tones**, built from the paper's parameters with 1/n amplitudes and a small noise floor (**our assumptions**, since the paper gives neither). They are not the paper's audio and not its model's output.
- The 5-cent "just noticeable" line on Figure 1 is a customary psychoacoustic scale, **our reference value**, not a figure from the paper.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/harmonics-analyser.mjs` on every change, pinning the spectrum and the fit against NumPy and SciPy:

- The Hann, Hamming, Blackman and rectangular spectra of a synthetic tone must match `numpy.fft.rfft` with SciPy's windows, the five strongest parabolically interpolated peaks must match NumPy, and the spectral centroid must come out at 1340.861 Hz.
- On a stretched tone, f₀ = 220.0 Hz and B = 0.000400 must be recovered from 12 partials, and the automatic fundamental must land within 0.1 % for low, clarinet-like, weak-fundamental, high and flat-spectrum tones.
- `noteOf` must name 440 Hz as A4, 261.63 Hz as C4 and 445 Hz as A4 + 19.6 cents.

New with this article, in the same file:

- The paper's own reconciliation: a 130.813 Hz tone with 24 partials at B = 8.63 × 10⁻³, sampled at 24 kHz, must give the tool back B = 8.6305 × 10⁻³ and f₀ = 130.810 Hz with all 24 partials found.
- The same parameters at B4 (493.883 Hz) must find exactly **14** partials, because partial 15 is above 12 kHz — so the Nyquist count is locked to the stiff-string formula.
- A B error of 3.056 × 10⁻³ on a mean B of 8.63 × 10⁻³ must move partial 1 by 2.6 cents and partial 24 by 223.7 cents.
- The automatic fundamental finder must come out 23.68 cents high on that C3 tone, so that if someone later widens its 3 % matching window, the test says the behaviour changed rather than letting it drift silently.

## Check it yourself

You can see the whole mechanism on the [[harmonics-analyser]] page with its own built-in tone, which is a stiff string at 110 Hz with B = 3 × 10⁻⁴. The values below are what the tool returns for exactly these settings.

1. In the *Sound* card press **Use the example**. The page synthesises the tone; nothing is uploaded.
2. Leave *Analyse from (s)* at **0.1**, *Length (s)* at **1**, *FFT size* at **16384**, *Window* on **Hann**, *Harmonics to find* at **16**, *Fundamental (Hz, blank = find it)* **empty** and *Ignore peaks more than (dB below the top)* at **60**.
3. The *Harmonics* card reports a fundamental of about **109.99 Hz** (named **A2**, about 0.1 cents flat) and an inharmonicity **B ≈ 3.01 × 10⁻⁴**, with **16 of 16** partials found. The drawn value is 3 × 10⁻⁴.
4. In the harmonics table, read the *cents* column: partial 8 is about **+16.6 cents** sharp of a whole multiple, and partial 16 about **+64.2 cents**. That is what B = 0.0003 does — small, and already most of a semitone by partial 16.
5. Change *Harmonics to find* to **24**. B settles at **3.00 × 10⁻⁴** and partial 24 appears at about **+138 cents**: more than a whole semitone above the harmonic it would sit on if the string were ideal.
6. Now type **110** into *Fundamental (Hz, blank = find it)*. The fit barely moves, because this string is only gently stretched. On a treble piano note, where B is a hundred times larger, that same field is the difference between a sensible answer and one 24 cents out.

## What researchers can use it for

- **Quote model errors in cents at the highest partial you model**, not as a mean squared error in B. One line of the stiff-string formula converts between them, and the two differ by two orders of magnitude.
- **Check your sample rate against your partial count** before training. Highest partial × √(1 + B n²) must stay under half the sample rate across the whole key range, and inharmonicity, not pitch, is what breaks it.
- **Measure B from your own recordings** with [[harmonics-analyser]]: it fits f₀ and B from the straight line of (fₙ/n)² against n², which is far more robust than reading two partials.
- **Type the fundamental when the string is stiff.** Automatic pitch detection that matches whole multiples will read a few tens of cents sharp on strongly inharmonic notes.
- **Convert stretch to tuning language** with [[tuning-calculator]], which turns ratios into cents and compares them with equal temperament and with just intervals — useful when deciding whether a modelling error is audible.

## The fine print

- We have not run or reimplemented the paper's model. Every figure here is arithmetic on values the paper prints, or a measurement of fibub's own synthesised tones.
- The mean B of 8.63 × 10⁻³ is a data-set average. B varies by a factor of two thousand across a real piano, so the per-note picture will differ; the paper's own range is 0.0002 to 0.4.
- Because the reported B error is an RMS over the whole data set, the per-note error is smaller on some notes and larger on others. The cent figures here say what that *average* error implies, not what the worst note does.
- The just-noticeable difference of about 5 cents depends on register, level and duration. It is used here only as a yardstick.
- The tool's partial counts come from synthesised tones with 1/n amplitudes and a −60 dB peak floor. A real recording with a steeper roll-off would lose high partials to the noise floor before it lost them to Nyquist.
