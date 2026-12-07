---
title: "Why breakers trip: watts, amps and the 80% rule for continuous loads"
seoTitle: "Why breakers trip: amps, watts and the 80% rule"
summary: "How watts become amps, what a continuous load is, why North American circuits hold long-running loads to 80% of the breaker, and how UK practice differs."
tools: [circuit-load-calculator, wire-size-calculator, electricity-cost, led-resistor-calculator]
updated: 2026-12-06
sources:
  - "NFPA 70 (National Electrical Code) 210.20(A): a branch-circuit breaker must be rated for the continuous load x 125% plus the non-continuous load; continuous means expected to run 3 hours or more (Article 100). The code text is sold by NFPA (nfpa.org, free read-only view with an account); fibub could not open it here, so the rule is stated as widely summarised. Check the official source and your local amendments."
  - "UK and IEC practice: BS 7671 (IET Wiring Regulations) requires the design current to be no more than the protective device rating, and the cable rating to be no less than the device rating, with correction factors for grouping and temperature. No 80% factor is applied at the breaker. Check the official source."
  - "Appliance wattages in the list are typical running figures chosen by fibub (a fibub estimate, not a published table; written 2026-12-05); your label always wins. Watts = volts x amps, single-phase, power factor 1."
---

A breaker that trips whenever the kettle and toaster run together is telling you something about amps. This article explains the sums: how watts become amps, why some loads count for more than their label, and why 120 V and 230 V kitchens behave differently. It is a planning guide only: any change to wiring needs a licensed electrician, and local rules always win. To choose a cable for a new run, see the [[wire-size-calculator]]; to find out what the load costs to run, use the [[electricity-cost]] calculator; and for small electronics on a bench, the [[led-resistor-calculator]] works out the resistor.

## What it is

**Watts to amps.** Power, voltage and current are linked by

P = V × I, so I = P ÷ V

where P is power in watts (W), V the supply voltage in volts (V) and I the current in amps (A). A 1,500 W kettle draws 1,500 ÷ 120 = 12.5 A in North America but only 1,500 ÷ 230 = 6.5 A in the UK or India. That is why a single North American circuit cannot run as much as a European one of the same breaker size. (This assumes a power factor of 1, close for heaters and kettles.)

**What a breaker does.** A breaker opens when the current stays above its rating for too long. It protects the **wire** in the wall, not the appliance, so fitting a bigger breaker to stop trips is dangerous.

**Continuous loads and the 80% rule.** In the US National Electrical Code, a **continuous load** is one expected to run at its full current for 3 hours or more: space heaters, lighting, an electric vehicle charger. The code says the breaker must be rated for the continuous load × 125% plus the non-continuous load. Multiplying by 1.25 is the same as allowing a continuous load to use only 80% of the breaker: a 15 A breaker at 120 V carries 1,800 W for short bursts but only 1,440 W for hours.

**UK and IEC style.** Under BS 7671 and similar rules, the design current is compared directly with the breaker rating, and the cable is sized with correction factors for heat and bundling instead. The calculator's **100% of the breaker** option follows that style.

## How to use it

1. Choose the **voltage**: 120 V (US and Canada general circuits), 230 V (UK, India, Gulf) or 240 V (large North American appliances).
2. Pick the **breaker size** printed on the breaker handle.
3. Choose the **sizing rule**: the 80% continuous rule or 100% of the breaker.
4. Add appliances from the list or type a rating in watts or amps. Set the quantity and tick **Continuous (3 h+)** where it applies.
5. Untick anything that is not running at the same time. The result, the bar and the headroom update at once, and the page lists what else would fit and what would trip the breaker.
6. Read the working line, and **Copy result** to keep it.

## A worked example

A North American kitchen counter circuit is 20 A at 120 V. Running together: a 1,000 W coffee maker and a 1,100 W toaster (both short use), and a 150 W fridge (continuous).

- Real total: 1,000 + 1,100 + 150 = **2,250 W**, or 2,250 ÷ 120 = **18.75 A**.
- For the breaker: 150 × 1.25 + 2,100 = 2,287.5 W-equivalent ÷ 120 = **19.06 A**, which is **95%** of 20 A. It is allowed, but only just.
- Headroom: 20 − 19.06 = 0.94 A, about **113 W** of short-use load or **90 W** of continuous load.

Now switch on a 1,500 W kettle as well. The total becomes 3,750 W, and the breaker figure 31.56 A, **158%** of 20 A. It is over by about 11.6 A: at least 1,388 W must move to another circuit.

The same kettle and toaster in a UK kitchen (2,200 W and 1,200 W, 230 V, 16 A, 100% rule) draw 3,400 ÷ 230 = **14.8 A**, 92% of 16 A. Higher voltage, lower current.

## Checked with the tools

All of the figures above came from the calculator's own code (`src/lib/everyday/circuit-load-calculator.ts`) run in Node: `circuitLoad()` gave 18.75 A, 19.06 A, 95%, 112.5 W and 90 W of headroom, then 31.56 A and 158% with the kettle, and 14.8 A at 230 V. The chart uses `circuitLoad()` with no appliances to read each breaker's limit (`limitContW`) for every size the page offers.

<!-- fig:limits -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="A 15 A breaker at 120 V allows 1.8 kW for short use and 1.44 kW for loads that run for hours; a 16 A breaker at 230 V allows 3.68 kW." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Most power one breaker allows</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Most power one breaker allows</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="208.2" x2="208.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="208.2" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="358.3" x2="358.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="358.3" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="508.5" x2="508.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="508.5" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Breaker rating (A)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Power (kW)</text><path d="M103 233.4L133.1 221L178.1 202.4L208.2 190.1L245.7 174.6L298.2 152.9L358.3 128.1L433.4 97.1L531 56.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M170.6 227.8L208.2 219.7L283.2 203.5L358.3 187.4L433.4 171.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M170.6 232.6L208.2 226.1L283.2 213.2L358.3 200.3L433.4 187.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">230 V, 100% rule</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">120 V, short use</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="356.4" y="40" style="fill:var(--muted)">120 V, 3 h+ (80%)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The power each breaker size on the calculator's lists can carry, read from circuitLoad(). At 120 V the dashed line is the 80% limit for continuous loads under the US rule; at 230 V the UK and IEC style compares with the full rating.</figcaption></figure>
<!-- /fig:limits -->

A 230 V circuit carries about twice the power of a 120 V circuit with the same breaker, and the 80% rule takes a fifth off the North American figure for loads that run for hours.

## Where it is used

- **Kitchens.** Kettles, toasters and microwaves are the classic trip trio; spread them over two circuits.
- **Workshops.** Saws and compressors add big start-up surges.
- **Electric vehicle charging.** A charger runs for hours, so it is always a continuous load and usually needs its own circuit.

## Common mistakes

- **Fitting a bigger breaker.** The wire stays the same size and can overheat without tripping. Never do it.
- **Forgetting other outlets.** One breaker often feeds several rooms. Find every outlet on it before adding up.
- **Ignoring start-up surge.** Motors can pull 3 to 7 times their running current for a moment.
- **Counting a heater as short use.** A heater left on all evening is a continuous load.

## Questions people ask

**Why does my breaker trip only after a while?** Breakers trip faster the further over the limit you go. A small overload may take minutes to trip; a large one, a fraction of a second.

**Can I run a 1,500 W heater on a 15 A circuit?** At 120 V it uses 12.5 A, above the 12 A (80%) continuous limit. Under the US rule a 15 A circuit is not enough for it as a continuous load, and on a shared circuit it leaves almost nothing for anything else. Check the official source and ask an electrician.
