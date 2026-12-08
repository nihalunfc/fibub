---
name: Taxi fare calculator
num: 4541
shelf: vehicles
code: T2241
section: vehicle-running
title: "Taxi fare calculator: estimate a taxi or ride fare from your city's rates"
summary: "Estimate a taxi or ride fare from the base fare, per km or mile and per minute rates, booking fee, minimum, surge, tolls and tip you type in, split it between riders, and compare up to 3 options."
status: live
ads: true
order: 4541
icon: calculator
works: offline
updated: 2026-12-08
related: [tip-calculator, bill-splitter, commute-cost, rideshare-earnings]
seoTitle: "Taxi fare calculator: estimate your ride cost"
seoDescription: "Estimate a taxi or ride fare from your city's base fare, per km or mile and per minute rates, booking fee, surge, tolls and tip, and compare up to 3 options."
sources:
  - "Fare = base + distance x rate + minutes x rate, raised to the minimum fare, times the surge, plus booking fee, tolls and extras, plus tip: standard arithmetic. No company's rates are built in; the starting rates are made-up examples. Check your city's official taxi rate card or the app's fare breakdown."
flow:
  - { icon: pointer, label: "Your trip" }
  - { icon: sliders, label: "Your rates" }
  - { icon: calculator, label: "Fare" }
  - { icon: scale, label: "Compare" }
---

## What it does

It estimates what a taxi or ride will cost before you take it. Type the trip distance and the minutes it will take, then the rates for each option you are weighing: a metered taxi, a ride app, the same app at a busy time, a pre-booked car. For each one it adds the base fare, the distance and time charges, raises the total to the minimum fare if needed, applies any surge or night multiplier, adds the booking fee, tolls and the tip, and shows the total, the share for each rider and the cost per km or mile.

The cheapest option is named at the top, with how much more each other one costs and the trip length at which the two cheapest swap places. No company's prices are built in: the starting numbers are examples, and you type the rates from your city's rate card or a recent receipt. To work out the tip on its own use the [[tip-calculator]], to share the fare after a night out use the [[bill-splitter]], and to compare a daily ride with driving or transit see [[commute-cost]].

## How to use it

1. Pick kilometres or miles and type the trip distance and the minutes in the car (a map app gives both).
2. Type how many people will share the fare.
3. For each option, type its rates. Untick option 3 if you only compare two.
4. Read the cheapest option, the table, and the break-even line.
5. Open "Show the working" to see every step, and copy the result to send to friends.

## What each setting does

- **Base fare**: the charge as the meter starts (also called flag fall).
- **Per km or mile, per minute**: distance and time charges. Some meters charge time only when the car is slow; put the minutes stuck in traffic.
- **Booking or service fee**: a flat charge added once.
- **Minimum fare**: short trips pay at least this.
- **Surge or night multiplier**: 1.5 means the fare is half again as much.
- **Tolls and extras**: airport fees, bridge tolls, luggage.
- **Tip**: a percentage of the whole fare.

## Worked example

A 12 km, 25 minute trip. The taxi example is 3.50 + 12 × 1.80 + 25 × 0.20 = 30.10, plus a 10% tip, 33.11. The app is 2.00 + 14.40 + 7.50 = 23.90 plus a 2.50 booking fee, 26.40, the cheapest. At a 1.5 surge the app is 23.90 × 1.5 + 2.50 = 38.35. Two riders pay 13.20 each. On a 2 km, 5 minute hop the taxi is 8.91 and the app hits its 8.00 minimum plus 2.50, 10.50, so the two cross at about 3 km.

## FAQs

**Why does my app show a different price?** Apps quote a price up front from their own estimate of time and traffic; this tool shows what your rates add up to.

**Where do I find my city's rates?** On the taxi's door or rate card, the city's taxi bylaw page, or the breakdown on an app receipt.

**Is it exact?** No. Traffic, route and waiting time change the fare. Check the official rate card.

**Is anything stored?** No. Nothing you type leaves this device.
