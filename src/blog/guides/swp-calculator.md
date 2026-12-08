---
title: "How long will a monthly withdrawal from a mutual fund last?"
seoTitle: "How long will monthly mutual fund withdrawals last?"
summary: "How a systematic withdrawal plan from a mutual fund drains or preserves your money, why the return matters, and how gains are taxed in India."
tools: [swp-calculator, sip-calculator, fd-calculator, retirement-planner]
updated: 2026-12-08
sources:
  - "Standard compound-growth arithmetic on the numbers you type; the return is your assumption, not a promise."
  - "Tax presets (equity fund long-term gains above Rs 1.25 lakh a year at 12.5%, short-term at 20%, debt funds bought after 1 April 2023 at the investor's slab) follow the July 2024 Budget as understood; not re-opened on incometax.gov.in on 2026-12-08. Check the official source or a tax adviser."
---

Saving is only half of a plan; the other half is spending the money without running out. A systematic withdrawal plan, or SWP, is a way to do that with a mutual fund: you tell the fund house to sell units worth a fixed amount each month and pay you. Whether this lasts ten years or fifty depends on one comparison, your withdrawal against what the fund earns. This guide explains that, in general terms and not as advice. The [[swp-calculator]] shows the answer, the [[sip-calculator]] shows how the pot is built, and the [[fd-calculator]] is a fair comparison with a bank deposit.

## What it is

At each date the fund sells enough units to pay you W rupees. What stays invested keeps growing at the fund's return r. With a yearly return, the monthly rate is m = (1 + r)^(1/12) - 1. If you withdraw at the start of each month:

**balance next month = (balance - W) x (1 + m)**

Two numbers matter. The **steady amount** is balance x m: if you withdraw exactly that, the balance never changes; below it the pot grows; above it the pot shrinks, slowly at first and then faster, because a smaller pot earns less. At 9% a year, m is about 0.72%, so Rs 80 lakh supports about Rs 57,659 a month for ever.

Each withdrawal also has two parts: your own money (cost) and gain. In India only the gain part is taxed, at rates that depend on the type of fund and how long you held the units. Rates were changed in the July 2024 Budget, so check the official source.

## How to use it

1. Type the amount invested and the monthly withdrawal.
2. Type an expected return, and try a lower one as well.
3. Optional: raise the withdrawal each year to follow prices.
4. Pick the years for the table and the kind of fund, and edit the tax boxes.
5. Read when the money ends, or what is left, and the year-by-year table.

## A worked example

Rs 80,00,000 is invested at 9% a year, with withdrawals at the start of each month. At **Rs 50,000** a month, below the steady amount of Rs 57,659, the fund grows: after 15 years it holds about **Rs 1.07 crore** even after Rs 90 lakh was paid out. At **Rs 70,000** a month it lasts **19 years 10 months**, and after 15 years only about **Rs 32.9 lakh** is left of the Rs 1.26 crore paid out. A Rs 20,000 rise in the withdrawal changes the story from growth to running dry.

## Checked with the tools

The numbers above were run through the tool's own maths (`src/lib/money/swp-calculator.ts`) in Node 22 with `swp()`. The chart reruns it for Rs 80 lakh at 9% and withdrawals of Rs 50,000, Rs 60,000 and Rs 70,000 a month and plots the balance in lakh rupees over 25 years. The Rs 50,000 line rises, while the others bend down.

<!-- fig:swpbalance -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="With Rs 50,000 a month the balance grows past Rs 1 crore; at Rs 60,000 it falls slowly to zero after about 36 years; at Rs 70,000 it reaches zero after about 20 years." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Fund balance, Rs 80 lakh at 9% a year</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Fund balance, Rs 80 lakh at 9% a year</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Years</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Balance (Rs lakh)</text><path d="M58 171.2L77.5 170.3L97 169.3L116.6 168.2L136.1 167L155.6 165.7L175.1 164.3L194.6 162.7L214.2 161L233.7 159.2L253.2 157.2L272.7 155L292.2 152.7L311.8 150.1L331.3 147.3L350.8 144.2L370.3 140.8L389.8 137.2L409.4 133.2L428.9 128.8L448.4 124.1L467.9 119L487.4 113.3L507 107.2L526.5 100.5L546 93.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 171.2L77.5 171.5L97 171.9L116.6 172.3L136.1 172.8L155.6 173.3L175.1 173.8L194.6 174.4L214.2 175.1L233.7 175.8L253.2 176.5L272.7 177.3L292.2 178.2L311.8 179.2L331.3 180.3L350.8 181.5L370.3 182.7L389.8 184.1L409.4 185.6L428.9 187.3L448.4 189.1L467.9 191.1L487.4 193.2L507 195.5L526.5 198.1L546 200.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 171.2L77.5 172.8L97 174.6L116.6 176.5L136.1 178.6L155.6 180.9L175.1 183.4L194.6 186.1L214.2 189.1L233.7 192.3L253.2 195.8L272.7 199.7L292.2 203.8L311.8 208.4L331.3 213.4L350.8 218.8L370.3 224.7L389.8 231.1L409.4 238.1L428.9 245.8L448.4 252L467.9 252L487.4 252L507 252L526.5 252L546 252" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Rs 50,000 a month</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="222.4" y="40" style="fill:var(--muted)">Rs 60,000 a month</text><line x1="354.8" x2="366.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="370.8" y="40" style="fill:var(--muted)">Rs 70,000 a month</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Balance in lakh rupees over 25 years for Rs 80 lakh at 9% with three monthly withdrawals, from swp() in the SWP calculator. A withdrawal above the steady amount (about Rs 57,659) makes the balance fall.</figcaption></figure>
<!-- /fig:swpbalance -->

## Where it is used

- **Retirement income:** a monthly pay from a pot built over years.
- **Career breaks:** a bridge while you study or look for work.
- **Rent or fees:** a regular payment for a set period.
- **Tax planning:** spreading gains over many years instead of selling at once.

## Common mistakes

- **Assuming a steady return.** Markets fall; a bad early year hurts a withdrawing plan more than a saving one.
- **Withdrawing more than the steady amount.** It works for a while, then the pot shrinks fast.
- **Ignoring prices.** A fixed amount buys less each year; use the yearly raise to see the cost.
- **Forgetting tax and costs.** Use a return after the fund's expenses and keep money for tax.

## Questions people ask

**SWP or fixed deposit interest?** A deposit pays a known amount; an SWP can pay more over time but is not guaranteed.

**Can I stop or change an SWP?** Usually yes. Check your fund house.

**What about exit loads?** Some funds charge them on early units; they are not in the calculator.
