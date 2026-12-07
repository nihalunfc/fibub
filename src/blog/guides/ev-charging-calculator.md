---
title: "Why EV charging slows after 80%, and what really sets charging time"
seoTitle: "Why EV charging slows after 80%, and what sets the time"
summary: "kW versus kWh, why some energy is lost on the way in, why fast charging tapers near full, and how home and public prices compare with petrol per 100 km."
tools: [ev-charging-calculator, ev-range, ev-vs-petrol, fuel-cost]
updated: 2026-12-07
sources:
  - "Energy added = battery kWh x (target % - start %). Energy drawn from the grid = energy added / (1 - losses). Time = energy / charger power. This is plain arithmetic."
  - "Charging losses of about 10% are a typical figure for AC charging used as a starting default; real losses vary with the car, charger, temperature and current. Charger sizes (Level 1 about 1.4 kW at 120 V or 2.3 kW at 230 V, Level 2 7.4 kW, DC 50 and 150 kW) are common nominal ratings, not guaranteed speeds. Checked 2026-12-05: no single official figure; editable."
  - "The DC taper (charging above 80% takes about three times as long per kWh) is fibub's rule of thumb, not a measured curve. Real cars follow their own charging curve, shown in the manual or app. Prices and fuel use are what you type; nothing is looked up. Check the official source for your car."
---

New electric car owners quickly notice two things: a charger's number in kW does not tell you how long a charge will take, and a fast charger seems to crawl once the battery is nearly full. Both have simple explanations. This article explains the arithmetic behind the EV charging calculator, for drivers choosing a home charger, planning a road trip or comparing running costs. To see how far a charge will take you in cold weather or at motorway speed, use [[ev-range]]; for the full cost of owning an electric car against a petrol one, see [[ev-vs-petrol]]; and to price a trip in a petrol car, try [[fuel-cost]].

## What it is

**kWh and kW.** A **kilowatt-hour (kWh)** is an amount of energy, like litres in a tank. A **kilowatt (kW)** is a rate, like litres per minute from a pump. A 60 kWh battery filled at 10 kW would take about 6 hours, before losses.

**Energy added.** Only the part between the start and target charge counts:

**energy added (kWh) = battery (kWh) × (target % − start %) ÷ 100**

**Losses.** Some energy turns into heat in the charger, cables and battery, and some runs the car's cooling while it charges. So more comes from the wall than reaches the battery:

**energy from the grid = energy added ÷ (1 − losses)**

With 10% losses, putting 36 kWh in the battery takes 40 kWh from the grid. You pay for the grid figure at home.

**Time.** Time = energy from the grid ÷ charging power. The power is the lowest of three limits: what the charger can give, what the car's onboard charger accepts on AC (often 7 to 11 kW), and what the battery will take at that moment.

**The slowdown near full.** On DC fast chargers, the car's battery management cuts the power as the battery fills, to protect the cells from heat and wear. Every car has its own **charging curve**, but most slow down sharply somewhere around 80%. The tool's rule of thumb treats each kWh above 80% as taking three times as long.

**Cost per 100 km.** An EV using E kWh per 100 km costs E ÷ (1 − losses) × price per kWh. A petrol car costs litres per 100 km × price per litre.

## How to use it

1. Type **Battery size (usable kWh)**, **Start charge (%)** and **Target charge (%)**.
2. Pick a **Charger**; the **Charger power (kW)** box fills in, and you can change it to your car's limit.
3. Set **Charging losses (%)**, and tick **Slow down above 80%** for DC charging.
4. Type your **Home price per kWh** and **Public price per kWh**, the car's use in **kWh per 100 km**, and a petrol car's price per litre and litres per 100 km.
5. Read the time, energy, cost and cost per 100 km, then press **Copy result**.

## A worked example

A car with a **75 kWh** usable battery, using **18 kWh per 100 km**, stops on a road trip at **10%** and charges to **90%** on a **50 kW** DC charger.

- Energy added: 75 × (90 − 10) ÷ 100 = **60 kWh**, about **333 km** of driving.
- From the grid with 10% losses: 60 ÷ 0.9 = **66.7 kWh**.
- Without the slowdown: 66.7 ÷ 50 = **1 h 20 min**.
- With the slowdown: the 52.5 kWh up to 80% counts once, the 7.5 kWh above it three times: (52.5 + 22.5) ÷ 0.9 ÷ 50 = **1 h 40 min**.
- Stopping at 80% instead takes **1 h 10 min**. The last 10% costs **30 minutes**, so on a trip it is often quicker to stop at 80% and charge again later.

At a public price of 0.55 per kWh (any currency: dollars, pounds or dirhams work the same way) the charge costs **36.67**; the same energy at a home price of 0.12 is **8.00**. At home on a **7.4 kW** charger it takes **9 h 01 min**, fine overnight.

Per 100 km: **2.40** at home, **11.00** at public chargers, against **12.00** for a petrol car using 7.5 litres at 1.60 per litre. On a **1.4 kW** wall socket, a top-up from 50% to 60% takes **5 h 57 min** and adds about **42 km**.

## Checked with the tools

All of these figures came from the tool's own code (`src/lib/everyday/ev-charging-calculator.ts`) in Node: `ev()` gave 60 kWh added, 66.7 kWh from the grid, 333 km, 1.33 h without and 1.67 h with the slowdown, 1.17 h to 80%, 9.01 h at 7.4 kW, the costs and the costs per 100 km; `fmtTime()` formatted the times. Remember that the slowdown is a labelled rule of thumb, not your car's curve.

The chart below runs `ev()` for every target from 20% to 100% on the same car and charger. The line bends at 80%, where the slowdown rule starts.

<!-- fig:taper -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Charging from 10%, the tool's rule of thumb gives 70 minutes to 80%, 100 to 90% and 130 to 100%, against 90 minutes to 100% at a steady 50 kW." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>75 kWh car on a 50 kW charger, from 10%</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">75 kWh car on a 50 kW charger, from 10%</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="167" y2="167" style="stroke:var(--line)"/><text x="52" y="171" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="102" y2="102" style="stroke:var(--line)"/><text x="52" y="106" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="180" x2="180" y1="232" y2="236" style="stroke:var(--muted)"/><text x="180" y="249" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="424" x2="424" y1="232" y2="236" style="stroke:var(--muted)"/><text x="424" y="249" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Charge to (%)</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes</text><line x1="424" x2="424" y1="50" y2="232" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="420" y="62" text-anchor="end" style="fill:var(--muted)">80%</text><path d="M58 219L64.1 217.7L70.2 216.4L76.3 215.1L82.4 213.8L88.5 212.5L94.6 211.2L100.7 209.9L106.8 208.6L112.9 207.3L119 206L125.1 204.7L131.2 203.4L137.3 202.1L143.4 200.8L149.5 199.5L155.6 198.2L161.7 196.9L167.8 195.6L173.9 194.3L180 193L186.1 191.7L192.2 190.4L198.3 189.1L204.4 187.8L210.5 186.5L216.6 185.2L222.7 183.9L228.8 182.6L234.9 181.3L241 180L247.1 178.7L253.2 177.4L259.3 176.1L265.4 174.8L271.5 173.5L277.6 172.2L283.7 170.9L289.8 169.6L295.9 168.3L302 167L308.1 165.7L314.2 164.4L320.3 163.1L326.4 161.8L332.5 160.5L338.6 159.2L344.7 157.9L350.8 156.6L356.9 155.3L363 154L369.1 152.7L375.2 151.4L381.3 150.1L387.4 148.8L393.5 147.5L399.6 146.2L405.7 144.9L411.8 143.6L417.9 142.3L424 141L430.1 137.1L436.2 133.2L442.3 129.3L448.4 125.4L454.5 121.5L460.6 117.6L466.7 113.7L472.8 109.8L478.9 105.9L485 102L491.1 98.1L497.2 94.2L503.3 90.3L509.4 86.4L515.5 82.5L521.6 78.6L527.7 74.7L533.8 70.8L539.9 66.9L546 63" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 219L64.1 217.7L70.2 216.4L76.3 215.1L82.4 213.8L88.5 212.5L94.6 211.2L100.7 209.9L106.8 208.6L112.9 207.3L119 206L125.1 204.7L131.2 203.4L137.3 202.1L143.4 200.8L149.5 199.5L155.6 198.2L161.7 196.9L167.8 195.6L173.9 194.3L180 193L186.1 191.7L192.2 190.4L198.3 189.1L204.4 187.8L210.5 186.5L216.6 185.2L222.7 183.9L228.8 182.6L234.9 181.3L241 180L247.1 178.7L253.2 177.4L259.3 176.1L265.4 174.8L271.5 173.5L277.6 172.2L283.7 170.9L289.8 169.6L295.9 168.3L302 167L308.1 165.7L314.2 164.4L320.3 163.1L326.4 161.8L332.5 160.5L338.6 159.2L344.7 157.9L350.8 156.6L356.9 155.3L363 154L369.1 152.7L375.2 151.4L381.3 150.1L387.4 148.8L393.5 147.5L399.6 146.2L405.7 144.9L411.8 143.6L417.9 142.3L424 141L430.1 139.7L436.2 138.4L442.3 137.1L448.4 135.8L454.5 134.5L460.6 133.2L466.7 131.9L472.8 130.6L478.9 129.3L485 128L491.1 126.7L497.2 125.4L503.3 124.1L509.4 122.8L515.5 121.5L521.6 120.2L527.7 118.9L533.8 117.6L539.9 116.3L546 115" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">With the slowdown above 80%</text><line x1="278.4" x2="290.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:6 4"/><text x="294.4" y="40" style="fill:var(--muted)">Steady 50 kW</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Minutes to charge a 75 kWh battery from 10% to each target on a 50 kW charger with 10% losses, with and without the tool's labelled slowdown (each kWh above 80% takes three times as long). Worked out with the calculator's ev() function; a rule of thumb, not a real car's curve.</figcaption></figure>
<!-- /fig:taper -->

## Where it is used

- **Choosing a home charger.** Seeing whether 3.6, 7.4 or 11 kW is enough for your nightly top-up.
- **Road trips.** Estimating stop lengths and when to leave a charger.
- **Fleets and taxis.** Planning shifts around charging time and cost.
- **Comparing tariffs.** Working out what a cheaper night rate is worth per year.

## Common mistakes

- **Using the battery's full size.** Use the usable capacity in your manual; part of the battery is held back.
- **Ignoring the car's AC limit.** A 22 kW wall box cannot charge a car that accepts 7.4 kW any faster.
- **Expecting full speed in the cold.** A cold battery charges slowly until it warms up.
- **Forgetting public pricing rules.** Some networks bill by the minute, add a session fee or idle fees. Check the operator's prices.

## Questions people ask

**Why does my car charge at 40 kW on a 150 kW charger?** The car, not the charger, sets the power. It may be cold, nearly full, or limited by its own maximum.

**Does charging to 100% harm the battery?** Many makers suggest 80% for daily use and 100% only before long trips. Follow your manual.

**Is home charging always cheaper?** Usually, especially on night tariffs, but check your own electricity price per kWh.
