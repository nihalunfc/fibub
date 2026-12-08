---
title: "How long does a UPS last on battery? Runtime, VA and watts explained"
seoTitle: "How long does a UPS last on battery? Runtime explained"
seoDescription: "Why a UPS runs for minutes, not hours: watt-hours, usable depth, inverter loss, VA versus watts, with a worked example and a runtime chart."
summary: "Why a UPS or battery backup runs for minutes rather than hours: watt-hours, usable depth, inverter losses, VA versus watts, and how to size a battery for the runtime you want."
tools: [ups-runtime-calculator, battery-pack-calculator, generator-size-calculator, amps-to-watts]
updated: 2026-12-08
sources:
  - "Standard arithmetic: Wh = volts x Ah; runtime = Wh x usable depth x inverter efficiency x battery health / load W; VA = W / power factor. No outside rates. The depths (50% lead-acid, 80% lithium), the 85% efficiency and the 20% spare capacity are example defaults and rules of thumb, not manufacturer figures, and were not re-checked against a datasheet on 2026-12-08: check the official source for your battery and UPS."
---

A power cut lasts seconds or hours, and a UPS only covers some of that. Most people are surprised that a box that looks like a small car battery keeps a computer alive for ten minutes, not an evening. This guide explains why, and how to work out the real figure. If you want the sums done for you, the [[ups-runtime-calculator]] does them; for a battery you assemble from cells, see [[battery-pack-calculator]], and for larger loads, [[generator-size-calculator]].

## What it is

A UPS (uninterruptible power supply) holds energy in a battery and turns it back into mains power with an inverter when the grid fails. Four numbers decide how long it lasts.

- **Battery energy, in watt-hours (Wh).** Volts times amp-hours: a 12 V, 9 Ah battery holds 12 x 9 = 108 Wh. Two of them hold 216 Wh.
- **Usable depth.** You should not empty a lead-acid battery; discharging to about half protects its life. Lithium types tolerate 80% or more. Only the usable part counts.
- **Inverter efficiency.** Turning battery direct current into mains alternating current wastes energy as heat. 85% is a reasonable example, and it is worse at very light loads.
- **The load, in watts (W).** What your gear actually draws, not the number on a power supply label.

Runtime in hours is then: battery Wh x depth x efficiency, divided by load W. An old battery holds less, so some people multiply by a health factor too.

VA is a different number. A UPS is rated in volt-amps (VA) and in watts; watts are VA times the power factor (0.9 on many modern units, 0.6 on older ones). Your load must stay under both ratings, and leaving 20% spare keeps the unit from running flat out.

## How to use it

1. Find the battery's volts and amp-hours on its label, or the watt-hours if it is a power station.
2. Measure or add up the load in watts. A plug-in watt meter is best, because gear rarely draws its label rating.
3. Choose the battery type so the usable depth is sensible.
4. Read the runtime and the VA rating the load needs.
5. If the runtime is too short, type the hours you want and read the battery size that gets you there.

## A worked example

A home office has a router, a mini PC and a monitor, drawing 150 W together. The UPS has two 12 V, 9 Ah lead-acid batteries: 216 Wh. At 50% depth and 85% efficiency, 216 x 0.5 x 0.85 = 91.8 Wh reaches the equipment. The runtime is 91.8 / 150 = 0.612 hours, about 37 minutes. The load needs 150 / 0.9 = 167 VA, and with 20% spare about 208 VA, so a 350 VA unit is the next common size.

## Checked with the tools

The figures above come from the functions in `src/lib/everyday/ups-runtime-calculator.ts`, the same code the page uses. The chart plots runtime for the same 216 Wh battery as the load rises, once with lead-acid depth (50%) and once with lithium depth (80%). The curve falls fast: doubling the load halves the runtime, so 100 W gives 55 minutes and 600 W only 9.

<!-- fig:runtime -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 150 W the lead-acid pack runs 36.7 minutes and the lithium pack 58.8; at 600 W they run 9.2 and 14.7 minutes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Runtime of a 216 Wh battery as the load rises</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Runtime of a 216 Wh battery as the load rises</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.9" y2="195.9" style="stroke:var(--line)"/><text x="52" y="199.9" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="139.8" y2="139.8" style="stroke:var(--line)"/><text x="52" y="143.8" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="220.7" x2="220.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="220.7" y="269" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="383.3" x2="383.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="383.3" y="269" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="464.7" x2="464.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="464.7" y="269" text-anchor="middle" style="fill:var(--muted)">500</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Load (watts)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Runtime (minutes)</text><path d="M98.7 128.3L139.3 190.2L180 210.8L220.7 221.1L261.3 227.3L302 231.4L383.3 236.5L464.7 239.7L546 241.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M98.7 54.2L139.3 153.1L180 186L220.7 202.5L261.3 212.4L302 219L383.3 227.3L464.7 232.2L546 235.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Lead-acid, 50% depth</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="244" y="40" style="fill:var(--muted)">Lithium, 80% depth</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From runtimeHours() in the UPS runtime calculator: 216 Wh (two 12 V, 9 Ah batteries), 85% inverter efficiency, full battery health, load from 50 to 600 W. Doubling the load halves the runtime, so a 150 W load gives 36.7 minutes on lead-acid depth.</figcaption></figure>
<!-- /fig:runtime -->

## Where it is used

- **Home offices and routers.** Keep the internet up through a short cut, or shut the PC down cleanly.
- **Network cabinets and small servers.** Give a safe shutdown window, not hours.
- **Medical and mobility gear.** Only with the maker's approved backup: ask them, not this tool.
- **Camping and van power.** The same arithmetic works for a power station running lights and a fan.

## Common mistakes

- **Using the label watts of a power supply.** A 500 W supply may draw 80 W. Measure.
- **Counting the full battery.** Counting 100% of a lead-acid battery overstates the answer by about double.
- **Forgetting the inverter.** Skipping the 15% loss turns a 37 minute answer into 43.
- **Mixing up VA and watts.** A 1000 VA unit may be only 600 W. Check both.
- **Running motors.** Fridges, pumps and printers surge at start-up and may trip a small UPS.

## Questions people ask

**Why does my UPS beep and die early?** An old battery loses capacity. After three to five years lead-acid batteries often give half their rated time.

**Do two batteries in parallel last twice as long?** Yes for energy, if they are identical and healthy. Mixed or old batteries pull each other down.

**Can I run a UPS from a bigger battery?** Only if the maker supports it. Check the unit's manual and local code, and ask a pro for any fixed wiring.
