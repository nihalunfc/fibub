---
title: "Cost per wear: when is the expensive version really worth it?"
seoTitle: "Cost per wear: when is the expensive one worth it?"
summary: "What cost per use (or cost per wear) means, why buying better is not always cheaper, and how long a dearer item must last before it pays back."
tools: [cost-per-use-calculator, unit-price, discount-calculator, budget-calculator]
updated: 2026-12-06
sources:
  - "Fibub's own arithmetic: cost per use = (price + upkeep a year × years − resale value) ÷ (uses per year × years). Weekly uses are multiplied by 52 and monthly uses by 12. Interest, inflation and the value of comfort or quality are not included."
---

"Buy cheap, buy twice" is one of the most repeated pieces of shopping advice, and one of the least checked. Sometimes the dearer coat, drill or blender really is cheaper in the long run; sometimes it never pays back. This article explains the idea of cost per use, the three numbers that decide the answer, and how to find the point where the expensive version starts to win. It is general education, not financial advice. To compare pack sizes of the same product, use [[unit-price]]; to see what a sale really takes off, try the [[discount-calculator]]; and to check the purchase fits your month, open the [[budget-calculator]].

## What it is

**Cost per use** (for clothes, **cost per wear**) spreads what you pay for something over the times you use it:

cost per use = (price + upkeep a year × years − resale value) ÷ (uses a year × years)

- **Price** is what you pay at the till.
- **Upkeep** is what it costs to keep it working each year: repairs, cleaning, new batteries, reproofing a jacket.
- **Resale value** is what you get back when you sell it or trade it in at the end.
- **Uses a year × years** is the total number of times you use it.

Two things in that formula are worth seeing clearly.

**How often you use something does not change which item wins.** If you wear both coats half as often, both costs per wear double, and the cheaper one stays cheaper. Frequency matters for whether to buy at all, not for choosing between two items used the same way.

**How long each lasts decides it.** The price is paid once; the uses pile up every year you keep it. So a dearer item has to last long enough to spread its higher price thinner than the cheap one. Upkeep pulls the other way: it is paid every year, so it never spreads out.

The **break-even point** is how long the dearer item must last for the two costs per use to be equal. Past that point the expensive one wins; before it, it does not.

## How to use it

1. Open the [[cost-per-use-calculator|cost per use calculator]] and type a name and the price for item A.
2. Type how many times you use it, and choose per week, per month or per year.
3. Type how many years you will keep it, the resale value at the end and any upkeep a year.
4. Fill item B the same way, or clear its price to look at one item alone.
5. Read the cost per use of each, the table (total cost, uses, per year and per month) and the line that says which is cheaper and by how much.

## A worked example

You wear a winter coat about 100 days a year.

- **Cheap coat:** 70, lasts 2 years, nothing back at the end. Total 70 over 200 wears = **0.350 a wear**, or 35 a year.
- **Better coat:** 260, lasts 6 years, 15 a year to clean and reproof, sold for 30 at the end. Total 260 + 15 × 6 − 30 = **320** over 600 wears = **0.533 a wear**, or about 53 a year.

The calculator says the cheap coat is cheaper by 0.183 a wear (34% less). Even lasting three times as long, the better coat does not pay back. Why? It costs nearly four times as much, and the upkeep adds 15 a year that the cheap coat does not have.

When does it win? Setting (230 + 15 × years) ÷ (100 × years) equal to 0.35 gives **11.5 years**. Kept 12 years, it comes to 410 over 1,200 wears = 0.342 a wear, just ahead. Without the upkeep it would break even at 6.6 years.

## Checked with the tools

The calculator's arithmetic sits in the page itself (`src/tools/cost-per-use-calculator/Tool.astro`), so the chart script copies that function line for line and runs the coats through it. The chart shows how the better coat's cost per wear falls the longer you keep it, with and without upkeep, against the cheap coat replaced every two years.

<!-- fig:years -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At 100 wears a year the better coat costs less per wear than the cheap one only after about 11.5 years with upkeep, or 6.6 years without." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Cost per wear of the better coat, by years kept</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Cost per wear of the better coat, by years kept</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="179.9" y2="179.9" style="stroke:var(--line)"/><text x="52" y="183.9" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="107.7" y2="107.7" style="stroke:var(--line)"/><text x="52" y="111.7" text-anchor="end" style="fill:var(--muted)">1</text><line x1="75.4" x2="75.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="75.4" y="269" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="162.6" x2="162.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="162.6" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="249.7" x2="249.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="249.7" y="269" text-anchor="middle" style="fill:var(--muted)">7.5</text><line x1="336.9" x2="336.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="336.9" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="511.1" x2="511.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="511.1" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Years you keep the better coat</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cost per wear</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="196.5" text-anchor="end" style="fill:var(--muted)">Cheap coat, replaced every 2 years: 0.35</text><path d="M58 64.4L66.7 82.9L75.4 97.6L84.1 109.7L92.9 119.7L101.6 128.2L110.3 135.5L119 141.9L127.7 147.4L136.4 152.3L145.1 156.6L153.9 160.5L162.6 164L171.3 167.1L180 170L188.7 172.6L197.4 175.1L206.1 177.3L214.9 179.3L223.6 181.2L232.3 182.9L241 184.6L249.7 186.1L258.4 187.5L267.1 188.9L275.9 190.1L284.6 191.3L293.3 192.4L302 193.5L310.7 194.5L319.4 195.4L328.1 196.3L336.9 197.2L345.6 198L354.3 198.8L363 199.5L371.7 200.2L380.4 200.9L389.1 201.5L397.9 202.1L406.6 202.7L415.3 203.3L424 203.8L432.7 204.3L441.4 204.8L450.1 205.3L458.9 205.8L467.6 206.2L476.3 206.7L485 207.1L493.7 207.5L502.4 207.9L511.1 208.2L519.9 208.6L528.6 208.9L537.3 209.3L546 209.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 86.1L66.7 104.5L75.4 119.3L84.1 131.3L92.9 141.4L101.6 149.9L110.3 157.2L119 163.5L127.7 169L136.4 173.9L145.1 178.3L153.9 182.1L162.6 185.6L171.3 188.8L180 191.7L188.7 194.3L197.4 196.7L206.1 198.9L214.9 201L223.6 202.8L232.3 204.6L241 206.2L249.7 207.7L258.4 209.2L267.1 210.5L275.9 211.8L284.6 213L293.3 214.1L302 215.1L310.7 216.1L319.4 217.1L328.1 218L336.9 218.8L345.6 219.6L354.3 220.4L363 221.1L371.7 221.8L380.4 222.5L389.1 223.1L397.9 223.8L406.6 224.3L415.3 224.9L424 225.5L432.7 226L441.4 226.5L450.1 227L458.9 227.4L467.6 227.9L476.3 228.3L485 228.7L493.7 229.1L502.4 229.5L511.1 229.9L519.9 230.2L528.6 230.6L537.3 230.9L546 231.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Better coat (260, upkeep 15 a year)</text><line x1="336" x2="348" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="352" y="40" style="fill:var(--muted)">Better coat, no upkeep</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Cost per wear of a 260 coat resold for 30, worn 100 times a year, against how long it is kept (solid: 15 a year of upkeep; dashed: none). The flat line is a 70 coat replaced every 2 years. Worked out with the arithmetic copied from the Cost per use calculator.</figcaption></figure>
<!-- /fig:years -->

Every number in the example matches the tool: 0.350 and 0.533 a wear, totals of 70 and 320, and 0.342 at 12 years. The curve flattens out, because once the price is spread thin the yearly upkeep is most of what is left.

## Where it is used

- **Clothes and shoes**, where "cost per wear" started: a work coat or everyday boots worn hundreds of times.
- **Tools and appliances**, comparing a budget drill with a trade one, or a cheap kettle with one that comes with a long warranty.
- **Memberships**: a yearly gym pass divided by the visits you really make.

## Common mistakes

- **Being optimistic about years.** Many things are replaced before they wear out because fashions, needs or phones change. Use the years you really keep things.
- **Forgetting upkeep.** Leather needs care, machines need servicing, printers need ink. It can decide the result.
- **Counting resale you will not bother with.** If you never sell second-hand, put 0.
- **Assuming price means quality.** A dearer item only wins if it truly lasts longer. Reviews and warranty length are better clues than price.
- **Ignoring the money today.** Paying more now can mean borrowing or skipping something else. Cost per use does not include interest or inflation; check the official source for current rates if you borrow.

## Questions people ask

**Is cost per use the same as total cost of ownership?** Close. Total cost of ownership is the full amount over the item's life; cost per use divides that by the times you use it.

**What about things I enjoy more?** The sum cannot measure comfort or pleasure. If the dearer item is nicer to use, that is a fair reason to pay a bit more per use.
