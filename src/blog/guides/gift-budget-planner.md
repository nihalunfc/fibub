---
title: "How much to spend on gifts per person, and how to stay inside a gift budget"
seoTitle: "How much to spend on gifts per person and stay on budget"
summary: "Set one total first, split it between people, keep a buffer for the gifts you forget, and track spending so an overspend shows up early. With an example."
tools: [gift-budget-planner, sinking-funds-planner, budget-calculator, cost-per-use-calculator]
updated: 2026-12-06
sources:
  - "No outside data: this is simple arithmetic on the numbers you type (budget, spent, overall budget). Nothing is looked up. Saving to this browser (localStorage) is off until you tick the box."
---

Gift spending creeps. Each present feels small on its own, but birthdays, weddings, end-of-year holidays and the extra gift for a colleague add up, and many people only see the total when the card statement arrives. This article explains a simple way to set a gift budget, split it fairly between people and keep it on track, using plain arithmetic. It is general information, not financial advice. If you want to save for gifts ahead of time, set up a monthly pot with the [[sinking-funds-planner]]; to see how gifts fit with everything else you spend, use the [[budget-calculator]]; and to judge whether a pricier gift is worth it, try the [[cost-per-use-calculator]].

## What it is

A gift budget works from the top down:

1. **One overall total.** Decide what you can afford for the season or the year as a whole, from your budget, not from what you hope to buy. If you will save for it, the total ÷ the months left is your monthly saving.
2. **A budget per person.** Split the total between the people on your list. The sum of these is your **planned** amount.
3. **A buffer.** Keep the planned amount below the total. The difference covers the gift you forgot, the office swap and wrapping. 10 to 15% is a sensible start.
4. **Track what you spend.** As you buy, type the real amount next to each person.

The planner then works out three numbers:

- **left of the overall budget** = overall total − everything spent so far;
- **not yet given to anyone** = overall total − planned (your buffer);
- **over their own budget** = spent − budget, for each person where that is above zero.

One more sum is worth doing in your head when the list is half bought. For each person take whichever is bigger, their budget or what you have already spent on them, and add those up. That is where you will land if every remaining gift costs exactly its budget. If it is close to the total, slow down now rather than in the last week.

## How to use it

1. Type your **Overall gift budget**, and a **Currency symbol** if you like.
2. Press **Add person** for each recipient. Type their **Name**, **Budget** and **Spent so far**, a **Gift idea**, and pick a **Status**: Idea, To buy, Bought, Wrapped or Given.
3. Watch the summary: spent against the total, what is left, what is planned, and anyone over their own budget.
4. **Download CSV** to print or open the list in a spreadsheet, or **Copy summary** to paste it into a note.
5. Tick **Keep on this device** only if you want the list next time; **Clear all** removes it and the saved copy.

## A worked example

You set an overall budget of **400**. Your list:

| Person | Budget | Spent so far |
|---|---|---|
| Partner | 120 | 95 |
| Mum | 60 | 72 |
| Dad | 60 | 0 |
| Sister | 40 | 38 |
| Niece A | 25 | 25 |
| Niece B | 25 | 0 |
| Office swap | 20 | 20 |

- **Planned:** 120 + 60 + 60 + 40 + 25 + 25 + 20 = **350**, so **50** (12.5%) is not yet given to anyone: your buffer.
- **Spent so far:** 95 + 72 + 38 + 25 + 20 = **250**, leaving **150** of the overall budget.
- **Over their own budget:** Mum, by **12**.
- **Where you land if the rest goes to plan:** 120 + 72 + 60 + 40 + 25 + 25 + 20 = **362**. Mum's overspend has eaten 12 of the buffer, but you are still 38 under the total.

## Checked with the tools

The planner's arithmetic lives inside its page (`src/tools/gift-budget-planner/Tool.astro`), so `scripts/blog-figures/gift-budget-planner-guide.mjs` copies its `num()` reader and its `totals()` sums line for line and runs the example above. It gives the same planned, spent, left and over-budget figures. The chart shows each person's budget and spend from that run, with Mum the only dot above her budget.

<!-- fig:people -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="Seven people with budgets totalling 350 and 250 spent so far; only Mum (over by 12) is above budget." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Gift budget 400: spent 250, planned 350</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Gift budget 400: spent 250, planned 350</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="92" y2="92" style="stroke:var(--line)"/><text x="52" y="96" text-anchor="end" style="fill:var(--muted)">100</text><line x1="92.9" x2="92.9" y1="232" y2="236" style="stroke:var(--muted)"/><text x="92.9" y="249" text-anchor="middle" style="fill:var(--muted)">Partner</text><line x1="162.6" x2="162.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="162.6" y="249" text-anchor="middle" style="fill:var(--muted)">Mum</text><line x1="232.3" x2="232.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="232.3" y="249" text-anchor="middle" style="fill:var(--muted)">Dad</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">Sister</text><line x1="371.7" x2="371.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="371.7" y="249" text-anchor="middle" style="fill:var(--muted)">Niece A</text><line x1="441.4" x2="441.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="441.4" y="249" text-anchor="middle" style="fill:var(--muted)">Niece B</text><line x1="511.1" x2="511.1" y1="232" y2="236" style="stroke:var(--muted)"/><text x="511.1" y="249" text-anchor="middle" style="fill:var(--muted)">Office</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Person</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Amount</text><circle cx="92.9" cy="64" r="6" style="fill:var(--muted);opacity:1"/><circle cx="162.6" cy="148" r="6" style="fill:var(--muted);opacity:1"/><circle cx="232.3" cy="148" r="6" style="fill:var(--muted);opacity:1"/><circle cx="302" cy="176" r="6" style="fill:var(--muted);opacity:1"/><circle cx="371.7" cy="197" r="6" style="fill:var(--muted);opacity:1"/><circle cx="441.4" cy="197" r="6" style="fill:var(--muted);opacity:1"/><circle cx="511.1" cy="204" r="6" style="fill:var(--muted);opacity:1"/><circle cx="92.9" cy="99" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="131.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="232" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="178.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="197" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="232" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="204" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--muted)"/><text x="74" y="40" style="fill:var(--muted)">Budget</text><circle cx="132.2" cy="36" r="4" style="fill:var(--c-blog)"/><text x="143.2" y="40" style="fill:var(--muted)">Spent so far</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Budget (large grey dots) and amount spent so far (small dots) for each person in the worked example, from the planner's own sums. A spent dot above the budget dot means that person is over budget.</figcaption></figure>
<!-- /fig:people -->

## Where it is used

- **Year-end gift seasons**, when one list can run to a dozen people.
- **Weddings and baby showers** in a busy year, by keeping one list for the year.
- **Group gifts**: one person tracks what each contributor has paid toward a shared present.
- **Workplaces and teams**: a manager budgeting thank-you gifts for a team out of a fixed pot.

## Common mistakes

- **Planning the whole total.** With no buffer, the first forgotten gift puts you over. Leave 10 to 15% unplanned.
- **Counting only the gift.** Wrapping, cards and delivery add up. Put them in the spent figure.
- **Setting budgets after shopping.** Then the budget just copies the price. Set them first.
- **Not updating after a return.** If you return something, lower the spent figure, or the totals stay too high.

## Questions people ask

**How much should I spend per person?** There is no right number. Start from what you can afford in total, then split it by closeness: a partner or child usually gets the largest share, colleagues a small fixed amount.

**Should I give everyone the same?** For groups such as nieces and nephews, the same budget avoids comparisons. For close family, most people weight by closeness.

**Is my list stored anywhere?** Only in this browser, and only if you tick "Keep on this device". Nothing is sent anywhere.
