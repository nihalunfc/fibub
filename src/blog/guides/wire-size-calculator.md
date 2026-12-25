---
title: "Why long or low-voltage cable runs need thicker wire: voltage drop explained"
summary: "How voltage drop depends on current, length and cable area, why 12 V circuits need far thicker wire than 230 V ones, and how ampacity tables set a second limit."
tools: [wire-size-calculator, home-battery-sizing, solar-pv-yield, led-resistor-calculator]
updated: 2026-12-07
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

The chart repeats Sam's 12 V and 24 V cases for runs from 1 to 15 m. The copper needed grows in step with the length, and at every length 24 V needs a quarter of the area. At 12 V a 15 m run would need 26.21 mm², so the tool picks 35 mm².

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="For 180 watts the copper needed grows in step with the run: at 5 metres 8.74 square millimetres at 12 volts but 2.18 at 24 volts; at 15 metres 26.2 at 12 volts, so the tool picks 35 square millimetres." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>180 W over a longer run: copper needed for a 3 % drop</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">180 W over a longer run: copper needed for a 3 % drop</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178" y2="178" style="stroke:var(--line)"/><text x="52" y="182" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="114" y2="114" style="stroke:var(--line)"/><text x="52" y="118" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">One-way run length (m)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cross-section (mm²)</text><line x1="220.7" x2="220.7" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="224.7" y="62" text-anchor="start" style="fill:var(--muted)">Sam: 5 m</text><path d="M90.5 230.8L106.8 225.2L123.1 219.6L139.3 214L155.6 208.5L171.9 202.9L188.1 197.3L204.4 191.7L220.7 186.1L236.9 180.5L253.2 174.9L269.5 169.3L285.7 163.7L302 158.1L318.3 152.5L334.5 146.9L350.8 141.4L367.1 135.8L383.3 130.2L399.6 124.6L415.9 119L432.1 113.4L448.4 107.8L464.7 102.2L480.9 96.6L497.2 91L513.5 85.4L529.7 79.8L546 74.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M90.5 239.2L106.8 237.8L123.1 236.4L139.3 235L155.6 233.6L171.9 232.2L188.1 230.8L204.4 229.4L220.7 228L236.9 226.6L253.2 225.2L269.5 223.8L285.7 222.4L302 221L318.3 219.6L334.5 218.2L350.8 216.8L367.1 215.4L383.3 214L399.6 212.6L415.9 211.2L432.1 209.9L448.4 208.5L464.7 207.1L480.9 205.7L497.2 204.3L513.5 202.9L529.7 201.5L546 200.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="90.5" cy="226" r="3" style="fill:var(--ink);opacity:1"/><circle cx="106.8" cy="216.4" r="3" style="fill:var(--ink);opacity:1"/><circle cx="123.1" cy="216.4" r="3" style="fill:var(--ink);opacity:1"/><circle cx="139.3" cy="203.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="155.6" cy="203.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="171.9" cy="178" r="3" style="fill:var(--ink);opacity:1"/><circle cx="188.1" cy="178" r="3" style="fill:var(--ink);opacity:1"/><circle cx="204.4" cy="178" r="3" style="fill:var(--ink);opacity:1"/><circle cx="220.7" cy="178" r="3" style="fill:var(--ink);opacity:1"/><circle cx="236.9" cy="178" r="3" style="fill:var(--ink);opacity:1"/><circle cx="253.2" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="269.5" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="285.7" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="302" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="318.3" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="334.5" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="350.8" cy="139.6" r="3" style="fill:var(--ink);opacity:1"/><circle cx="367.1" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="383.3" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="399.6" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="415.9" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="432.1" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="448.4" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="464.7" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="480.9" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="497.2" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="513.5" cy="82" r="3" style="fill:var(--ink);opacity:1"/><circle cx="529.7" cy="18" r="3" style="fill:var(--ink);opacity:1"/><circle cx="546" cy="18" r="3" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Needed at 12 V</text><line x1="184.8" x2="196.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="200.8" y="40" style="fill:var(--muted)">Needed at 24 V</text><circle cx="316.6" cy="36" r="4" style="fill:var(--ink)"/><text x="327.6" y="40" style="fill:var(--muted)">Size picked at 12 V</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>minArea() for a DC copper run at 75 °C, 3 % drop: 15 A at 12 V and 7.5 A at 24 V, every half metre from 1 to 15 m. Dots: the IEC size pickMm2() chooses at 12 V. Check the official source and your local wiring rules.</figcaption></figure>
<!-- /fig:length -->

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
