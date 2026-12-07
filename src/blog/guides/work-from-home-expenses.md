---
title: "Who can claim home office costs? Working from home and tax in Canada, the UK and the US"
seoTitle: "Who can claim home office costs in Canada, UK and US?"
summary: "How the work-space share of home bills works, why Canadian employees need a T2200, why UK employee relief ended in April 2026, and US methods compared."
tools: [work-from-home-expenses, canada-income-tax, uk-income-tax, self-employment-tax-calculator]
updated: 2026-12-06
sources:
  - "Canada: Canada Revenue Agency, work-space-in-the-home expenses (Form T777, T2200 signed by the employer); the temporary flat-rate method ($2 a day, up to $500) covered 2020 to 2022 only. UK: gov.uk, Tax relief for employees working at home (6 pounds a week from 6 April 2020, or actual extra costs with proof); gov.uk policy paper \"Removal of tax relief on non-reimbursed homeworking expenses\" (published 26 November 2025, checked 2026-12-06): employees cannot claim this relief from 6 April 2026, so the UK part covers tax years up to 2025-26. USA: IRS Publication 587 and Topic 509 (simplified method of 5 dollars per sq ft up to 300 sq ft; regular method with Form 8829; employees cannot deduct). The Canadian and US official pages could not be reached on 2026-12-05, so those figures were not re-checked that day: check the official source. Which Canadian costs count (for example rent) and the commission rules are from memory of the CRA guide and not confirmed."
---

Working from home moves some costs onto your own bills: heating, lighting and power for a room all day. Each country decides whether, and how, you can take part of that back through tax, and the rules are very different. This article explains the idea they share, the work-space share of home costs, and then the rules in Canada, the UK and the US, including a UK change that ended employee claims in April 2026. It is general information, not tax advice: rules change, so check the official source before you file. To see how a claim changes your tax bill, use the [[canada-income-tax]] or [[uk-income-tax]] calculators, and if you are self-employed in the US, the [[self-employment-tax-calculator]] works out the tax on your profit.

## What it is

Most methods start from the **work-space share**: the part of the home used for work, measured by floor area.

share = work-space area ÷ whole home area

That share of eligible home costs is the claim. A deduction lowers taxable income, so the tax saved is roughly the claim times your top tax rate.

**Canada (employees).** Employees can claim work-space-in-the-home expenses with the detailed method, if the employer signs **Form T2200** and the space is either where they mainly work (more than half the time) or used only for work and regularly for meeting people. Eligible costs include electricity, heat, water, maintenance and, for tenants, rent; people paid by commission can also include a share of home insurance and property tax. Supplies used up for work are added in full. The temporary flat rate of $2 a day ended after the 2022 tax year.

**United Kingdom (employees).** Employees who had to work from home, not by choice, could claim tax relief of **£6 a week** without receipts, or their actual extra costs with proof. A government policy paper published on 26 November 2025 removed this relief for costs the employer does not repay, **from 6 April 2026**. So it applies only to tax years up to 2025-26. Employers can still repay homeworking costs tax-free.

**United States (self-employed).** Employees cannot deduct a home office. Self-employed people who use a space regularly and only for business can choose the **simplified method**, $5 per square foot for up to 300 sq ft (at most $1,500), or the **regular method**, the business share of actual home costs (rent or mortgage interest, utilities, insurance, repairs, depreciation) on Form 8829. Either way, the deduction cannot be more than the business income from the home.

## How to use it

1. Choose your country under **Where do you pay tax?**
2. Type the area of your work space and of the whole home, in the same unit.
3. Type your yearly costs; leave out anything you do not pay.
4. For Canada, set **Your tax rate on the last dollar (%)** and the T2200 and commission boxes. For the UK, set the weeks, proven extra costs and tax rate. For the US, add the **Business income limit** if you know it.
5. Read the estimate, the working and any warning, and press **Copy result**.

## A worked example

**Canada.** A tenant works in a 150 sq ft room of a 1,200 sq ft flat: a share of 12.5 %. Yearly costs are electricity $1,100, heat $900 and rent $18,000, so $20,000 in all. 12.5 % of $20,000 is $2,500; add $100 of supplies for a claim of **$2,600 CAD**. At a 20 % rate on the last dollar, that saves about **$520**. It needs a signed T2200.

**UK, tax year 2025-26.** An employee required to work at home for 40 weeks: 40 × £6 = £240. At the 40 % higher rate, the relief is **£96**. Proven extra costs of £150 would give only £60, so the flat rate is better. For 2026-27 onwards, the answer is £0.

**US.** A self-employed designer uses 250 sq ft of a 2,000 sq ft home: 12.5 %. The simplified method gives 250 × $5 = **$1,250**. The regular method gives 12.5 % of $16,000 of home costs = **$2,000**. If the business income from the home is only $1,800, the regular deduction is capped at **$1,800**, which is still the larger.

## Checked with the tools

Every figure above came from `canada()`, `uk()` and `us()` in `src/lib/everyday/work-from-home-expenses.ts`, the functions the page calls, run in Node. The chart runs `us()` for office sizes from 50 to 400 sq ft in a 2,000 sq ft home, with no income cap. The simplified method rises $5 a foot and then flattens at 300 sq ft; the regular method rises with the home's costs. With $16,000 of costs the regular method always wins; with $9,000 the simplified method wins until about 333 sq ft.

<!-- fig:methods -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Simplified rises 5 dollars per sq ft to 1,500 at 300 sq ft; regular is 8 dollars per sq ft with 16,000 of costs and 4.50 with 9,000." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>US home office deduction, 2,000 sq ft home</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">US home office deduction, 2,000 sq ft home</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.4" y2="201.4" style="stroke:var(--line)"/><text x="52" y="205.4" text-anchor="end" style="fill:var(--muted)">1e+3</text><line x1="58" x2="546" y1="140.9" y2="140.9" style="stroke:var(--line)"/><text x="52" y="144.9" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="80.3" y2="80.3" style="stroke:var(--line)"/><text x="52" y="84.3" text-anchor="end" style="fill:var(--muted)">3e+3</text><line x1="127.7" x2="127.7" y1="262" y2="266" style="stroke:var(--muted)"/><text x="127.7" y="279" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="267.1" x2="267.1" y1="262" y2="266" style="stroke:var(--muted)"/><text x="267.1" y="279" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="406.6" x2="406.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="406.6" y="279" text-anchor="middle" style="fill:var(--muted)">300</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Office area (sq ft)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Deduction (USD)</text><line x1="406.6" x2="406.6" y1="50" y2="262" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="402.6" y="62" text-anchor="end" style="fill:var(--muted)">300 sq ft cap</text><path d="M58 246.9L71.9 243.8L85.9 240.8L99.8 237.8L113.8 234.7L127.7 231.7L141.7 228.7L155.6 225.7L169.5 222.6L183.5 219.6L197.4 216.6L211.4 213.5L225.3 210.5L239.3 207.5L253.2 204.5L267.1 201.4L281.1 198.4L295 195.4L309 192.3L322.9 189.3L336.9 186.3L350.8 183.3L364.7 180.2L378.7 177.2L392.6 174.2L406.6 171.1L420.5 171.1L434.5 171.1L448.4 171.1L462.3 171.1L476.3 171.1L490.2 171.1L504.2 171.1L518.1 171.1L532.1 171.1L546 171.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 237.8L71.9 232.9L85.9 228.1L99.8 223.2L113.8 218.4L127.7 213.5L141.7 208.7L155.6 203.9L169.5 199L183.5 194.2L197.4 189.3L211.4 184.5L225.3 179.6L239.3 174.8L253.2 169.9L267.1 165.1L281.1 160.2L295 155.4L309 150.5L322.9 145.7L336.9 140.9L350.8 136L364.7 131.2L378.7 126.3L392.6 121.5L406.6 116.6L420.5 111.8L434.5 106.9L448.4 102.1L462.3 97.2L476.3 92.4L490.2 87.6L504.2 82.7L518.1 77.9L532.1 73L546 68.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 248.4L71.9 245.6L85.9 242.9L99.8 240.2L113.8 237.5L127.7 234.7L141.7 232L155.6 229.3L169.5 226.6L183.5 223.8L197.4 221.1L211.4 218.4L225.3 215.7L239.3 212.9L253.2 210.2L267.1 207.5L281.1 204.8L295 202L309 199.3L322.9 196.6L336.9 193.9L350.8 191.1L364.7 188.4L378.7 185.7L392.6 183L406.6 180.2L420.5 177.5L434.5 174.8L448.4 172.1L462.3 169.3L476.3 166.6L490.2 163.9L504.2 161.1L518.1 158.4L532.1 155.7L546 153" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Simplified</text><line x1="156" x2="168" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="172" y="40" style="fill:var(--muted)">Regular, $16,000 costs</text><line x1="340.4" x2="352.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/><text x="356.4" y="40" style="fill:var(--muted)">Regular, $9,000 costs</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>us() from the tool for offices of 50 to 400 sq ft, before any business income cap. An estimate for comparing methods; check the official source.</figcaption></figure>
<!-- /fig:methods -->

While checking, we found the UK part still offered relief for the current tax year. It now says plainly that employee relief ended on 6 April 2026 and covers only tax years up to 2025-26.

## Where it is used

- **Tax season.** Gathering a year of bills and the room sizes before filing.
- **Choosing a method.** Comparing the simplified and regular US methods before deciding which records to keep.

## Common mistakes

- **Claiming a space used for living too.** A desk in the living room is rarely "only for work".
- **Counting the claim as the saving.** A $2,600 deduction saves $2,600 times your tax rate.
- **Using mortgage principal.** In the US regular method, interest counts, not the repayments of the loan itself.
- **Missing the paperwork.** Without a T2200 in Canada, or proof of extra costs in the UK, the claim falls.

## Questions people ask

**Can I claim for a past UK tax year?** Claims for earlier years can often be made within four years, but check gov.uk for the current rules.

**What if I rent?** In Canada, tenants can include a share of rent; in the US regular method, rent counts too.
