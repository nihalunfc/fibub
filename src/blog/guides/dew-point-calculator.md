---
title: "What dew point tells you that humidity does not"
seoTitle: "Dew point vs humidity: why it feels muggy and when fog forms"
summary: "Why dew point shows how muggy it feels better than relative humidity does, what the comfort bands mean, and how the gap to it warns of fog."
tools: [dew-point-calculator, psychrometric-calculator, wind-chill-heat-index, weather-log]
updated: 2026-12-08
sources:
  - "Magnus formula with the constants a = 17.625 and b = 243.04 °C from Alduchov and Eskridge, Journal of Applied Meteorology 35 (1996) 601-609; valid about -45 °C to 60 °C over water (checked 2026-12-08)."
  - "Comfort bands follow the dew point cut-offs forecasters commonly use (50, 60, 65, 70 and 75 °F); a rule of thumb, not an official standard. Check the official source of your national weather service."
---

A forecast that says "60% humidity" can mean a pleasant spring morning or a sticky summer afternoon. The number that separates them is the dew point. This guide explains what it is, how it is worked out and what to do with it, whether you are planning a run, a paint job or a night in a tent. For full air properties on a chart use the [[psychrometric-calculator]]; for how heat and cold feel on the body try [[wind-chill-heat-index]]; and to keep a record of your own readings, the [[weather-log]].

## What it is

Air holds water vapour, and warm air can hold much more than cold air. **Relative humidity** says how full the air is compared with what it could hold at its current temperature. **Dew point** is the temperature to which the air would have to cool, at the same moisture, to be completely full. Cool air below that point and water condenses: dew on grass, a mist on a cold glass, fog on a still night.

Because relative humidity depends on temperature, it changes through the day even when the water in the air barely does. The dew point stays put, so it describes the moisture itself. A high dew point means a lot of water in the air and sweat that cannot evaporate, which is what makes a day muggy.

The Magnus formula gives the dew point Td in °C from temperature T in °C and relative humidity RH in %:

- γ = ln(RH ÷ 100) + 17.625 × T ÷ (243.04 + T)
- Td = 243.04 × γ ÷ (17.625 − γ)

## How to use it

1. Choose Celsius or Fahrenheit and type the air temperature.
2. Type the relative humidity. The dew point and comfort label appear at once.
3. Read the line about fog: it compares the air temperature with the dew point.
4. Switch "Work out" to humidity to enter a dew point instead, for example from a forecast, and get the humidity.
5. Press Copy result to share the reading.

## A worked example

On a 30 °C afternoon the relative humidity is 60%. The dew point is 21.4 °C (70.5 °F), which sits in the "very humid" band: sweat evaporates slowly and hard exercise feels heavy. The same 60% on a 20 °C day gives a dew point of 12.0 °C (53.6 °F), which is comfortable, and on a 10 °C day only 2.6 °C, which feels dry. Same humidity figure, three different days. On a calm night at 12 °C with 90% humidity the dew point is 10.4 °C, only 1.6 degrees below the air, so a small drop in temperature brings dew or fog.

## Checked with the tools

The numbers above come from the calculator's own code (`src/lib/everyday/dew-point-calculator.ts`) in Node: `dewPoint(30, 60)` is 21.39 °C, `dewPoint(20, 60)` 12.00 °C, `dewPoint(10, 60)` 2.59 °C and `dewPoint(12, 90)` 10.41 °C. `rhFrom()` turns a dew point back into the same humidity, so the two directions agree.

The chart draws the dew point against humidity for 10, 20 and 30 °C air, with the 60 °F and 70 °F comfort cut-offs as dashed lines. At 30 °C a humidity of 60% already crosses the 70 °F line, while at 10 °C even 100% never does.

<!-- fig:dew -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="At 30 °C air the dew point climbs from about 4 °C at 20 % humidity to 30 °C at 100 %; the same 60 % humidity gives 21 °C at 30 °C air but 2.6 °C at 10 °C air." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Dew point at three air temperatures</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Dew point at three air temperatures</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">-10</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Relative humidity (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Dew point (°C)</text><line x1="58" x2="546" y1="129.9" y2="129.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="124.9" text-anchor="end" style="fill:var(--muted)">60 °F: comfortable below</text><line x1="58" x2="546" y1="99.4" y2="99.4" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="94.4" text-anchor="end" style="fill:var(--muted)">70 °F: muggy above</text><path d="M58 282.9L73.3 274.7L88.5 267.3L103.8 260.5L119 254.2L134.3 248.4L149.5 243L164.8 237.9L180 233.1L195.3 228.5L210.5 224.3L225.8 220.2L241 216.2L256.3 212.5L271.5 208.9L286.8 205.5L302 202.1L317.3 199L332.5 195.9L347.8 192.9L363 190L378.3 187.2L393.5 184.5L408.8 181.8L424 179.3L439.3 176.8L454.5 174.4L469.8 172L485 169.7L500.3 167.4L515.5 165.2L530.8 163.1L546 161" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 236.8L73.3 228L88.5 220.1L103.8 212.7L119 206L134.3 199.7L149.5 193.9L164.8 188.4L180 183.3L195.3 178.4L210.5 173.7L225.8 169.3L241 165.1L256.3 161.1L271.5 157.2L286.8 153.5L302 149.9L317.3 146.5L332.5 143.1L347.8 139.9L363 136.8L378.3 133.7L393.5 130.9L408.8 128L424 125.3L439.3 122.5L454.5 119.9L469.8 117.4L485 114.9L500.3 112.4L515.5 110.1L530.8 107.8L546 105.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 191L73.3 181.6L88.5 173L103.8 165.2L119 158L134.3 151.3L149.5 145.1L164.8 139.2L180 133.6L195.3 128.4L210.5 123.4L225.8 118.7L241 114.1L256.3 109.8L271.5 105.6L286.8 101.6L302 97.8L317.3 94.1L332.5 90.5L347.8 87L363 83.7L378.3 80.4L393.5 77.3L408.8 74.3L424 71.3L439.3 68.4L454.5 65.5L469.8 62.8L485 60.1L500.3 57.5L515.5 54.9L530.8 52.4L546 50" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">10 °C air</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="164.8" y="40" style="fill:var(--muted)">20 °C air</text><line x1="239.6" x2="251.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="255.6" y="40" style="fill:var(--muted)">30 °C air</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Dew point against relative humidity for 10, 20 and 30 °C air, from the calculator's Magnus formula. The dashed lines are the 60 °F and 70 °F comfort cut-offs forecasters use.</figcaption></figure>
<!-- /fig:dew -->

## Where it is used

- **Weather and comfort.** Many forecasters quote dew point because it tracks how humid the day feels.
- **Gardening and frost.** When the dew point is near freezing and the night is clear, expect frost.
- **Homes and cellars.** A cold wall below the room's dew point collects condensation and eventually mould.
- **Pilots and drivers.** A small gap between temperature and dew point warns of fog and low cloud.
- **Painting and concrete.** Many coatings should not be applied when the surface is within a few degrees of the dew point.

## Common mistakes

- **Treating relative humidity as a comfort number.** 60% is pleasant at 15 °C and miserable at 30 °C. Check the dew point.
- **Mixing units.** The Magnus formula works in °C. If you typed Fahrenheit the tool converts for you; by hand, convert first.
- **Expecting a dew point above the air temperature.** It cannot be higher. If it appears to be, the humidity reading is wrong.
- **Trusting cheap hygrometers.** Many are off by 5 to 10 percentage points, which moves the dew point by several degrees.

## Questions people ask

**What dew point is too high for exercise?** Most people feel it above about 65 °F (18 °C) and find it hard above 70 °F (21 °C), but fitness, age and acclimatisation matter. Take it slowly and drink water.

**What is the frost point?** Below freezing the vapour deposits as ice rather than dew. The formula here is for water; the frost point is a little higher, and the page notes when the dew point is below 0 °C.

**Why is my window wet in winter?** The glass is colder than the dew point of the room air, so moisture condenses on it.
