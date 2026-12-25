---
name: Lock-in amplifier
num: 3966
shelf: science
code: T1667
section: general-physics-lab-helpers
title: "Lock-in amplifier: digital lock-in on recorded data, time constants and filter slopes online"
summary: "Dual-phase digital lock-in for recorded or simulated data: X, Y, R and phase against time, time constant and 6 to 24 dB/octave filters, noise bandwidth and settling time."
status: live
ads: false
order: 3964
icon: sliders
works: offline
updated: 2026-12-08
related: [fft-workbench, signal-smoother, digital-filter-designer, allan-deviation, oscilloscope-viewer]
sources:
  - "Stanford Research Systems, SR830 DSP Lock-In Amplifier manual: reference, filters, time constants, equivalent noise bandwidth (the conventions used here)."
  - "Zurich Instruments, principles of lock-in detection and the SHFQA/MFLI documentation: demodulator filter orders."
  - "P. Horowitz and W. Hill, The Art of Electronics, 3rd ed. (2015), section 8.12: lock-in detection."
flow:
  - { icon: sliders, label: "Load signal" }
  - { icon: curve, label: "Set τ, slope" }
  - { icon: check, label: "Read X, Y" }
---

## What it does

A lock-in amplifier pulls a small signal out of noise by multiplying the measurement with a reference at the signal's frequency and averaging. Anything not at the reference frequency averages away; what remains are two numbers that vary slowly: X (in phase) and Y (in quadrature), or equivalently the amplitude R and the phase θ. This tool does what the demodulator of an SR830 or a Zurich Instruments lock-in does, but on data you have already recorded with a scope, a sound card or a data logger. Paste a time column and a signal column (and optionally a reference column), pick the harmonic, the time constant and the filter slope, and read X, Y, R and θ against time.

Because the filter is the whole story, the tool also tells you what your settings cost and buy: the equivalent noise bandwidth, the 99 % settling time, the noise density implied by the scatter, and a table showing how other time constants trade noise for speed. The built-in simulator generates a sine of known amplitude and phase buried in white noise, 1/f noise and an unwanted interferer, so you can see a 1 mV signal appear from noise twice as large and watch the interferer leak through when the time constant is too short. The next steps are usually to check the spectrum of the recording with the [[fft-workbench]], to design a sharper filter in the [[digital-filter-designer]], or to see how stable the measured value is over hours with the [[allan-deviation]] tool.

## How to use it

1. Leave "Simulated" selected to see a result at once, or choose "My own recording" and paste or open a CSV, TSV or text file (up to a million rows). Choose the time column (or give the sample interval) and the signal column. If you recorded the reference too, choose that column.
2. Set the reference frequency f in hertz. "Find f from the signal" takes the strongest line of the recording.
3. Choose the time constant τ and the slope (6, 12, 18 or 24 dB per octave). Longer τ and steeper slopes give less noise but a slower response.
4. Read the table of X, Y, R and θ (mean and scatter after the filter has settled), the plots against time, and the trade-off table. Copy the result, download X, Y, R, θ as CSV, or download the figures.

## What each setting does

- **Reference source**: internal frequency (a perfect sine at f), a sine fitted to the recorded reference column (frequency and phase found by least squares, best for a steady reference), or a software phase-locked loop that follows the recorded reference if its frequency wanders.
- **Harmonic**: 2f or 3f multiplies by a reference at twice or three times the frequency, to measure harmonics such as the second harmonic of a modulated signal.
- **Reference phase shift**: rotates X and Y, like the phase knob of the instrument. Set it so that the signal lands in X and Y is near zero.
- **Time constant τ and slope**: n equal RC stages, each with time constant τ, as in the instruments. A signal at a distance Δf from the reference is attenuated by (1 + (2πΔfτ)²)^(−n/2).
- **PLL bandwidth**: how fast the loop follows the reference (default f ÷ 50).

## Method

With signal A sin(2πft + θs) and reference sin(2πft + θr), the products v·sin and v·cos contain a constant (A/2)cos(θs−θr) or (A/2)sin(θs−θr) plus terms at 2f. Low-pass filtering and a factor 2 give X = A cos(θs−θr) and Y = A sin(θs−θr), so R = √(X²+Y²) and θ = atan2(Y, X) (peak amplitudes). The filter is n cascaded one-pole stages with the exact discretisation y ← y + (1−e^(−Δt/τ))(x−y), starting at zero like a freshly started instrument. The equivalent noise bandwidth of n stages is C(2n−2, n−1)/(4ⁿ τ): 1/(4τ), 1/(8τ), 3/(32τ) and 5/(64τ). White noise of density e (V/√Hz, one-sided) gives a scatter of e√(2·ENBW) on peak-scaled X and Y. The 99 % settling time is when the step response 1 − e^(−t/τ) Σ (t/τ)ᵏ/k! reaches 0.99: 4.605τ, 6.638τ, 8.406τ and 10.045τ.

## Worked example

The default simulation: a 1 mV signal at 1 kHz and 30°, white noise of 20 µV/√Hz (raw rms 2.2 mV, more than twice the signal), 1/f noise with a 10 Hz corner and a 0.5 mV interferer at 1004 Hz, sampled at 20 kHz for 4 s. With τ = 0.1 s and 12 dB per octave (ENBW 1.25 Hz, settling 0.664 s) the lock-in reads R = 1.010 mV, θ = 28.5°, with a scatter of 55 µV; with 24 dB per octave the scatter falls to 18 µV at the cost of a 1.0 s settling time. The interferer is 4 Hz from the reference, so the filter passes 0.5 mV × (1 + (2π·4·0.1)²)⁻¹ = 68 µV of it, which shows as a 4 Hz ripple in R. Moving the interferer away, or lengthening τ, removes it.

## Limits

A hardware lock-in measures in real time, has analog input stages, dynamic reserve, sync filters, auto-phase and input-noise specifications; this tool only processes recorded numbers. The noise density is estimated from the scatter of X and Y, which also counts interferers and 1/f noise, so it is an upper bound on the white density. Samples must be evenly spaced (the tool warns when a time column is not), and a signal that drifts in frequency needs the PLL or a reference column.

## FAQs

**Why is the result wrong at the start?** The filter starts from zero, so X and Y rise over the settling time (the vertical line in the plots). Averages use only the settled part.

**What time constant should I use?** The shortest one that gives the noise you can live with. Doubling τ lowers white noise by √2; steeper slopes help against interferers but settle more slowly.

**Why do X and Y change when I move the phase shift?** They are projections of the same vector onto rotated axes; R does not change.

**Does the sample rate matter?** It must be above 2.5 times the harmonic frequency; a rate of 10 to 20 times f keeps the product terms at 2f well separated from the baseband.
