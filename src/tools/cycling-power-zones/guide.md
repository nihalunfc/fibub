---
name: Cycling zones
num: 3222
shelf: everyday
code: T1203
section: swim-cycle
title: "Cycling power zones calculator: FTP, Coggan zones and W/kg"
summary: "Work out your FTP from a 20-minute or ramp test, then get the seven Coggan power zones in watts, optional heart rate zones and your watts per kilogram."
status: live
ads: false
order: 3222
icon: target
works: offline
updated: 2026-12-05
related: [heart-rate-zones, vo2max-estimator, training-load, calorie-calculator, bike-size-calculator]
sources:
  - "Allen H, Coggan AR, McGregor S (2019). Training and Racing with a Power Meter, 3rd edition. VeloPress (seven power zones as percent of FTP; heart rate levels as percent of lactate threshold heart rate)."
  - "FTP from a 20-minute test = 95% of the average power: Allen and Coggan, as above. FTP from a ramp test = 75% of the best 1-minute power: common ramp-test convention used by training platforms, checked 2026-12-05; it is an estimate."
  - "Watts-per-kilogram descriptions are fibub's own rounded bands, loosely following the idea of Coggan's power profile table; women's values run about 10% lower. They are not racing categories, which differ by country and federation."
flow:
  - { icon: pencil, label: "Test power" }
  - { icon: calculator, label: "FTP" }
  - { icon: table, label: "Zones" }
  - { icon: download, label: "CSV" }
---

## What it does

**FTP** (functional threshold power) is the highest power in watts a rider can hold for about an hour. Almost every cycling plan sets its zones as a percentage of FTP. A full one-hour test is brutal, so riders use shortcuts: the best 20-minute average power multiplied by 0.95, or a ramp test where the power steps up every minute until you fail, taking 75% of the best minute.

This page turns either test into an FTP, then into the seven **Coggan power zones** with watts for each, from easy recovery spinning to sprints. Add a threshold heart rate and you also get heart rate bands for zones 1 to 5, and add your weight to see **watts per kilogram**, the number that matters on climbs. It is an estimate for planning, not medical advice.

Turn zones into a weekly load with the [[training-load]] tracker, compare running-style zones in [[heart-rate-zones]], and estimate fitness with the [[vo2max-estimator]].

## How to use it

1. Choose how you got your FTP: 20-minute test, ramp test, or you already know it.
2. Type the power (average of the 20 minutes, best minute of the ramp, or the FTP itself).
3. Optionally type your weight and your threshold heart rate.
4. Read the table. Press **Copy result** or **Download CSV** for your bike computer notes.

## What each setting does

- **20-minute test**: FTP = average power × 0.95, allowing for the fact that an hour is harder than 20 minutes.
- **Ramp test**: FTP = best 1-minute power × 0.75.
- **Threshold heart rate**: your average heart rate for the last 20 minutes of a 30-minute hard solo effort. Leave empty if you have not measured it.
- **Zones**: 1 recovery up to 55% of FTP, 2 endurance 56–75%, 3 tempo 76–90%, 4 threshold 91–105%, 5 VO2max 106–120%, 6 anaerobic 121–150%, 7 sprints over 150%.

## Worked example

A rider averages 240 W for 20 minutes: FTP = 240 × 0.95 = **228 W**. Zone 2 (endurance) is 56–75%, so 128 to 171 W; zone 4 (threshold) is 91–105%, so **207 to 239 W**. At 70 kg that is 228 ÷ 70 = **3.26 W/kg**, a strong club-level rider. A ramp test with a best minute of 400 W gives FTP 300 W.

## FAQs

**Is FTP the same for road and indoor?** Not always. Heat and fans change it; test the same way each time.

**How often should I retest?** Every 6 to 8 weeks of steady training.

**Are the W/kg bands official?** No. They are rough descriptions; racing categories depend on your federation and race level.

**Is it safe to test?** All-out efforts are hard. If you have a heart or health condition, talk to a doctor first. Nothing you type leaves your device.
