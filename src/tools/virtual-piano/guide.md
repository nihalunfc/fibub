---
name: Online piano
num: 3575
shelf: everyday
code: T1475
section: music-theory
title: "Online piano: play a virtual piano keyboard free"
summary: "Play a piano in your browser with the mouse, several fingers on a touch screen, or your computer keyboard. Record and play back, with note names in C D E, Do Re Mi or Sa Re Ga."
status: live
ads: false
order: 3575
icon: play
works: offline
updated: 2026-12-07
related: [chord-scale-helper, note-frequency-chart, metronome]
sources:
  - "Note frequencies use equal temperament with A4 = 440 Hz (MIDI note 69), checked 2026-12-07."
  - "Sounds are made by the browser's Web Audio oscillators; no recorded samples are used. The piano-like tone is fibub's own."
flow:
  - { icon: sliders, label: "Choose keys" }
  - { icon: play, label: "Play" }
  - { icon: mic, label: "Record" }
---

## What it does

Online piano is a keyboard you can play right on the page. Use the mouse, put several fingers on a touch screen to play chords, or type on your computer keyboard. It shows 2, 3 or 4 octaves, depending on the screen (fewer on phones), and you can move up or down an octave at any time.

The sound is made on your device with a few slightly detuned oscillators and a natural fade, so it is a simple piano-like tone rather than a recording. You can show note names as C D E, Do Re Mi or Sa Re Ga, turn sustain on, set the volume, record a tune and play it back. The last notes you played are listed under the keyboard. To find the notes of a scale or chord first, try [[chord-scale-helper]]; to see the pitch in hertz, [[note-frequency-chart]]; to keep time, [[metronome]].

## How to use it

1. Press keys with the mouse, tap with your fingers, or use the computer keys. The A row plays white keys (A S D F G H J K L ; '), and the row above plays black keys (W E T Y U O P).
2. Choose the number of octaves, or leave it on "Fit my screen".
3. Press Record, play, then press Stop. Press Play back to hear it again.

## What each setting does

- **Octaves**: how many octaves are shown. Fit my screen picks 2, 3 or 4.
- **Octave - and +**: move the whole keyboard (and the computer keys) down or up.
- **Note names**: label each key with C D E, Do Re Mi or Sa Re Ga (Sa is C). Off hides the names.
- **Sustain**: notes keep ringing for a while after you let go, like holding a piano pedal.
- **Show computer keys**: prints the matching letter on each key.
- **Volume**: the loudness of the whole piano.
- **Record, Play back, Clear**: record what you play and replay it. The recording lasts only while the page is open.

## Worked example

With 4 octaves, the keyboard starts at C3. Press A, D and W: you play C3, E3 and C#3, and the Last notes line shows "C3 E3 C#3". Press Octave + and press A again to hear C4, which is middle C at 261.63 Hz.

## FAQs

**Why is there no sound?** Browsers only start audio after you press or tap something, so play a key once. Also check your device volume and that it is not on silent.

**Can I play chords on a phone?** Yes. Touch several keys at once. Slide a finger across the keys to glide.

**Is it a real piano sound?** No. It is built from simple waves to keep the page small and offline. It sounds piano-like, not like a concert grand.

**Is my recording saved?** No. It stays on this page and is gone when you reload.
