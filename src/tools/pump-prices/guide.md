---
name: Pump Prices
num: 4686
shelf: vehicles
code: T2386
section: fuel-use
countries: [uk, canada]
title: "Petrol and diesel prices near me: live pump prices in the UK and Quebec"
seoTitle: "Petrol and diesel prices near me, live (UK, Quebec)"
seoDescription: "See what each petrol station near you charges now for petrol and diesel, cheapest first. Live official prices for the UK and Quebec. Free, no sign-up."
summary: "See the petrol and diesel price at each station near you, cheapest or nearest first, from the live prices stations must report in the UK and Quebec. Not an average: the price on that pump."
status: live
ads: false
order: 4686
icon: coin
works: online
updated: 2026-12-27
related: [fuel-cost, parking-finder, commute-cost, road-trip, octane-guide, fuel-economy-converter]
sources:
  - "UK prices: Fuel Finder, the government's open data scheme for road fuel prices (gov.uk/government/collections/fuel-finder), under The Motor Fuel Price (Open Data) Regulations 2025. Contains public sector information licensed under the Open Government Licence v3.0. Read live through the public API of FuelCosts.co.uk, which is not a government service. Checked 27 December 2026."
  - "Quebec prices: Régie Essence Québec (regieessencequebec.ca), Régie de l'énergie, Gouvernement du Québec. Read live from the station file the Régie publishes every few minutes. Checked 27 December 2026."
  - "Towns and postcode areas: GeoNames (geonames.org), Creative Commons Attribution 4.0. Postcode areas are averaged to one point."
  - "Conversions: 1 mile = 1.609344 km, 1 UK gallon = 4.54609 L (international standard definitions). The 1.3 used to turn a straight line into a road distance is a rule of thumb, not a measurement."
flow:
  - { icon: target, label: "Your spot" }
  - { icon: sliders, label: "Fuel" }
  - { icon: chart, label: "Compare" }
  - { icon: coin, label: "Fill up" }
---

## What it does

Pump Prices lists the petrol stations around you with the price each one is charging for your fuel, cheapest first. These are not daily or regional averages. In the UK and in Quebec the law makes stations report their own prices, and this page reads those reports live.

Every row shows the price per litre, how far away the station is and in which direction, its address, and its prices for other fuels. In the UK it also shows when the station last set that price. Once you have picked a station, [[fuel-cost]] works out what a trip will cost at that price, [[commute-cost]] does the same for your regular drive, and [[parking-finder]] finds parking at the other end if you are in Ontario.

## How to use it

1. Press **Use my location**, or type a town or postcode in the UK or Quebec. The first half of a postcode is enough.
2. Choose your **fuel** and how far you would go.
3. Read the list. Tap **Directions** to open the station in your maps app.
4. Prices move during the day, so press **Refresh prices** before you set off.

## What each setting does

- **Fuel**: in the UK, E10 is normal unleaded, E5 is super unleaded and B7 is normal diesel. In Quebec, choose regular, super or diesel.
- **Within**: the straight-line distance from your spot, in miles for the UK and kilometres for Quebec.
- **Cheapest price**: the lowest price per litre first. Equal prices are sorted by distance. Brand never affects the order.
- **Nearest**: the closest station first.
- **Cheapest with the drive**: adds the fuel you burn going there and back, for the litres you plan to buy and your car's fuel use. A station far away with a slightly lower price often loses here.

## Worked example

You need 40 litres and your car uses 8 L/100 km. Station A is 1 km away at 150.0 a litre. Station B is 10 km away at 147.0.

The fuel costs 60.00 at A and 58.80 at B, so B looks 1.20 cheaper. Now add the drive. A straight line of 10 km is about 13 km by road, so 26 km there and back, which burns 2.08 litres and costs 3.06. B really costs 61.86. For A the drive is 2.6 km, 0.208 litres and 0.31, so A costs 60.31 and wins by 1.55. If you pass B anyway, B is still the better price.

## How fresh are the prices?

- **UK**: a station has 30 minutes to report a new price to Fuel Finder. The page then reads it through FuelCosts.co.uk, which copies the official feed through the day. fibub keeps an answer for up to 5 minutes. Most prices are the ones on the pump, but a change in the last hour may be missing.
- **Quebec**: stations must report each change, and the Régie publishes it within about 5 minutes. fibub keeps an answer for up to 5 minutes.
- An **Old price, check first** tag means the station has not changed that price for over two weeks. It may be right, or the station may have forgotten to report.

## What it cannot do

- **The rest of Canada and the USA.** No free, open source lists prices station by station. The apps that show them own that data and do not allow copying, so this tool leaves those places out instead of showing an average.
- **India.** The oil companies show the price at each pump on their own websites, but Indian Oil's terms do not allow copying without written permission, and Bharat Petroleum also asks for permission first. Use their own station locators.
- It cannot check a price. Stations type them in, and some make mistakes. A price that cannot be right (under 80 or over 400 a litre) is left out.
- Some very small or remote Quebec stations do not have to report, so they can be missing.

## FAQs

**Is my location sent anywhere?** No. Your phone works out the distances. For Quebec it downloads the whole province's list. For the UK it asks fibub for map squares about 22 km across, so only the square is known, not your spot. fibub then asks the price service itself, so that service never sees you.

**Why does the pump show a different price?** The station may have just changed it, or reported it late. The price on the pump is the one you pay. The link under the list lets you report a wrong one.

**Does the price include tax?** Yes. Both show the full price per litre you pay at the pump.

**What about Costco?** Its stations are listed with a **Members only** tag, because you need a membership to fill up there.

**Can I see price history?** No. This page shows only the current price and stores nothing.
