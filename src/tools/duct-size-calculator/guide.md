---
name: Duct size
num: 4451
shelf: everyday
code: T2151
section: heating-cooling
title: "Duct size calculator: round and rectangular duct for your airflow (CFM)"
seoTitle: "Duct size calculator: round and rectangular duct by CFM"
seoDescription: "Find the round or rectangular duct size for your airflow in CFM or L/s by friction rate or velocity, with equivalent round sizes. No sign-up, nothing uploaded."
summary: "Find the round duct diameter for an airflow in CFM or L/s using the equal-friction method (a friction rate) or a chosen air speed, the matching rectangular sizes, and the round equivalent of any rectangular duct."
status: live
ads: false
order: 4343
icon: sliders
works: offline
updated: 2026-12-08
related: [hvac-room-load, air-purifier-size, ac-size-calculator, bathroom-fan-cfm]
sources:
  - "Round-duct friction: dp = 0.109136 x CFM^1.9 / D^5.02 (in. w.g. per 100 ft, D in inches), the ASHRAE Fundamentals duct-friction equation for galvanised steel as widely printed in duct calculators and ACCA Manual D-style charts. Not re-opened on 2026-12-08: check the official source (ASHRAE Handbook, ACCA Manual D)."
  - "Equivalent round for a rectangular duct: De = 1.30 (a b)^0.625 / (a + b)^0.25 (Huebscher, 1948; the same equal-friction equivalent used by ASHRAE). Not re-opened on 2026-12-08."
  - "The 600 fpm (branch) and 900 fpm (main) comfort limits are rough rules of thumb chosen by fibub, not code. 0.1 in. w.g. per 100 ft is a common starting friction rate. Flex duct, fittings and the fan's pressure change real results: check local code and ask a pro."
flow:
  - { icon: wave, label: "Airflow" }
  - { icon: sliders, label: "Rule" }
  - { icon: ruler, label: "Size" }
  - { icon: check, label: "Speed" }
---

## What it does

This tool turns an airflow into a duct size. Give it the airflow in CFM (or litres per second) and either a friction rate or an air speed, and it shows the round diameter, the next standard round size, how fast the air then moves, and the rectangular ducts that carry the same air. A second box does the reverse: it gives the round equivalent of a rectangular duct you already have.

The friction-rate method (called equal friction) is the usual way to size home heating and cooling ducts: every run is sized to lose the same pressure per 100 ft, so the air divides sensibly. It is a first-pass tool, not a full design. Nothing you type leaves your browser. To find the airflow for a room first, use [[hvac-room-load]] or [[ac-size-calculator]]; for a small exhaust fan, see [[bathroom-fan-cfm]].

## How to use it

1. Pick US units (CFM, inches) or metric (L/s, mm) and type the airflow for the duct.
2. Choose "Friction rate" or "Velocity" and type the value. 0.1 in. w.g. per 100 ft (0.82 Pa/m) is a common starting point for home systems; the Velocity option suits quick checks.
3. Read the exact round size, then the next standard size and the speed in it.
4. For a rectangular duct, type the height you have room for; the table gives the width and the speed. Widths are rounded up to a whole inch.
5. In the second box, type a rectangle's width and height to see the round equivalent.

## What each setting does

- **Friction rate**: pressure lost per 100 ft of straight duct. A lower rate gives a bigger, quieter, cheaper-to-run duct.
- **Velocity**: the air speed you want. Quiet home branches are about 600 fpm (3 m/s) or less; mains can be somewhat faster.
- **Fixed height**: the rectangular duct's depth, often limited by a joist space or a wall.

## Worked example

A branch must carry 400 CFM at 0.1 in. w.g. per 100 ft. The round diameter is (0.109136 x 400^1.9 / 0.1)^(1/5.02) = 9.83 in, so use a 10 in round duct: air moves at 733 fpm and loses 0.092 in. w.g. per 100 ft. A rectangular duct 8 in high needs a width of 10.5 in for the same air, so an 8 x 11 in duct, at 655 fpm.

## FAQs

**Why not just match the area of the duct?** A rectangle with the same area as a round duct has more edge, so more friction. Equivalent diameter allows for that.

**Is flex duct the same?** No. Flex duct has much more friction, especially if it sags or bends. Use a bigger size or a pro's design.

**Does this cover the whole system?** No. Fittings, filters, coils, the fan and the duct run all add pressure. Check local code and ask a pro for a full design (such as ACCA Manual D).
