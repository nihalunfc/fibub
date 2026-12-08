---
title: "When is a late or cancelled flight owed money? EU261, UK261 and Canada explained"
seoTitle: "Are you owed money for a delayed flight? EU, UK, Canada"
summary: "Why a flight 3 hours late can pay 250 to 600 euros, what counts as extraordinary circumstances, and how the UK and Canadian rules differ."
tools: [flight-delay-compensation, flight-time-calculator, jet-lag-planner, schengen-calculator]
updated: 2026-12-08
sources:
  - "EU261: Your Europe, Air passenger rights (europa.eu/youreurope/citizens/travel/passenger-rights/air, opened 2026-12-08). UK261: UK Civil Aviation Authority flight delays page (caa.co.uk, opened 2026-12-08). Check the official source."
  - "Canada APPR: the Canadian Transportation Agency pages could not be opened on 2026-12-08, so the dollar tiers (C$400 / 700 / 1,000 for large airlines, C$125 / 250 / 500 for small ones) are NOT re-checked. Check the official source. This guide is information, not legal advice."
---

A late flight is annoying; a flight that lands three hours late can also be worth hundreds of euros, pounds or Canadian dollars. Whether you are owed anything depends on where you flew, how far, how late you landed and why. This guide explains the logic behind the three main rules. To put your own flight through them use [[flight-delay-compensation]]; [[flight-time-calculator]] gives the real flying time, [[jet-lag-planner]] helps you recover, and [[schengen-calculator]] tracks your days in Europe.

## What it is

Three sets of rules pay cash for disruption that is the airline's responsibility.

**EU261** covers flights leaving an EU airport on any airline, and flights arriving in the EU on an EU airline. The amount depends on distance: 250 euros up to 1,500 km, 400 euros for 1,500 to 3,500 km (and for any longer flight inside the EU), and 600 euros beyond 3,500 km. The trigger is arriving at your final destination three or more hours late. For a long flight outside the EU, three to four hours late halves the amount.

**UK261** is the UK's copy, paid in pounds: 220 up to 1,500 km, 350 for 1,500 to 3,500 km, and over 3,500 km 260 pounds if you are 3 to 4 hours late or 520 if you are over 4 hours late. The UK Civil Aviation Authority measures distance by the great circle route and, for connecting tickets, uses the first and last airports.

**Canada's APPR** ignores distance. It pays by how late you reach your destination and how big the airline is, and only when the cause was within the airline's control and not needed for safety.

## How to use it

1. Find the distance between your departure and final airports (a straight line).
2. Work out how late you actually landed, from the airline's own record or the plane's arrival time.
3. Note why the airline says it happened, and for cancellations how many days of notice you had.
4. Put those into the tool and read each rule that applies. You can only be paid once.
5. Claim from the airline first with your booking and boarding pass, then go to the regulator or a dispute body if it says no.

## A worked example

A 2,200 km flight from Paris to Athens lands 3.5 hours late after an aircraft fault. It is an EU flight on an EU airline, so EU261 applies: 2,200 km sits in the 1,500 to 3,500 km band, so the amount is 400 euros per passenger. Most technical faults are not "extraordinary", so the airline normally still pays. If the delay came from a storm closing the airport, that is usually extraordinary and the answer becomes no.

## Checked with the tools

Each amount above came from `euAmount()` and `ukAmount()` in `src/lib/everyday/flight-delay-compensation.ts`: 250 euros at 1,200 km, 400 at 2,200 km, 300 euros at 6,000 km for 3.5 hours late and 600 for 4 hours, and 350 pounds at 2,000 km. The chart runs the same code over every distance from 0 to 8,000 km for a flight 4 hours late.

<!-- fig:bands -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Compensation steps up at 1,500 km and 3,500 km. For a flight 4 hours late, EU261 pays 250 euros up to 1,500 km, 400 up to 3,500 km (and for any EU to EU flight), and 600 beyond. UK261 pays 220 pounds, 350 and 520." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Compensation by distance (4 hours late)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Compensation by distance (4 hours late)</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">8e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Flight distance (km)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Amount per passenger</text><path d="M58 179.5L64.1 179.5L70.2 179.5L76.3 179.5L82.4 179.5L88.5 179.5L94.6 179.5L100.7 179.5L106.8 179.5L112.9 179.5L119 179.5L125.1 179.5L131.2 179.5L137.3 179.5L143.4 179.5L149.5 179.5L155.6 124L161.7 124L167.8 124L173.9 124L180 124L186.1 124L192.2 124L198.3 124L204.4 124L210.5 124L216.6 124L222.7 124L228.8 124L234.9 124L241 124L247.1 124L253.2 124L259.3 124L265.4 124L271.5 124L277.6 50L283.7 50L289.8 50L295.9 50L302 50L308.1 50L314.2 50L320.3 50L326.4 50L332.5 50L338.6 50L344.7 50L350.8 50L356.9 50L363 50L369.1 50L375.2 50L381.3 50L387.4 50L393.5 50L399.6 50L405.7 50L411.8 50L417.9 50L424 50L430.1 50L436.2 50L442.3 50L448.4 50L454.5 50L460.6 50L466.7 50L472.8 50L478.9 50L485 50L491.1 50L497.2 50L503.3 50L509.4 50L515.5 50L521.6 50L527.7 50L533.8 50L539.9 50L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 179.5L64.1 179.5L70.2 179.5L76.3 179.5L82.4 179.5L88.5 179.5L94.6 179.5L100.7 179.5L106.8 179.5L112.9 179.5L119 179.5L125.1 179.5L131.2 179.5L137.3 179.5L143.4 179.5L149.5 179.5L155.6 124L161.7 124L167.8 124L173.9 124L180 124L186.1 124L192.2 124L198.3 124L204.4 124L210.5 124L216.6 124L222.7 124L228.8 124L234.9 124L241 124L247.1 124L253.2 124L259.3 124L265.4 124L271.5 124L277.6 124L283.7 124L289.8 124L295.9 124L302 124L308.1 124L314.2 124L320.3 124L326.4 124L332.5 124L338.6 124L344.7 124L350.8 124L356.9 124L363 124L369.1 124L375.2 124L381.3 124L387.4 124L393.5 124L399.6 124L405.7 124L411.8 124L417.9 124L424 124L430.1 124L436.2 124L442.3 124L448.4 124L454.5 124L460.6 124L466.7 124L472.8 124L478.9 124L485 124L491.1 124L497.2 124L503.3 124L509.4 124L515.5 124L521.6 124L527.7 124L533.8 124L539.9 124L546 124" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 190.6L64.1 190.6L70.2 190.6L76.3 190.6L82.4 190.6L88.5 190.6L94.6 190.6L100.7 190.6L106.8 190.6L112.9 190.6L119 190.6L125.1 190.6L131.2 190.6L137.3 190.6L143.4 190.6L149.5 190.6L155.6 142.5L161.7 142.5L167.8 142.5L173.9 142.5L180 142.5L186.1 142.5L192.2 142.5L198.3 142.5L204.4 142.5L210.5 142.5L216.6 142.5L222.7 142.5L228.8 142.5L234.9 142.5L241 142.5L247.1 142.5L253.2 142.5L259.3 142.5L265.4 142.5L271.5 142.5L277.6 79.6L283.7 79.6L289.8 79.6L295.9 79.6L302 79.6L308.1 79.6L314.2 79.6L320.3 79.6L326.4 79.6L332.5 79.6L338.6 79.6L344.7 79.6L350.8 79.6L356.9 79.6L363 79.6L369.1 79.6L375.2 79.6L381.3 79.6L387.4 79.6L393.5 79.6L399.6 79.6L405.7 79.6L411.8 79.6L417.9 79.6L424 79.6L430.1 79.6L436.2 79.6L442.3 79.6L448.4 79.6L454.5 79.6L460.6 79.6L466.7 79.6L472.8 79.6L478.9 79.6L485 79.6L491.1 79.6L497.2 79.6L503.3 79.6L509.4 79.6L515.5 79.6L521.6 79.6L527.7 79.6L533.8 79.6L539.9 79.6L546 79.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">EU261 outside the EU (EUR)</text><line x1="271.2" x2="283.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="287.2" y="40" style="fill:var(--muted)">EU261 inside the EU (EUR)</text><line x1="477.2" x2="489.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="493.2" y="40" style="fill:var(--muted)">UK261 (GBP)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Amounts from euAmount() and ukAmount() in src/lib/everyday/flight-delay-compensation.ts for a flight that lands 4 hours late. Euros and pounds are different currencies, so compare the shapes rather than the heights. Rules checked on europa.eu and the UK CAA site 2026-12-08: check the official source.</figcaption></figure>
<!-- /fig:bands -->

The steps are the whole story: nothing changes between 1,501 and 3,499 km, then the amount jumps. A flight 20 km over a band edge can be worth 150 euros more.

## Where it is used

- **Holiday trips**, where a family of four multiplies the amount by four.
- **Business travel**, where the company usually keeps the money.
- **Connections on one ticket**, where only the arrival at the last stop counts.

## Common mistakes

- **Counting departure delay.** The EU and UK pay on arrival at the final destination, not on take-off.
- **Accepting a voucher without knowing you can ask for cash.** Check the official source before agreeing.
- **Assuming weather or "technical" reasons mean no money.** Weather usually does; most technical faults and an airline's own staff strike do not.
- **Mixing up distance.** It is the straight line between airports, not the flown route.
- **Waiting too long.** Time limits for claims differ by country; do not wait years.

## Questions people ask

**Is this legal advice?** No. It is a guide to the published rules, and the airline or a court decides your case.

**Do I get money for meals?** Separately from compensation, airlines owe meals and a place to stay after long waits.

**What if I was told the flight was cancelled two weeks ahead?** Fourteen or more days of notice usually means no compensation, though you can still ask for a refund or re-routing.

**Does Canada work the same way?** No: no distance bands, but a small airline pays far less than a large one.
