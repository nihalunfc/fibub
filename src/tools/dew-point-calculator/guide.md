---
name: Dew point calculator
num: 4027
shelf: science
code: T1727
section: meteorology
title: "Dew point calculator: dew point from temperature and humidity"
summary: "Find the dew point from air temperature and relative humidity, or the humidity from the dew point, in °C or °F, with a comfort scale and a fog warning."
status: live
ads: false
order: 4027
icon: sliders
works: offline
updated: 2026-12-08
related: [psychrometric-calculator, wind-chill-heat-index, unit-converter]
sources:
  - "Magnus formula with the constants a = 17.625 and b = 243.04 °C from Alduchov and Eskridge, Improved Magnus form approximation of saturation vapor pressure, Journal of Applied Meteorology 35 (1996) 601-609; valid about -45 °C to 60 °C over water (checked 2026-12-08)."
  - "Comfort bands follow the dew point cut-offs forecasters commonly use (50, 60, 65, 70 and 75 °F). They are a rule of thumb, not an official standard: check the official source of your national weather service."
  - "Absolute humidity = 216.7 x vapour pressure (hPa) / absolute temperature (K), the standard ideal-gas relation."
flow:
  - { icon: sliders, label: "Temp, RH" }
  - { icon: calculator, label: "Dew point" }
  - { icon: check, label: "Comfort" }
---

## What it does

The dew point is the temperature to which air must cool before it is full of water vapour and starts to drop dew, fog or condensation. This calculator finds it from the air temperature and the relative humidity, or goes the other way and finds the humidity from a dew point. It works in Celsius or Fahrenheit.

Besides the number it shows how the air feels on the usual forecaster scale, how many degrees away from fog you are, and the water vapour in each cubic metre of air. For full air properties on a chart, use the [[psychrometric-calculator]]; for how temperature feels in cold or heat, try [[wind-chill-heat-index]].

## How to use it

1. Leave "Work out" on "Dew point", pick Celsius or Fahrenheit, and type the air temperature and the relative humidity.
2. Read the dew point, the comfort label and the line about condensation or fog.
3. To go the other way, choose "Humidity (from temperature and dew point)" and type the dew point in the second box.
4. Press "Copy result" to paste a one-line summary.

## What each setting does

- **Work out**: dew point from humidity, or humidity from dew point.
- **Temperature unit**: your typed values switch to the other unit when you change it.
- **Air temperature**: the dry-bulb temperature, the number on an ordinary thermometer.
- **Relative humidity or dew point**: the second number you know.

## Worked example

On a 25 °C day with 60 % relative humidity the dew point is 16.7 °C (62.1 °F), which forecasters call a little humid. Cool a bottle to 16.7 °C and water starts to bead on the outside. On an 86 °F day with 70 % humidity the dew point is 75.1 °F: oppressive. At 5 °C and 95 % humidity the dew point is 4.3 °C, only 0.7 degrees below the air, so fog or heavy dew is likely if the night cools a little. Going back, 25 °C with a 16.7 °C dew point gives 60 % humidity.

## FAQs

**Is dew point better than relative humidity for comfort?** Usually yes. Relative humidity depends on the temperature, so 60 % on a cool morning and 60 % on a hot afternoon feel very different. The dew point measures the actual water in the air.

**Can the dew point be higher than the temperature?** No. At 100 % humidity they are equal. If you type a higher dew point the page tells you and shows 100 %.

**Why does it stop at -45 °C and 60 °C?** The formula's constants were fitted to that range. Outside it the answer would not be reliable, so the page says so instead of guessing.
