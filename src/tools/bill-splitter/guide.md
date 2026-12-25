---
name: Bill splitter
num: 1748
shelf: money
code: T782
section: budgeting
title: "Bill splitter: share rent and household bills fairly between roommates"
summary: "Split rent and household bills between roommates or family equally, by agreed share, by room size or by income, with each person's share of every bill and their monthly total."
status: live
ads: false
order: 1748
icon: wallet
works: offline
updated: 2026-11-16
related: [trip-splitter, budget-calculator, tip-calculator, bill-calendar, percentage-calculator, tip-pool-calculator, rent-split-calculator, roommate-agreement-maker]
sources:
  - "Standard proportional arithmetic. Shares are rounded to the cent and the odd cents go to the largest remainders, so they always add up to the bill."
flow:
  - { icon: pencil, label: "People" }
  - { icon: wallet, label: "Bills" }
  - { icon: table, label: "Shares" }
---

## What it does

Add the people who share a home and the bills you share, and pick how each bill is split: equally, by a share you agreed, by room size, or by income. The table shows what each person owes on every bill and their total for the month, and you can download it as a CSV to send around.

Different bills can use different rules, for example rent by room size and internet equally. For a one-off meal or a holiday, try the [[tip-calculator]] or the [[trip-splitter]]; to plan the whole month, the [[budget-calculator|budget planner]] and the [[bill-calendar]] help.

## How to use it

1. Type each person's name. Fill in the column your rules need: **Share %**, **Room size** or **Income**.
2. Add each bill with its amount and choose how to split it.
3. Read the table. Tick **Remember** only if you want the list kept for next month.

## What each option does

- **Equally**: everyone pays the same.
- **By share %**: each person pays their share of the total of all shares, so the numbers need not add to 100.
- **By room size**: rent in proportion to the size of each person's room. Use any unit, as long as it is the same for everyone.
- **By income**: pays in proportion to monthly income, so the person who earns more pays more.

## More options: tax, tip and who paid

Open **More options** when you need more than a simple split. The answer line at the top of the results always tells you in one sentence what each person pays.

- **Tax and tip:** type a percent for either. It is added on top of every bill, and the table says so. Use it for a meal or a shared shop; leave it empty for rent.
- **Paid by:** for each bill, say who actually paid. The **Settle up** list then shows the fewest payments that make everyone square, such as "Alex pays Sam 400.00". Leave a bill as "Not tracked" if it should not count.
- **Download CSV** includes the settle-up list when there is one.

Negative amounts count as zero and very large amounts are cut to a billion, with a note, so the table never shows a broken number.

## Worked example

Rent is 2,000. Sam has a room of 12 square metres and Alex 8. Split by room size, Sam pays 1,200 and Alex pays 800. Internet of 60 split equally is 30 each, so Sam's month is 1,230 and Alex's is 830.

## FAQs

**What about odd cents?** 100 between three people is 33.34, 33.33 and 33.33. The shares always add up to the exact bill.

**Is my list saved?** Not unless you tick the box. If you do, it stays in this browser on this device and the Clear button removes it.

**Who paid the bill?** Say so under More options and the tool lists who owes whom. For a trip with many small expenses paid by different people, the [[trip-splitter]] is built for it. For percentage sums, the [[percentage-calculator]] helps.
