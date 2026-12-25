---
title: "How is statutory redundancy pay worked out, and what is the weekly cap?"
seoTitle: "How statutory redundancy pay is worked out"
summary: "How age bands, years of service and the £751 weekly cap set statutory redundancy pay in the UK, with a worked example and notice rules."
tools: [uk-redundancy-pay, severance-pay-calculator, notice-period-calculator, uk-income-tax]
updated: 2026-12-08
sources:
  - "Statutory redundancy pay: 2 years' service; half a week per year under 22, one week aged 22 to 40, one and a half weeks aged 41+; up to 20 years; weekly pay capped at £751 and total at £22,530 from 6 April 2026: GOV.UK, https://www.gov.uk/redundancy-your-rights/redundancy-pay (checked 2026-12-08)"
  - "Statutory minimum notice: 1 week from 1 month to under 2 years, then 1 week per year up to 12 weeks: GOV.UK, https://www.gov.uk/redundancy-your-rights/notice-periods (checked 2026-12-08). Check the official source."
---

Redundancy is stressful, and the rules look more complicated than the maths really is. This guide shows how the legal minimum is built from age, service and pay, using the same sums as the [[uk-redundancy-pay|redundancy pay calculator]]. If your employer offers more, compare it with the [[severance-pay-calculator]], check dates with the [[notice-period-calculator]] and see the tax with the [[uk-income-tax]] tool.

## What it is

Statutory redundancy pay is for employees with at least **2 years** of service. It is a number of weeks of pay, worked out year by year, counting back from the day you leave and looking at your age in each year:

- **Under 22:** half a week's pay.
- **22 to 40:** one week's pay.
- **41 and over:** one and a half weeks' pay.

Only the last **20 years** count, and the weekly pay used is capped at **£751** for redundancies from 6 April 2026. That makes the largest possible payment 30 weeks x £751 = **£22,530**.

Because the age is checked year by year, the band you were in when you started matters. Someone who is 45 with 10 years of service was 41 or over for the last 5 of those years, and 36 to 40 before that. Employers may pay more than this, and it is also the floor for notice: 1 week from one month to two years of service, then 1 week per year up to 12 weeks.

## How to use it

1. Take your age on your last day and your full years of service.
2. Find your weekly pay before tax, and note the cap.
3. Count the weeks year by year using the age bands.
4. Multiply the weeks by the weekly pay used.
5. Check the notice you are owed.

## A worked example

Marcus is 52, has 15 full years of service and earns £700 a week, which is under the cap. Counting back, his age was 52 down to 41 for 12 years, giving 12 x 1.5 = 18 weeks, and 40, 39, 38 for the other 3 years, giving 3 weeks. That is **21 weeks** x £700 = **£14,700**. His notice is 12 weeks, the maximum.

## Checked with the tools

The numbers come from `src/lib/money/uk-redundancy-pay.ts`, the same code the calculator uses, run in Node. The chart shows the payment for 2 to 20 years of service for a 45-year-old on £500 a week and on £900 a week (capped at £751). The higher earner stops gaining relative to pay once the cap bites. Check the official source for current figures.

<!-- fig:years -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For a 45-year-old, pay at 10 years is £6.25k on £500 a week and £9.39k on £900 a week; at 20 years it is £11.25k and £16.9k." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Statutory redundancy pay by years of service, age 45</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Statutory redundancy pay by years of service, age 45</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="209.9" y2="209.9" style="stroke:var(--line)"/><text x="52" y="213.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="167.8" y2="167.8" style="stroke:var(--line)"/><text x="52" y="171.8" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">15</text><line x1="58" x2="546" y1="83.7" y2="83.7" style="stroke:var(--line)"/><text x="52" y="87.7" text-anchor="end" style="fill:var(--muted)">20</text><line x1="139.3" x2="139.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="139.3" y="269" text-anchor="middle" style="fill:var(--muted)">5 yrs</text><line x1="274.9" x2="274.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="274.9" y="269" text-anchor="middle" style="fill:var(--muted)">10 yrs</text><line x1="410.4" x2="410.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="410.4" y="269" text-anchor="middle" style="fill:var(--muted)">15 yrs</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">20 yrs</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Full years of service</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pay (£ thousands)</text><path d="M58 239.4L85.1 233.1L112.2 226.8L139.3 220.4L166.4 216.2L193.6 212L220.7 207.8L247.8 203.6L274.9 199.4L302 195.2L329.1 191L356.2 186.8L383.3 182.6L410.4 178.4L437.6 174.1L464.7 169.9L491.8 165.7L518.9 161.5L546 157.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 233.1L85.1 223.6L112.2 214L139.3 204.6L166.4 198.3L193.6 192L220.7 185.6L247.8 179.3L274.9 173L302 166.7L329.1 160.3L356.2 154L383.3 147.7L410.4 141.4L437.6 135.1L464.7 128.8L491.8 122.4L518.9 116.1L546 109.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">£500 a week</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="179.2" y="40" style="fill:var(--muted)">£900 a week (capped at £751)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Statutory redundancy pay from redundancy() in the redundancy pay tool for a 45-year-old, 2 to 20 years of service. The £900 line uses the £751 cap, so it is only 1.5 times the £500 line.</figcaption></figure>
<!-- /fig:years -->

## What the weekly cap does

The cap is the main reason higher earners get less than they expect. A person on £1,200 a week is paid as if they earned £751, so their payment is worth about 63% of what an uncapped week would give. Someone on £500 is unaffected. The cap is reviewed each April, so a redundancy that happens a few weeks before or after the change can be worth a few hundred pounds more or less. If you can choose when your job ends, it can be worth asking an adviser about the timing. Remember too that statutory pay is only the floor; a contract, staff handbook or collective agreement may promise a larger enhanced package.

## Where it is used

- **Before a consultation**, to know what the legal minimum is.
- **Negotiating a package**, using it as the floor.
- **Planning finances** while you search for a new job.
- **Advisers and unions** checking an offer.

## Common mistakes

- **Using your take-home pay** instead of gross.
- **Ignoring the cap** when you earn more than £751 a week.
- **Counting more than 20 years.**
- **Missing the 2-year rule** when you are a few weeks short.

## Questions people ask

**What if I am just short of 2 years?** Notice rules and your contract may still help; ask an adviser.

**Can I be paid more?** Yes, if your contract or a collective agreement says so.

**Is there a time limit to claim?** Usually 6 months from the day the job ends. Check the official source.
