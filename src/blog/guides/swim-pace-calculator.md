---
title: "What is critical swim speed? CSS, SWOLF and pace per 100 explained"
seoTitle: "What is critical swim speed? CSS and SWOLF explained"
summary: "What critical swim speed means, why a 400 and a 200 test give it, how SWOLF scores efficiency, and how swimmers turn a pace into send-off times for a set."
tools: [swim-pace-calculator, pace-calculator, heart-rate-zones, training-load]
updated: 2026-12-06
sources:
  - "Wakayoshi K, Yoshida T, Ikuta Y, Mutoh Y, Miyashita M (1992). A simple method for determining critical speed as swimming fatigue threshold in competitive swimming. Int J Sports Med 13(5): 367–371 (critical speed = difference in distance divided by difference in time of two maximal swims, here 400 and 200)."
  - "Wakayoshi K, Ikuta K, Yoshida T, et al. (1992). Determination and validity of critical velocity as an index of swimming performance in the competitive swimmer. Eur J Appl Physiol 64: 153–157."
  - "1 yard = 0.9144 m (international yard and pound agreement, 1959). SWOLF = strokes + seconds for one length, as used by swim coaches and watches. Interval maths is fibub's own."
---

Swimmers measure speed differently from runners and cyclists. Pools are short and the clock on the wall counts seconds, so pace is given as time per 100 metres or yards, and training is written as sets: "8 × 200 on 4:10". Critical swim speed (CSS) ties these together by giving each swimmer a personal threshold pace to build sets around. This guide explains the ideas behind the Swim pace calculator, for fitness swimmers, triathletes, masters swimmers and coaches. For land running use the [[pace-calculator]], to set effort by heart rate see [[heart-rate-zones]], and to add up a week's sessions use the [[training-load]] tracker. These are estimates for training, not medical advice.

## What it is

**Pace per 100** is time divided by distance, times 100. A 750 m swim in 15:45 (945 s) is 945 ÷ 750 × 100 = 126 s, or **2:06 per 100 m**.

**Critical swim speed (CSS)** is the fastest pace you could in theory keep up for a long time without slowing, close to what physiologists call the threshold. Research by Wakayoshi and colleagues in 1992 showed it can be found from two all-out swims of different lengths:

CSS (m/s) = (400 − 200) ÷ (T₄₀₀ − T₂₀₀)

where T₄₀₀ and T₂₀₀ are the times in seconds. The idea is that the extra 200 m in the longer swim is covered at roughly your sustainable speed, so the extra distance divided by the extra time gives that speed. Turned into a pace, CSS per 100 is simply **half the gap between the two times**.

**SWOLF** (swim + golf) adds the strokes and the seconds for one length. Fewer strokes or less time both lower the score, so it rewards efficiency. It only compares fairly within the same stroke and pool length.

**Send-off** is the time between starts in a set: the time each rep takes plus the rest. Swimmers leave on the clock, so the send-off is what goes on the board.

## How to use it

1. Choose **metres** or **yards** under **Pool units**.
2. For any swim, type **Distance swum** and **Time**; read the pace per 100 and per 50.
3. Swim a 400 test, rest 10 to 15 minutes, swim a 200 test, both as fast as you can hold evenly. Type the **400 time** and **200 time** to get your CSS pace.
4. For SWOLF, count **Strokes in one length** and type the **Seconds for that length**.
5. In the interval set, press **Use my CSS pace** or type a **Pace per 100**, then **Reps**, **Each rep** and **Rest between (seconds)**.
6. **Copy all results** to paste into your training notes.

## A worked example

A triathlete swims the 400 m test in **7:20** (440 s) and, after a rest, the 200 m in **3:30** (210 s).

- **CSS** = 200 ÷ (440 − 210) = 200 ÷ 230 = **0.870 m/s**.
- **CSS pace** = 100 ÷ 0.870 = 115 s = **1:55 per 100 m**, or half of the 230 s gap. In a yards pool that is about **1:45 per 100 yd**.
- **Check**: the 400 averaged 1:50 per 100 and the 200 averaged 1:45, so CSS is slower than both, as it should be.

Their main set is **8 × 200 m at CSS pace with 20 s rest**. Each 200 takes 2 × 1:55 = **3:50**, so they leave every **4:10**. The set covers 1,600 m in 8 × 4:10 − 20 s = **33:00** (the last rest is not counted).

On an easy 25 m length they take 21 strokes in 24 s, a **SWOLF of 45**.

## Checked with the tools

All of these numbers came from the calculator's own code (`css()`, `paceP100()`, `swolf()`, `parseTime()` and `fmt()` in `src/lib/everyday/swim.ts`), run in Node, and the interval line from the same sum the page uses. The chart runs `css()` over a range of made-up 400 and 200 test times.

<!-- fig:css -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="CSS pace per 100 m equals half the gap between the two test times, so each extra 10 s on the 400 slows it by 5 s." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>CSS pace from a 400 m and a 200 m test</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">CSS pace from a 400 m and a 200 m test</text><line x1="58" x2="546" y1="235.5" y2="235.5" style="stroke:var(--line)"/><text x="52" y="239.5" text-anchor="end" style="fill:var(--muted)">1:15</text><line x1="58" x2="546" y1="191.3" y2="191.3" style="stroke:var(--line)"/><text x="52" y="195.3" text-anchor="end" style="fill:var(--muted)">1:40</text><line x1="58" x2="546" y1="147.2" y2="147.2" style="stroke:var(--line)"/><text x="52" y="151.2" text-anchor="end" style="fill:var(--muted)">2:05</text><line x1="58" x2="546" y1="103" y2="103" style="stroke:var(--line)"/><text x="52" y="107" text-anchor="end" style="fill:var(--muted)">2:30</text><line x1="58" x2="546" y1="58.8" y2="58.8" style="stroke:var(--line)"/><text x="52" y="62.8" text-anchor="end" style="fill:var(--muted)">2:55</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">6:00</text><line x1="139.3" x2="139.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="139.3" y="279" text-anchor="middle" style="fill:var(--muted)">6:30</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">7:00</text><line x1="302" x2="302" y1="262" y2="266" style="stroke:var(--muted)"/><text x="302" y="279" text-anchor="middle" style="fill:var(--muted)">7:30</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">8:00</text><line x1="464.7" x2="464.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="464.7" y="279" text-anchor="middle" style="fill:var(--muted)">8:30</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">9:00</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">400 m time</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">CSS pace per 100 m</text><line x1="274.9" x2="274.9" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="278.9" y="62" text-anchor="start" style="fill:var(--muted)">example 7:20</text><path d="M58 217.8L74.3 212.5L90.5 207.2L106.8 201.9L123.1 196.6L139.3 191.3L155.6 186L171.9 180.7L188.1 175.4L204.4 170.1L220.7 164.8L236.9 159.5L253.2 154.2L269.5 148.9L285.7 143.6L302 138.3L318.3 133L334.5 127.7L350.8 122.4L367.1 117.1L383.3 111.8L399.6 106.5L415.9 101.2L432.1 95.9L448.4 90.6L464.7 85.3L480.9 80L497.2 74.7L513.5 69.4L529.7 64.1L546 58.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 235.5L74.3 230.2L90.5 224.9L106.8 219.6L123.1 214.3L139.3 209L155.6 203.7L171.9 198.4L188.1 193.1L204.4 187.8L220.7 182.5L236.9 177.2L253.2 171.9L269.5 166.6L285.7 161.3L302 156L318.3 150.7L334.5 145.4L350.8 140.1L367.1 134.8L383.3 129.5L399.6 124.2L415.9 118.9L432.1 113.6L448.4 108.3L464.7 103L480.9 97.7L497.2 92.4L513.5 87.1L529.7 81.8L546 76.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 253.2L74.3 247.9L90.5 242.6L106.8 237.3L123.1 232L139.3 226.7L155.6 221.4L171.9 216.1L188.1 210.8L204.4 205.5L220.7 200.2L236.9 194.9L253.2 189.6L269.5 184.3L285.7 179L302 173.7L318.3 168.4L334.5 163.1L350.8 157.8L367.1 152.5L383.3 147.2L399.6 141.9L415.9 136.6L432.1 131.3L448.4 126L464.7 120.7L480.9 115.4L497.2 110.1L513.5 104.8L529.7 99.5L546 94.2" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">200 m in 3:10</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">200 m in 3:30</text><line x1="297.2" x2="309.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="313.2" y="40" style="fill:var(--muted)">200 m in 3:50</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. CSS pace per 100 m from the calculator's own css() for 400 m times of 6:00 to 9:00 and three 200 m times. The lines are straight and parallel: the pace is half the gap between the two times. The example swimmer (7:20 and 3:30) gets 1:55 per 100 m. Made-up test times.</figcaption></figure>
<!-- /fig:css -->

The lines are straight: 10 seconds more on the 400 slows CSS by 5 seconds per 100. They also show a quirk worth knowing. For the same 400, a *faster* 200 gives a *slower* CSS, because the gap between the swims grows. That is why both swims must be true best efforts: easing off in the 200 makes CSS look faster than it is.

## Where it is used

- **Triathlon.** Race pace for a long swim is set a few seconds slower than CSS per 100.
- **Masters and club swimming.** Coaches write sets as "CSS + 3" or "CSS − 2" seconds per 100.
- **Tracking fitness.** Retesting every 6 to 8 weeks shows whether the threshold is improving.
- **Technique work.** SWOLF shows whether a drill made you more efficient at the same effort.

## Common mistakes

- **Pacing the 400 badly.** Going out too fast and fading spoils the test. Aim for even splits.
- **Too little rest between tests.** A tired 200 is slow and the CSS comes out wrong. Rest 10 to 15 minutes.
- **Mixing pool units.** A 1:55 per 100 m swimmer is about 1:45 per 100 yd. Set the units to match the pool.
- **Comparing SWOLF across strokes or pools.** Breaststroke and a 50 m pool give different scores at the same effort.
- **Counting the last rest.** The set time ends when the last rep finishes.

## Questions people ask

**How often should I retest CSS?** Every 6 to 8 weeks in a training block, or after a break.

**Why use 400 and 200 rather than one long swim?** Two shorter swims are easier to do well and repeat, and the difference between them cancels out much of the effect of starts and turns.

**Is a lower SWOLF always better?** Only if you hold the same effort. A very long glide can lower strokes but make you slower.
