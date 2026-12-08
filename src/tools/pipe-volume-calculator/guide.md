---
name: Pipe volume
num: 4345
shelf: everyday
code: T2045
section: building
title: "Pipe volume calculator: how much water is in a pipe?"
seoTitle: "Pipe volume calculator: water in a pipe by size and length"
seoDescription: "Find the water volume and weight in a pipe run from material, nominal size and length, in litres or gallons, plus the fill time. No sign-up."
summary: "Find how much water a pipe run holds, in litres and US gallons, and what the water weighs, from the material (copper, PEX, PVC, steel), nominal size and length, or from your own inside diameter. Shows the fill or purge time at a flow rate."
status: live
ads: false
order: 4345
icon: sliders
works: offline
updated: 2026-12-08
related: [volume-calculator, water-usage-calculator, drain-pipe-slope]
sources:
  - "Volume = pi/4 x inside diameter^2 x length (standard geometry). Inside diameters are typical published values: copper types L and M from ASTM B88 wall thicknesses (outside diameter minus two walls), PEX from ASTM F876 (SDR9) tables, and schedule 40 and 80 PVC and steel from ASME B36.10 / ASTM D1785 tables. They were entered from memory of those tables and not re-opened on 2026-12-08: type your pipe's own inside diameter for an exact figure. Check the official source."
  - "Water is taken as 0.998 kg per litre (about 20 C). 1 US gallon = 3.785 litres; 1 ft = 0.3048 m."
flow:
  - { icon: ruler, label: "Pipe" }
  - { icon: sliders, label: "Length" }
  - { icon: calculator, label: "Volume" }
  - { icon: clock, label: "Time" }
---

## What it does

A pipe's volume comes from its inside diameter and its length, but the nominal size on the label (a "3/4 inch" pipe) is not the inside diameter, and it differs by material. This tool looks up the inside diameter for copper (types L and M), PEX, PVC (schedule 40 and 80) and steel, works out the water the pipe holds in litres and gallons, and gives the weight of that water. You can also type your own inside diameter.

It also shows how long it takes to fill or empty the run at a flow rate, which is also about how long you wait for hot water. Nothing you type leaves your browser. For tanks and other shapes use [[volume-calculator]]; for household use, [[water-usage-calculator]]; for drain pipes, [[drain-pipe-slope]].

## How to use it

1. Choose the material and the nominal size, or "My own inside diameter" and type it in inches.
2. Type the length, and choose feet or metres. If you have several identical runs, type how many.
3. Read the volume, weight and amount per foot and per metre.
4. Type the flow at your tap in litres per minute to see the fill or purge time.
5. Open the table to see every size of the material side by side.

## What each setting does

- **Material**: sets the inside diameter. The same nominal size has different bores in copper, PEX and PVC, which changes the volume by 10% or more.
- **Number of runs**: multiplies the volume for identical parallel lines.
- **Flow**: litres per minute; a typical basin tap is a few litres a minute.

## Worked example

A 50 ft run of 3/4 in type L copper has an inside diameter of 0.785 in. Each foot holds 0.0251 US gallons, so the run holds 50 x 0.0251 = 1.26 gallons, which is 4.76 litres and weighs 4.75 kg (10.5 lb). At 6 litres a minute the water takes about 48 seconds to run out. The same 50 ft in 3/4 in PEX (0.671 in) holds about 0.92 gallons, so PEX gets hot water to the tap sooner.

## FAQs

**Why not use the nominal size?** It is a name, not a measurement. Wall thickness changes the bore.

**Does this include the pipe's own weight?** No, only the water. Look up the pipe maker's weight table for the pipe itself.

**Is it enough for a pressure or flow design?** No. It only does volume. Check local code and ask a pro for a plumbing design.
