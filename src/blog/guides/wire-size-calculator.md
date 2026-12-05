---
title: "Why long or low-voltage cable runs need thicker wire: voltage drop explained"
summary: "How voltage drop depends on current, length and cable area, why 12 V circuits need far thicker wire than 230 V ones, and how ampacity tables set a second limit."
tools: [wire-size-calculator, home-battery-sizing, solar-pv-yield, led-resistor-calculator]
updated: 2026-12-05
sources:
  - "Voltage drop: V = k × I × L × ρ ÷ A, k = 2 for DC and single-phase and √3 for three-phase; resistivity of copper 0.017241 and aluminium 0.028264 Ω·mm²/m at 20 °C with temperature coefficients 0.00393 and 0.00403 per °C (IEC 60028 / standard handbook values)."
  - "AWG ampacity: National Electrical Code (NFPA 70) Table 310.16, 60 °C and 75 °C columns, 30 °C ambient, not more than 3 current-carrying conductors; copper 14, 12 and 10 AWG limited to 15, 20 and 30 A by 240.4(D). The 125% rule for continuous loads is from NEC 210.19 and 215.2. Entered by fibub, checked 2026-12-05."
  - "Metric ampacity: IEC 60364-5-52 Table B.52.4, reference method C (clipped direct), PVC insulation, 2 loaded conductors (DC, single-phase) or 3 (three-phase), 30 °C ambient. Entered by fibub from the standard's tables; the standard itself is sold by IEC, so compare with your national code (for example BS 7671 or IS 732). Check the official source and use a licensed electrician."
---

Every wire has a little resistance, so some voltage is lost along it before the current reaches the load. On a short mains circuit the loss is tiny; on a long run, or at 12 V in a camper van or a solar setup, it can leave a pump sluggish or a light dim. This article explains the physics behind the wire size calculator: how voltage drop is worked out, why voltage and length matter so much, and why a wire must also pass a separate current-carrying (ampacity) check. It is for DIY planners, students and technicians. **It is a planning estimate: check the official source, your local electrical code, and use a licensed electrician** for anything connected to mains. To size the battery that feeds a DC system, see [[home-battery-sizing]]; for the solar panels charging it, [[solar-pv-yield]]; and for small LED circuits, [[led-resistor-calculator]].

## What it is

The resistance of a wire is **R = ρ × L ÷ A**: resistivity ρ (how well the metal conducts), length L and cross-section area A. Current flowing through it loses a voltage **V = I × R**.

For a circuit, the current goes out and back, so the tool uses:

**voltage drop = k × I × L × ρ ÷ A**

- **k** is 2 for DC and single-phase AC (out and back), and √3 ≈ 1.732 for balanced three-phase.
- **I** is the current in amps and **L** the one-way length in metres.
- **ρ** is about 0.0172 Ω·mm²/m for copper and 0.0283 for aluminium at 20 °C. It rises as the wire warms, by about 0.4% per °C, so at 75 °C copper is about 0.0210.
- **A** is the area in mm².

Turned around, the smallest area that keeps the drop within a limit (say 3% of the supply) is:

**A = k × I × L × ρ ÷ (allowed drop in volts)**

Two things stand out. The area grows with **length**, and it grows with **current**. For the same power, halving the voltage doubles the current **and** halves the allowed drop in volts, so the wire needs **four times** the area. That is why low-voltage systems need such thick cables.

The second limit is heat. A wire carrying too much current gets hot, whatever the voltage drop. **Ampacity tables** (NEC Table 310.16 for AWG, IEC 60364-5-52 for mm²) list the safe current for each size in standard conditions. The tool picks the smallest standard size that passes **both** tests.

## How to use it

1. Choose the **Circuit** (AC single-phase, AC three-phase or DC) and the **Conductor** (copper or aluminium).
2. Type the **Current (amps)** and **Voltage** (line-to-line for three-phase).
3. Type the one-way length and choose metres or feet under **Length in**.
4. Set the **Allowed voltage drop (%)**; 3 is a common choice.
5. If needed, set the **Conductor temperature for resistance**, the **US table column (NEC 310.16)** and tick **Continuous load** for loads that run 3 hours or more.
6. Read the smallest size in mm² and AWG with its rated current and actual drop, then **Copy result** or **Reset**.

## A worked example

Sam is wiring a 12 V DC fridge and lights in a van: **15 A** (180 W), copper, **5 m** from the battery, 3% drop, with the tool's default 75 °C for resistance.

- Allowed drop: 3% of 12 V = **0.36 V**.
- ρ at 75 °C: 0.017241 × (1 + 0.00393 × 55) ≈ **0.02097 Ω·mm²/m**.
- Area needed: 2 × 15 × 5 × 0.02097 ÷ 0.36 ≈ **8.74 mm²**.
- Smallest sizes: **10 mm²** (rated 63 A in the IEC table, real drop 0.31 V or 2.6%) or **6 AWG** (13.3 mm², 65 A, drop 1.97%). 8 AWG, at 8.37 mm², is just too small.

The same 180 W at **24 V** draws 7.5 A, and the allowed drop doubles to 0.72 V. The area needed falls to **2.18 mm²**, exactly a quarter, so **2.5 mm²** or **12 AWG** will do.

Two more checks on the 12 V case. Assuming a cold wire (20 °C) lowers the need to 7.18 mm², which would let 8 AWG pass, so the warm assumption matters. In aluminium, the need rises to 14.4 mm², and the tool picks **16 mm²** or **4 AWG**.

## Checked with the tools

All the areas, sizes and drops came from the tool's own maths (`src/lib/everyday/wire.ts`) run in Node: `rho()` for the resistivity at temperature, `minArea()` for the needed area, `pickMm2()` and `pickAwg()` for the sizes and their table currents, and `drop()` for the real drop of each size.

## Where it is used

- **Vans, boats and off-grid cabins.** 12 V and 24 V systems where long, high-current runs are common.
- **Solar installations.** Cables between panels, charge controller, battery and inverter.
- **Garden and outbuilding supplies.** Long runs to a shed or a gate motor, where drop can matter more than heat.
- **Training.** Electrical students use the same formula to check textbook cable choices.

## Common mistakes

- **Typing the round-trip length.** The tool already doubles the one-way length.
- **Sizing only for heat.** A wire with enough ampacity can still drop too much voltage over a long run.
- **Sizing only for drop.** On short runs, ampacity decides. Small copper wires in the US also have breaker limits (15, 20 and 30 A for 14, 12 and 10 AWG).
- **Ignoring conditions.** Bundled cables, hot lofts, conduit and insulation all lower the safe current below the table value.
- **Mixing aluminium with copper terminals.** Aluminium needs terminals rated for it.

## Questions people ask

**Why does three-phase use √3 instead of 2?** In a balanced three-phase circuit, the currents share the return path, so the line-to-line drop is √3 times one conductor's drop, not twice.

**Is 3% the law?** It is a common design target, not a universal rule. Codes and guidance differ; check your local one.

**Why are AWG numbers backwards?** Smaller numbers mean thicker wire, a leftover of how many times wire was drawn through dies.
