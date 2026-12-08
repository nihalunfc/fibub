---
name: Carpool cost split
num: 4493
shelf: vehicles
code: T2193
section: vehicle-running
title: "Carpool cost split: share fuel, tolls and parking fairly"
summary: "Work out what a carpool or road trip costs and split it fairly: fuel or charging, tolls, parking and wear, shared equally or by how far each rider goes, with weekly and monthly totals."
seoDescription: "Split carpool and road trip costs fairly: fuel or charging, tolls, parking and wear, equally or by distance, with weekly and monthly totals. Free, private."
status: live
ads: false
order: 4493
icon: wallet
works: offline
updated: 2026-12-08
related: [trip-splitter, fuel-cost, cost-per-mile, bill-splitter]
sources:
  - "Standard arithmetic, no outside rates: cost per km = litres per 100 km / 100 x price; cost per mile = price per gallon / miles per gallon (or price per kWh / miles per kWh). Fuel prices, tolls, parking and wear are whatever you type. If you use a mileage rate from a tax authority or motoring club for wear, check the official source."
flow:
  - { icon: pencil, label: "Trip" }
  - { icon: link, label: "Riders" }
  - { icon: wallet, label: "Split" }
---

## What it does

Sharing a ride is cheaper for everyone, but only if the money is fair. This tool works out what the trip costs, from fuel or electricity, tolls, parking and an optional wear cost per kilometre or mile, then divides it. You can split it equally among everyone in the car, or by how far each person rides, so someone who gets out after a third of the way pays for that third. It also turns each person's share into a weekly and monthly total, handy for a regular commute.

For one-off group costs outside the car, like a shared meal, [[trip-splitter]] and [[bill-splitter]] do the dividing, and [[fuel-cost]] gives you a closer look at what a single drive burns.

## How to use it

1. Choose what the car runs on and type the distance, efficiency and fuel or charging price.
2. Type the tolls and parking for the trip. Add a wear cost per distance if you want to count tyres and servicing.
3. List the riders. In "by distance" mode, type how far each one rides, or leave it empty for the whole trip.
4. Choose whether the driver pays a share and how many one-way trips you make in a week.
5. Read each person's share per trip, per week and per month, then press Copy result.

## What each setting does

- **Car runs on:** petrol or diesel (litres per 100 km, or miles per gallon) and electric (kWh per 100 km, or miles per kWh).
- **Wear per km:** a cost you choose to add for the wear on the car. It is zero by default.
- **Split equally:** everyone who pays pays the same.
- **Split by distance:** each stretch of road is shared by the people in the car on it. Tolls and parking stay equal.
- **Driver pays a share:** switch off if the riders are paying the full cost of a car the driver would drive anyway.

## Worked example

A 30 km trip at 7 litres per 100 km and 1.80 a litre costs 30 x 0.07 x 1.80 = **3.78** in fuel. Add 3 in tolls and 5 in parking: **11.78**. Equally between the driver and two riders, that is **3.93** each. Now Alex gets out after 10 km. The first 10 km (1.26) is shared by three people, the last 20 km (2.52) by two. With the 8 of tolls and parking shared three ways, the driver and Sam each pay **4.35** and Alex pays **3.09**. At 10 trips a week, the driver's share is 43.47 a week, about 188.36 a month.

## FAQs

**Should the driver pay too?** Usually yes: the driver is in the car too. If the driver would go anyway and riders are just chipping in, you can switch it off.

**Why add wear?** Fuel is not the only cost of driving: tyres, brakes and servicing grow with distance. Leave it at zero to split fuel and tolls only.

**What is a month?** 52 weeks divided by 12, so about 4.33 weeks.

**Does it work for electric cars?** Yes, choose an electric option and type the price you pay per kWh.

**What if only part of the trip has a toll?** Type the toll for the trip as a whole. The tool shares tolls and parking equally.
