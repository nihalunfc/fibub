---
name: Tip pool calculator
num: 4031
shelf: money
code: T1731
section: pay
title: "Tip pool calculator: split shared tips by hours, points or role percent"
summary: "Split a pool of tips between staff by hours worked, by points per role, or by a percent for each role. Fair to the cent, with a CSV to share."
status: live
ads: false
order: 4031
icon: coin
works: offline
updated: 2026-12-08
related: [timesheet, bill-splitter, tip-calculator, hourly-salary]
sources:
  - "Tip pooling is set by law where you work, and who may share in a pool (managers and owners are often excluded) differs. USA: US Department of Labor, Fact Sheet 15 (tipped employees under the FLSA), dol.gov. UK: gov.uk, Employment (Allocation of Tips) Act 2023 (employers must pass on all tips fairly and in full). Canada: your province's employment standards page (for example Ontario, ontario.ca). Checked 2026-12-08; not every province or state was checked, so check the official source. Hours and points shares are plain arithmetic; the points and percents are yours to choose."
flow:
  - { icon: coin, label: "Set" }
  - { icon: curve, label: "See" }
  - { icon: check, label: "Check" }
---

## What it does

When a team pools its tips, someone has to split the jar at the end of the week. This tool takes the total, the people, their roles and hours, and shows what each person gets, to the cent, with the shares adding up exactly to the pool. You can split by plain hours worked, by hours weighted with points for each role, or by a set percent for each role.

You can also set aside a percent first, for example for kitchen staff who are tipped out separately. Download the table as a CSV to keep with your payroll records. To get each person's hours, see the [[timesheet]]; to work out how much to tip on a bill, use the [[tip-calculator]]; and to share a bill between friends, try the [[bill-splitter]].

## How to use it

1. Type the **tips to share** and pick your currency.
2. Choose how to share: hours, hours x points, or a percent for each role.
3. Fill in the team: name, role and hours worked. For points, add each person's points per hour. For percents, type a percent for each role in the box that appears.
4. Read the table. The share column is each person's part of the shared pool, and the last column is the money.
5. Press **Copy result** to paste it into a message, or **Download CSV** for a spreadsheet.

## What each setting does

- **Share by hours worked**: the same amount for every hour. The simplest and the easiest to explain.
- **Hours x points**: each hour is multiplied by the person's points, so a role that earns more tips per hour (say a bartender at 1.5) gets a bigger part than a busser at 0.5. The points are yours to choose and agree with the team.
- **A percent for each role**: each role gets its own percent of the pool, and people in the role share it by hours. If a role has no hours, its percent is shared among the other roles.
- **Set aside first**: takes this percent off the top before anything is shared.

## Worked example

A pool of 1,000.00 and four people: Ana (server, 30 h), Ben (server, 20 h), Cy (bartender, 25 h) and Di (busser, 25 h), 100 hours in all.

- **By hours:** 10.00 an hour, so Ana 300.00, Ben 200.00, Cy 250.00 and Di 250.00.
- **By points** (server 1, bartender 1.5, busser 0.5): the weights are 30, 20, 37.5 and 12.5, which add to 100, so Ana 300.00, Ben 200.00, Cy 375.00 and Di 125.00.
- **By role percent** (servers 50%, bartender 30%, busser 20%): the servers share 500.00 by hours, so Ana 300.00 and Ben 200.00; Cy gets 300.00 and Di 200.00.
- **With 10% set aside** and sharing by hours: 100.00 is set aside and 900.00 is shared, so 9.00 an hour: Ana 270.00, Ben 180.00, Cy 225.00, Di 225.00.

When an amount does not divide evenly, the odd cents go to the people with the biggest leftover, so 1.00 shared by three equal workers is 0.34, 0.33 and 0.33.

## FAQs

**Is it legal to pool tips?** It depends on where you work and who is in the pool. In the USA, employers cannot keep employees' tips and managers cannot share in a pool; in the UK, employers must pass on all tips fairly. Check the official source for your state, province or country. This tool only does the arithmetic.

**How do I choose points?** Agree them with your team, usually by how much each role earns in tips or how much work it does. There is no official number.

**Are tips taxed?** Usually yes, as income, but the rules differ. This tool does not work out tax.

**Is anything uploaded?** No. The names and numbers stay on this page.

Not legal or tax advice.
