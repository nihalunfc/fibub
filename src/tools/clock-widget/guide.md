---
name: Clock widget
num: 4550
shelf: everyday
code: T2250
section: widgets
title: "Clock widget: world clock for your home screen with everyone-awake hours"
seoTitle: "World clock widget for your phone home screen, free"
summary: "Live clocks for the cities you pick, on your phone's home screen as its own icon. Shows when everyone is awake, like Waterloo and Palakkad, and when the next shared hours start."
status: live
ads: false
order: 4550
icon: clock
works: offline
updated: 2026-12-20
related: [world-clock, time-zone-planner, weather-widget, list-widget]
sources:
  - "Time zones and daylight saving come from the IANA time zone database built into your browser. Place coordinates are fibub's own list from public gazetteer values. Drawings are fibub's own."
flow:
  - { icon: search, label: "Pick cities" }
  - { icon: clock, label: "Live clocks" }
  - { icon: check, label: "All awake" }
  - { icon: phone, label: "Home screen" }
---

## What it does

The clock widget keeps the time in a few cities in front of you, ticking every second, and answers the question families and teams in two countries ask every day: when is everyone awake? Under the clocks, a bar for each city shows today, midnight to midnight in the first city. Grey is when that city is asleep, and the green bar marks the hours when every city is awake at once. Below it you get the same hours written out in each city's own time, and a line that says whether everyone is awake right now or how long until they are.

It is built to live on your phone's home screen. Press **Put it on your home screen** to open the widget on its own page, then add that page to your home screen: it gets its own clock icon and opens full screen in a tap, even with no internet. For a meeting across many cities on a chosen date, use the [[time-zone-planner]]; for a bigger board of clocks with a meeting planner, use the [[world-clock]]; and the [[weather-widget]] puts the forecast for your place next to it.

## How to use it

1. Press **Edit cities and hours** if the settings are hidden. Type a city, such as Palakkad or Waterloo, and tap it. Any time zone your browser knows works too, such as Asia/Tokyo.
2. Use ↑ to move a city up. The first city is the one the others are compared with, and the bars show its day.
3. Set **Wake up** and **Go to bed** to the hours people are usually up.
4. Press **Keep on this device** so the widget opens with your cities every time.
5. Press **Put it on your home screen**, then **Add to home screen** at the top of the widget (on an iPhone: Share, then Add to Home Screen).

## What each setting does

- **Add a city or time zone**: about 120 cities are built in, including many in Ontario and Kerala; any IANA time zone works too.
- **Wake up / Go to bed**: the hours counted as awake in every city. A bed time after midnight, such as 01:00, works.
- **24-hour clock**: 17:30 instead of 5:30 PM.
- **Show seconds**: adds seconds to the clocks.
- **Copy link to these cities**: a link that opens the widget with the same cities, to send to family.
- **Keep on this device / Forget**: keep the settings in this browser, or wipe them.

## Worked example

Waterloo, Ontario and Palakkad, Kerala on 20 December 2026. Waterloo is on Eastern Standard Time (UTC−5) and Palakkad on India Standard Time (UTC+5:30), so Palakkad is 10 hours 30 minutes ahead. With everyone awake from 07:00 to 23:00, there are two shared stretches. The first is 07:00 to 12:30 in Waterloo, which is 17:30 to 23:00 in Palakkad: 5 hours 30 minutes, Waterloo's morning and Palakkad's evening. The second is 20:30 to 23:00 in Waterloo, which is 07:00 to 09:30 the next morning in Palakkad: 2 hours 30 minutes. At 1 PM in Waterloo the widget says Palakkad is asleep and the next shared time starts in 7 hours 30 minutes. In summer Waterloo moves to UTC−4, the gap is 9 hours 30 minutes, and the morning window grows to 07:00 to 13:30 in Waterloo. The widget handles that change by itself.

## FAQs

**Is it a real Android widget?** It is a web app with its own icon that opens full screen. Phones do not let a web page draw a live tile on the home screen itself, so you tap the icon to see it.

**Does it need the internet?** No. Once opened, it works offline; the time comes from your phone.

**Is anything sent about me?** No. Your cities stay in this browser, and only after you press Keep.
