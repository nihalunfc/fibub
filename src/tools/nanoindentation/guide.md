---
name: Nanoindentation
num: 4194
shelf: science
code: T1894
section: mechanical-behaviour
title: "Nanoindentation: Oliver-Pharr hardness and modulus from a load-displacement curve"
summary: "Paste a load-depth curve and get Oliver-Pharr hardness, reduced and sample modulus, contact depth, work of indentation, creep and the Nix-Gao size effect. Runs in your browser."
status: live
ads: false
order: 4194
icon: sliders
works: offline
updated: 2026-12-08
related: [stress-strain-analyser, curve-fitter]
sources:
  - "Oliver WC, Pharr GM (1992) An improved technique for determining hardness and elastic modulus using load and displacement sensing indentation experiments. Journal of Materials Research 7:1564. Pharr GM, Oliver WC (2004) Measurement of thin film mechanical properties using nanoindentation (and the 2004 review, J. Mater. Res. 19:3). The unloading fit, S, hc, Er, E and H were checked against an independent numpy and scipy implementation (curve_fit) on the same curve."
  - "Nix WD, Gao H (1998) Indentation size effects in crystalline materials: a law for strain gradient plasticity. Journal of the Mechanics and Physics of Solids 46:411 (checked against scipy.stats.linregress). Tip constants: ideal Berkovich A = 24.494 hc², cube corner 2.598 hc², beta 1.034 (Berkovich) and 1.012 (Vickers). Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste P-h" }
  - { icon: sliders, label: "Tip" }
  - { icon: curve, label: "Fit unload" }
  - { icon: calculator, label: "E and H" }
---

## What it does

A nanoindenter presses a hard diamond tip into a surface, records load against depth, and then lets the load fall again. The shape of the unloading curve says how stiff the contact is, and the load at the deepest point says how much area it covered. From these two, the Oliver-Pharr method gives the hardness and elastic modulus of the sample. This tool does that analysis in your browser, for the everyday jobs people open the software of their indentation instrument for: paste or open a curve, choose the tip, fit the unloading branch, and read the hardness, moduli and work of indentation, with the hold-period creep and the indentation size effect.

You see the curve with the fitted unloading branch, a table of every number with its meaning, and a Nix-Gao plot for several depths. Nothing is uploaded: your curve stays on your device. To plot bulk stress-strain tests use [[stress-strain-analyser]], and to fit any other curve use [[curve-fitter]].

![Load against depth for the example: loading, a 10 second hold and the power-law fit of the unloading branch](/guides/nanoindentation/curve.png)

*The made-up example: 10 mN peak load with a hold. The dashed line is the power-law fit of the unloading branch.*

**Privacy:** your data are read in the browser and never sent anywhere.

## How to use it

1. Paste the columns (or open a CSV or Excel file) and say which column is which: depth and load, optionally time. Choose the units. Press "Use the made-up example" to see how it looks.
2. Pick the tip. Berkovich, Vickers and cube corner use the ideal area function; for a calibrated tip choose "Your own area function" and type C0 to C5.
3. Set the sample Poisson ratio and, if you use a diamond tip, leave the indenter values at 1141 GPa and 0.07.
4. Check the unloading range (20% to 98% of the maximum load is the usual choice) and the fit on the plot.
5. For several depths, press "Add to size-effect table" after each curve and read H0 and h* in section 4.

## What each setting does

- **Tip and area function**: A = C0 hc² + C1 hc + C2 hc^1/2 + C3 hc^1/4 + C4 hc^1/8 + C5 hc^1/16. The ideal pyramids use C0 only.
- **β**: a small correction for tips that are not round (1.034 for a Berkovich).
- **ε**: how far the surface bends down around the tip. 0.75 suits most tips, 0.72 a cone, 1 a flat punch.
- **Unloading range**: which part of the unloading branch is fitted. Leave out the top few percent (where the machine may creep) and the bottom (where adhesion and drift matter).
- **Initial contact**: extends the loading curve to zero load and shifts the depths so that contact is at zero depth.
- **Thermal drift and frame compliance**: the drift rate (nm/s) is removed using the time column; the compliance (nm/mN) removes the elastic deflection of the instrument frame.

## S and hc in, Er and H out

Papers seldom print the curve; they print the contact stiffness S, the contact depth hc (or the area A) and the peak load. Section 3b takes those straight to the reduced modulus, the sample modulus and the hardness with the tip and Poisson ratios of section 2. Choose the unit of S (mN/nm, µN/nm or N/m) and whether you know hc or A. From hc the area comes from the tip function; from A, hc is found by inverting it. The β convention is switchable: the original 1992 paper used 1.000, Berkovich work since King (1987) uses 1.034 and Vickers 1.012. The table shows Er and E under all three, so you can match whichever the paper used (the choice changes Er by up to 3.4%). With the example's S = 0.1774 mN/nm and hc = 363.6 nm this gives Er = 84.49 GPa, E = 88.58 GPa and H = 3.088 GPa for β = 1.034, and Er = 87.37 GPa for β = 1.000 (checked against a separate Python calculation). It cannot check that the S and hc you type were measured well, and it does not know whether the paper used a pile-up or sink-in correction.

## The method

The unloading data are fitted to P = B (h - hf)^m. The contact stiffness is the slope at the maximum depth, S = B m (hmax - hf)^(m-1). The contact depth is hc = hmax - ε Pmax / S, the area A(hc) comes from the tip function, the hardness is H = Pmax / A, and the reduced modulus is Er = (√π / 2β) S / √A. The sample modulus follows from 1/Er = (1 - ν²)/E + (1 - νi²)/Ei. Work is the area under the loading and unloading curves; the elastic fraction We/Wt tells how much of the work is recovered. The standard error of S comes from the fit covariance.

## Worked example

The example curve (a fibub-made curve with a little noise, Berkovich tip, 10 mN peak, 10 s hold) gives a fitted unloading exponent m = 1.353 and hf = 329.8 nm, a stiffness S = 0.1774 mN/nm, a contact depth hc = 363.6 nm and a contact area A = 3.238 × 10⁶ nm². That gives a hardness of 3.089 GPa, a reduced modulus of 84.50 GPa and a sample modulus of 88.58 GPa (ν = 0.17). An independent scipy fit of the same points gives the same values to 5 digits. The size-effect rows at the bottom (contact depths 60 to 800 nm) give H0 = 3.97 GPa and h* = 124.9 nm.

## Limits

This is the single-curve analysis of one test. The software of an instrument also does continuous stiffness measurement (CSM) depth profiles, area-function calibration on fused silica, scratch and tip-shape imaging; those are not here. Pile-up on soft metals, adhesion and thin films on stiff substrates all bias the numbers: treat the result as a good estimate and check against a reference sample.

## FAQs

**Which units do I paste?** Any of mN, µN, nN, N for load and nm, µm, Å for depth; choose them above the table.

**Why is my modulus a negative or missing number?** The reduced modulus must be lower than what the diamond tip allows. Check the units and the column order.

**The paper gives S and hc, not a curve. What now?** Use section 3b. Pick the units, say whether you have hc or A, and match β to the paper (1.034 for a Berkovich unless it says otherwise).

**Does it work for spherical tips?** Not directly. Use the custom area function with the coefficients of your calibrated tip, but note that the Hertz analysis for spheres is a different method.

**Can I fit the creep during the hold?** The tool reports the depth gained in the hold and a logarithmic slope when a time column is given.
