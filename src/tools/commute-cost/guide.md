---
name: Commute cost
num: 1781
shelf: vehicles
code: T815
section: vehicle-running
title: "Commute cost calculator: car vs transit vs bike, per day, month and year"
summary: "Compare what getting to work costs by car, transit pass or bike, in money and in the value of your time."
status: live
ads: false
order: 1781
icon: calculator
works: offline
updated: 2026-11-16
related: [fuel-cost, pump-prices, ev-vs-petrol, budget-calculator, taxi-fare-calculator]
sources:
  - "Car cost per day = round-trip distance x (fuel use x fuel price + wear per km) + parking + tolls. Transit = monthly pass x 12 + extra per day x days. Time cost = travel hours x the hourly value you choose. All figures are your own inputs; wear per km is your estimate."
flow:
  - { icon: calendar, label: "Week" }
  - { icon: ruler, label: "Distance" }
  - { icon: coin, label: "Costs" }
  - { icon: wallet, label: "Compare" }
---

## What it does

Enter how often you commute and the details of each way of getting there, and the page shows what each costs per day, per month and per year. It also counts the hours you spend travelling and puts a price on them, because a cheaper trip that takes an hour longer each way is not always the better deal.

Car costs include fuel, parking, tolls and wear on the vehicle. For an electric or hybrid car compare running costs in [[ev-vs-petrol]], for one trip's fuel use [[fuel-cost]], and to see where the money fits in your month use [[budget-calculator|the budget planner]].

## How to use it

1. Type how many days a week and weeks a year you commute, and what an hour of your time is worth.
2. Fill in the car details: one-way distance, fuel use, fuel price, parking, tolls, wear per km and minutes.
3. Fill in the transit pass and your bike or walk costs.

## What each setting does

- **Value of your time**: your pay per hour, or less. Use 0 to compare money only.
- **Wear and tear per km**: tyres, servicing, repairs and, if you like, depreciation. It is your estimate; official allowance rates can be a guide but also include insurance and depreciation.
- **Extra per day**: single fares or last-mile rides on top of a pass.
- **Weeks a year**: leave out holidays and remote weeks.

- **Distance in** and **Fuel economy in**: choose km or miles, and litres per 100 km, km per litre, or miles per US or UK gallon. Switching converts the numbers you typed, so the same car gives the same answer; the fuel price and wear figure are converted too.
- **People in the car**: put 2 or more to share the car's money cost (fuel, parking, tolls, wear). Your travel time is not shared.
- **Pass line**: under the table, the tool says how many days a month you need to commute before a monthly transit pass costs less than driving, next to how many days you actually commute.

## Worked example

You drive 15 km each way in a car using 8 litres per 100 km, with petrol at 1.60, wear of 0.10 per km and 10 for parking. A day costs 6.84 for the trip plus 10 parking: 16.84. Over 230 days that is 3,873 a year. A monthly pass of 120 is 1,440 a year. Walking or cycling at 0.50 a day is 115. With your time valued at 20 an hour, cycling still wins at 6,248 a year, because the car and transit take time too.

## FAQs

**Should I count time?** If you can work on the train, set the value lower. If time is simply lost, count it fully.

**Does it include car payments?** Not unless you put them into wear per km. See [[ev-vs-petrol]] or [[car-loan]] for ownership costs.

**Is a bike really that cheap?** Add the cost of the bike and repairs in the daily cost if you want to be strict.
