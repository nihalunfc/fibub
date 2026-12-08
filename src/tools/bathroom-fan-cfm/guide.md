---
name: Bathroom fan CFM
num: 4344
shelf: everyday
code: T2044
section: heating-cooling
title: "Bathroom fan CFM calculator: what size exhaust fan do I need?"
seoTitle: "Bathroom fan CFM calculator: exhaust fan and hood size"
seoDescription: "Find the CFM a bathroom exhaust fan needs from room size and fixtures, and a kitchen range hood size from the stove, with a duct size note. No sign-up."
summary: "Work out the CFM a bathroom exhaust fan needs from the room area and fixtures (the 1 CFM per square foot rule, or fixtures, or 8 air changes an hour), the CFM for a kitchen range hood from the stove, and a duct size note."
status: live
ads: false
order: 4344
icon: sliders
works: offline
updated: 2026-12-08
related: [duct-size-calculator, hvac-room-load, dehumidifier-size, air-purifier-size]
sources:
  - "Bathroom fan rules as published by the Home Ventilating Institute (HVI) and repeated by building-science and manufacturer guides: 1 CFM per sq ft for a bathroom up to 100 sq ft with an 8 ft ceiling (at least 50 CFM); above 100 sq ft add fixtures (toilet 50, shower 50, bathtub 50, jetted tub 100); for taller rooms 8 air changes an hour. Not re-opened on 2026-12-08: check the official source and local code."
  - "Range hood rules of thumb: 100 CFM per foot of range width for electric, and total burner BTU/h divided by 100 for gas. Hoods over 400 CFM often need make-up air under local code (the IRC has such a rule). Not re-opened on 2026-12-08."
  - "Duct size note: round duct sized by air speed (default 700 fpm, editable), arithmetic only. 1 CFM = 0.4719 L/s = 1.699 m3/h."
flow:
  - { icon: ruler, label: "Room" }
  - { icon: sliders, label: "Fixtures" }
  - { icon: calculator, label: "CFM" }
  - { icon: check, label: "Duct" }
---

## What it does

This tool sizes a bathroom exhaust fan in CFM (cubic feet of air per minute) from the room's floor area, its ceiling height and the fixtures in it. It applies the usual rules, shows which one set the answer, and marks the next common fan size. It also gives a round duct size for that fan, based on how fast you let the air move.

A second box sizes a kitchen range hood from the stove: electric ranges by width, gas ranges by the burners' total BTU. Nothing you type leaves your browser. For the duct itself try [[duct-size-calculator]]; for damp rooms with no fan, [[dehumidifier-size]] helps, and for the whole-house picture, [[hvac-room-load]].

## How to use it

1. Choose feet or metres and type the bathroom's floor area and ceiling height.
2. Type how many toilets, showers, bathtubs and jetted tubs it has. They matter only above 100 sq ft.
3. Read the minimum CFM and the fan size to buy. The line below says which rule decided it.
4. Read the duct note. It gives a round duct size that keeps the air at the speed you set.
5. For the kitchen, choose gas or electric, the range width and the burner output.

## What each setting does

- **Floor area and ceiling**: up to 100 sq ft, 1 CFM per sq ft with at least 50 CFM. A ceiling over 8 ft also checks 8 air changes an hour, because there is more air to move.
- **Fixtures**: for rooms over 100 sq ft, the total of 50 CFM for each toilet, shower and bathtub, and 100 for each jetted tub.
- **Duct air speed**: lower speeds are quieter and need bigger duct. 700 fpm is an example, not a rule.
- **Range hood**: electric, 100 CFM per foot of width; gas, the larger of that and burner BTU/h divided by 100.

## Worked example

A 60 sq ft bathroom with an 8 ft ceiling needs 60 CFM, so buy a 70 CFM fan. A 120 sq ft main bathroom with a toilet, a shower and a bathtub needs 50 + 50 + 50 = 150 CFM. A 30 in gas range with 60,000 BTU/h of burners needs 600 CFM (the width rule gives only 250).

## FAQs

**Does a higher CFM mean a better fan?** Only if it is quiet and the duct is big enough. Look at the noise (sone) rating, and pick a fan rated to move that air at the pressure your duct creates.

**Where should the fan vent?** To the outside, never into the attic. Check local code and ask a pro.

**Why does the duct matter?** A small, long or bendy duct cuts the real airflow well below the label.
