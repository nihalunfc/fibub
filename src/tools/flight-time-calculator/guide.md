---
name: Flight time calculator
num: 3288
shelf: everyday
code: T1269
section: reminders-travel
title: "Flight time calculator: how long is the flight, when do I land, and the CO2"
summary: "Pick two airports from a built-in list of 250 major ones to see the great-circle distance, a typical flight time, your local arrival time and a CO2 estimate per passenger by cabin, using UK government (DESNZ/DEFRA) 2025 factors."
status: live
ads: false
order: 3288
icon: compass
works: offline
updated: 2026-12-06
related: [jet-lag-planner, carbon-footprint, road-trip, ev-vs-petrol, schengen-calculator, flight-delay-compensation]
sources:
  - "Distance: great-circle (haversine) on a sphere of radius 6,371 km from airport coordinates written by fibub from public data to 2 decimals (about 1 km). Real routes are longer than the great circle. Airport positions and IANA zones checked 2026-12-05 only against general knowledge, not an official register; report a wrong one."
  - "Flight time is fibub's rule of thumb: 30 minutes for taxi, climb and descent plus the distance at 800 km/h. Real timetables vary with winds, routing and aircraft."
  - "CO2 estimate: UK Government GHG Conversion Factors for Company Reporting 2025 (DESNZ/DEFRA, gov.uk), kg CO2e per passenger-km, short-haul under 3,700 km and long-haul above, including the radiative-forcing uplift. The official spreadsheet could not be opened on 2026-12-05; the figures (economy 0.126 short and 0.117 long; premium economy 0.187 long; business 0.189 short and 0.339 long; first 0.468 long) come from a third-party summary of the 2025 table and should be verified at gov.uk. DEFRA gives no short-haul premium economy or first figure, so economy and business are used for those; the version without radiative forcing divides by 1.7 (derived from the ratio in the same summary). Check the official source."
flow:
  - { icon: compass, label: "Airports" }
  - { icon: clock, label: "Depart time" }
  - { icon: calculator, label: "Time, CO2" }
  - { icon: check, label: "Arrival" }
---

## What it does

Choose a departure and an arrival airport and this calculator works out the great-circle distance between them, how long a typical flight takes, what time you land by the clock at your destination, and a rough carbon footprint for one passenger. The airport list is built in, so it works offline and nothing you type leaves your browser.

The times are typical, not a timetable: always use your airline's booking. The carbon figure uses UK government emission factors per passenger-kilometre for each cabin, which shows why a business-class seat carries a much bigger share of a plane's emissions than economy. To plan sleep and light after a long flight, try [[jet-lag-planner]]; to compare with other footprints, see [[carbon-footprint]].

## How to use it

1. Type an airport code or a city in "From" and "To" (for example LHR or Toronto) and pick from the list. "Swap" reverses them.
2. Set the departure date and local time at the first airport.
3. Choose the cabin and the number of passengers. Leave the high-altitude box ticked to include DEFRA's uplift for non-CO2 effects.
4. Read the results; "Copy result" copies a summary.

## What each setting does

- **Departure time**: local time at the departure airport; the arrival uses the time zones of both airports, including daylight saving on that date.
- **Cabin**: premium seats take more floor space, so each seat gets a bigger share of emissions.
- **High-altitude effects**: with it ticked the CO2 figure includes the radiative-forcing uplift (about 1.7 times); unticked, it is carbon dioxide alone.

## Worked example

London Heathrow to New York JFK is 5,541 km along the great circle. Flight time = 0.5 h + 5,541 / 800 = 7.4 h, or 7 h 26 min. Leaving at 10:00 London time on 1 June 2026 (09:00 UTC) you land at about 12:26 New York time. Long-haul economy at 0.117 kg per km is 648 kg of CO2e per passenger; business at 0.339 is 1,878 kg.

## FAQs

**Why is my real flight longer?** Routes avoid weather and airspace, and winds change the time by an hour or more.

**Is my airport missing?** Only about 250 major airports are listed.

**How exact is the CO2?** It is an estimate; airlines and calculators differ. Verify the factors at gov.uk.
