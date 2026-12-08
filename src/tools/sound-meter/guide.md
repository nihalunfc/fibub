---
name: Sound meter
num: 3702
shelf: everyday
code: T1572
section: screen-sensors
title: "Sound meter: decibel meter online using your microphone"
summary: "Measure how loud it is with your phone or computer microphone. Shows an A-weighted estimate in dB with min, average, max, Leq, a live graph and a table of everyday sounds. Nothing is recorded."
status: live
ads: false
order: 3702
icon: sliders
works: offline
updated: 2026-12-08
related: [mic-test, noise-dose, decibel-distance]
sources:
  - "A-weighting: IEC 61672-1 (frequency response of sound level meters), analogue formula with poles at 20.6, 107.7, 737.9 and 12194 Hz, checked 2026-12-07. Leq as the energy average of levels. 85 dBA over 8 hours with a 3 dB exchange rate: NIOSH, Criteria for a Recommended Standard: Occupational Noise Exposure (1998), checked 2026-12-07. Phone microphones are not calibrated, so levels are estimates."
flow:
  - { icon: mic, label: "Allow mic" }
  - { icon: sliders, label: "Calibrate" }
  - { icon: wave, label: "Read dB" }
---

## What it does

This tool listens through your microphone and shows how loud it is, in decibels. It measures the sound level ten times a second, applies the **A-weighting** that mimics how the human ear hears (less sensitive to very low and very high pitches), and shows a big live number, a graph of the last minute, and the lowest, average and highest levels. It also gives **Leq**, the steady level that has the same sound energy as everything it heard since you started. A table of everyday sounds highlights the closest match, and a note appears when the level gets into the range that can harm hearing over time.

Nothing is recorded. The sound is measured and thrown away straight away, and no audio leaves your device. Phone microphones are not calibrated measuring instruments, so the number is an **estimate**. You can set a calibration offset to line it up with a real meter. For checking that your microphone works use [[mic-test]], for daily exposure over a work shift use [[noise-dose]], and for how sound drops with distance use [[decibel-distance]].

## How to use it

1. Press **Start listening** and allow the microphone.
2. Hold the phone steady and read the big number. Keep your hand off the microphone hole.
3. Watch the graph, or press **Reset** to start new minimum, average and maximum values.
4. Adjust the **calibration offset** if you have a trusted meter to compare with.
5. Press **Stop** when finished.

## What each setting does

- **Weighting**: A-weighted (dBA) is the usual choice for noise at work and at home. None shows the plain level of all pitches.
- **Calibration offset**: added to the microphone's digital level (dBFS, where 0 is the loudest the phone can record). Typical phones fall roughly between +90 and +100, and 94 is the starting guess.
- **Lowest, Average, Highest**: lowest and highest readings since the start or reset, and the simple average of the readings.
- **Leq**: the energy average. Loud moments count much more than quiet ones, so Leq is always at or above the plain average.

## Worked example

Suppose the microphone level reads -34 dBFS. With the default offset of 94 the meter shows 60 dB, about a normal conversation. If the readings are 60, 60 and 70 dB, the average is 63.3 dB but the Leq is 66.0 dB, because the single loud reading carries most of the energy. At 85 dBA the safe time is 8 hours a day; at 91 dBA it is 2 hours.

## FAQs

**How accurate is it?** Treat it as a rough guide, within about 5 to 10 dB for a typical phone once calibrated against a real meter, and worse if not. Phone microphones and their software differ, and loud sounds can overload them.

**Why does it ask for the microphone?** Measuring sound needs it. The tool turns off echo cancelling and automatic volume so it measures the real level, and it never stores or sends sound.

**What is A-weighting?** A filter standardised in IEC 61672-1 that lowers the very low and very high pitches, as human hearing does. Results are written dBA.

**Is this good enough for workplace noise?** No. Legal noise surveys need a certified meter. Use this to find loud places, then check the official source for the rules where you live.
