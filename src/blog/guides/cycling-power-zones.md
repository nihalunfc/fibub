---
title: "What is FTP in cycling, and why training zones are set from it"
seoTitle: "What is FTP in cycling? Zones and W/kg explained"
summary: "What functional threshold power means, why 20-minute and ramp tests are scaled by 0.95 and 0.75, how the seven power zones follow, and what W/kg tells you."
tools: [cycling-power-zones, heart-rate-zones, training-load, vo2max-estimator]
updated: 2026-12-06
sources:
  - "Allen H, Coggan AR, McGregor S (2019). Training and Racing with a Power Meter, 3rd edition. VeloPress (seven power zones as percent of FTP; heart rate levels as percent of lactate threshold heart rate)."
  - "FTP from a 20-minute test = 95% of the average power: Allen and Coggan, as above. FTP from a ramp test = 75% of the best 1-minute power: common ramp-test convention used by training platforms, checked 2026-12-05; it is an estimate."
  - "Watts-per-kilogram descriptions are fibub's own rounded bands, loosely following the idea of Coggan's power profile table; women's values run about 10% lower. They are not racing categories, which differ by country and federation."
---

Power meters and smart trainers turn every ride into numbers, and nearly all of them hang on one figure: FTP. This article explains what that figure means, why the common tests use the multipliers they do, and how the seven training zones follow from it. It is for riders new to power training, coaches and triathletes. The numbers are estimates for planning, not medical advice. For zones based on heart rate alone, see [[heart-rate-zones]]; to turn zone time into a weekly training load, use the [[training-load]] tracker; and for an estimate of aerobic fitness, try the [[vo2max-estimator]].

## What it is

**FTP (functional threshold power)** is the highest average power, in watts, that a rider can hold for about an hour. Below it, the body can clear the lactate it makes about as fast as it makes it; above it, fatigue builds quickly. It is a practical stand-in for what lab scientists call the lactate threshold.

**Tests that estimate FTP.** An all-out hour is painful and hard to pace, so riders use shorter tests and scale them down:

- **20-minute test:** FTP ≈ 0.95 × average power over 20 minutes. The 5% allows for the fact that anyone can hold a little more for 20 minutes than for 60.
- **Ramp test:** power rises every minute until you cannot keep up. FTP ≈ 0.75 × best 1-minute power. Short and easy to pace, but it suits riders with a strong sprint and can over-read their FTP.

**Zones as a percent of FTP.** Once FTP is known, training is set in bands (Coggan levels):

| Zone | % of FTP | Feel |
|---|---|---|
| 1 Active recovery | up to 55% | Very easy |
| 2 Endurance | 56–75% | All day, can chat |
| 3 Tempo | 76–90% | Steady, deeper breathing |
| 4 Threshold | 91–105% | Hard, up to about an hour |
| 5 VO2max | 106–120% | 3 to 8 minute efforts |
| 6 Anaerobic | 121–150% | 30 s to 2 min |
| 7 Neuromuscular | over 150% | Sprints |

**Heart rate zones** for 1 to 5 are set the same way from your **threshold heart rate** (the average over the last 20 minutes of a hard 30-minute solo ride). Above zone 5 heart rate lags too far behind effort to be useful.

**Watts per kilogram (W/kg)** = FTP ÷ body mass. On flat roads raw watts matter most; uphill, every kilogram has to be lifted, so W/kg decides who climbs faster.

## How to use it

1. On the [[cycling-power-zones|power zone calculator]], choose how you got your number: 20-minute test, ramp test, or a known FTP.
2. Type the power from that test in watts.
3. Add your weight (kg or lb) to see W/kg, and your threshold heart rate if you know it.
4. Read the zone table: percent of FTP, watts and, if given, heart rate.
5. Copy the result or download the CSV to set up your bike computer or training app.

## A worked example

A rider (made up for this article) does a ramp test and her best minute is **320 W**. She weighs **68 kg** and her threshold heart rate is **165 bpm**.

- FTP = 320 × 0.75 = **240 W**.
- W/kg = 240 ÷ 68 = **3.53 W/kg**, which the tool describes as a strong club-level rider.
- Endurance (zone 2): 56–75% of 240 = **134 to 180 W**, heart rate **114 to 137 bpm**.
- Threshold (zone 4): 91–105% = **218 to 252 W**, heart rate **157 to 173 bpm**.
- VO2max (zone 5): **254 to 288 W**, heart rate above 174 bpm.

For a 20-minute test to give the same 240 W FTP, she would need to average about 253 W for the 20 minutes.

## Checked with the tools

The numbers above were worked out in Node with the tool's own functions (`ftpFromRamp`, `zones`, `wPerKg` and `category` in `src/lib/everyday/cyclezones.ts`). The chart runs `zones()` for FTPs from 200 to 300 W.

<!-- fig:zones -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The watts at which zones 2 to 6 start, for FTPs from 200 to 300 W. Zone 2 starts at 112 W for a 200 W FTP and 168 W for 300 W; zone 6 at 242 and 363 W." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Every zone moves with FTP</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Every zone moves with FTP</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">220</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">240</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">260</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">280</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">FTP (watts)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Zone starts at (watts)</text><line x1="253.2" x2="253.2" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="257.2" y="62" text-anchor="start" style="fill:var(--muted)">Example rider, 240 W</text><path d="M58 245.3L82.4 243.6L106.8 241.9L131.2 240.8L155.6 239.1L180 237.4L204.4 235.7L228.8 234L253.2 232.9L277.6 231.2L302 229.6L326.4 227.9L350.8 226.2L375.2 225.1L399.6 223.4L424 221.7L448.4 220L472.8 218.3L497.2 217.2L521.6 215.5L546 213.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 222.8L82.4 220.6L106.8 218.3L131.2 216.7L155.6 214.4L180 212.2L204.4 209.9L228.8 207.7L253.2 206L277.6 203.7L302 201.5L326.4 199.3L350.8 197L375.2 195.3L399.6 193.1L424 190.8L448.4 188.6L472.8 186.4L497.2 184.7L521.6 182.4L546 180.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 206L82.4 203.2L106.8 200.9L131.2 198.1L155.6 195.9L180 193.1L204.4 190.8L228.8 188L253.2 185.8L277.6 183L302 180.2L326.4 177.9L350.8 175.1L375.2 172.9L399.6 170.1L424 167.8L448.4 165L472.8 162.8L497.2 160L521.6 157.7L546 154.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 189.2L82.4 186.4L106.8 183L131.2 180.2L155.6 177.4L180 174L204.4 171.2L228.8 168.4L253.2 165.6L277.6 162.2L302 159.4L326.4 156.6L350.8 153.2L375.2 150.4L399.6 147.6L424 144.3L448.4 141.5L472.8 138.7L497.2 135.9L521.6 132.5L546 129.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><path d="M58 172.3L82.4 169L106.8 165.6L131.2 162.2L155.6 158.9L180 155.5L204.4 152.1L228.8 148.8L253.2 145.4L277.6 142L302 138.1L326.4 134.7L350.8 131.4L375.2 128L399.6 124.6L424 121.3L448.4 117.9L472.8 114.5L497.2 111.2L521.6 107.8L546 104.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:4 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Z2</text><line x1="98.4" x2="110.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="114.4" y="40" style="fill:var(--muted)">Z3</text><line x1="138.8" x2="150.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="154.8" y="40" style="fill:var(--muted)">Z4</text><line x1="179.2" x2="191.2" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="195.2" y="40" style="fill:var(--muted)">Z5</text><line x1="219.6" x2="231.6" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:4 4"/><text x="235.6" y="40" style="fill:var(--muted)">Z6</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Where zones 2 to 6 start, worked out by the Cycling zones tool for FTPs from 200 to 300 W. A 10% rise in FTP lifts every zone by 10%, so the higher zones gain the most watts.</figcaption></figure>
<!-- /fig:zones -->

Because zones are percentages, a fitter rider's whole table moves up. One small thing the check showed: the published zone limits are whole percentages (55%, then 56%), so after rounding a watt or two can fall between two zones; for the example rider, 133 W sits between zone 1's 132 W and zone 2's 134 W. Treat the edges as soft.

## Where it is used

- **Structured training plans:** intervals are written as "4 × 8 minutes at 95–105% FTP".
- **Pacing:** time-triallists and triathletes ride a target percentage of FTP so they do not fade.
- **Indoor apps:** smart trainers set resistance from your FTP.
- **Coaching:** a rising FTP over months is a simple sign that training is working.

## Common mistakes

- **Starting a 20-minute test too hard.** Many riders blow up after five minutes. Start a little below your target and finish strong.
- **Never retesting.** After 6 to 8 weeks of training, old zones are too easy. Retest regularly.
- **Mixing indoor and outdoor numbers.** Heat and different power meters change the result. Compare like with like.
- **Treating W/kg bands as race categories.** They are rough descriptions; racing levels are set by federations.

## Questions people ask

**Is FTP the same as VO2max?** No. VO2max is the most oxygen you can use; FTP is the power you can hold for about an hour, often roughly three quarters of the power reached at VO2max.

**Why do my running and cycling zones differ?** Different muscles and body position mean threshold heart rate is usually a few beats lower on a bike than on foot.

**Is all-out testing safe?** It is very hard work. If you have a heart condition or other health concern, talk to a doctor first.
