---
name: Eye break timer
num: 3218
shelf: everyday
code: T1199
section: body-health
title: "Eye break timer: 20-20-20 rule reminders for screen time"
summary: "A free 20-20-20 timer: every 20 minutes it tells you to look 20 feet (6 m) away for 20 seconds, with an on-page alert, a soft beep and optional desktop reminders. Optional work hours."
status: live
ads: false
order: 3218
icon: eye
works: offline
updated: 2026-12-05
related: [study-timer, classroom-timer, water-intake, breathing-exercise]
sources:
  - "American Academy of Ophthalmology: the 20-20-20 rule for digital eye strain, with more blinking, from aao.org (checked 2026-12-05)."
  - "Notification API: MDN Web Docs, used only after you press the button and your browser asks permission. 20 feet = 6.096 m."
flow:
  - { icon: sliders, label: "Set gap" }
  - { icon: play, label: "Start" }
  - { icon: eye, label: "Look away" }
  - { icon: check, label: "Back" }
---

## What it does

Hours at a screen make your eyes dry and tired, mostly because you blink less and your focus muscles stay tight. The American Academy of Ophthalmology suggests the **20-20-20 rule**: every 20 minutes, look at something 20 feet (about 6 metres) away for 20 seconds. This timer does the remembering for you. Press Start, work, and when 20 minutes are up the page shows a clear alert, plays a soft beep and, if you allow it, sends a desktop reminder. After 20 seconds a second beep tells you to go back.

You can change every number, so it also works for an 18-minute gap or a one-minute break, and you can limit it to **work hours** so it stays quiet on evenings. It is a reminder for eye comfort, not medical advice; see an eye doctor if you have pain or your vision changes.

Pair it with the [[study-timer]] for focus blocks and the [[water-intake]] calculator for the breaks you take anyway, and try the [[breathing-exercise]] for a longer rest.

## How to use it

1. Leave the numbers at 20, 20 and 20 or change them.
2. Press **Start** and keep the tab open (it can be behind other windows).
3. When the alert appears, look at something far away, such as out of a window.
4. Press **Stop** to end, or **Reset** to clear the break count.

## What each setting does

- **Look away every**: minutes of screen time between breaks.
- **Break length**: seconds of looking away. The bar shows how far through you are.
- **Look at something this far**: the distance shown in the message, with metres beside it.
- **Soft beep**: a short tone at the start and end of each break; untick for silent.
- **Only remind me during work hours**: the timer pauses outside the From and Until times (it also works for night shifts that pass midnight).
- **Allow desktop reminders**: your browser asks permission; nothing is asked until you press the button.

## Worked example

You work 09:00 to 17:00, which is 480 minutes. With a 20-minute gap that is **24 breaks** a day (480 ÷ 20), and with 20-second breaks the total time looking away is **8 minutes**. Set From 09:00 and Until 17:00, press Start in the morning, and the timer waits by itself outside those hours.

## FAQs

**Does it work if I switch tabs?** Yes, as long as the tab stays open. Browsers may slow timers in background tabs, so the alert can come a few seconds late.

**Will it work when I close the page?** No. A page cannot run once it is closed, and nothing is stored.

**Is the desktop reminder private?** Yes. It is shown by your own browser; nothing is sent anywhere.

**Is 20 feet exact?** No, "far away" is the point: a window or the other end of the room is fine.
