---
name: Data usage calculator
num: 4277
shelf: everyday
code: T1977
section: connection
title: "Data usage calculator: how many GB a month do I use?"
summary: "Add up monthly data from daily hours of video, music, calls, social media and games. See GB a month, each activity's share and whether your plan fits."
status: live
ads: false
order: 4277
icon: curve
works: offline
updated: 2026-12-08
related: [internet-speed-test, download-time, video-file-size, phone-plan-compare]
sources:
  - "GB per hour are rounded planning figures. Video: Netflix Help Center data-use figures (about 0.7 GB an hour standard, up to 3 GB HD, up to 7 GB 4K); recalled, not re-opened on 2026-12-08, so check the official source for your service."
  - "Music (about 160 kbit/s), voice and video calls, social media, browsing and gaming are fibub's own rounded estimates from typical bit rates (GB per hour = kbit/s x 3,600 / 8,000,000); every figure is editable in the tool."
  - "1 GB = 1,000 MB (decimal), as most plans count it. Some devices count 1,024 MB."
flow:
  - { icon: pencil, label: "Add hours" }
  - { icon: calculator, label: "Add up" }
  - { icon: chart, label: "See shares" }
  - { icon: check, label: "Plan fit" }
---

## What it does

This calculator turns your daily habits into a monthly data figure. For each thing you do online you type hours a day, and it multiplies by a typical GB per hour, by the days in the month and by the number of people on the connection. You get a total in GB, a share for each activity, and a check against your plan so you can see whether to relax, trim video quality or look for a bigger plan. When you want to test how fast the line really is, use the [[internet-speed-test]]; to see how long a big file takes, try [[download-time]].

## How to use it

1. Type the hours a day you spend on each activity. Half an hour is 0.5. Leave things you do not do at 0.
2. Change **GB an hour** only if you know your own figure, for example from your phone's data settings.
3. Set **Days in the month** (30 by default) and **People using this connection** for a household.
4. Optionally type your plan size in GB. A bar shows how much of it you use, in green, amber or red.
5. Read the table to see which activity uses most, then press **Copy result** or **Download CSV**.

## What each setting does

- **Hours a day**: how long you spend, on average, on that activity.
- **GB an hour**: how much data one hour uses. Video quality changes it a lot: standard definition is about 0.7, HD up to about 3 and 4K up to about 7.
- **People**: multiplies everything, for one shared home connection.
- **Your plan**: used for the bar and the advice. The suggested size keeps about 20% spare.

## Worked example

One person watches 1.5 hours of HD video a day (3 GB an hour), listens to 1 hour of music (0.07), scrolls social media for 1 hour (0.3), browses for 1 hour (0.1) and has a 15 minute video call (0.5 an hour). A day is 4.5 + 0.07 + 0.3 + 0.1 + 0.125 = 5.095 GB. Over 30 days that is **152.85 GB**, and video accounts for 88%. On a 250 GB plan that is 61%, with 97 GB to spare. Dropping the HD video to standard definition (0.7 GB an hour) cuts the total to about 49 GB a month.

## FAQs

**Why is my real figure different?** Apps adapt quality to the connection and the screen, and some download ahead of time. Treat the answer as a planning estimate, and compare it with your provider's usage page.

**Does Wi-Fi count against my mobile plan?** No. Only mobile data counts, so on Wi-Fi at home use the home figure and keep a separate mobile total.

**What is the cheapest way to cut data?** Lower the video quality. Moving from HD to standard cuts video data by about three quarters.
