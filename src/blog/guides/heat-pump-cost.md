---
title: "Is a heat pump cheaper than gas or oil? How to compare heating costs"
summary: "How COP, HSPF and AFUE turn a home's heat need into a yearly bill, why gas can beat a heat pump at cheap gas prices, and where the crossover is."
tools: [heat-pump-cost, heating-btu-calculator, electricity-cost, insulation-calculator]
updated: 2026-12-08
sources:
  - "Yearly heat = (design load / (indoor - design outdoor temperature)) x 24 h x heating degree days (standard engineering estimate; weather services such as NOAA or Environment Canada publish degree days)."
  - "Energy contents (US EIA energy units): 1 therm = 100,000 BTU, heating oil 138,500 BTU per US gallon, 1 kWh = 3,412 BTU, 1 GJ = 947,817 BTU. Not re-opened on 2026-12-08; check the official source."
  - "COP = HSPF / 3.412. Default prices and COP 2.5 are rounded placeholders near recent US averages; use your bills and the maker's cold-climate data."
---

The cheapest way to heat a home depends on three prices and one climate. A heat pump gives 2 to 4 units of heat for each unit of electricity, a gas furnace gives 0.95 units of heat for each unit of gas. Whichever unit of energy is cheaper, wins. The [[heat-pump-cost]] tool compares them for your home. Your home's heat loss comes from [[heating-btu-calculator]], [[insulation-calculator]] shows what cutting that loss saves, and [[electricity-cost]] prices the rest of the electrical bill.

## What it is

Three efficiency numbers are in play:

- **COP** (coefficient of performance): heat out divided by electricity in. A seasonal COP of 2.5 means 1 kWh buys 2.5 kWh of heat.
- **HSPF** (heating seasonal performance factor) is the US label: BTU of heat per watt-hour of electricity over a season. COP = HSPF / 3.412, so HSPF2 8.5 is about COP 2.5.
- **AFUE** is a furnace's fuel-to-heat share: 95% means 5% of the fuel's energy leaves up the flue.

The heat your home needs per year comes from its heat loss on the coldest design day, spread over the winter by **heating degree days**, the sum over the year of how many degrees each day's average fell below 65 °F. Yearly heat = heat loss per degree x 24 x degree days. Cost = heat / (efficiency x energy per unit) x price per unit. Electric baseboards are COP 1: every kWh becomes one kWh of heat.

## How to use it

1. Type the heat loss, design and indoor temperatures and degree days for your climate.
2. Type the electricity price and the heat pump's COP (or HSPF2).
3. Type the gas and oil prices, units and efficiencies.
4. Read the table. Add the extra install cost to see a payback time.

## A worked example

A home with a 50,000 BTU/h loss at 10 °F outside, 70 °F inside and 6,000 degree days needs 50,000 / 60 x 24 x 6,000 = 120 million BTU a year, or 35,168 kWh. A COP 2.5 heat pump uses 14,067 kWh: 2,391 at 0.17 per kWh. A 95% gas furnace at 1.50 per therm uses 1,263 therms: 1,895. An 85% oil boiler at 4.00 per gallon costs 4,077 and baseboards cost 5,979. Gas wins at these prices. The heat pump matches gas when electricity falls to about 0.135 per kWh, and it already beats oil.

## Checked with the tools

The numbers were run through `src/lib/everyday/heat-pump-cost.ts`: `annualHeatBtu()` gave 120 million BTU, `costs()` gave 2,391, 1,895, 4,077 and 5,979, and `copFromHspf(8.5)` gave 2.49. The chart calls `costs()` for the same home as the electricity price goes from 0.05 to 0.20 per kWh, against fixed gas and oil prices.

<!-- fig:heat-pump-cost -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Yearly heating cost of a 120 million BTU home for a COP 2.5 heat pump as electricity goes from 0.05 to 0.20 per kWh, against a 95 percent gas furnace at 1.50 per therm and an 85 percent oil boiler at 4.00 per gallon." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Yearly heating cost against the electricity price</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Yearly heating cost against the electricity price</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="219.6" y2="219.6" style="stroke:var(--line)"/><text x="52" y="223.6" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="177.2" y2="177.2" style="stroke:var(--line)"/><text x="52" y="181.2" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="134.8" y2="134.8" style="stroke:var(--line)"/><text x="52" y="138.8" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="58" x2="546" y1="92.4" y2="92.4" style="stroke:var(--line)"/><text x="52" y="96.4" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5e+3</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0.05</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">0.10</text><line x1="383.3" x2="383.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="383.3" y="279" text-anchor="middle" style="fill:var(--muted)">0.15</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">0.20</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Electricity price per kWh</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost a year</text><path d="M58 232.2L74.3 229.2L90.5 226.2L106.8 223.2L123.1 220.2L139.3 217.3L155.6 214.3L171.9 211.3L188.1 208.3L204.4 205.3L220.7 202.4L236.9 199.4L253.2 196.4L269.5 193.4L285.7 190.4L302 187.4L318.3 184.5L334.5 181.5L350.8 178.5L367.1 175.5L383.3 172.5L399.6 169.5L415.9 166.6L432.1 163.6L448.4 160.6L464.7 157.6L480.9 154.6L497.2 151.7L513.5 148.7L529.7 145.7L546 142.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 181.7L74.3 181.7L90.5 181.7L106.8 181.7L123.1 181.7L139.3 181.7L155.6 181.7L171.9 181.7L188.1 181.7L204.4 181.7L220.7 181.7L236.9 181.7L253.2 181.7L269.5 181.7L285.7 181.7L302 181.7L318.3 181.7L334.5 181.7L350.8 181.7L367.1 181.7L383.3 181.7L399.6 181.7L415.9 181.7L432.1 181.7L448.4 181.7L464.7 181.7L480.9 181.7L497.2 181.7L513.5 181.7L529.7 181.7L546 181.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 89.1L74.3 89.1L90.5 89.1L106.8 89.1L123.1 89.1L139.3 89.1L155.6 89.1L171.9 89.1L188.1 89.1L204.4 89.1L220.7 89.1L236.9 89.1L253.2 89.1L269.5 89.1L285.7 89.1L302 89.1L318.3 89.1L334.5 89.1L350.8 89.1L367.1 89.1L383.3 89.1L399.6 89.1L415.9 89.1L432.1 89.1L448.4 89.1L464.7 89.1L480.9 89.1L497.2 89.1L513.5 89.1L529.7 89.1L546 89.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Heat pump (COP 2.5)</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="236.8" y="40" style="fill:var(--muted)">Gas furnace</text><line x1="326" x2="338" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="342" y="40" style="fill:var(--muted)">Oil boiler</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Yearly cost for the worked example home (120 million BTU) from costs(). The heat pump line crosses gas at about 0.135 per kWh and oil at about 0.29 per kWh, so it is cheaper than gas below the first and always cheaper than oil here.</figcaption></figure>
<!-- /fig:heat-pump-cost -->

Two things are left out on purpose. Fixed monthly charges on gas and electricity bills do not change with how much heat you use, so they are not part of the comparison, although dropping gas altogether can save its connection charge. And the heat pump's efficiency is not one number all winter: it is higher on mild days and lower in deep cold, which is why the tool asks for a seasonal COP, an average for the whole season, rather than the best figure on the brochure.

## Where it is used

- **Replacing a furnace or boiler.** Checking the running cost before paying for installation.
- **Buying a new home.** Estimating the bill from the heat loss.
- **Landlords.** Comparing fuels across rental units.
- **Policy and rebates.** Seeing how a price change moves the crossover.

## Common mistakes

- **Using the best COP.** A heat pump's COP falls in deep cold; use a seasonal figure for your climate.
- **Mixing units.** Therms, cubic metres and gigajoules differ by a factor of 10 or more; pick the one on your bill.
- **Forgetting the fixed charges.** Standing charges and rebates are not included here.
- **Judging on running cost alone.** Install cost, cooling and comfort matter; type the extra install cost for payback.

## Questions people ask

**Does insulation change the answer?** It lowers the heat need, so every option's bill shrinks, and the cheaper option stays cheaper.

**Why does my own bill differ?** Weather, thermostat settings and efficiency in practice vary; this is a planning estimate.

**What about cooling?** A heat pump also cools; this tool covers heating only.
