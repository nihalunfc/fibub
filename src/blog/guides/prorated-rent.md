---
title: "How landlords split rent for a part month, and why the answers differ"
seoTitle: "How to split rent for a part month: three methods compared"
summary: "Why 'a few days of rent' has no single answer: actual days, a 30-day month and a yearly daily rate compared, with a worked December example. Check your lease."
tools: [prorated-rent, rent-receipt-maker, rent-increase-calculator, date-calculator]
updated: 2026-12-06
sources:
  - "Three common ways to prorate: monthly rent / days in the month, monthly rent / 30, and monthly rent x 12 / days in the year, times the days used. Which applies depends on the lease and local landlord-tenant law. Check the official source (your tenancy or housing office)."
---

You move into a flat on the 18th, the lease starts mid-month, and the landlord asks for "the first part-month". Nobody tells you how that is worked out, and the numbers you get depend on the method. This guide is for tenants, landlords and anyone sharing a flat. It explains the three usual methods, shows how far apart they land, and tells you what to ask before paying. Once you agree an amount, write it down with the [[rent-receipt-maker]]; if the rent is also going up, see the [[rent-increase-calculator]]; and the [[date-calculator]] counts days between two dates.

## What it is

Prorating means charging for only the days you use. The idea is simple: find a **daily rate**, then multiply by the **days**. The difficulty is that "daily rate" has three common meanings.

1. **Actual days:** daily rate = monthly rent ÷ days in that month (28 to 31). A full month always equals the monthly rent.
2. **30-day month:** daily rate = monthly rent ÷ 30, and the days are capped at 30 so you never pay more than one month's rent.
3. **Yearly daily rate:** daily rate = (monthly rent × 12) ÷ days in the year (365 or 366). The rate is the same all year, so a 31-day month costs a little more than the monthly rent and a 28-day month costs less.

Days are counted from the first day you pay for to the last, and both days count. Move in on the 18th of a 31-day month and you pay for 14 days: the 18th to the 31st.

None of the three is the "correct" one everywhere. Your lease or local law decides, and some places name a method. Where nothing is said, actual days is the usual choice. Check the official source for your area, such as the tenancy or housing office.

## How to use it

1. Type the full monthly rent, and a money symbol if you like.
2. Choose the first day and the last day you pay for. Both days count.
3. Read the three amounts, the daily rate for each and the working.
4. Press **Copy result** to paste the numbers into a message or a lease note.
5. To prorate across two months, work out each month on its own and add the amounts.

## A worked example

Rent is $1,500 a month and you move in on 18 December 2026, paying 14 days of the 31:

- Actual days: 1,500 ÷ 31 × 14 = **$677.42**
- 30-day month: 1,500 ÷ 30 × 14 = **$700.00**
- Yearly daily rate: 18,000 ÷ 365 × 14 = **$690.41**

The highest and lowest are $22.58 apart. That is not a lot for one month, but it is a real difference in a negotiation, and it is bigger in a short month. For a move-in on 1 February 2026, a full 28-day February costs **$1,500** by actual days, **$1,400** by the 30-day rule and **$1,380.82** by the yearly rate.

## Checked with the tools

The amounts above were run through the tool's own code (`src/lib/prorated-rent.ts`, function `prorate()`) in Node. The chart repeats the sum for every move-in day of a 31-day month, with the rent fixed at a made-up $1,500.

<!-- fig:december -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Three methods for $1500 a month. Move in on day 1 and the amounts are Actual days $1500.00, 30-day month $1500.00, Yearly daily rate $1528.77." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>December 2026 (31 days)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">December 2026 (31 days)</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.8" y2="195.8" style="stroke:var(--line)"/><text x="52" y="199.8" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--line)"/><text x="52" y="67.3" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="123.1" x2="123.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="123.1" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="204.4" x2="204.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="204.4" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="285.7" x2="285.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="285.7" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="367.1" x2="367.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="367.1" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="529.7" x2="529.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="529.7" y="279" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Move-in day (pay from this day to the end of the month)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rent for the part month ($)</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="58.3" text-anchor="end" style="fill:var(--muted)">one month = $1,500</text><path d="M58 63.3L74.3 69.7L90.5 76.1L106.8 82.5L123.1 88.9L139.3 95.3L155.6 101.7L171.9 108.1L188.1 114.5L204.4 121L220.7 127.4L236.9 133.8L253.2 140.2L269.5 146.6L285.7 153L302 159.4L318.3 165.8L334.5 172.2L350.8 178.7L367.1 185.1L383.3 191.5L399.6 197.9L415.9 204.3L432.1 210.7L448.4 217.1L464.7 223.5L480.9 229.9L497.2 236.4L513.5 242.8L529.7 249.2L546 255.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 63.3L74.3 63.3L90.5 69.9L106.8 76.5L123.1 83.1L139.3 89.8L155.6 96.4L171.9 103L188.1 109.6L204.4 116.3L220.7 122.9L236.9 129.5L253.2 136.1L269.5 142.8L285.7 149.4L302 156L318.3 162.6L334.5 169.3L350.8 175.9L367.1 182.5L383.3 189.1L399.6 195.8L415.9 202.4L432.1 209L448.4 215.6L464.7 222.3L480.9 228.9L497.2 235.5L513.5 242.1L529.7 248.8L546 255.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 59.4L74.3 66L90.5 72.5L106.8 79L123.1 85.6L139.3 92.1L155.6 98.6L171.9 105.2L188.1 111.7L204.4 118.2L220.7 124.8L236.9 131.3L253.2 137.8L269.5 144.4L285.7 150.9L302 157.5L318.3 164L334.5 170.5L350.8 177.1L367.1 183.6L383.3 190.1L399.6 196.7L415.9 203.2L432.1 209.7L448.4 216.3L464.7 222.8L480.9 229.3L497.2 235.9L513.5 242.4L529.7 248.9L546 255.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Actual days</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">30-day month</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="291.6" y="40" style="fill:var(--muted)">Yearly daily rate</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up $1,500 rent in a 31-day month, for every move-in day. Actual days is a straight line to $1,500. The 30-day month is capped at 30 days, so its line goes flat at $1,500 for the last two days. The yearly daily rate runs a little above one month for a full 31-day month.</figcaption></figure>
<!-- /fig:december -->

In December the largest gap between methods is $48.39, for a move-in on the 2nd. February is more dramatic, because the yearly and 30-day rules both go well away from the true month:

<!-- fig:february -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Three methods for $1500 a month. Move in on day 1 and the amounts are Actual days $1500.00, 30-day month $1400.00, Yearly daily rate $1380.82." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>February 2026 (28 days)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">February 2026 (28 days)</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="195.8" y2="195.8" style="stroke:var(--line)"/><text x="52" y="199.8" text-anchor="end" style="fill:var(--muted)">500</text><line x1="58" x2="546" y1="129.5" y2="129.5" style="stroke:var(--line)"/><text x="52" y="133.5" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--line)"/><text x="52" y="67.3" text-anchor="end" style="fill:var(--muted)">1.5e+3</text><line x1="130.3" x2="130.3" y1="262" y2="266" style="stroke:var(--muted)"/><text x="130.3" y="279" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="220.7" x2="220.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="220.7" y="279" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="311" x2="311" y1="262" y2="266" style="stroke:var(--muted)"/><text x="311" y="279" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="401.4" x2="401.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="401.4" y="279" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="491.8" x2="491.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="491.8" y="279" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Move-in day (pay from this day to the end of the month)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rent for the part month ($)</text><line x1="58" x2="546" y1="63.3" y2="63.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="58.3" text-anchor="end" style="fill:var(--muted)">one month = $1,500</text><path d="M58 63.3L76.1 70.3L94.1 77.4L112.2 84.5L130.3 91.6L148.4 98.7L166.4 105.8L184.5 112.9L202.6 120L220.7 127.1L238.7 134.2L256.8 141.3L274.9 148.4L293 155.5L311 162.6L329.1 169.7L347.2 176.8L365.3 183.9L383.3 191L401.4 198.1L419.5 205.2L437.6 212.3L455.6 219.4L473.7 226.5L491.8 233.6L509.9 240.7L527.9 247.8L546 254.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 76.5L76.1 83.1L94.1 89.8L112.2 96.4L130.3 103L148.4 109.6L166.4 116.3L184.5 122.9L202.6 129.5L220.7 136.1L238.7 142.8L256.8 149.4L274.9 156L293 162.6L311 169.3L329.1 175.9L347.2 182.5L365.3 189.1L383.3 195.8L401.4 202.4L419.5 209L437.6 215.6L455.6 222.3L473.7 228.9L491.8 235.5L509.9 242.1L527.9 248.8L546 255.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 79L76.1 85.6L94.1 92.1L112.2 98.6L130.3 105.2L148.4 111.7L166.4 118.2L184.5 124.8L202.6 131.3L220.7 137.8L238.7 144.4L256.8 150.9L274.9 157.5L293 164L311 170.5L329.1 177.1L347.2 183.6L365.3 190.1L383.3 196.7L401.4 203.2L419.5 209.7L437.6 216.3L455.6 222.8L473.7 229.3L491.8 235.9L509.9 242.4L527.9 248.9L546 255.5" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Actual days</text><line x1="163.2" x2="175.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="179.2" y="40" style="fill:var(--muted)">30-day month</text><line x1="275.6" x2="287.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="291.6" y="40" style="fill:var(--muted)">Yearly daily rate</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The same rent in a 28-day month. The yearly daily rate and the 30-day month now give less than a full month's rent for a whole February, while actual days still gives exactly $1,500.</figcaption></figure>
<!-- /fig:february -->

In February the largest gap is $119.18, on day 1, when the yearly rate and the 30-day rule give $1,380.82 and $1,400 for a whole month of rent. A landlord and a tenant who each assume a different rule would be arguing over more than $100.

## Where it is used

- **Move-in and move-out.** The most common case, where the lease start is mid-month.
- **Lease changes.** A rent increase or a change of roommate on the 10th needs a part-month charge.
- **Shared housing.** Roommates splitting rent when one person leaves early.
- **Commercial and storage rent.** Part-month charges follow the same three ideas, though contracts vary.

## Common mistakes

- **Assuming one method.** Ask which one the lease uses before paying.
- **Not counting both days.** Move in on the 18th and out on the 31st is 14 days, not 13. If your lease treats the last day as free, set the last day one earlier.
- **Using 30 days for everything.** In a 31-day month, a 30-day month method means a full month's use costs the usual rent but each day costs a little more.
- **Doing a two-month stay in one sum.** Split it by month.
- **Skipping the written amount.** Write the agreed number down so both sides keep it.

## Questions people ask

**Why would a lease use the 30-day rule?** It is simple and does not need a calendar. The price is that the daily rate is not quite fair in 28 and 31-day months.

**Does the tool say which is legal?** No. That depends on where you live. It shows the three results so you can see the spread.

**Does the yearly rate have a catch?** A leap year changes it slightly: 366 days instead of 365 lowers the daily rate a touch.
