---
title: "How often to follow up with a lead, and why a simple pipeline works"
seoTitle: "How often to follow up with a lead: a simple sales pipeline"
summary: "What a sales pipeline is, how to set follow-up dates people can keep, why overdue contacts pile up so fast, and how a plain list beats a CRM you never open."
tools: [contact-follow-up-tracker, invoice-maker, planner, task-board]
updated: 2026-12-06
sources:
  - "fibub's own tool; no outside rules or rates. The stages (Lead, Contacted, Meeting, Proposal, Won, Lost) are a common simple sales pipeline."
---

Small businesses often lose a customer not on price but because someone said "send me a quote next week" and nobody did. A follow-up habit fixes that: a list of people, the stage each is at, and the date you will next get in touch. This article explains the ideas behind the contact follow-up tracker: what a pipeline is, how to choose follow-up dates, and why an overdue list grows faster than you would think. When a deal is won, bill it with the [[invoice-maker]]; to fit your calls into the week, block time in the [[planner]]; and to track the work that follows a sale, move cards on the [[task-board]].

## What it is

**A pipeline** is the path a contact takes from first hello to a decision. The tracker uses six stages:

- **Lead**: someone who might buy, but you have not spoken yet.
- **Contacted**: you have been in touch.
- **Meeting**: you have talked properly or met.
- **Proposal**: you have sent a quote or offer.
- **Won** or **Lost**: a decision. Closed contacts leave the due list.

The stage tells you what the next step is.

**The next follow-up date** is the heart of it. Every open contact should have one, even if it is far away. A contact with no date is a contact you have quietly dropped.

**Days until due** is just the gap between today and that date:

days = next follow-up date − today

Below zero means overdue, zero means today, above zero means later. The **Due now** list shows every open contact with zero or less, the most overdue first.

**How often?** There is no single right answer, and it depends on your trade. A useful rule is to match the gap to the stage: a few days after sending a proposal, while it is fresh; a week or two for a warm contact; a month or more for a lead who said "not this year". What matters most is that the date is one you will actually keep. The tracker's **Done: +7 days** button suggests a week, which suits most active conversations.

**Why the list runs away.** Follow-ups do not wait for you. If you skip a few days, the contacts that fall due join the ones already overdue, and the list grows every day until you catch up.

## How to use it

1. Type a **Name**, and a company if you like, choose a **Stage**, set the **Next follow-up** date, and press **Add**.
2. Each morning, look at **Due now**. It shows everyone due today or overdue, oldest first.
3. After you get in touch, press **Done: +7 days**, or edit the dates yourself for a different gap.
4. Change the stage as things move. Won and Lost contacts drop off the due list.
5. Use **Export CSV** to back up or open in a spreadsheet, and **Import CSV** to bring in a list you already have.
6. Tick **Keep on this device** only if you want the list kept in this browser next time; it is off at first and **Clear** removes it.

## A worked example

It is Monday 7 December 2026, and a sign maker has five contacts:

- Priya, Proposal, next follow-up 1 December: **6 days overdue**.
- Marco, Contacted, next 7 December: **due today**.
- Lena, Lead, next 10 December: **in 3 days**.
- Tom, Lost, next 30 November: not listed, because he is closed.
- Sam, Meeting, no date: not listed. This is the risky one: give Sam a date now.

**Due now** shows Priya, then Marco. Priya first: a proposal left six days is going cold. After calling Marco, the sign maker presses **Done: +7 days**, so his last contact becomes 7 December and his next follow-up **14 December**.

## Checked with the tools

The labels and dates above came from the tracker's own code (`src/lib/money/contact-follow-up-tracker.ts`) in Node: `daysUntil()` and `say()` gave "6 days overdue", "due today" and "in 3 days", `due()` returned Priya then Marco and left out Tom and Sam, and `addDays()` moved Marco to 2026-12-14. The chart uses the same `due()` and `addDays()` on a made-up list of 15 open contacts whose follow-ups fall one per day over three weeks.

<!-- fig:due -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="With no action the list reaches 15 contacts after 21 days; cleared each morning it never holds more than 3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Contacts on the Due now list each morning</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Contacts on the Due now list each morning</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="182" y2="182" style="stroke:var(--line)"/><text x="52" y="186" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="62" y2="62" style="stroke:var(--line)"/><text x="52" y="66" text-anchor="end" style="fill:var(--muted)">15</text><line x1="155.6" x2="155.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="155.6" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="277.6" x2="277.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="277.6" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="399.6" x2="399.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="399.6" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="521.6" x2="521.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="521.6" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Day (from Monday 7 December 2026)</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Contacts due or overdue</text><path d="M58 230L82.4 218L106.8 206L131.2 194L155.6 182L180 170L204.4 158L228.8 146L253.2 134L277.6 122L302 110L326.4 98L350.8 86L375.2 74L399.6 62L424 62L448.4 62L472.8 62L497.2 62L521.6 62L546 62" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 230L82.4 230L106.8 230L131.2 230L155.6 230L180 230L204.4 230L228.8 218L253.2 218L277.6 218L302 218L326.4 218L350.8 218L375.2 218L399.6 206L424 218L448.4 218L472.8 218L497.2 218L521.6 218L546 218" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Nobody follows up</text><line x1="206.4" x2="218.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="222.4" y="40" style="fill:var(--muted)">Cleared every day with Done: +7 days</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up list of 15 open contacts, one falling due each day, run through the tracker's due() and addDays() for three weeks. Solid: nobody acts. Dashed: every due contact is handled each morning and moved on 7 days.</figcaption></figure>
<!-- /fig:due -->

If nobody acts, the due list grows by one every day until every contact is on it. If you clear it each morning with **Done: +7 days**, it holds only the few that fell due that day: never more than three here, because last week's calls come back round alongside new ones. Skip a week of mornings and you start the next one with a week's worth of calls.

## Where it is used

- **Trades and small services.** Builders, cleaners and designers chasing quotes and repeat work.
- **Freelancers.** Keeping in touch with past clients so the next job comes to you.
- **Job hunters.** The same idea works for applications.

## Common mistakes

- **Leaving contacts without a date.** If there is truly nothing to do, mark it Lost; otherwise give it a date.
- **Setting every follow-up to tomorrow.** You will not keep up, and the list loses meaning. Spread the dates by stage.
- **Forgetting to back up.** The list lives in this tab unless you tick Keep on this device. Export a CSV now and then.

## Questions people ask

**Is this a CRM?** A very small one. A CRM (customer relationship management) system does the same job with more features and a monthly fee. For a few dozen contacts, a clear list you open every day often works better.

**Is it safe to keep customers' names here?** The list stays on your device and is never uploaded. If you keep it in the browser, anyone using that browser could see it, so use Clear on shared computers, and follow the privacy rules that apply to your business.

**How do I move it to another device?** Export the CSV, send the file to yourself, and import it on the other device.
