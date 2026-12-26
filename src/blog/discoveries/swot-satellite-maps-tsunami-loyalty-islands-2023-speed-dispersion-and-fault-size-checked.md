---
title: "SWOT satellite’s first tsunami map: wave speed, spreading and the size of the earthquake checked"
summary: "The SWOT satellite mapped a 2023 Pacific tsunami an hour after the earthquake. Its speed checks out; the fault in the model looks too weak for magnitude 7.7."
tools: [wave-calculator, earthquake-locator]
updated: 2026-12-26
published: 2026-12-27
sources:
  - "Roger, J. H. M., Faugère, Y., Hébert, H., Delepoulle, A. and Dibarboure, G. (2026), First mapping of a tsunami wavefield by SWOT satellite: observation data and preliminary numerical simulation of the 19 May 2023 tsunami near the Loyalty Islands, Natural Hazards and Earth System Sciences 26, 943-954. Licence CC BY 4.0, checked on the article PDF and in Crossref, 2026-12-26. Values used: Mw 7.7; epicentre 23.35° S, 170.89° E; fault 95 km by 48 km with 1.7 m of slip; median depth about 3,000 m; speed about 620 km/h; snapshots 61 and 65 minutes after the earthquake; wavefronts near 18° S and 29° S; wavelengths; 8 km offset; amplitude mismatch of about a factor of 2; differences of −8 to 39 cm with a median of 12 cm."
  - "UNESCO's 2022 warning on the Mediterranean, and the reference to 26 December 2004: as reported by ScienceDaily, 24 December 2026."
  - "Moment magnitude formula Mw = (2/3)(log10 M0 − 9.1), M0 in N·m: IASPEI standard, as used by the Earthquake locator."
  - "Our assumptions: one depth of 3,000 m everywhere, straight paths, and rock rigidities of 30 and 50 GPa. The article does not state the rigidity used."
paper:
  title: "First mapping of a tsunami wavefield by SWOT satellite: observation data and preliminary numerical simulation of the 19 May 2023 tsunami near the Loyalty Islands"
  authors: "Roger JHM, Faugère Y, Hébert H, Delepoulle A, Dibarboure G"
  journal: "Natural Hazards and Earth System Sciences"
  year: 2026
  doi: "10.5194/nhess-26-943-2026"
  url: "https://nhess.copernicus.org/articles/26/943/2026/"
  licence: "CC BY 4.0"
  reviewed: true
---

The Indian Ocean tsunami of 26 December 2004 is still one of the deadliest on record, and UNESCO says a wave of over a metre somewhere in the Mediterranean within 30 years of 2022 is close to certain. Yet in the open ocean a tsunami is only centimetres high, so it is very hard to see. On 19 May 2023 the SWOT satellite happened to fly over one near the Loyalty Islands in the South Pacific, and returned its first map of a tsunami's wave pattern, where earlier satellites had recorded only a single line across the waves. We checked the numbers with the [[wave-calculator]] and the [[earthquake-locator]]. To see where a satellite passes, there is the [[satellite-tracker]].

## The paper in brief

- **The earthquake.** Magnitude **7.7**, at 02:57 UTC, southeast of the Loyalty Islands.
- **The satellite.** SWOT measures sea height across a strip **120 km wide**. Older satellites see only the line directly below them. It crossed the waves about **one hour** after the earthquake.
- **The waves.** The leading wave was up to **15 cm** high and more than **100 km** long. Behind it came shorter waves, a few tens of kilometres long.
- **The model.** A computer simulation put the waves in nearly the right place, but its waves were only about **half as high** as the real ones. The authors call it preliminary and point to the poorly known earthquake source.

## Checked with the tools

These are **our calculations** from numbers printed in the paper. We did not process the satellite data or rerun the simulation.

**Step 1: is the speed right?** A tsunami is so long that even the deep ocean is shallow to it. Its speed then depends only on depth: the square root of gravity times depth. The paper's median depth of 3,000 m gives **617 km/h**, against the printed 620.

| Check | Paper | Our calculation |
|---|---|---|
| Speed in 3,000 m of water | about 620 km/h | **617 km/h** |
| Distance covered in 5 minutes | about 50 km | **51 km** |
| Time for the 8 km offset between model and map | about 48 s | **47 s** |
| Epicentre to the southern front, near 29° S | not given | **628 km** |
| Distance a long wave covers in 61 minutes | not given | **628 km** |

The last two rows are the best test. The distance from the epicentre to where the front was seen matches the distance a long wave should cover in that time. The exact match is partly luck, since 29° S is a rounded position and the seabed is not flat.

**Step 2: why do short waves trail behind?** Short waves feel less of the ocean's depth, so they travel more slowly. This sorting by length is called **dispersion**. The Wave calculator gives the speed of the wave energy, the group speed:

| Wavelength | Energy speed | Reached after 61 minutes |
|---|---|---|
| 100 km | 607 km/h | **617 km** |
| 50 km | 577 km/h | **586 km** |
| 30 km | 517 km/h | **526 km** |
| 20 km | 433 km/h | **440 km** |
| 10 km | 258 km/h | **262 km** |

So one hour is enough to stretch a single jolt into an ordered train: waves over 100 km long in front, 20 km waves almost **190 km** behind. That is the pattern the satellite saw.

<!-- fig:reach -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="In 3,000 metres of water, energy in 10 kilometre waves covers 262 kilometres in 61 minutes, 20 kilometre waves 440, 50 kilometre waves 586, and 100 kilometre waves 617, close to the limit of 628 kilometres." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Distance covered 61 minutes after the earthquake</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Distance covered 61 minutes after the earthquake</text><line x1="58" x2="546" y1="235" y2="235" style="stroke:var(--line)"/><text x="52" y="239" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="87" y2="87" style="stroke:var(--line)"/><text x="52" y="91" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="158" x2="158" y1="272" y2="276" style="stroke:var(--muted)"/><text x="158" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="258" x2="258" y1="272" y2="276" style="stroke:var(--muted)"/><text x="258" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="358" x2="358" y1="272" y2="276" style="stroke:var(--muted)"/><text x="358" y="289" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="458" x2="458" y1="272" y2="276" style="stroke:var(--muted)"/><text x="458" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Wavelength (km)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Distance (km)</text><line x1="58" x2="546" y1="76.7" y2="76.7" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="71.7" text-anchor="end" style="fill:var(--muted)">long-wave limit, 628 km</text><path d="M82 242.1L90 227.7L98 211.9L106 196.1L114 181.2L122 167.8L130 156.2L138 146.2L146 137.7L154 130.4L162 124.3L170 119L178 114.6L186 110.7L194 107.4L202 104.5L210 102L218 99.8L226 97.8L234 96.1L242 94.6L250 93.3L258 92.1L266 91L274 90L282 89.1L290 88.3L298 87.6L306 87L314 86.4L322 85.8L330 85.3L338 84.8L346 84.4L354 84L362 83.6L370 83.3L378 83L386 82.7L394 82.4L402 82.2L410 81.9L418 81.7L426 81.5L434 81.3L442 81.1L450 80.9L458 80.8L466 80.6L474 80.5L482 80.3L490 80.2L498 80.1L506 80L514 79.9L522 79.7L530 79.6L538 79.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="98" cy="211.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="138" cy="146.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="178" cy="114.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="258" cy="92.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="458" cy="80.8" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">wave energy, 3,000 m of water</text><circle cx="297.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="308.8" y="40" style="fill:var(--muted)">waves in the table</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. How far the energy of each wavelength travels in 61 minutes, from the Wave calculator’s group speed in 3,000 m of water. A single depth is our simplification.</figcaption></figure>
<!-- /fig:reach -->

It also shows why the simulation needs dispersion. Without it, every length would travel at the same speed and the trailing waves would not separate.

**Step 3: is the earthquake in the model big enough?** Here we found something the paper does not discuss. The size of an earthquake, its **seismic moment**, is the rigidity (stiffness) of the rock × the area that slipped × the average slip. The model uses a fault 95 km by 48 km with 1.7 m of slip. The paper does not state its rigidity, so we tried two values:

| Rigidity (our assumption) | Magnitude of the model's fault | Slip needed for Mw 7.7 |
|---|---|---|
| 30 GPa, a common choice for crust | **7.51** | 3.3 m |
| 50 GPa, stiffer rock | **7.66** | 2.0 m |

At 30 GPa the fault carries only about **half** the moment of a magnitude 7.7 earthquake: the real one is **1.9 times** larger. Allowing for rounding of the magnitude, the range is 1.6 to 2.3.

<!-- fig:slip -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With 1.7 metres of slip the fault gives magnitude 7.51 at a rigidity of 30 gigapascals and 7.66 at 50. A dashed line marks 7.7, reached at 3.3 metres and 2.0 metres of slip." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Magnitude of a 95 km by 48 km fault</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Magnitude of a 95 km by 48 km fault</text><line x1="58" x2="546" y1="237.8" y2="237.8" style="stroke:var(--line)"/><text x="52" y="241.8" text-anchor="end" style="fill:var(--muted)">7.4</text><line x1="58" x2="546" y1="169.5" y2="169.5" style="stroke:var(--line)"/><text x="52" y="173.5" text-anchor="end" style="fill:var(--muted)">7.6</text><line x1="58" x2="546" y1="101.2" y2="101.2" style="stroke:var(--line)"/><text x="52" y="105.2" text-anchor="end" style="fill:var(--muted)">7.8</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">3.5</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Average slip (m)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Moment magnitude Mw</text><line x1="58" x2="546" y1="135.4" y2="135.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="171.9" x2="171.9" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="175.9" y="62" text-anchor="start" style="fill:var(--muted)">slip used: 1.7 m</text><path d="M58 252.4L74.3 243L90.5 234.4L106.8 226.4L123.1 219.1L139.3 212.3L155.6 205.9L171.9 199.9L188.1 194.3L204.4 188.9L220.7 183.8L236.9 179L253.2 174.4L269.5 170.1L285.7 165.8L302 161.8L318.3 157.9L334.5 154.2L350.8 150.6L367.1 147.1L383.3 143.8L399.6 140.5L415.9 137.4L432.1 134.3L448.4 131.4L464.7 128.5L480.9 125.7L497.2 123L513.5 120.4L529.7 117.8L546 115.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 201.9L74.3 192.5L90.5 183.8L106.8 175.9L123.1 168.6L139.3 161.8L155.6 155.4L171.9 149.4L188.1 143.8L204.4 138.4L220.7 133.3L236.9 128.5L253.2 123.9L269.5 119.5L285.7 115.3L302 111.3L318.3 107.4L334.5 103.7L350.8 100.1L367.1 96.6L383.3 93.2L399.6 90L415.9 86.9L432.1 83.8L448.4 80.9L464.7 78L480.9 75.2L497.2 72.5L513.5 69.9L529.7 67.3L546 64.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">rigidity 30 GPa</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="208" y="40" style="fill:var(--muted)">rigidity 50 GPa</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Moment magnitude against average slip for the paper’s fault plane, from the Earthquake locator’s formula. The horizontal dashed line is the reported Mw 7.7. The rigidities are our assumptions.</figcaption></figure>
<!-- /fig:slip -->

In the open ocean, wave height grows in step with slip when the fault stays the same. So a source 1.9 times too weak would make waves about 1.9 times too low. The paper reports a mismatch of about **2**. This could be a large part of the answer, but it is **our inference**. If the authors used stiffer rock, the gap shrinks to 1.15 and the reason lies elsewhere, such as the fault's depth, angle or position.

**Step 4: height mismatch or shifted zero?** The paper says the satellite map minus the model ranges from **−8 to 39 cm**, with a median of **12 cm**. A wave goes down as much as it goes up. If the model's waves were simply too small, the differences would be positive at crests and negative in troughs, with a median near **zero**. A median of +12 cm suggests the whole measured surface also sits higher than the model's. Slow ocean currents and tides that were not fully removed could do that. The authors do warn that such leftovers can be larger than the tsunami. It would be worth removing the average difference before comparing heights.

## How we made the graphs

The script `scripts/blog-figures/swot-satellite-maps-tsunami-loyalty-islands-2023-speed-dispersion-and-fault-size-checked.mjs` uses `wave` from `src/lib/sci/waves.ts`, which powers the Wave calculator, and `seismicMoment`, `momentMagnitude` and `gcDistance` from `src/lib/sci/quake.ts`, which powers the Earthquake locator. Figure 1 multiplies the group speed by 61 minutes. Depth, time, epicentre, fault size and slip are the paper's. The single depth and the rigidities are our assumptions.

## How we test the maths

`tests/sci.mjs` compares the wave speeds with an independent solution of the same equation in SciPy. `tests/sci-tools/earthquake-locator.mjs` checks that a 10 km by 5 km fault with 0.5 m of slip at 30 GPa is Mw **5.85**, and that one degree of latitude is **111.19 km**. This article adds two checks: in 3,000 m of water a 132-second wave is **20.0 km** long with a group speed of **120.3 m/s**, and the paper's fault at 30 GPa is Mw **7.511**.

## Check it yourself

1. Open the [[wave-calculator]] and go to the water wave part. Set *Wave period T* to **586** and *Water depth where H is measured* to **3000**.
2. The wavelength shows as **99,923 m**, about 100 km, and the *Group speed Cg* as **169 m/s**, roughly **607 km/h** (multiply by 3.6).
3. Change the period to **132**. The wavelength falls to **20,016 m** and the group speed to **120 m/s**, or about 433 km/h.
4. Open the [[earthquake-locator]] and find *Moment magnitude Mw*. Set *Work from* to **fault size and slip**. Type length **95**, width **48**, slip **1.7** and rigidity **30**. You get **Mw 7.51**.
5. Raise the slip to **3.27**. The magnitude reaches **7.70**.

## What researchers can use it for

- **Check a tsunami source** before a long simulation: do the fault size, slip and rigidity add up to the reported magnitude?
- **Decide whether dispersion matters** for a given distance, depth and wavelength.
- **Predict where to look** in a satellite pass, from the time since the earthquake.
- **Teach** why tsunamis cross oceans at the speed of an airliner.

## The fine print

- The real seabed has ridges and trenches, so real paths bend and speeds change on the way.
- Our distances use the epicentre. The waves start from the whole fault, which is about 95 km long, so they are uncertain by tens of kilometres.
- Moment alone does not fix the height of a tsunami. Depth, angle and direction of slip matter too, and the authors note that this earthquake was unusually complex.
- One lucky pass is not a warning system. SWOT showed the pattern after the event; warnings rely on seismometers, tide gauges and deep-sea buoys. In an emergency, follow your local authority.
