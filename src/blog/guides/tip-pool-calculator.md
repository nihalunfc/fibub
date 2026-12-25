---
title: "How tip pools work: fair ways to split tips between servers, bartenders and bussers"
seoTitle: "How tip pools work: fair ways to split tips"
summary: "Three common ways to share pooled tips (by hours, by points, by role percent), what each does to the numbers, and what to check in the law before you pool."
tools: [tip-pool-calculator, timesheet, tip-calculator, bill-splitter]
updated: 2026-12-08
sources:
  - "Tip pooling is set by law where you work, and who may share in a pool (managers and owners are often excluded) differs. USA: US Department of Labor, Fact Sheet 15 (tipped employees under the FLSA), dol.gov. UK: gov.uk, Employment (Allocation of Tips) Act 2023 (employers must pass on all tips fairly and in full). Canada: your province's employment standards page (for example Ontario, ontario.ca). Checked 2026-12-08; not every province or state was checked, so check the official source."
  - "The hours, points and percent splits are plain arithmetic; the points and percents are yours to choose. No outside rates."
---

When a restaurant, cafe or salon puts all its tips in one jar, the hard part is not the counting but the sharing: is an hour behind the bar worth the same as an hour clearing tables? This guide explains the three usual rules and what each one does to the money, with the [[tip-pool-calculator]] as the working tool. To get everyone's hours first, use the [[timesheet]]; for the tip on a single bill, use the [[tip-calculator]]; and to share a restaurant bill with friends, see the [[bill-splitter]].

## What it is

A **tip pool** collects tips from the whole team and divides them by a rule agreed in advance. Pooling evens out the luck of the section: the person on the quiet side of the room is paid for the same shift as the person next to the door.

There are three common rules:

- **By hours.** Each person's share is their hours divided by everyone's hours. Simple and easy to defend.
- **By points.** Each hour is multiplied by a weight for the role (for example server 1, bartender 1.5, busser 0.5). Share = hours x points divided by the total of hours x points.
- **By role percent.** The pool is first cut into slices (say 50% servers, 30% bar, 20% bussers) and each slice is shared by hours inside its role.

Some teams also **set aside** a percent first for people who are tipped out separately, such as the kitchen. The shares are worked in whole cents so that they add up exactly to the pool, and any odd cent goes to the person with the largest remainder.

## How to use it

1. Count the tips and type the total.
2. Choose the rule: hours, points or role percent.
3. List each person with name, role and hours worked (and points if you chose points).
4. If you tip out a group first, type that percent under "Set aside first".
5. Read the table, then copy it or download the CSV for your records.

## A worked example

A small cafe pools 540.00 in a week. Mia (server) worked 20 hours, Raj (server) 15 hours and Lee (bar) 10 hours: 45 hours in all.

- **By hours:** 540 / 45 = 12.00 an hour, so Mia 240.00, Raj 180.00 and Lee 120.00.
- **With 15% set aside for the kitchen:** 81.00 goes to the kitchen and 459.00 is shared at 10.20 an hour: Mia 204.00, Raj 153.00, Lee 102.00.
- **By points** with the bar at 2 points an hour and servers at 1: the weights are 20, 15 and 20, which add to 55, so one weight is worth 540 / 55 = 9.818... and the shares are Mia 196.37, Raj 147.27 and Lee 196.36. The odd cent went to Mia.

Notice that Lee, with the fewest hours, takes home as much as Mia under points. That is the point of the rule, and also why a team should agree the points before the week, not after.

## Checked with the tools

Each figure above was run through the tool's own code (`src/lib/everyday/tip-pool-calculator.ts`) in Node: `splitTips()` returned 240 / 180 / 120 by hours, 204 / 153 / 102 with 15% set aside (81.00 kept), and 196.37 / 147.27 / 196.36 by points, each set adding to exactly 540.00 or 459.00.

The chart uses the same code on the four-person team from the tool page (Ana, Ben, Cy and Di, a 1,000 pool) and shows how the three rules move the money.

<!-- fig:methods -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="The same 1,000 pool split three ways: by hours 300, 200, 250, 250; by points 300, 200, 375, 125; by role percent 300, 200, 300, 200." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Who gets what from a 1,000 pool</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Who gets what from a 1,000 pool</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">400</text><line x1="119" x2="119" y1="272" y2="276" style="stroke:var(--muted)"/><text x="119" y="289" text-anchor="middle" style="fill:var(--muted)">Ana</text><line x1="241" x2="241" y1="272" y2="276" style="stroke:var(--muted)"/><text x="241" y="289" text-anchor="middle" style="fill:var(--muted)">Ben</text><line x1="363" x2="363" y1="272" y2="276" style="stroke:var(--muted)"/><text x="363" y="289" text-anchor="middle" style="fill:var(--muted)">Cy</text><line x1="485" x2="485" y1="272" y2="276" style="stroke:var(--muted)"/><text x="485" y="289" text-anchor="middle" style="fill:var(--muted)">Di</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Ana, Ben, Cy (bartender), Di (busser)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of the pool</text><circle cx="119" cy="105.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="241" cy="161" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="363" cy="133.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="485" cy="133.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="133.6" cy="105.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="255.6" cy="161" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="377.6" cy="63.9" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="499.6" cy="202.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="104.4" cy="105.5" r="5" style="fill:var(--ink);opacity:1"/><circle cx="226.4" cy="161" r="5" style="fill:var(--ink);opacity:1"/><circle cx="348.4" cy="105.5" r="5" style="fill:var(--ink);opacity:1"/><circle cx="470.4" cy="161" r="5" style="fill:var(--ink);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">By hours</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">By points</text><circle cx="237.4" cy="36" r="4" style="fill:var(--ink)"/><text x="248.4" y="40" style="fill:var(--muted)">By role percent</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. One pool, four people, three rules, from the tool's own code. Hours treat Cy and Di alike; points and role percents pay Cy more and Di less. Each set adds up to exactly 1,000.</figcaption></figure>
<!-- /fig:methods -->

## Where it is used

- **Restaurants and bars,** where servers, bartenders and support staff share one jar.
- **Salons and spas,** where a tip is left for the whole team.
- **Coffee shops and food trucks,** where tips go in a shared jar.
- **Events and catering,** where a one-night pool is split between people who worked different hours.

## Common mistakes

- **Not writing the rule down.** Agree the method and the points before the shift, and keep a copy.
- **Counting the wrong hours.** Use paid hours from the timesheet, not scheduled ones.
- **Including people the law excludes.** Managers and owners are often not allowed to share in a pool. Check the official source for your state, province or country.
- **Rounding each share and finding the total is off.** Work in cents and give the leftover cents out, as the tool does.
- **Forgetting tax.** Tips are usually taxable income. The tool does not work out tax.

## Questions people ask

**Is pooling fairer than keeping your own tips?** It depends on the team. Pooling shares the luck of the section; keeping your own rewards the person who earned them. Neither is legally right everywhere.

**How are points chosen?** By agreement, often from how much each role earns in tips or how much work it does. There is no official number.

**Can tips be shared with the kitchen?** Often, but the rules differ by place. Check the official source.

Not legal or tax advice.
