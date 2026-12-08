---
name: HIIT timer
num: 4220
shelf: everyday
code: T1920
section: body-health
title: "HIIT timer: interval timer with work, rest, rounds and sets (Tabata, EMOM)"
seoTitle: "HIIT timer: free interval timer for Tabata and EMOM"
summary: "A free interval timer with work and rest steps, rounds and sets, Tabata and EMOM presets, beeps, spoken cues and a screen that stays on."
status: live
ads: false
order: 4220
icon: clock
works: offline
updated: 2026-12-08
related: [timer-alarm, study-timer, heart-rate-zones, one-rep-max]
sources:
  - "Tabata pattern: 20 seconds of work, 10 seconds of rest, 8 rounds (4 minutes), from Tabata I et al. (1996), Medicine and Science in Sports and Exercise 28(10): 1327-1330. Other presets (30/30, 40/20, EMOM) are common training patterns, not rules. Not re-opened 2026-12-08; check the original paper or a coach."
  - "Timing, beeps and the screen wake lock use your own browser (Web Audio, Speech Synthesis and Screen Wake Lock APIs); nothing is sent anywhere. This is general fitness timing, not medical advice: stop if you feel pain or dizzy and ask a doctor before hard exercise."
flow:
  - { icon: sliders, label: "Pattern" }
  - { icon: clock, label: "Start" }
  - { icon: target, label: "Work" }
  - { icon: check, label: "Done" }
---

## What it does

High-intensity interval training (HIIT) swaps long steady effort for short hard bursts and short rests. This timer runs the pattern for you: a get-ready countdown, then work and rest steps for as many rounds and sets as you choose, with a big display you can read from across the room. Pick Tabata, EMOM 10, 30/30, 40/20 or an easy start, or type your own seconds.

Each change is announced by three short ticks, a long beep when work starts and a lower beep for rest. You can also switch on spoken cues ("Work", "Rest", "Round 3") and keep the screen awake. Everything runs in your browser, so it works offline once the page has loaded. If you only need one countdown or a stopwatch, the [[timer-alarm]] is simpler, and the [[study-timer]] fits the same idea to focus sessions; to plan how hard to work, see [[heart-rate-zones]].

## How to use it

1. Press a preset, or type work seconds, rest seconds, rounds and sets.
2. Check the whole-session time under the big clock.
3. Turn the volume up, tick the cues you want and press Start (the first tap also lets your browser play sound).
4. Use Pause to stop the clock, Skip step to jump ahead and Reset to start over.
5. Press Full screen for a display you can see from the floor.

## What each setting does

- **Work and rest**: the length in seconds of each hard burst and each recovery.
- **Rounds per set**: how many work and rest pairs make one set.
- **Sets and rest between sets**: repeat the rounds, with a longer pause between sets.
- **Get ready and cool down**: a countdown before the first round and an easy step at the end.
- **No rest after the last round**: ends on the final work step, so Tabata runs get ready plus 3:50.
- **Beeps, speech, screen on**: the cues you want; each is optional.

## Worked example

Tabata is 20 seconds of work and 10 seconds of rest for 8 rounds. That is 8 x 30 = 240 seconds, or 4:00. With the last rest removed it is 3:50 of exercise, and with a 10 second get-ready the timer shows 4:00 in all, with 2:40 of it as work. A 40/20 session of 6 rounds and 3 sets with 60 second set breaks is 19:10 long with 12:00 of work.

## FAQs

**Why did my sound stop?** Phones can silence web pages when the screen locks. Keep the screen on, which the timer asks for by default where your browser allows it.

**Does it work in another tab?** The clock uses the device time, so it stays right, but a hidden tab may skip beeps.

**Is it safe?** Hard intervals are demanding. This is a timer, not advice: ask a doctor first if you have a health condition, and stop if you feel unwell.
