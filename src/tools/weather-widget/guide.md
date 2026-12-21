---
name: Weather widget
num: 4551
shelf: everyday
code: T2251
section: widgets
title: "Weather widget: forecast with exact grid point, grid size and snow details"
seoTitle: "Snow forecast widget with exact forecast point and grid"
summary: "The forecast for your place on your home screen, showing exactly which forecast grid point the numbers come from, how big the model's grid squares are, and snow details: when it starts, how much, snow on the ground and snow around you."
status: live
ads: false
order: 4551
icon: compass
works: online
updated: 2026-12-20
related: [weather-log, wind-chill-heat-index, clock-widget, list-widget]
sources:
  - "Forecasts: Open-Meteo.com (CC BY 4.0), from the national weather services named on the page (Environment and Climate Change Canada GEM, NOAA GFS and HRRR, UK Met Office, DWD ICON, ECMWF IFS)."
  - "Grid sizes per model and forecast hour: Open-Meteo's model documentation, checked 2026-12-20. Check the official weather service for warnings."
flow:
  - { icon: search, label: "Pick place" }
  - { icon: target, label: "Grid point" }
  - { icon: chart, label: "Snow" }
  - { icon: phone, label: "Home screen" }
---

## What it does

Most weather apps show one number for "your city" and never say where it really comes from. This widget does. Every forecast is worked out by a weather model on a grid of squares, and the number you see is the average over one square. The widget shows the exact centre of that square, how far it is from your place and in which direction, the ground height the model used, and how big the squares are for each part of the forecast. In Canada, for example, the first 48 hours come from a 2.5 km grid and later days from 10 km and then 15 km grids.

Snow gets its own card: whether it is snowing now, the new snow expected in the next 24 hours, 48 hours and 7 days, snow on the ground, the freezing level, an hour-by-hour bar chart for 2 days, and each snow spell with its start, end, total and heaviest hour. **Show snow around this place** adds a 5 by 5 map of points 10 km apart, so you can see exactly where the snow is heaviest around you. Keep a record of what really fell with the [[weather-log]], check how cold the wind feels with the [[wind-chill-heat-index]], and put the [[clock-widget]] beside it on your home screen.

## How to use it

1. Press **Change place and model** if the settings are hidden. Type a city and tap it, type coordinates such as 43.4643, -80.5204, or press **Use my location**.
2. Leave the model on **Best for this place**, or pick one.
3. Press **Keep on this device** so the widget opens with your place and the last forecast, even offline.
4. Press **Put it on your home screen**, then **Add to home screen** at the top of the widget.

## What each setting does

- **Find a place / coordinates / Use my location**: the point the forecast is for. Coordinates are sent rounded to 0.01° (about 1 km).
- **Model**: Canada GEM (2.5, 10, 15 km), USA GFS + HRRR (3, 13 km), UK Met Office (2, 10 km), Germany ICON (2, 7, 13 km) or ECMWF IFS (9 km). Automatic picks the finest grid that covers your place.
- **Units**: °C, km/h, mm and cm, or °F, mph and inches.
- **Show snow around this place**: 25 forecasts on a grid 10 km apart.

## Worked example

Waterloo, Ontario (43.46, -80.52). The automatic model is Canada GEM. The page sends 43.46, -80.52 and shows the centre of the grid square it got back, typically within about 1.5 km, since the squares are 2.5 km wide for the first 48 hours. A snow spell reading "Today 9 PM to Mon 3 AM: 4.2 cm, heaviest 1.1 cm an hour around 11 PM (2.5 km grid)" means that square's average; a spot 5 km north may differ, which is what the snow map shows.

## FAQs

**What is sent?** Only the coordinates, rounded to 0.01°, to Open-Meteo. No name, account, ID or cookie. fibub stores nothing.

**Why is the grid point not exactly my place?** Models only compute at the centres of their squares. The widget tells you how far away that is.

**Is this an official warning service?** No. For warnings, check your national weather service.
