---
title: "How to split chores fairly: share housework by time, not by number of jobs"
seoTitle: "How to split household chores fairly by time"
summary: "Why counting jobs makes chore rotas unfair, how sharing out minutes instead keeps everyone level, and what changes when a house gains or loses a person."
tools: [cleaning-schedule-maker, group-maker, planner, meal-planner]
updated: 2026-12-06
sources:
 - "The four-week rotation and the fairness rule are fibub's own working, not taken from any standard: each job goes to the person with the least work (in minutes) so far, and the same person does not repeat a job when someone else is free. The minutes are your own guesses. No figures need a source."
---

Arguments about housework are rarely about one job. They are about the feeling that someone else always gets the easy ones. A rota that gives each person the same number of jobs can still be lopsided if one person keeps getting "take the bins out" while another keeps getting "clean the bathroom". This article explains a fairer way to share chores: by the time they take, not by how many there are. To split a big group into cleaning teams first, use the [[group-maker]]; to fit the rota around everything else in your week, use the [[planner]]; and since cooking is often the biggest daily job of all, the [[meal-planner]] helps share that out too.

## What it is

**Count minutes, not jobs.** Give every job a rough time: washing up 15 minutes, cleaning the bathroom 30, taking out the bins 5. Then the fair target is simple:

fair share per person = total minutes of all jobs ÷ number of people

A rota is fair when everyone ends up close to that share, even if their number of jobs differs.

**Frequency sets the total.** Some jobs come round every day, some once a week, some once a month. Over a four-week cycle:

- a **daily** job happens 28 times;
- a **weekly** job happens 4 times;
- a **monthly** job happens once.

So a 15-minute daily job adds 420 minutes to the cycle, while a 60-minute monthly deep clean adds only 60.

**How the tool shares them out.** It walks through the four weeks day by day. Every time a job is due, it gives it to whoever has done the fewest minutes so far. If two people are level, it avoids giving the same person the same job twice running, then takes turns in name order. This "least loaded first" rule keeps the running totals close at every step.

Weekly jobs are spread across the days so no single day is overloaded, and monthly jobs land on a Saturday, one per week where possible.

## How to use it

1. Open the Cleaning schedule maker. Under **Who is sharing the cleaning?**, type the names, separated by commas or on separate lines.
2. Under **The jobs**, write one job per line as `job | daily, weekly or monthly | minutes`. Minutes are optional; a job without them counts as 10.
3. Press a week button (Week 1 to 4) to see each day's jobs and who does them.
4. Read the table **Is it fair? Work per person over the four weeks**: jobs and minutes per person.
5. Adjust names, jobs or minutes until it looks right, then **Copy this week**, **Print this week** or **Download CSV (4 weeks)**.
6. Tick **Remember names and jobs on this device** only if you want them kept; **Clear remembered data** removes them.

## A worked example

Three flatmates, Maya, Leo and Sam, list seven jobs:

- Cook dinner, daily, 30 minutes
- Wash up, daily, 15
- Bins out, weekly (no minutes, so 10)
- Clean bathroom, weekly, 30
- Vacuum, weekly, 20
- Groceries, weekly, 45
- Deep clean kitchen, monthly, 60

**Total over four weeks:** the daily jobs make (30 + 15) × 28 = 1,260 minutes; the weekly jobs (10 + 30 + 20 + 45) × 4 = 420; the monthly job 60. That is **1,740 minutes** in **73 job slots**, so the fair share is 1,740 ÷ 3 = **580 minutes** each.

**The rota gives:** Maya 27 jobs and **580** minutes, Leo 22 jobs and **590**, Sam 24 jobs and **570**. Leo has five fewer jobs than Maya but more minutes, because he picked up more of the long ones. The gap between the most and least loaded is just **20 minutes over four weeks**, under a minute a day.

**If Sam moves out**, the same jobs split between two people give Maya 870 and Leo 870 minutes. **If Priya moves in instead**, four people get 435, 430, 430 and 445 minutes: about 435 each.

## Checked with the tools

All of these numbers come from the tool's own `parseTasks()`, `parsePeople()` and `build()` in `src/lib/everyday/cleaning-schedule-maker.ts`, run in Node with the jobs above. The chart reruns `build()` for the same seven jobs shared by 2 to 6 people. The average share falls as people join, while the gap between the busiest and least busy person stays small, because each job goes to whoever is behind. With two people the split here happens to come out exactly even; with three to six the gap is 15 to 25 minutes over four weeks. It is rarely zero because jobs come in fixed sizes (a 45-minute shop cannot be split), so someone usually ends a little ahead.

<!-- fig:fair -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="2 people: 870 to 870 minutes, fair share 870; 3 people: 570 to 590 minutes, fair share 580; 4 people: 430 to 445 minutes, fair share 435; 5 people: 340 to 355 minutes, fair share 348; 6 people: 275 to 300 minutes, fair share 290" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Minutes per person over four weeks, 2 to 6 people</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Minutes per person over four weeks, 2 to 6 people</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="194.3" y2="194.3" style="stroke:var(--line)"/><text x="52" y="198.3" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="136.6" y2="136.6" style="stroke:var(--line)"/><text x="52" y="140.6" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="78.9" y2="78.9" style="stroke:var(--line)"/><text x="52" y="82.9" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="180" x2="180" y1="252" y2="256" style="stroke:var(--muted)"/><text x="180" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="424" x2="424" y1="252" y2="256" style="stroke:var(--muted)"/><text x="424" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">People sharing</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Minutes in four weeks</text><path d="M58 58.7L180 139.5L302 181.3L424 207.3L546 223.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 58.7L180 142.3L302 184.2L424 209.3L546 226" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 58.7L180 145.2L302 185.6L424 211.6L546 230.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Busiest</text><line x1="134.4" x2="146.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="150.4" y="40" style="fill:var(--muted)">Fair share</text><line x1="232.4" x2="244.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="248.4" y="40" style="fill:var(--muted)">Least busy</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The seven jobs of the worked example (1,740 minutes over four weeks) shared by 2 to 6 people with the tool's build(): the busiest and least busy person's minutes, and the even share. Our own example, recomputed with the tool's code.</figcaption></figure>
<!-- /fig:fair -->

## Where it is used

- **Shared flats and student houses.** A printed rota on the fridge settles "whose turn is it" before it starts.
- **Families.** Give children shorter jobs with fewer minutes and the table shows the adults picking up the rest.
- **Couples.** Writing minutes down often reveals unseen jobs one person was quietly doing.

## Common mistakes

- **Timing jobs by the fastest person.** Use a typical time.
- **Forgetting invisible jobs.** Shopping, laundry, paying bills and planning meals take time too. Add them as jobs.
- **Splitting a twice-weekly job wrong.** Add it as two weekly jobs with slightly different names, such as "Vacuum (1)" and "Vacuum (2)".

- **Never revisiting it.** Check the fairness table after a month and adjust minutes that felt wrong.

## Questions people ask

**Can I give someone a lighter load on purpose?** The tool always shares evenly between the names it has. To give someone less, make the rota without their name and agree a few fixed jobs for them separately.

**What if I have more than four monthly jobs?** They still fit: the fifth goes back into week 1, so that week's Saturday holds two.

