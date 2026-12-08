---
name: Corona onset
num: 3631
shelf: science
code: T1531
section: electromagnetism
title: "Corona onset calculator: inception voltage and surface gradient from Peek's law"
summary: "Work out the voltage at which corona starts on a wire, an overhead line, a bundle, a sphere in a shell or a sphere above a plane. Peek's law gives the onset surface gradient, the relative air density is computed from temperature and pressure, and the margin against your operating voltage comes with a table and chart of onset against conductor radius."
status: live
ads: true
order: 3548
icon: curve
works: offline
updated: 2026-12-07
related: [paschen-curve, electrostatics-solver, field-line-plotter, capacitor-inductor-calculator]
sources:
  - "Peek, F. W., Dielectric Phenomena in High Voltage Engineering (McGraw-Hill, 1929): the disruptive critical gradient of a cylindrical conductor in air, E0 = 31 m δ (1 + 0.308/√(δr)) kV/cm peak with r in cm. Most modern high-voltage texts print 0.308; Peek's own papers and some books print 0.301 or 0.30, so the constants are editable on the page."
  - "Peek's companion fit for a sphere, usually quoted as E0 = 27.2 m δ (1 + 0.54/√(δr)) kV/cm peak. Texts differ on these two constants more than on the cylinder pair."
  - "Relative air density δ = (p/p0)(T0/T). Peek's reference is 25 °C and 760 mmHg (101.325 kPa), where δ = 1 exactly; the shorthand δ = 3.92 b/(273 + t) with b in cm Hg is the same thing rounded. IEC 60060-1 references 20 °C and 101.3 kPa and is offered as an alternative."
  - "Humidity: the IEC 60060-1 correction k2 = [1 + 0.012 (h/δ − 11)]^w with h in g/m³ and w = 1 for AC. It was fitted for sparkover, not for corona inception, so it is shown separately."
  - "Bundle equivalent radius: the geometric mean radius Req = (n r A^(n−1))^(1/n) with A = s / (2 sin(π/n)), which reduces to √(rs) for a twin bundle and (√2 r s³)^(1/4) for a quad."
  - "Sphere above a plane: the exact bispherical image series, checked against the classical sphere-plane capacitance C/(4πε₀r) = 1.3412 at h/r = 2. Maths in src/lib/sci/corona.ts, checked in tests/sci-tools/corona-onset.mjs against closed forms and a published wire-in-cylinder onset of 30.66 kV."
flow:
  - { icon: sliders, label: "Geometry" }
  - { icon: flask, label: "Air" }
  - { icon: curve, label: "Onset" }
  - { icon: check, label: "Margin" }
---

## What it does

Raise the voltage on a thin wire in air and nothing happens for a while. Then, at a fairly sharp threshold, the air within a fraction of a millimetre of the surface starts to ionise: a faint blue glow, a hiss, ozone, radio noise and a real power loss, but no complete flashover to the other electrode. That threshold is **corona onset** (or corona inception), and it is set by the **surface gradient** at the conductor, not by the voltage as such. This tool turns one into the other for the four geometries high-voltage work actually uses: a wire inside a cylinder, two parallel wires or an overhead line (single or bundled), a sphere inside a spherical shell, and a sphere above an earthed plane. It reports the relative air density δ, the onset gradient E₀, the onset voltage as peak and RMS, the margin against a voltage you enter, and a table and chart of onset against conductor radius.

The onset gradient comes from **Peek's law**, an empirical fit from the 1920s: E₀ = 31·m·δ·(1 + 0.308/√(δ·r)) kV/cm peak, with r in centimetres. The 31 kV/cm is roughly the breakdown strength of bulk air; the 0.308/√(δr) term is the bonus a curved surface gets because the high-field region is thin and an avalanche has less room to build. If you want the *breakdown* voltage of a whole uniform gap rather than the onset of a glow at one electrode, that is a different calculation: use the [[paschen-curve]] for the gas-gap sparkover, and [[electrostatics-solver]] or the [[field-line-plotter]] when you want to see the field pattern your electrodes actually produce rather than assume a textbook shape.

## How to use it

1. Pick the **arrangement** and a length unit, then type the dimensions. Only the boxes that arrangement needs stay on screen.
2. Set the **surface condition**. The preset fills in Peek's irregularity factor m; type your own if you have a measured one.
3. Give the **air temperature and pressure**, or type a height above sea level and let the standard atmosphere set the pressure. δ follows; you never type it.
4. Optionally add the **relative humidity** and the **voltage in service**, then read the big line, the facts, the chart and the validity notes.

## What each setting does

- **Arrangement**: which closed form is used for the field per volt. Coax uses E = V/(r ln(R/r)); concentric spheres use E = V R/(r(R−r)); the two-wire line uses E = V/(r ln(D/r)) with V taken conductor to neutral; the sphere above a plane uses the exact image series, so the enhancement factor is computed rather than looked up in a table.
- **Conductor radius r**: the radius of the surface where corona will start. For a bundle this stays the radius of one subconductor, because the local curvature is what Peek's law responds to.
- **Outer radius R / spacing D / gap d**: the far electrode. It only enters through a logarithm (or the image series), so it moves the onset voltage without changing the onset gradient.
- **Conductors per bundle and spacing s**: replaces the single conductor with a bundle and uses the equivalent radius Req = (n r A^(n−1))^(1/n). Bundling raises the onset voltage a lot without needing a fatter conductor, which is why every EHV line is bundled.
- **Supply**: whether the line-to-line figure is 2× (two wires) or √3× (three phase) the conductor-to-neutral onset.
- **Irregularity factor m**: 1 for a clean polished wire, about 0.93 for a smooth weathered solid conductor, 0.75 to 0.85 for stranded, lower again if strands are raised, the surface is pitted, or there are insects and water drops on it. It multiplies E₀ directly, so it is the single most pessimistic input you control.
- **Air temperature, pressure and height**: these set δ = (p/p₀)(T₀/T). Hot thin air has a lower δ, a lower E₀ and a lower onset voltage: this is the whole reason high-altitude substations need bigger clearances.
- **Reference conditions for δ**: Peek's 25 °C and 760 mmHg, or IEC 60060-1's 20 °C and 101.3 kPa. δ is exactly 1 at whichever you pick, so say which one you used when you quote a number.
- **Relative humidity**: optional. Applies the IEC 60060-1 correction k₂ on top of Peek's law and shows it as a separate line, because that correction was fitted for sparkover, not for inception.
- **Voltage in service, given as, show onset as**: Peek's gradient is a peak value, so the onset voltage is a peak. Give your duty as peak or RMS and the comparison is made peak for peak.

## Worked example

A 2 mm diameter discharge wire on the axis of a 300 mm diameter precipitator tube, clean, at 25 °C and 101.325 kPa. Enter r = 0.1 cm, R = 15 cm, m = 1, 25 °C, 101.325 kPa.

- δ = 1 exactly (you are at Peek's reference).
- E₀ = 31 × (1 + 0.308/√0.1) = **61.19 kV/cm peak**.
- Onset = E₀ × r × ln(R/r) = 61.19 × 0.1 × ln 150 = **30.66 kV peak**, which is 21.68 kV RMS.
- Against a 20 kV peak supply the margin is 1.533×, or 53.3 % below onset, and the surface field in service is 39.9 kV/cm, 65 % of E₀.

Move the tube out to R = 30 cm and the onset rises by exactly E₀ × r × ln 2 = 4.24 kV, to 34.90 kV, while E₀ does not budge. Take the same wire to 2000 m above sea level instead: the pressure falls to 79.5 kPa, δ to 0.785, and the onset to **25.59 kV peak** — a sixth of the headroom gone for nothing but altitude.

## FAQs

**Is Peek's law a derivation?** No. It is a curve fitted to corona-cage and spark-gap measurements in air, and the two constants carry their reference conditions with them. There is sound physics behind its shape — bulk breakdown strength plus a correction for how thin the high-field layer is on a curved surface, which is the same idea as the Townsend avalanche criterion behind the [[paschen-curve|Paschen curve]] — but the numbers themselves are empirical. Quote them as an estimate, with the m and δ you assumed, and test anything that matters.

**Why does the tool make such a fuss about the gradient rather than the voltage?** Because the gradient is the quantity physics constrains. Onset happens when the field within a tenth of a millimetre of the surface can sustain an avalanche; the voltage is just what that field integrates to across whatever gap you happen to have. That also makes the calculation reversible: if a paper or datasheet gives you an onset voltage for a stated geometry, you can divide by the field-per-volt figure this tool prints and recover the surface gradient it implies, then see whether that gradient is physically sensible (roughly 30 to 100 kV/cm peak for conductors from a few centimetres down to a millimetre). A published onset that implies 300 kV/cm on a 1 cm conductor is telling you something is wrong with the paper, not with the air.

**A result changes when I change only the outer radius. Is that right?** Yes for the voltage, no for anything else. At a fixed surface field, the field profile in the first fraction of a millimetre next to the wire is set by the wire's own curvature; the far electrode cannot reach in and change it. So E₀ must not move when you change R or D, and the onset voltage must move only by the logarithm. If you see a claimed onset *gradient* that depends on the far electrode alone, that is a red flag: somebody has fitted a voltage, not a field.

**Peak or RMS?** Peek's 31 and 0.308 belong to a peak gradient, so this tool's onset voltage is a peak. For a 50 or 60 Hz sinusoid divide by √2 for the RMS figure, which is what nameplate voltages are. Corona on AC starts near the crest of each half cycle, so the peak is the number that matters.

**Where does it stop being valid?** Below about 0.25 mm radius the measured onset flattens off and Peek's law reads low. Below δ ≈ 0.6 (roughly 4 km up, or a partial vacuum) the linear-in-δ scaling is untested and the discharge changes character. If the gap is nearly uniform — R/r less than about e for a coax, or a sphere almost touching the plane — the gap sparks over at or just after onset, so there is no stable corona to speak of, and the [[paschen-curve]] is the right tool. DC, impulse and polarity effects all shift the onset, and for a line the proximity effect and nearby earthed structures are neglected here. The tool lists whichever of these applies to your numbers.

**Why does m matter so much?** Because it multiplies E₀ one for one. A stranded conductor at m = 0.8 starts corona at 80 % of the voltage a polished one would, and raised strands, water drops or insects act like much smaller radii locally. Field measurements on real lines in rain sit well below the dry calculation for exactly this reason.
