---
title: "A published GEO satellite BPSK error-rate table sits at 0.5 at every Eb/N0"
summary: "A 2026 paper simulates a geostationary BPSK link and prints error rates near 0.5 from 0 to 12 dB. We recompute the curve and find where the 78 dB went."
tools: [constellation-ber, link-budget-calculator, satellite-tracker, uncertainty-calculator]
updated: 2026-11-30
sources:
  - "Achar V, Naragund P, Pughal P, Nataraj V (2026), Computational analysis of GEO satellite communication performance, E3S Web of Conferences 692: 05006 (ISPES 2025), doi:10.1051/e3sconf/202669205006. Licence read verbatim from the publisher's PDF and confirmed on Crossref, 2026-11-30: 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0'. Values used here: uplink 14 GHz, downlink 12 GHz, GEO altitude 35,786 km, Earth radius 6,371 km, transmit power 50 dBW, transmit antenna gain 35 dBi, satellite antenna gain 30 dBi (receive and transmit), earth-station receive gain 40 dBi, miscellaneous losses 2 dB, BPSK, 100,000 Monte Carlo samples, Eb/N0 swept 0 to 12 dB in 2 dB steps, computed link Eb/N0 of -43.25 dB (uplink) and -179.55 dB (downlink), and the bit error rates printed in its Tables 3 and 4."
  - "Exact BPSK bit error rate P = Q(sqrt(2 Eb/N0)): Proakis, J. G. (2001), Digital Communications, 4th edition, McGraw-Hill. Boltzmann constant 1.380649e-23 J/K and speed of light 299,792,458 m/s (SI defined values)."
paper:
  title: "Computational analysis of GEO satellite communication performance"
  authors: "Achar V, Naragund P, Pughal P, Nataraj V"
  journal: "E3S Web of Conferences"
  year: 2026
  doi: "10.1051/e3sconf/202669205006"
  url: "https://doi.org/10.1051/e3sconf/202669205006"
  licence: "CC BY 4.0"
  reviewed: true
---

A geostationary satellite sits 35,786 km above the equator, which is far enough that the radio signal loses more than 200 dB on the way. A 2026 conference paper in *E3S Web of Conferences* works through that link for a 14 GHz uplink and a 12 GHz downlink, then runs a Monte Carlo simulation of BPSK — the simplest digital modulation, one bit per symbol — and prints the bit error rate at Eb/N0 values from 0 to 12 dB. Every printed value is about 0.5. BPSK in Gaussian noise cannot behave that way, and a bit error rate of 0.5 is what you get by guessing, so the table is worth taking apart. This article recomputes the exact BPSK curve with the [[constellation-ber]] simulator, redoes the free-space loss and link budget alongside the [[link-budget-calculator]], and locates the discrepancy to a single term. For where a geostationary satellite actually is in your sky, see the [[satellite-tracker]].

## The paper in brief

The authors model an end-to-end geostationary link. They state the slant range (35,786 km, so a satellite directly overhead), the two frequencies, a transmit power of 50 dBW, a transmit antenna gain of 35 dBi, satellite antenna gains of 30 dBi in each direction, an earth-station receive gain of 40 dBi, and 2 dB of miscellaneous losses. They report free-space path losses "of more than 200 dB on both uplink and downlink", and compute **Eb/N0 of −43.25 dB on the uplink and −179.55 dB on the downlink**.

They then describe the standard Monte Carlo recipe — map random bits to BPSK symbols, add Gaussian noise, decide by sign, count disagreements, with 100,000 samples — and sweep Eb/N0 from 0 to 12 dB in 2 dB steps. Their Table 3 gives a total bit error rate of about 0.4985, 0.4982, 0.5008, 0.4997, 0.4993, 0.4990 and 0.4994 at 0, 2, 4, 6, 8, 10 and 12 dB. Table 4 repeats the sweep with separate uplink, downlink and total columns, all in the same narrow range. The text says the curves "remain nearly flat across the entire Eb/N0 range, with only minor fluctuations around 0.498-0.503", and concludes that the simulation is in "agreement with theoretical results on BPSK performance predictions", recommending that transmitter power be raised by 40 to 50 dB.

The paper also writes its own governing equation, BER = Q(√(2Eb/N0)), which is the exact result for BPSK in additive white Gaussian noise. So the paper supplies both the formula and the numbers that are supposed to follow from it, which makes the check completely closed: no assumption is needed to test the table against the paper's own equation.

## Checked with the tools

### 1. The theoretical curve the table should follow

The BER simulator's `theory` function evaluates exactly the paper's equation. Over 0 to 12 dB the bit error rate falls by seven and a half orders of magnitude:

| Eb/N0 | BPSK theory | Paper, total BER | Paper ÷ theory |
|---|---|---|---|
| 0 dB | 0.0786 | 0.4985 | 6.3 |
| 2 dB | 0.0375 | 0.4982 | 13 |
| 4 dB | 0.0125 | 0.5008 | 40 |
| 6 dB | 2.39 × 10⁻³ | 0.4997 | 209 |
| 8 dB | 1.909 × 10⁻⁴ | 0.4993 | 2,615 |
| 10 dB | 3.872 × 10⁻⁶ | 0.4990 | 128,900 |
| 12 dB | 9.006 × 10⁻⁹ | 0.4994 | 5.5 × 10⁷ |

<!-- fig:ber -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The theoretical BPSK bit error rate falls from 0.0787 at 0 dB to 9.0e-9 at 12 dB, while the published table stays near 0.5 at every Eb/N0." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>BPSK bit error rate: theory and the published table</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">BPSK bit error rate: theory and the published table</text><line x1="58" x2="546" y1="54.6" y2="54.6" style="stroke:var(--line)"/><text x="52" y="58.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="100.9" y2="100.9" style="stroke:var(--line)"/><text x="52" y="104.9" text-anchor="end" style="fill:var(--muted)">1e-2</text><line x1="58" x2="546" y1="147.1" y2="147.1" style="stroke:var(--line)"/><text x="52" y="151.1" text-anchor="end" style="fill:var(--muted)">1e-4</text><line x1="58" x2="546" y1="193.4" y2="193.4" style="stroke:var(--line)"/><text x="52" y="197.4" text-anchor="end" style="fill:var(--muted)">1e-6</text><line x1="58" x2="546" y1="239.6" y2="239.6" style="stroke:var(--line)"/><text x="52" y="243.6" text-anchor="end" style="fill:var(--muted)">1e-8</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="145.1" x2="145.1" y1="272" y2="276" style="stroke:var(--muted)"/><text x="145.1" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="232.3" x2="232.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="232.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="319.4" x2="319.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="319.4" y="289" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="406.6" x2="406.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="406.6" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="493.7" x2="493.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="493.7" y="289" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Eb/N0 (dB)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Bit error rate</text><line x1="58" x2="546" y1="61.6" y2="61.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="56.6" text-anchor="end" style="fill:var(--muted)">a coin flip (0.5)</text><path d="M58 80.2L65 80.8L71.9 81.4L78.9 82.1L85.9 82.8L92.9 83.5L99.8 84.3L106.8 85.1L113.8 85.9L120.7 86.7L127.7 87.6L134.7 88.5L141.7 89.5L148.6 90.5L155.6 91.5L162.6 92.6L169.5 93.7L176.5 94.8L183.5 96.1L190.5 97.3L197.4 98.6L204.4 100L211.4 101.4L218.3 102.9L225.3 104.5L232.3 106.1L239.3 107.8L246.2 109.5L253.2 111.4L260.2 113.3L267.1 115.3L274.1 117.3L281.1 119.5L288.1 121.8L295 124.1L302 126.6L309 129.2L315.9 131.8L322.9 134.6L329.9 137.6L336.9 140.6L343.8 143.8L350.8 147.2L357.8 150.6L364.7 154.3L371.7 158.1L378.7 162L385.7 166.2L392.6 170.5L399.6 175L406.6 179.8L413.5 184.7L420.5 189.9L427.5 195.3L434.5 200.9L441.4 206.9L448.4 213L455.4 219.5L462.3 226.2L469.3 233.3L476.3 240.7L483.3 248.4L490.2 256.5L497.2 264.9L504.2 273.7L511.1 283L518.1 292.7L525.1 302.8L532.1 313.3L539 324.4L546 336" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="58" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="127.7" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="197.4" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="267.1" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="336.9" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="406.6" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="476.3" cy="61.6" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="58" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="127.7" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="197.4" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="267.1" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="336.9" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="406.6" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><circle cx="476.3" cy="61.6" r="2.2" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">BPSK in AWGN (theory)</text><circle cx="240.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="251.2" y="40" style="fill:var(--muted)">Paper, total BER</text><circle cx="381.4" cy="36" r="4" style="fill:var(--ink)"/><text x="392.4" y="40" style="fill:var(--muted)">Paper, uplink BER</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The exact BPSK bit error rate in additive white Gaussian noise, from the BER simulator's maths, against the two BER columns printed in the paper. Theory falls by seven and a half orders of magnitude over the same 12 dB; the published points do not move.</figcaption></figure>
<!-- /fig:ber -->

Figure 1 puts the two side by side on a logarithmic axis. The printed points sit on the 0.5 line — the error rate of a receiver that ignores the signal and tosses a coin — and so cannot be a BPSK result at the Eb/N0 values on the axis, whatever the implementation.

### 2. What the simulation really ran

The interesting question is not *that* the table is wrong but *which* Eb/N0 produced it. The paper's own computed link values answer it. Feeding them to the same exact formula:

- at **Eb/N0 = −43.25 dB** (the paper's uplink), BPSK theory gives **BER 0.49612**;
- at **Eb/N0 = −179.55 dB** (the paper's downlink), it gives **0.5 to within 6 × 10⁻¹⁰**.

Simulating 100,000 BPSK bits at −43.25 dB with the tool's seeded noise gives **0.49846**, with a 95 % Wilson interval of 0.4954 to 0.5016. So the printed numbers are what you get by simulating at the *link* Eb/N0 while labelling the rows with the *swept* Eb/N0. That single mix-up explains a flat table, a flat figure, and the paper's own sentence that the result "agrees with theory" — it does agree with theory, but with the theory at −43 dB, not at the 0 to 12 dB on the axis.

The match is not quite perfect, and the gap is informative. With 100,000 bits the standard error of a BER near 0.5 is **0.00158**. The seven printed uplink values average **0.49997**, while theory at the stated −43.25 dB is **0.49612**: that is 6.4 standard errors of the mean too high. The printed values are statistically indistinguishable from exactly 0.5, which is what you would see if the decided bits were independent of the transmitted bits — a detector comparing against a freshly drawn random sequence, for instance, or noise so large that the sign of the sample is decided by the noise alone. In other words the uplink column behaves like the −179.55 dB downlink, not like its own −43.25 dB.

### 3. A Monte Carlo of 100,000 bits could not have seen those rows anyway

There is a second, independent problem with the table. A simulation of 100,000 bits can only resolve error rates down to about 10⁻⁵. Running the tool's BPSK simulation with 100,000 symbols at 12 dB gives **zero bit errors**, and the tool reports the honest conclusion: "none seen: the rate is likely below 3.8 × 10⁻⁵". Theory says 9 × 10⁻⁹, which is about one error per 111 million bits. So the only two results a correct 100,000-sample run can print at 10 or 12 dB are "no errors" and a number near 10⁻⁵ from a single unlucky error — never 0.4994. Any BER table whose values stay measurable at 12 dB with 10⁵ samples has something wrong with it before the physics is even considered.

### 4. The free-space loss is right; the noise term is not

The paper's propagation arithmetic holds up. Using the SI speed of light and the stated 35,786 km:

| Quantity | Paper | Recomputed |
|---|---|---|
| Free-space loss, uplink 14 GHz | "more than 200 dB" | **206.44 dB** |
| Free-space loss, downlink 12 GHz | "more than 200 dB" | **205.11 dB** |
| One-way delay | 0.119 s (119.3 ms) | **119.37 ms** |

With the paper's own transmit power, gains and losses, the uplink received power is 50 + 35 + 30 − 206.44 − 2 = **−93.44 dBW**. For Eb/N0 to be −43.25 dB, the noise power in the bit bandwidth would have to be −50.19 dBW, that is **9.6 microwatts**. Thermal noise in a 36 MHz transponder at a 290 K system temperature (**our assumption**: the paper states neither bandwidth nor noise temperature) is −128.41 dBW. The paper's figure therefore implies a receiver **78.2 dB noisier than thermal** — a factor of 66 million in power. Nothing in the link budget is 78 dB out; the signal side checks exactly. The error is in the noise term alone, which is the usual symptom of mixing linear watts with decibel values when forming N0 = kT.

Figure 2 shows what the link really delivers. Eb/N0 depends on the data rate, which the paper does not state, so the honest answer is a curve rather than a number.

<!-- fig:ebn0 -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="With the paper’s transmit power, antenna gains and free-space loss, and a 290 K receiver, the uplink Eb/N0 falls from about 51 dB at 1 Mbps to 0.5 dB at 1 Tbps, never reaching the -43.25 dB the paper reports." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Uplink Eb/N0 against data rate, recomputed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Uplink Eb/N0 against data rate, recomputed</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">-50</text><line x1="58" x2="546" y1="232.9" y2="232.9" style="stroke:var(--line)"/><text x="52" y="236.9" text-anchor="end" style="fill:var(--muted)">-40</text><line x1="58" x2="546" y1="190.6" y2="190.6" style="stroke:var(--line)"/><text x="52" y="194.6" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="148.3" y2="148.3" style="stroke:var(--line)"/><text x="52" y="152.3" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="126" y2="126" style="stroke:var(--line)"/><text x="52" y="130" text-anchor="end" style="fill:var(--muted)">10.53</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="63.7" y2="63.7" style="stroke:var(--line)"/><text x="52" y="67.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">1e6</text><line x1="139.3" x2="139.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="139.3" y="271" text-anchor="middle" style="fill:var(--muted)">1e7</text><line x1="220.7" x2="220.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="220.7" y="271" text-anchor="middle" style="fill:var(--muted)">1e8</text><line x1="302" x2="302" y1="254" y2="258" style="stroke:var(--muted)"/><text x="302" y="271" text-anchor="middle" style="fill:var(--muted)">1e9</text><line x1="383.3" x2="383.3" y1="254" y2="258" style="stroke:var(--muted)"/><text x="383.3" y="271" text-anchor="middle" style="fill:var(--muted)">1e10</text><line x1="464.7" x2="464.7" y1="254" y2="258" style="stroke:var(--muted)"/><text x="464.7" y="271" text-anchor="middle" style="fill:var(--muted)">1e11</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">1e12</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Data rate (bits per second)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Eb/N0 (dB)</text><line x1="58" x2="546" y1="126" y2="126" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="121" text-anchor="end" style="fill:var(--muted)">10.53 dB: BER 1e-6</text><line x1="58" x2="546" y1="239.7" y2="239.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="234.7" text-anchor="end" style="fill:var(--muted)">the paper: −43.25 dB</text><path d="M58 41.4L66.1 43.6L74.3 45.7L82.4 47.8L90.5 49.9L98.7 52L106.8 54.1L114.9 56.2L123.1 58.4L131.2 60.5L139.3 62.6L147.5 64.7L155.6 66.8L163.7 68.9L171.9 71L180 73.2L188.1 75.3L196.3 77.4L204.4 79.5L212.5 81.6L220.7 83.7L228.8 85.8L236.9 88L245.1 90.1L253.2 92.2L261.3 94.3L269.5 96.4L277.6 98.5L285.7 100.6L293.9 102.8L302 104.9L310.1 107L318.3 109.1L326.4 111.2L334.5 113.3L342.7 115.4L350.8 117.6L358.9 119.7L367.1 121.8L375.2 123.9L383.3 126L391.5 128.1L399.6 130.2L407.7 132.4L415.9 134.5L424 136.6L432.1 138.7L440.3 140.8L448.4 142.9L456.5 145L464.7 147.2L472.8 149.3L480.9 151.4L489.1 153.5L497.2 155.6L505.3 157.7L513.5 159.8L521.6 162L529.7 164.1L537.9 166.2L546 168.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The uplink Eb/N0 implied by the paper's own transmit power, antenna gains, 14 GHz free-space loss and 2 dB of miscellaneous loss, with a 290 K receiver (our assumption), plotted against data rate. The dashed lines mark the 10.53 dB that BPSK needs for a bit error rate of one in a million and the −43.25 dB the paper reports.</figcaption></figure>
<!-- /fig:ebn0 -->

| Data rate | Uplink Eb/N0 (recomputed, 290 K) |
|---|---|
| 1 Mbit/s | **+50.5 dB** |
| 36 Mbit/s | **+35.0 dB** |
| 10 Gbit/s | **+10.5 dB** |

BPSK needs **10.53 dB** for a bit error rate of one in a million and **6.79 dB** for one in a thousand, both read straight off the tool. So this link, as specified, supports about **10 Gbit/s** at a bit error rate of 10⁻⁶ — and the paper's closing recommendation to raise transmit power by 40 to 50 dB is unnecessary. An 85 dBW EIRP into a 30 dBi satellite antenna is a strong Ku-band uplink, not a power-limited one.

| Paper says | Tool gives |
|---|---|
| BER ≈ 0.4994 at Eb/N0 = 12 dB | 9.006 × 10⁻⁹ (exact), and 0 errors in 10⁵ simulated bits |
| "agreement with theoretical BPSK predictions" | agreement only with theory at −43 dB, not at the plotted 0-12 dB |
| uplink Eb/N0 −43.25 dB | +35.0 dB at 36 Mbit/s with a 290 K receiver (our assumption) |
| raise transmitter power by 40-50 dB | not needed: 10.53 dB is enough for BER 10⁻⁶ |
| free-space loss > 200 dB | 206.44 dB up, 205.11 dB down |

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/geo-satellite-bpsk-ber-table-link-budget-audit.mjs` in fibub's public code. From `src/lib/sci/eng-modem.ts`, the maths behind the [[constellation-ber]] tool, it uses:

- `theory('bpsk', ebn0)` for the exact bit and symbol error rates (Q(√(2Eb/N0)), with Q from the complementary error function),
- `simulate('bpsk', ebn0, n, seed)` for the seeded Monte Carlo, which maps random bits to symbols, adds Gaussian noise of variance N0/2 per dimension and decides by minimum distance,
- `wilson(errors, bits)` for the 95 % interval on a measured rate,
- `ebn0For('bpsk', target)` for the Eb/N0 that a target BER needs.

The link budget is worked in the script from the paper's stated powers, gains, losses, frequencies and range, with the SI speed of light and Boltzmann constant. The data-rate axis, the 290 K system noise temperature and the 36 MHz transponder bandwidth are **our assumptions**, because the paper gives no bandwidth, data rate or noise temperature; they are stated wherever they are used. The paper's BER values are facts quoted from its text, not a copied table: we list them beside our own recomputation.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/constellation-ber.mjs` on every change to fibub. It pins the simulator against independent references:

- `theory` must match `scipy.special.erfc` for BPSK and QPSK and an independent exact Gray-QAM formula for 16-QAM and 64-QAM, to one part in a million: BPSK at 4 dB must give 0.012500818040737566, and at 8 dB 1.9090777407599314 × 10⁻⁴.
- The seeded simulation of 200,000 symbols must bracket both theory and a separate NumPy Monte Carlo at 4 and 8 dB for all five schemes, using a 4.5-sigma Wilson interval.
- `ebn0For('bpsk', 1e-6)` must be 10.5298 dB, and the Wilson interval for 10 errors in 1,000 trials must be 0.005441 to 0.018310.
- New with this article: BPSK theory at the paper's own link values must give **0.4961192 at −43.25 dB** and **0.5 − 5.94 × 10⁻¹⁰ at −179.55 dB**; the free-space loss at 14 GHz over 35,786 km must be **206.4446 dB**; and a 100,000-symbol BPSK run at 12 dB must produce **no bit errors at all**, so a table printing a measurable rate there cannot come from that sample size.

## Check it yourself

On the [[constellation-ber]] page, in the *Signal and noise* card:

1. Set *Modulation* to **BPSK (1 bit per symbol)**, *Eb/N0 (dB)* to **12**, *Symbols to simulate* to **100,000** and *Random seed* to **1**. The headline reads **BPSK at 12 dB: BER 0 measured, 9.01e−9 in theory**, and *Bit errors* says **0 in 100,000 bits — none seen: the rate is likely below 3.84e−5**. That is the row the paper prints as 0.4994.
2. Change *Symbols to simulate* to **1,000,000** and set *Eb/N0 (dB)* to **10**. Now a handful of errors appear and the measured rate lands near the theoretical 3.87 × 10⁻⁶.
3. Read *Eb/N0 for BER 10⁻⁶* in the same card: **10.53 dB**, with 6.79 dB for 10⁻³ in the small print. Those are the numbers a link budget has to beat.
4. Set *Eb/N0 (dB)* to **−10**, the lowest the tool accepts. The BER is **0.327**, still well short of 0.5 — a BPSK receiver 10 dB under the noise is bad, not useless. Typing **−43.25** is refused with "Give Eb/N0 between −10 and 40 dB", which is itself the point: −43 dB is not a communications link.
5. In *Error rate against Eb/N0*, set *From* **0**, *To* **14**, *Step* **2** and *Symbols per point* **500,000**, and compare the shape of the dots with the flat line in the paper's figure.

## What researchers can use it for

- **Sanity-check any published BER table** in one minute: read the modulation and the Eb/N0 column, and compare against the exact curve before trusting the rest of the paper.
- **Check whether a Monte Carlo had enough samples**: a BER of 10⁻⁸ needs of the order of 10⁹ bits, and the Wilson interval says so plainly.
- **Convert a link budget into a modulation choice**: take Eb/N0 from the budget, then read which of BPSK, QPSK, 8-PSK, 16-QAM or 64-QAM clears your target BER with margin.
- **Teach the difference between Eb/N0 and C/N**, and why a flat BER against Eb/N0 is always a bug, with a scatter plot of the received constellation to show why.
- **Audit the noise term of a budget** by inverting it: work out what noise power the reported Eb/N0 implies, and compare it with kTB. An answer that is tens of decibels off locates the mistake at once.

## The fine print

- The paper gives no bandwidth, data rate or system noise temperature, so our 36 MHz and 290 K are **assumptions**, stated at each use. They affect the recomputed Eb/N0 but not the 78 dB discrepancy, which is far larger than any reasonable choice of either.
- The transponder is modelled as transparent and the two hops are treated separately, as the paper does. A real end-to-end budget combines the two Eb/N0 values reciprocally.
- We did not model rain fade, pointing loss or antenna noise. All of them make a real link worse, none by 78 dB.
- The diagnosis in section 2 is an inference from the numbers, not something the paper states. What is certain is that the printed values match BPSK at the paper's own link Eb/N0 and not at the Eb/N0 labelling the rows.
- Our simulated BER values use fibub's seeded noise, so they repeat exactly; a different seed moves them by about one standard error.
