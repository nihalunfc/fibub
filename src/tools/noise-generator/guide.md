---
name: White noise
num: 3582
shelf: everyday
code: T1482
section: sleep-cycles
title: "White noise: free white, pink and brown noise for sleep and focus"
summary: "Play white, pink or brown noise, mix them, soften the sound with rain-like and fan-like presets, and set a sleep timer that fades out. Made in your browser, no files."
status: live
ads: false
order: 3582
icon: wave
works: offline
updated: 2026-12-07
related: [tone-generator, sleep-calculator, study-timer, sound-effects-pad]
sources:
  - "Noise colours: white is flat in power per hertz, pink falls 3 dB per octave (Paul Kellet's filter on white noise), brown falls 6 dB per octave (Wikipedia 'Colors of noise', checked 2026-12-07). Sound is made live with the Web Audio API."
  - "Safe sound for babies: American Academy of Pediatrics, Hugh et al., 'Infant sleep machines and hazardous sound pressure levels', Pediatrics 2014, and HealthyChildren.org advice to keep sleep machines far from the crib (about 2 m / 7 ft), quiet (under about 50 dBA) and not on all night, checked 2026-12-07. Check the official source."
flow:
  - { icon: wave, label: "Mix" }
  - { icon: play, label: "Play" }
  - { icon: clock, label: "Set timer" }
---

## What it does

This tool plays steady background noise to cover sudden sounds, help you focus or help you fall asleep. It makes white, pink and brown noise live in your browser, so there are no sound files to download and it keeps working offline. You can mix the three with sliders, soften the sound with a low-pass control, and set a sleep timer that fades the sound out gently.

Presets give a quick start: **Rain-like** (pink and white noise with the high hiss cut) and **Fan-like** (mostly brown noise with a duller top end). These are made by filtering noise, not real recordings. For test tones and sweeps use the [[tone-generator]], to time your sleep around full cycles use the [[sleep-calculator]], and for a work and break timer try the [[study-timer]].

**Keep the volume low, especially for babies.** The American Academy of Pediatrics warns that some infant sleep machines can reach harmful levels and advises placing them as far from the baby as possible, keeping them quiet, and not running them all night. Check the official source for current advice.

## How to use it

1. Press a preset, or move the **White**, **Pink** and **Brown** sliders to build your own mix.
2. Press **Play**. Set the **Volume** low first, then raise it a little if needed.
3. Choose a **Sleep timer** and a fade length if you want it to stop by itself.
4. Press **Stop** whenever you like.

## What each setting does

- **White, Pink, Brown**: how much of each noise is in the mix. White is bright hiss, pink is softer and deeper, brown is a deep rumble.
- **Low-pass**: cuts the high, hissy part of the sound. Lower values sound duller and gentler.
- **Volume**: the overall loudness. The bottom of the slider is very gentle on purpose.
- **Sleep timer**: stops the sound after the time you choose.
- **Fade out**: how long the last part of the timer takes to fade to silence.

## Worked example

For a sleep sound, pick **Fan-like**, set the volume to 20%, choose a 30 minute timer with a 30 second fade. The sound plays for 29 minutes and 30 seconds at full level, fades during the last 30 seconds, and then stops. At 15 seconds into the fade it is half as loud.

## FAQs

**What is the difference between white, pink and brown noise?** White noise has the same energy at every pitch, so it hisses. Pink noise has less high pitch and sounds like steady rain. Brown noise is deeper still, like a rumble.

**Will it keep playing if I switch apps?** On most phones and computers it keeps playing in a background tab. Some phones stop sound when the screen locks, so test it before you rely on it.

**Does it store anything?** No. Settings are not saved and nothing is sent anywhere.

**Is it safe for babies?** Keep the sound low and far from the cot, and talk to your child's doctor. This tool is not medical advice.
