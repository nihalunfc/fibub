---
name: Unit-safe formula sheet
num: 3292
shelf: science
code: T1273
section: data-management
title: "Unit-safe formula sheet: solve formulas with units checked and converted"
summary: "Write your formulas once, enter values with units, and the sheet converts everything, checks that both sides have the same dimensions and solves for any one variable. Save the sheet as a JSON file to reuse."
status: live
ads: false
order: 3292
icon: sigma
works: offline
updated: 2026-12-05
related: [unit-converter, dimensional-analysis, physical-constants, uncertainty-calculator]
sources:
  - "Units are read and converted with fibub's own unit converter code (SI base units and standard conversion factors, see the unit converter page); dimensions are checked with the dimensional analysis code. Dimension rules: BIPM, The International System of Units (SI Brochure, 9th edition), quantities and base dimensions (checked 2026-12-05)."
  - "Solving uses a numeric root search on the two sides in SI units, so any formula with a real answer can be solved for any variable, not only the left-hand one."
flow:
  - { icon: pencil, label: "Formulas" }
  - { icon: sliders, label: "Values" }
  - { icon: check, label: "Check" }
  - { icon: download, label: "Save" }
---

## What it does

Most unit mistakes happen when a number is typed in one unit and the formula expects another. Here you write each formula once, such as `v = d / t`, then give every variable a value and a unit. The sheet turns each value into SI base units, checks that both sides of the equation have the same dimensions (so you cannot add metres to seconds), and solves for the one variable you leave empty, showing the answer in the unit you picked and the working below it.

Because the solving is numeric, you can leave any variable empty, not just the one on the left: put the speed and the distance in, leave time empty, and it finds the time. If a formula can have more than one answer (a quadratic, for example), the other answers are listed. The sheet saves as a small JSON file on your device so you can reopen it later; nothing is stored in the browser or sent anywhere. For single conversions use the [[unit-converter]], to understand why units balance see [[dimensional-analysis]], and for ready-made values use [[physical-constants]].

## How to use it

1. Type one formula per line. Use `*` for times, `^` for powers, and functions such as `sqrt()`, `sin()`, `ln()` and `pi`.
2. Under "Values and units" type a number and a unit for each variable: `150` and `km`, `2.5` and `h`.
3. Leave one value empty and enter the unit you want the answer in. The answer appears at once.
4. Use "Solve for" on a card to pick a different variable. If every value is filled, the card checks whether the two sides agree.
5. "Save the sheet (JSON)" downloads your formulas, values and units. "Open a saved sheet" loads one again.

## What each setting does

- **Unit box**: any unit the unit converter knows: km, mph, kg*m/s, N, J, Pa, degC, and so on. Leave it empty for plain numbers or to let the sheet work out the SI unit of the answer when the unknown is on the left.
- **Solve for**: choose the variable to find. "The empty one" picks the single variable with no value.
- **Units check line**: shows the dimensions both sides share. If they differ you get a message instead of a number.

## Worked example

`v = d / t` with d = 150 km and t = 2.5 h. In SI that is 150 000 m divided by 9 000 s = 16.67 m/s, shown in the chosen unit as 60 km/h. Entering d = 100 km and t = 2 h with the answer in m/s gives 13.89 m/s. Using `E = m * g * h` with 2 kg, 9.81 m/s^2 and 3 m gives 58.86 J, and the check line says both sides are kg m² s⁻² (J). Typing a mass in the distance box gives "The two sides do not have the same units".

## FAQs

**Can it solve a quadratic?** Yes, when the unknown is inside a formula like `d = v*t + a*t^2/2`, it finds every real answer and lists the extras.

**What if I do not know a unit?** Leave it empty for a plain number, or look it up in the unit converter. Unknown units give a clear message.

**Does it keep my formulas?** Only in a file you download. Nothing is stored in the browser.

**Are constants like g built in?** No; type them as values with units, so each number you used is visible. The physical constants page has the values.
