---
title: "What to put in a roommate agreement before you move in together"
seoTitle: "What to put in a roommate agreement"
summary: "What a roommate agreement should cover, from rent shares and guests to moving out, and why the shares must be checked again when rent goes up."
tools: [roommate-agreement-maker, rent-split-calculator, cleaning-schedule-maker]
updated: 2026-12-25
sources:
  - "The headings are fibub's own plain-language list, not legal text. Rules on shared homes, deposits and notice differ by place: check the official source where you live."
---

Living with other people works on hundreds of small assumptions, and they are only noticed when two of them clash. A roommate agreement is a short page that writes the main ones down while everyone is still in a good mood. This guide covers what belongs in it and how to keep the money part right. Fill in your own with the [[roommate-agreement-maker|roommate agreement maker]]. If the bedrooms are different sizes, start with the [[rent-split-calculator]], and share the housework with the [[cleaning-schedule-maker]].

## What it is

A roommate agreement is between the people who share a home. The **lease** is between them and the landlord. The two do different jobs. The lease says what the home costs and what the landlord allows. The agreement says how you share that cost and how you live together. It cannot change the lease, and if you all signed the lease together, the landlord may be able to ask any one of you for the full rent.

A useful agreement answers five questions:

1. **Who pays what?** Rent shares, deposits, bills, and by which day.
2. **What is shared?** Food, cleaning products, furniture, the parking space.
3. **When is it quiet?** On work nights, at weekends, before exams.
4. **Who else may be here?** Overnight guests, partners, pets, parties.
5. **How does it end?** Notice, finding a replacement, getting deposits back.

The money part has a test that the rest does not: the shares must add up to the rent.

sum of the shares − total rent = 0

If the result is below zero, somebody will be asked for the difference, usually on the day the rent is due.

## How to use it

1. Sit down together before moving in, or as soon as someone new arrives.
2. Enter the rent, the names, the rooms, the shares and the deposits.
3. Go through the house rules one at a time, and let each person change one before moving on.
4. Delete rules you do not need. A short page gets read.
5. Check that the page says the shares match the rent.
6. Sign it, give everyone a copy, and pick a date to look at it again.

## A worked example

Priya, Leo and Mina rent a flat for $2,700. Priya has the room with a bathroom and pays $1,000, Leo pays $900 and Mina $800. That is $2,700, so the shares match. Each paid one month of their share as a deposit, $2,700 together. They choose 60 days of notice and keep rules for bills, guests, quiet hours and cleaning. With who pays what and moving out, that makes six sections.

A year later the rent goes up by 4% to $2,808. If nobody updates the shares, they are $108 short every month, or $1,296 over a year. They can split it equally, $36 each, or raise every share by 4%: Priya $1,040, Leo $936 and Mina $832, which adds up to $2,808. Either is fair. What matters is that it is agreed before the first new payment.

## Checked with the tools

The check on the shares and the count of sections came from `agreement()` in `src/lib/everyday/roommate-agreement-maker.ts`, the code the page runs. The chart keeps the three shares as they were and raises the rent by 0% to 10%.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="The monthly gap grows by 27 for each 1%, from 0 to 270 at 10%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What is missing if rent goes up and shares do not</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What is missing if rent goes up and shares do not</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="106" y2="106" style="stroke:var(--line)"/><text x="52" y="110" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="254" y2="258" style="stroke:var(--muted)"/><text x="58" y="271" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="155.6" y="271" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="253.2" y="271" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="350.8" y="271" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="448.4" y="271" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="254" y2="258" style="stroke:var(--muted)"/><text x="546" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Rent increase (%)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Missing per month ($)</text><path d="M58 254L106.8 234L155.6 214L204.4 194.1L253.2 174.1L302 154.1L350.8 134.1L399.6 114.1L448.4 94.2L497.2 74.2L546 54.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The mismatch agreement() in src/lib/everyday/roommate-agreement-maker.ts reports for the three housemates in this guide.</figcaption></figure>
<!-- /fig:gap -->

Each 1% on the rent leaves $27 a month without an owner. It looks small at first, but it comes back every month, and it usually falls on the person whose account pays the landlord.

## Where it is used

- **Students** sharing for the first time, often with a summer when not everyone stays.
- **Friends** who assume that they do not need one. It protects the friendship as much as the money.
- **Couples** who move in with a third person, where two votes against one should be talked about early.
- **Adult children and parents** sharing a home, with a simple version about bills and guests.

## Common mistakes

- **Writing rules nobody will follow.** "Always tidy" means nothing. "Dishes done by the next morning" does.
- **Leaving out the exit.** Moving out is where most money gets lost. Write down the notice and who finds the next person.
- **One person holding everything.** Note who paid which deposit and whose name each bill is in.
- **Never opening it again.** Check it when the rent, the people or the season changes.

## Questions people ask

**Does it need a witness or a lawyer?** Usually not for house rules. For large sums or a home you own together, ask a professional.

**What if someone breaks a rule?** Talk first and point to the page, not the person. For unpaid money, a signed page helps show what was agreed.

**Should couples pay two shares?** Many homes split rent by room and bills by person. Pick one way and write it down.
