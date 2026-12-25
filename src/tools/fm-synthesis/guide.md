---
name: FM synthesis
num: 4462
shelf: science
code: T2100
section: signal-processing
title: "FM synthesis: see and hear frequency modulation, Bessel sidebands and aliasing"
summary: "Set a carrier, a modulator and an index, then see the waveform, the spectrum of Bessel-function sidebands, Carson's bandwidth rule, the folding of negative and too-high sidebands, and hear the note, with AM and ring modulation for comparison."
seoTitle: "FM synthesis explained: sidebands, Bessel, Carson's rule"
status: live
ads: false
order: 4400
icon: wave
works: offline
updated: 2026-12-08
related: [fourier-visualiser, audio-spectrum-analyser, special-functions, beats-lab]
sources:
  - "J. M. Chowning, The synthesis of complex audio spectra by means of frequency modulation, Journal of the Audio Engineering Society 21 (1973), 526-534: the sideband formula, the ratio fc : fm and the brass and bell examples."
  - "J. R. Carson, Notes on the theory of modulation, Proceedings of the IRE 10 (1922): Carson's rule for the bandwidth of a frequency-modulated signal, 2(peak deviation + fm)."
  - "M. Abramowitz and I. A. Stegun, Handbook of Mathematical Functions (1964), chapter 9: values of J0, J1, J2 and the zeros of J0 (2.4048, 5.5201, 8.6537), which the tests of this tool use. The page computes Bessel functions itself from their integral form."
  - "Sound is made on your device from the numbers shown. Nothing is uploaded and nothing plays until you tap the button."
flow:
  - { icon: sliders, label: "Set tone" }
  - { icon: wave, label: "See lines" }
  - { icon: play, label: "Hear it" }
  - { icon: check, label: "Break it" }
---

## What it does

In frequency modulation a steady tone, the carrier at frequency fc, has its pitch pushed up and down by a second tone, the modulator at fm. How far the pitch swings is set by the index β. The result is not a wobbling pitch (unless fm is very slow, which is vibrato) but a new, richer tone. John Chowning showed in 1973 that this gives a whole family of sounds from three numbers, and it became the heart of the Yamaha DX7 synthesizers.

The maths is compact: sin(2π fc t + β sin(2π fm t)) is the same thing as a sum of pure tones at fc, fc ± fm, fc ± 2fm, and so on, with the n-th one having strength given by the Bessel function J<sub>n</sub>(β). This tool draws the waveform, the line spectrum with those strengths, and how the lines move as the index changes over a note. To follow the sums back to pure waves see the [[fourier-visualiser]], to look at real sounds use the [[audio-spectrum-analyser]], and to see the Bessel functions themselves go to [[special-functions]].

## How to use it

1. Pick a ready-made example (a pure tone, brass, a bell, vibrato, AM, ring modulation and four broken cases) or set fc, fm and β yourself. The ratio list sets fm for you.
2. Look at the waveform: two cycles of the modulator, with the fast carrier inside.
3. Read the spectrum. Up lines are positive, down lines are negative; orange lines were folded back. The table lists each line and where it lands.
4. Choose an index envelope (decay, pluck, swell...) and slide through the 2-second note to see the index and spectrum change; the picture below shows the whole note.
5. Tap Play to hear it. The volume starts low and nothing plays until you tap.

## What each setting does

- **Carrier fc** is the centre line of the spectrum, and the pitch you hear when the ratio is simple.
- **Modulator fm** is the spacing between the lines. At 6 Hz it is vibrato, at 50 Hz and above it is timbre.
- **Index β** is the peak frequency swing divided by fm. More index means more lines and a brighter tone. At β = 0 you get a pure tone.
- **Ratio fc : fm** decides whether the lines are harmonics. 1 : 1 and 1 : 2 give a clear pitch. 1 : 1.4 does not, which is what makes a bell.
- **Index envelope** changes β during the note: a decay makes bells and plucks, a swell makes brass.
- **Sample rate** is how many samples a second a computer would use. Lower it to hear and see aliasing.
- **AM and Ring** replace FM by amplitude modulation (three lines) and ring modulation (two lines, no carrier).

## Worked example

Take fc = 2,000 Hz, fm = 100 Hz and β = 5 (the "Carson's rule" example). The peak deviation is Δf = β fm = 500 Hz, so Carson's rule gives a bandwidth of 2(500 + 100) = 1,200 Hz, that is sidebands out to ±6 (β + 1 = 6). The strengths J<sub>n</sub>(5) for n = 0 to 6 are −0.178, −0.328, 0.047, 0.365, 0.391, 0.261 and 0.131, and the lines out to ±6 hold 99.4% of the power; keeping only ±4 would hold 82.3%. Raise β to 2.405 with the carrier at 440 Hz and J<sub>0</sub> = 0: the carrier line disappears and only sidebands are left.

## FAQs

**What happens to sidebands below 0 Hz?** A tone cannot have a negative frequency, so a sideband at, say, −100 Hz is the same as one at +100 Hz with its sign flipped. It folds back and adds to or subtracts from whatever is already there, which changes the sound. Try the "sidebands below 0 Hz fold back" example.

**What is aliasing?** A computer holds only fs samples a second, so nothing above fs / 2 exists. A sideband above that wraps round and shows up at a lower, unrelated frequency, upside down. Because the page plays the very same samples, you can hear it with the sample rate set to 8,000 Hz.

**Is Carson's rule exact?** No. It is a rule of thumb that the lines within ±(β + 1) hold nearly all the power (above 97% in this tool's tests for β up to 15). The Bessel numbers give the exact amounts.

**Why does very high β sound like noise?** The energy is shared among many lines, each weak, with no strong pitch.

**What does the tool not do?** It is one carrier and one modulator, not a multi-operator synthesizer like a DX7. The sound is a plain 2-second note, and the modulation of loudness is only a short fade in and out.
