---
name: Timer and alarm
num: 3564
shelf: everyday
code: T1464
section: plan-time
title: "Timer and alarm: online countdown timer, alarm clock and stopwatch"
summary: "A big-digit countdown timer, an alarm for a clock time and a stopwatch with laps. It plays a sound, shows the time in the tab title and works full screen, all in your browser."
status: live
ads: false
order: 3564
icon: clock
works: offline
updated: 2026-12-07
related: [kitchen-timers, study-timer, world-clock, hiit-timer]
sources:
  - "Timing uses the device clock (Date.now) rather than counting ticks, so a background tab stays accurate (MDN Web Docs, Window.setInterval and Date.now, checked 2026-12-07)."
  - "Sound is made with the Web Audio API (MDN Web Docs, checked 2026-12-07). Notifications use the Notifications API and are asked for only after a button press."
flow:
  - { icon: sliders, label: "Set" }
  - { icon: play, label: "Start" }
  - { icon: clock, label: "Watch" }
  - { icon: check, label: "Time up" }
---

## What it does

This page gives you three clocks in one. The timer counts down from any time you choose, the alarm rings at a time of day you pick, and the stopwatch counts up and records laps. The digits are large, the time left shows in the browser tab title so you can see it from another tab, and a full-screen button makes it readable from across a room.

The timer and alarm use the clock on your device, not a running tally, so they stay accurate even when the tab is hidden or your phone screen turns off for a while. The sound is made in your browser, so nothing needs to download and it works offline. For several named timers at once try [[kitchen-timers]], and for focus sessions with breaks try [[study-timer]]; [[world-clock]] helps when your alarm is for another time zone.

## How to use it

1. Pick **Timer**, **Alarm** or **Stopwatch** at the top.
2. For the timer, press a preset such as 5 min, or type hours, minutes and seconds. You can also type a time like 90, 5:30 or 1:02:03 in Quick entry.
3. For the alarm, choose a time of day.
4. Press **Start**. Press **Pause** to hold the timer, and **Reset** to go back.
5. In the stopwatch, press **Lap** to mark a split. The newest lap is at the top.
6. Press **Full screen** for a big view. Press **Test the sound** once so you know the volume is right.

## What each setting does

- **Presets**: fill in common lengths with one press.
- **Quick entry**: one box for a time. A single number is seconds, two parts are minutes and seconds, three parts are hours, minutes and seconds. It overrides the three number boxes while it has text in it.
- **Ring at**: the alarm time on your device's clock. If it has already passed today, the alarm is set for tomorrow.
- **Play a sound**: a short series of beeps, repeated for about 15 seconds. Press Start, Reset or any tab to stop it.
- **Allow a pop-up notice**: optional. Your browser asks for permission only after you press this button. With it on, a notice appears when time is up, which helps if you are in another tab.
- **Full screen**: fills the screen with the clock only.

## Worked example

You want to boil eggs for 5 minutes 30 seconds. Type 5:30 in Quick entry, and the big display shows 5:30. Press Start and the title bar of the tab reads 5:29 left, then 5:28 left and so on. Switch to another tab to read a recipe; when you come back, the clock still shows the right time left. At 0:00 the beeps play. For a stopwatch run, press Start and press Lap at each turn of a 400 m track: each lap shows its own time and the total so far.

## FAQs

**Will it ring if I close the tab?** No. A web page can only ring while it is open. Leave the tab open (it can be in the background), and keep the device awake and unmuted.

**Why did my phone not make a sound?** Browsers only allow sound after you have touched the page, and silent mode may mute it. Press Test the sound once, check the volume and the silent switch.

**Is the timer accurate in a background tab?** Yes to the second. The time left is worked out from the clock each time the display updates, so a slowed tab catches up as soon as it runs.

**Does it store anything?** No. Nothing you set is kept or sent anywhere.
