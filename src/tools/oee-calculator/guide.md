---
name: OEE calculator
num: 3527
shelf: everyday
code: T1427
section: production
title: "OEE calculator: overall equipment effectiveness, MTBF and MTTR"
summary: "Work out OEE from availability, performance and quality, see where the lost time went, and calculate MTBF, MTTR and availability from run time and failures."
status: live
ads: false
order: 3527
icon: calculator
works: offline
updated: 2026-12-07
related: [control-charts, gauge-rr, labour-productivity]
sources:
  - "OEE = availability x performance x quality, and the six big losses, come from Seiichi Nakajima's total productive maintenance (TPM) work in the 1980s; see OEE.com and the Vorne OEE guide for the standard definitions. The 85% world-class reference is the figure usually quoted from that tradition. MTBF = run time / failures; MTTR = repair time / failures. Checked 2026-12-07."
flow:
  - { icon: clock, label: "Times" }
  - { icon: calculator, label: "Counts" }
  - { icon: percent, label: "OEE" }
  - { icon: chart, label: "Losses" }
---

## What it does

OEE tells you what share of your planned production time was truly productive: running, at full speed, and making good pieces. It multiplies three rates. Availability is how much of the planned time the machine ran. Performance is how fast it ran compared with its ideal speed. Quality is the share of pieces that were good first time.

The tool also shows where the rest of the time went, grouped under the six big losses (breakdowns, setups and adjustments, small stops, reduced speed, start-up rejects and production rejects), and names the biggest group. A second panel calculates MTBF, MTTR and availability from your failure history. To check whether a process is stable, use [[control-charts]], to trust the measurements use [[gauge-rr]], and to compare people and output use [[labour-productivity]].

## How to use it

1. Enter the planned production time and the total downtime, in minutes.
2. Enter the ideal cycle time in seconds per piece, the total pieces and the good pieces.
3. Read OEE, its three parts and the loss table.
4. For reliability, enter run hours, the number of failures and total repair hours.

## What each setting does

- **Planned production time**: the time you meant to run, excluding breaks you did not plan to produce in.
- **Downtime**: all stops inside that time.
- **Ideal cycle time**: the fastest steady time per piece. Use the machine's rated speed, not your average.
- **Good pieces**: pieces that pass without rework.
- **Number of failures**: how many breakdowns happened in the run time.

## Worked example

A shift plans 480 minutes with 60 minutes of downtime, so it ran 420 minutes: availability 87.5%. The ideal cycle is 30 seconds and 700 pieces were made, which is 350 minutes of ideal work, so performance is 350 / 420 = 83.3%. Of the 700 pieces, 665 were good: quality 95%. OEE = 0.875 x 0.833 x 0.95 = 69.3%. The biggest loss is speed (70 minutes). For reliability, 720 run hours with 4 failures and 20 repair hours gives MTBF 180 h, MTTR 5 h and availability 97.3%.

## FAQs

**Is 85% the right target for me?** It is a reference often called world class. Many plants sit at 60% and a good target depends on your process. Check your own industry's figures.

**Why is my performance over 100%?** The ideal cycle time is probably too slow, or the counts are off. Fix the ideal time first.

**Should breaks count as downtime?** Only if they were planned production time. Leave planned breaks out of the planned time.

**What is the difference between availability in OEE and in MTBF?** OEE availability uses planned time. The MTBF version describes failures and repairs only.
