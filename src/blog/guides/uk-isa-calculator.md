---
title: "How ISAs and the Lifetime ISA bonus work, with real sums"
summary: "What the 20,000 ISA allowance, the Lifetime ISA 25% bonus and its withdrawal charge mean in pounds, and how cash and stocks ISAs compare over 20 years."
tools: [uk-isa-calculator, compound-interest, savings-goal, uk-income-tax]
updated: 2026-12-08
sources:
  - "ISA allowance GBP 20,000 for 2026 to 2027; must be 18 or over, UK resident: GOV.UK, https://www.gov.uk/individual-savings-accounts (checked 2026-12-08)"
  - "Lifetime ISA: up to GBP 4,000 a year inside the allowance, 25% government bonus up to GBP 1,000 a year, first payment before 40, no payments or bonus from 50: GOV.UK, https://www.gov.uk/lifetime-isa (checked 2026-12-08)"
  - "Lifetime ISA withdrawal charge 25%: the GOV.UK withdrawal page was opened but did not show the percentage; 25% is the long-standing rate, not re-confirmed. A reported cut to 20% for homes over 450,000 from 29 October 2026, the planned replacement of Lifetime ISAs in April 2029 and the dropped cut of the cash ISA limit to 12,000 come from a Fidelity article (https://www.fidelity.co.uk/markets-insights/personal-finance/personal-finance/how-isas-could-change-in-2027/, checked 2026-12-08) only: not confirmed on GOV.UK. Check the official source."
  - "Growth rates are assumptions, not forecasts."
---

An ISA is the simplest tax shelter most people in the UK will ever use, yet the rules around allowances, bonuses and charges confuse nearly everyone. This guide explains them in pounds, and shows the sums the [[uk-isa-calculator]] runs. To see plain compounding without ISA rules, use the [[compound-interest]] calculator; to work back from a target, use [[savings-goal]]; and to see how much of your pay is taxed before you save, check the [[uk-income-tax]] calculator.

## What it is

An **Individual Savings Account (ISA)** lets you save or invest without paying UK tax on the interest, dividends or gains. For 2026 to 2027 you can pay in up to **20,000 pounds** across all your ISAs in a tax year, which runs from 6 April to 5 April. Unused allowance does not carry over.

The main kinds are the **cash ISA** (like a savings account), the **stocks and shares ISA** (investments, which can fall as well as rise) and the **Lifetime ISA**. The Lifetime ISA is for people aged 18 to 39 when they open it. You can pay in up to **4,000 pounds a year**, which counts towards the 20,000, and the government adds **25%**, up to 1,000 pounds a year. You can pay in until 50. The bonus is meant for a first home or retirement, so taking money out for anything else means a **withdrawal charge of 25%** of what you take. Because the charge applies to the bonus and growth too, with no growth it takes back the bonus plus 6.25% of your own money.

Rules can change. A cut of the cash ISA limit for under-65s was reported as dropped, and the Lifetime ISA is reported to be on its way out in 2029, but we could not confirm these on GOV.UK, so check the official source.

## How to use it

1. Enter how much you will pay into each ISA type each year, and what you already hold.
2. Enter the number of years and your age.
3. Set your growth guess for each pot. Be cautious.
4. Keep the Lifetime ISA at 4,000 or less, and the total at 20,000 or less.
5. Read the total, then the split between paid in, bonus and growth.
6. Look at the early-withdrawal line to see the cost of changing your mind.

## A worked example

Someone aged 25 pays 4,000 a year for 20 years into a Lifetime ISA growing at 5%. They pay in 80,000, the bonus adds 20,000, and the pot reaches about **169,085 pounds**. Taken out early with the 25% charge, it falls to **126,814**. The same 4,000 a year in a stocks and shares ISA at 5% reaches about **135,268**, and in a cash ISA at 4% about **121,281**. So the bonus beats a plain stocks ISA by about 33,800, but a withdrawal for the wrong reason loses most of that advantage.

## Checked with the tools

These figures come from `simulate()` in `src/lib/everyday/uk-isa-calculator.ts`, the same code the page runs. Money is added monthly and growth compounds monthly. The chart plots the Lifetime ISA, the same pot after the 25% charge, a stocks ISA and a cash ISA year by year, so you can see where the lines cross. With 0% growth, 4,000 a year for 10 years gives 50,000 with the bonus and 37,500 after the charge, which is also checked in the tool's tests.

<!-- fig:pots -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="After 20 years: Lifetime ISA 169085, the same after the 25% charge 126814, stocks and shares 135268, cash 121281." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>4,000 a year for 20 years</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">4,000 a year for 20 years</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0k</text><line x1="58" x2="546" y1="206.2" y2="206.2" style="stroke:var(--line)"/><text x="52" y="210.2" text-anchor="end" style="fill:var(--muted)">50k</text><line x1="58" x2="546" y1="150.4" y2="150.4" style="stroke:var(--line)"/><text x="52" y="154.4" text-anchor="end" style="fill:var(--muted)">100k</text><line x1="58" x2="546" y1="94.6" y2="94.6" style="stroke:var(--line)"/><text x="52" y="98.6" text-anchor="end" style="fill:var(--muted)">150k</text><line x1="160.7" x2="160.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="160.7" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="289.2" x2="289.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="289.2" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="417.6" x2="417.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="417.6" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Years</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pot (thousands)</text><path d="M58 256.4L83.7 250.8L109.4 244.1L135.1 237.5L160.7 230.8L186.4 222.9L212.1 215.1L237.8 207.3L263.5 199.5L289.2 190.6L314.8 180.5L340.5 171.6L366.2 160.5L391.9 150.4L417.6 139.3L443.3 127L468.9 114.7L494.6 101.3L520.3 87.9L546 73.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 257.5L83.7 253.1L109.4 248.6L135.1 243L160.7 238.6L186.4 233L212.1 227.4L237.8 220.7L263.5 215.1L289.2 208.4L314.8 201.7L340.5 193.9L366.2 186.1L391.9 178.3L417.6 169.4L443.3 160.5L468.9 151.5L494.6 141.5L520.3 131.5L546 120.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:true"/><path d="M58 257.5L83.7 253.1L109.4 247.5L135.1 241.9L160.7 236.3L186.4 230.8L212.1 225.2L237.8 218.5L263.5 211.8L289.2 205.1L314.8 197.3L340.5 189.5L366.2 181.7L391.9 172.7L417.6 163.8L443.3 153.8L468.9 143.7L494.6 133.7L520.3 122.5L546 111.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 257.5L83.7 253.1L109.4 247.5L135.1 243L160.7 237.5L186.4 231.9L212.1 226.3L237.8 219.6L263.5 214L289.2 207.3L314.8 200.6L340.5 193.9L366.2 186.1L391.9 179.4L417.6 170.5L443.3 162.7L468.9 153.8L494.6 146L520.3 135.9L546 127" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Lifetime ISA at 5%</text><line x1="213.6" x2="225.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:true"/><text x="229.6" y="40" style="fill:var(--muted)">Lifetime ISA after 25% charge</text><line x1="448.4" x2="460.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="464.4" y="40" style="fill:var(--muted)">Stocks and shares ISA at 5%</text><line x1="668.8" x2="680.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="684.8" y="40" style="fill:var(--muted)">Cash ISA at 4%</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From simulate() in the UK ISA calculator: the same 4,000 a year paid monthly, starting at 25. The 25% bonus lifts the Lifetime ISA above the same money in stocks at the same 5%, but an early withdrawal charge pulls it down to 126,814 (below the stocks pot, still above cash here). Growth rates are assumptions, not forecasts.</figcaption></figure>
<!-- /fig:pots -->

## Where it is used

- **First-home saving.** The bonus can add up to 1,000 a year towards a deposit, if the home meets the rules.
- **Retirement top-up.** A Lifetime ISA can be a tax-free pot to use from 60, next to a workplace pension.
- **Emergency fund.** Cash ISAs keep easy-access savings tax-free, which matters once interest passes your personal savings allowance.
- **Long-term investing.** Stocks and shares ISAs shelter gains and dividends from tax for decades.

## Common mistakes

- **Counting the Lifetime ISA twice.** Its 4,000 is part of the 20,000, not extra.
- **Opening one too late.** You must be under 40 to open a Lifetime ISA.
- **Withdrawing for the wrong reason.** The charge can wipe out the bonus and some of your own money.
- **Treating growth as a promise.** A stocks ISA can fall; test a low or zero growth rate.
- **Assuming rules stay fixed.** Allowances and ISA types change, so check the official source on gov.uk.

## Questions people ask

**Do I pay tax on ISA interest?** No, interest, dividends and gains inside an ISA are free of UK tax.

**Can I pay into more than one ISA type a year?** Yes, as long as the total is within the allowance. Check your provider's rules for opening more than one of the same type.

**What if I do not use the allowance?** It does not roll over, so unused allowance is lost at 5 April.
