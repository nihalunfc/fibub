---
title: "How Power BI measures work: filter context, time shifts and blanks"
seoTitle: "How DAX measures work: filter context explained"
summary: "Why one DAX measure gives a new answer in every bar, how SAMEPERIODLASTYEAR and DATESINPERIOD move dates, and why DIVIDE returns blank, not an error."
tools: [dax-measure-builder, excel-formula-helper, sql-playground, csv-profiler]
updated: 2026-12-06
sources:
  - "Microsoft DAX function reference (learn.microsoft.com/dax): CALCULATE, SAMEPERIODLASTYEAR, DATESINPERIOD, RANKX, DIVIDE, ALL, ALLSELECTED and FILTER. Patterns are the standard ones from Microsoft's documentation."
  - "Each generated pattern is checked in fibub's tests by running it on a small model in the DAX engine used by fibub's Power BI course."
---

A Power BI measure looks like a spreadsheet formula, but you write it once and it gives a new answer for every bar, row and card in the report. This article explains why, so year over year, running totals and moving averages stop feeling like magic. It is for analysts, students and anyone whose pasted DAX shows blanks. If you think in cell formulas, compare with the [[excel-formula-helper]]; to see the same sums written as queries, open the [[sql-playground]]; and to check your raw file before it reaches Power BI, run it through the [[csv-profiler]].

## What it is

**A measure is a recipe, not a stored number.** `Cups = SUM(Sales[Qty])` is worked out each time it is shown, using only the rows that survive the filters around it.

**Those filters are the filter context.** In a chart by month, the March bar filters the date table to March, so the measure adds up March rows only. Slicers, page filters and table rows add to the filter context the same way.

**CALCULATE changes the filter context**, then works the measure out again. Almost every useful pattern is CALCULATE plus a filter change:

- **SAMEPERIODLASTYEAR(dates)** shifts the dates back one year: March 2025 becomes March 2024.
- **DATESINPERIOD(dates, last date, -n, MONTH)** swaps them for the n months ending at the last date shown: the moving average window.
- **ALL(column)** removes the filter on a column, giving the grand total. **ALLSELECTED(column)** keeps what slicers chose.

**DIVIDE(top, bottom)** returns blank when the bottom is zero or blank, so the first year of data shows blank instead of an error.

**RANKX(list, measure)** works the measure out for every item and says where the current one stands.

## How to use it

1. Pick the measure you want from the buttons at the top: total, same period last year, year over year %, running total, % of total, moving average or rank.
2. Type the **Base measure name** and, for a total, the **Fact table**, **Column** and **How to combine it** (sum, average, count or distinct count).
3. For time measures, type the **Date table** and **Date column**; for share and rank, the **Category table** and **Category column**.
4. Set the extra choices that appear: **Window length** and **Window unit**, **Rank order**, or **Share of** the grand total or the visible total.
5. Give the new measure a name, and tick the box if you also want the base measure written out above it.
6. Read **Each part explained**, then press **Copy DAX** and paste it into New measure in Power BI Desktop.

## A worked example

A small café logs cups sold each month for 2024 and 2025, split into Drinks and Food. The base measure is `Cups = SUM(Sales[Qty])`, and the date table is called `Date`.

- **January 2025 against January 2024.** Cups were 490 in January 2025 and 450 a year earlier. Year over year = (490 − 450) / 450 = 40 / 450 = **0.0889, shown as 8.9%** once the measure is formatted as a percentage. For any month in 2024 the measure is blank, because there is no 2023 data.
- **Running total.** **6,590 cups** by the end of 2024 and **13,900** by the end of 2025.
- **Three-month moving average.** For June 2025 the window is April, May and June: (570 + 630 + 690) / 3 = 1,890 / 3 = **630 cups a month**. For January 2024 the window holds only January (450 cups), but the pattern still divides by 3, giving **150 cups**.
- **Share of total.** Over both years Drinks sold 9,380 cups out of 13,900, so 9,380 / 13,900 = **67.5%**; Food is **32.5%**. With RANKX and biggest first, Drinks is rank 1.

## Checked with the tools

A script (`scripts/blog-figures/dax-measure-builder-guide.mjs`) calls `buildDax()` from `src/lib/web/daxbuild.ts` to write each measure, then runs that DAX on the café model in the DAX engine from fibub's Power BI course (`src/lib/dax/engine.ts`), grouped by date or by category. It gave every number above: 0.0889, 6,590 and 13,900, 630 and 150, and 0.6748 for Drinks. The rank check drops the empty argument and DENSE, which the course engine does not parse.

<!-- fig:moving -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="The moving average follows the monthly cups smoothly from March 2024, but starts at 150 and 290 because the first windows hold one and two months of data divided by three." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Monthly cups and the 3-month moving average measure</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Monthly cups and the 3-month moving average measure</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="201.5" y2="201.5" style="stroke:var(--line)"/><text x="52" y="205.5" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="151" y2="151" style="stroke:var(--line)"/><text x="52" y="155" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="546" y1="100.5" y2="100.5" style="stroke:var(--line)"/><text x="52" y="104.5" text-anchor="end" style="fill:var(--muted)">600</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">800</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="164.1" x2="164.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="164.1" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="291.4" x2="291.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="291.4" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="312.6" x2="312.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="312.6" y="269" text-anchor="middle" style="fill:var(--muted)">13</text><line x1="418.7" x2="418.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="418.7" y="269" text-anchor="middle" style="fill:var(--muted)">18</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">24</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Month (Jan 2024 = 1)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Cups sold</text><path d="M58 138.4L79.2 146L100.4 130.8L121.7 123.2L142.9 110.6L164.1 95.4L185.3 82.8L206.5 87.9L227.7 103L249 115.6L270.2 125.8L291.4 100.5L312.6 128.3L333.8 133.3L355 120.7L376.3 108.1L397.5 92.9L418.7 77.8L439.9 60.1L461.1 67.7L482.3 87.9L503.6 103L524.8 115.6L546 82.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 214.1L79.2 178.8L100.4 138.4L121.7 133.3L142.9 121.5L164.1 109.8L185.3 96.2L206.5 88.6L227.7 91.2L249 102.3L270.2 114.9L291.4 113.9L312.6 118.2L333.8 120.7L355 127.5L376.3 120.7L397.5 107.3L418.7 92.9L439.9 77L461.1 68.4L482.3 72L503.6 86.1L524.8 102.3L546 100.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Cups (base measure)</text><line x1="220.8" x2="232.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="236.8" y="40" style="fill:var(--muted)">3-month moving average</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The café example: the base measure and the 3-month moving average written by the builder, both worked out by fibub's DAX engine. Made-up data.</figcaption></figure>
<!-- /fig:moving -->

The chart shows why the first two months of a moving average look low: the window reaches back before the data begins, so the sum covers one or two months but is still divided by three.

## Where it is used

- **Sales reports.** Year over year and same period last year are the first numbers managers ask for.
- **Finance.** Running totals give year-to-date spend; share of total splits costs by department.
- **Operations.** A 7-day moving average smooths noisy daily counts such as support tickets.

## Common mistakes

- **Using the date column from the sales table.** Time functions need a proper calendar table with every day, marked as a date table and related to the sales table. Point SAMEPERIODLASTYEAR at that table's date column.
- **Showing the moving average from the very first month.** Either start the chart a few months in, or use a version that divides by the number of months that actually have data.
- **Using / instead of DIVIDE.** A zero or blank bottom then gives infinity or an error in the first year.
- **Picking ALL when you meant ALLSELECTED.** With a slicer on, ALL compares each item to the grand total, so the shares in the visual no longer add to 100%.

## Questions people ask

**Why does my measure show the same number in every row?** The visual's rows come from a table that is not related to the table the measure adds up, so the filter never reaches it. Check the relationships in Model view.

**Measure or calculated column?** A column is worked out once per row when data loads and ignores slicers. For totals that change with filters, use a measure.

