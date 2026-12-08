---
name: Voice changer
num: 3598
shelf: everyday
code: T1498
section: video-audio
title: "Voice changer: make your voice a robot, chipmunk, echo or whisper, free online"
seoTitle: "Voice changer: free online robot and chipmunk effects"
summary: "Record your voice or open an audio file and change it: chipmunk, deep, robot, echo, reverb, telephone, whisper-ish, reverse or speed. Hear it, then save a WAV or MP3. Nothing is uploaded."
status: live
ads: false
order: 3598
icon: mic
works: offline
updated: 2026-12-07
related: [voice-recorder, pitch-shifter, audio-converter]
sources:
  - "Filters are the biquad low-pass and high-pass from the Audio EQ Cookbook by Robert Bristow-Johnson (checked 2026-12-07). Robot is ring modulation (a voice multiplied by a sine wave). Echo is a feedback delay line. Reverb is a convolution with a generated, decaying noise impulse. Pitch and speed use fibub's own WSOLA time-stretch (Verhelst and Roelands, 1993)."
flow:
  - { icon: mic, label: "Record" }
  - { icon: sliders, label: "Effect" }
  - { icon: play, label: "Listen" }
  - { icon: download, label: "Save" }
---

## What it does

The voice changer takes your own recording, or an audio file you open, and gives it a new sound. You can make it higher or lower, turn it into a robot, add an echo or a big-room reverb, squeeze it like an old telephone, make it breathy like a whisper, play it backwards or change its speed. Listen first, then save the result as a WAV or MP3 file.

Recording and processing happen inside your browser, so your voice is never uploaded. Use [[voice-recorder]] if you want a clean recording first, [[pitch-shifter]] for exact key changes on music, and [[audio-converter]] to turn the result into another format.

## How to use it

1. Press Record with the microphone, allow access, speak, then press Stop. Or press Open an audio file.
2. Choose an effect and move its slider.
3. Press Hear the effect. Press Hear the original to compare.
4. Pick WAV or MP3 and press Download.

## What each setting does

- **Chipmunk**: raises the pitch by the number of semitones you choose (12 is one octave), keeping the speed.
- **Deep voice**: lowers the pitch the same way.
- **Robot**: multiplies the voice by a tone. Around 50 Hz gives a buzzy robot; higher tones sound more metallic.
- **Echo**: repeats the sound after the delay you choose, each repeat quieter than the last.
- **Reverb**: adds the sound of a room. A bigger room size gives a longer tail.
- **Telephone**: keeps only 300 to 3400 Hz, the range of old phone lines.
- **Whisper-ish**: swaps the voice tone for airy noise that follows how loud you speak. It is an effect, not a true whisper.
- **Reverse**: plays the sound backwards.
- **Speed**: faster or slower. Tape style also changes the pitch, like a record sped up.

## Worked example

Record "hello" and choose Chipmunk with 7 semitones. The pitch goes up by a ratio of 2^(7/12), about 1.5, so a voice at 120 Hz sounds near 180 Hz, and the clip stays the same length. Choose Speed 2 with the tape box ticked and a 4 second clip becomes 2 seconds long and one octave higher.

## FAQs

**Is my voice uploaded?** No. Recording, effects and saving all happen on your device.

**Why is the effect a bit rough?** Pitch shifting a voice by a lot always adds some artefacts. Smaller shifts and clean recordings sound best.

**Can I stack effects?** Not in one go, but you can download the result, open it again and add another effect.

**Why does the file get longer with echo or reverb?** They add a tail so the last repeats are not cut off.

**Does it work offline?** Yes, once the page has loaded.
