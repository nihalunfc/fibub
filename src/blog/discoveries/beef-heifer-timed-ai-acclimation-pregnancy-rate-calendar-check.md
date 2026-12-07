---
title: "Acclimating beef heifers before timed AI raised pregnancy rate from 45.2 to 54.5 %: the numbers and the calendar rechecked"
summary: "A 2026 trial of 622 beef heifers reports 54.5 % pregnant after acclimation against 45.2 % without. We recompute its test, its interval and the dates a timed-AI programme sets."
tools: [breeding-calendar, crosstab-chi-square, mark-recapture]
updated: 2026-11-30
sources:
  - "Flax, S., Ellinghuysen, D. M., Schwartz, A. G., Lemmon, J., Silva, J. V. C., Hurtado, S. P., Machado, A. F., Gomez-Leon, V. E., Jaeger, J. R., Oosthuizen, N., Olson, K. C., Silva, F. A. C. C., Johnson, S. K. and Dias, N. W. (2026), Acclimation During the 7-Day CO-Synch + CIDR Protocol Improves Temperament and Pregnancy Rate to Timed Artificial Insemination in Bos taurus Beef Heifers, Animals 16(13): 1953, doi:10.3390/ani16131953 (published 24 June 2026). Licence CC BY 4.0 (Crossref record, checked 2026-11-30; the MDPI page's rights metadata lists CC BY 3.0). No retraction or correction in the Crossref record (no update-to field)."
  - "Values used from the paper's text (facts only): 7-day CO-Synch + CIDR protocol (CIDR inserted on day 0, removed with prostaglandin on day 7, timed AI 54 ± 2 h after removal, called day 10); 307 acclimated and 315 control heifers enrolled, 605 analysed; pregnancy rate to timed AI 54.5 % against 45.2 % (p = 0.018); 54.7 % in 2023 against 42.8 % in 2024; bulls turned out 7 to 15 days after timed AI; pregnancy diagnosis 40 to 91 days after timed AI."
  - "Gestation of a cow (about 283 days), return to heat (21 days) and the pregnancy check (35 days) are the Breeding calendar's rounded typical figures; breeds and individuals vary."
paper:
  title: "Acclimation During the 7-Day CO-Synch + CIDR Protocol Improves Temperament and Pregnancy Rate to Timed Artificial Insemination in Bos taurus Beef Heifers"
  authors: "Flax S, Ellinghuysen DM, Schwartz AG, Lemmon J, Silva JVC, Hurtado SP, Machado AF, Gomez-Leon VE, Jaeger JR, Oosthuizen N et al."
  journal: "Animals"
  year: 2026
  doi: "10.3390/ani16131953"
  url: "https://www.mdpi.com/2076-2615/16/13/1953"
  licence: "CC BY 4.0"
  reviewed: true
---

Timed artificial insemination (AI) lets a beef herd breed a whole group of heifers on a set day without watching each one for heat. It works only if enough heifers conceive, and heifers that are handled roughly during the programme conceive less. A 2026 paper in *Animals* tested whether getting heifers used to the handling facilities during the programme (acclimation) would help, and reports 54.5 % pregnant after acclimation against 45.2 % without. Here we recompute the difference, put an interval on it, and lay out the dates such a programme creates with the [[breeding-calendar]]. A [[crosstab-chi-square]] gives the same test, and the [[mark-recapture]] tool shows another way a count of animals turns into an estimate.

## The paper in brief

The authors ran the trial over two breeding seasons with 622 Bos taurus beef heifers (307 acclimated and 315 control; 605 had complete records). All heifers got the 7-day CO-Synch + CIDR protocol: a progesterone-releasing insert (CIDR) goes in on day 0, comes out on day 7 with a prostaglandin injection, and the heifers are inseminated 54 ± 2 hours later, with a second hormone shot (GnRH) at insemination. Acclimation heifers were handled calmly through the system during the week; controls were not. Pregnancy was diagnosed by ultrasound 40 to 91 days after AI, and bulls were turned out 7 to 15 days after AI to cover heifers that did not conceive.

They report that the acclimated group had a higher temperament score (calmer) and a pregnancy rate to timed AI of **54.5 %** against **45.2 %** (p = 0.018), with a year effect (54.7 % in 2023 against 42.8 % in 2024, p = 0.04). Heat-detection patch scores did not differ. The paper does not print the number of pregnant heifers per group, and the percentages are model-adjusted (least-squares) means.

## Checked with the tools

**Step 1: can we reproduce the p-value?** Without the counts we turn each percentage into whole animals: 54.5 % of 307 is about 167 and 45.2 % of 315 is about 142 (**our assumption**, since the paper's rates are adjusted means). A chi-square test on that 2 × 2 table gives χ² = 5.40 and **p = 0.020** (0.025 with Yates' correction), close to the paper's 0.018. The adjusted model and our crude count differ a little, but both land on the same side of 0.05.

**Step 2: how big and how certain is the gain?** The difference is **9.3 percentage points**, with a 95 % interval of **1.5 to 17.1 points**. The risk ratio is 1.21 and the odds ratio 1.45 (95 % interval 1.06 to 1.99). The two groups' own intervals, 48.8 to 59.9 % and 39.7 to 50.6 %, overlap slightly, which is common when a difference is significant but not large. The interval is wide: the true benefit might be anything from barely worthwhile to very large. About **11 heifers** need to go through acclimation for one extra pregnancy at timed AI (1 ÷ 0.093).

<!-- fig:rates -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 260" role="img" aria-label="Pregnancy rates of 45.2 per cent for control heifers and 54.5 per cent for acclimated heifers, each with a 95 per cent Wilson interval. The intervals overlap a little, but the difference of 9.3 points is significant on a two-group test." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Pregnancy rate to timed AI, with 95 % intervals</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Pregnancy rate to timed AI, with 95 % intervals</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="168.5" y2="168.5" style="stroke:var(--line)"/><text x="52" y="172.5" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="123" y2="123" style="stroke:var(--line)"/><text x="52" y="127" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="77.5" y2="77.5" style="stroke:var(--line)"/><text x="52" y="81.5" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">70</text><line x1="180" x2="180" y1="214" y2="218" style="stroke:var(--muted)"/><text x="180" y="231" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="424" x2="424" y1="214" y2="218" style="stroke:var(--muted)"/><text x="424" y="231" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="214" y2="214" style="stroke:var(--muted)"/><text x="302" y="252" text-anchor="middle" style="fill:var(--ink)">Group (0 control, 1 acclimated)</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Pregnant (%)</text><circle cx="180" cy="144.8" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="424" cy="102.5" r="5" style="fill:var(--c-blog);opacity:1"/><line x1="180" x2="180" y1="169.7" y2="120" style="stroke:var(--c-blog)"/><line x1="424" x2="424" y1="127.7" y2="77.3" style="stroke:var(--c-blog)"/><text class="fibub-mark" x="546" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Pregnancy rates from the paper with 95 % Wilson intervals worked out by the tool from counts we reconstructed (our assumption).</figcaption></figure>
<!-- /fig:rates -->

**Step 3: the year effect is as big as the treatment.** The paper's 2023 and 2024 rates differ by 11.9 points (54.7 against 42.8), more than the 9.3-point treatment effect. That is a reason to read the acclimation effect as one result from two seasons on the same herd, not a fixed number to expect.

**Step 4: the calendar the programme creates.** Suppose, as an example (**our assumption**), the CIDRs go in on Monday 4 May 2026. They come out on 11 May and the heifers are inseminated 54 hours later. The paper counts that as day 10, which is 14 May; strictly it is 9 days and 6 hours after insertion, so the AI falls on the morning of the tenth day when day 0 is counted as the first day. The Breeding calendar's cow figures then give:

| Event | Date | Rule |
|---|---|---|
| CIDR in | 4 May 2026 | day 0 |
| CIDR out and prostaglandin | 11 May 2026 | day 7 |
| Timed AI | 14 May 2026 | day 10 |
| Bulls turned out | 21 to 29 May 2026 | 7 to 15 days after AI |
| Next heat if not pregnant | 4 June 2026 | 21 days after AI |
| Pregnancy check (tool default) | 18 June 2026 | 35 days after AI |
| Pregnancy diagnosis window in the paper | 23 June to 13 August 2026 | 40 to 91 days after AI |
| Expected calving | 21 February 2027 (window 11 February to 3 March) | 283 days, ± 10 |

Because AI-bred calves are due on one date and bull-bred calves later, the calving season splits into two groups. At a diagnosis 91 days after AI, a heifer that conceived to timed AI is 91 days pregnant, while one bred by a bull turned out on day 7 to 15 is 76 to 84 days pregnant, so ultrasound of foetal age can tell the two apart. The paper's own figure of 75 days or less for bull-bred heifers matches the day-15 turn-out.

<!-- fig:timeline -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 220" role="img" aria-label="Days of the timed-AI programme from CIDR insertion on day 0, CIDR removal on day 7 and timed insemination on day 10, then bull turn-out between days 17 and 25, the next heat 21 days after insemination, and pregnancy diagnosis from day 50 to day 101." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Timed-AI programme and what follows (days from CIDR in)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Timed-AI programme and what follows (days from CIDR in)</text><rect x="151.4" y="32" width="33.9" height="142" style="fill:var(--accent-soft)"/><text x="168.3" y="46" text-anchor="middle" style="fill:var(--muted)">bulls in</text><line x1="79.2" x2="79.2" y1="174" y2="178" style="stroke:var(--muted)"/><text x="79.2" y="191" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="164.1" x2="164.1" y1="174" y2="178" style="stroke:var(--muted)"/><text x="164.1" y="191" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="249" x2="249" y1="174" y2="178" style="stroke:var(--muted)"/><text x="249" y="191" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="333.8" x2="333.8" y1="174" y2="178" style="stroke:var(--muted)"/><text x="333.8" y="191" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="418.7" x2="418.7" y1="174" y2="178" style="stroke:var(--muted)"/><text x="418.7" y="191" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="503.6" x2="503.6" y1="174" y2="178" style="stroke:var(--muted)"/><text x="503.6" y="191" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="174" y2="174" style="stroke:var(--muted)"/><text x="302" y="212" text-anchor="middle" style="fill:var(--ink)">Days after the CIDR goes in (day 0)</text><text transform="translate(14 103) rotate(-90)" text-anchor="middle" style="fill:var(--ink)"></text><line x1="79.2" x2="79.2" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="83.2" y="44" text-anchor="start" style="fill:var(--muted)">0</text><line x1="108.9" x2="108.9" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="112.9" y="58" text-anchor="start" style="fill:var(--muted)">7</text><line x1="121.7" x2="121.7" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="125.7" y="44" text-anchor="start" style="fill:var(--muted)">10</text><line x1="151.4" x2="151.4" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="155.4" y="58" text-anchor="start" style="fill:var(--muted)">17</text><line x1="185.3" x2="185.3" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="189.3" y="44" text-anchor="start" style="fill:var(--muted)">25</text><line x1="210.8" x2="210.8" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="214.8" y="58" text-anchor="start" style="fill:var(--muted)">31</text><line x1="291.4" x2="291.4" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="295.4" y="44" text-anchor="start" style="fill:var(--muted)">50</text><line x1="507.8" x2="507.8" y1="32" y2="174" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="511.8" y="58" text-anchor="start" style="fill:var(--muted)">101</text><circle cx="79.2" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="108.9" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="121.7" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="151.4" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="185.3" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="210.8" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="291.4" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="507.8" cy="103" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="212" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The programme's days, counted from CIDR insertion, The marked days are 0 CIDR in, 7 CIDR out, 10 timed AI, 17 and 25 the earliest and latest bull turn-out, 31 the next heat if she did not conceive, and 50 and 101 the first and last pregnancy diagnosis.</figcaption></figure>
<!-- /fig:timeline -->

## How we made the graphs

The script `scripts/blog-figures/beef-heifer-timed-ai-acclimation-pregnancy-rate-calendar-check.mjs` calls `plan`, `dayOf`, `iso` and the cow row of `SPECIES` from `src/lib/sci/breeding.ts` (the [[breeding-calendar]]) and `wilson`, `table2x2` and `chi2x2` from `src/lib/sci/epistat.ts` (the same maths as the [[crosstab-chi-square]]). Group sizes, percentages, protocol days, the bull turn-out and diagnosis windows come from the paper's text. The whole-animal counts (167 and 142) and the example start date are **our assumptions**.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/breeding-calendar.mjs` on every change; it checks date arithmetic, the due window and the calendar file against fixed dates (for example a cow mated on 12 January 2026 has its pregnancy check on 16 February and is due on 22 October). New with this article: a cow inseminated on 14 May 2026 must show heats on 4 and 25 June, a check on 18 June and a due date of 21 February 2027 with a window from 11 February to 3 March. The 2 × 2 maths is pinned in the epidemiology checks.

## Check it yourself

On the [[breeding-calendar]]:

1. Under *Species*, choose **Cow** (gestation 283 days, due window ± 10, heat cycle 21, pregnancy check 35).
2. Under *One mating*, set *Mating date* to **2026-05-14**, the timed-AI date.
3. Under *Calendar* read: heats on **2026-06-04** and **2026-06-25**, pregnancy check **2026-06-18**, due **2027-02-21**, window **2027-02-11 to 2027-03-03**.
4. Set *Pregnancy check (days after mating)* to **60** to move the check to **2026-07-13**, an ultrasound day inside the paper's 40 to 91 day range.

On the [[crosstab-chi-square]]: enter a 2 × 2 table of **167 / 140** (acclimated pregnant / not) and **142 / 173** (control) and read the Pearson χ² ≈ **5.40**, p ≈ **0.020** (Yates-corrected p ≈ **0.025**).

## What researchers can use it for

- **Turn a protocol into dates** for a whole group of animals and export them to a calendar: [[breeding-calendar]].
- **Check a reported p-value** from group sizes and percentages, and see how much a model adjustment can move it: [[crosstab-chi-square]].
- **Put an interval on a headline gain** and compute how many animals must be treated for one extra pregnancy.
- **Plan calving labour**: AI-bred and bull-bred calves arrive in two waves, so staffing can follow the two due windows.
- **Teach reading of trial tables**: compare what a paper adjusted with what a plain count gives.

## The fine print

- We could not reproduce the paper's own model; the counts are reconstructed from adjusted percentages, so the p-value we get is a check, not a replacement.
- The calendar uses rounded cow figures (283-day gestation, 21-day heat cycle). Breeds and individuals vary, and the paper does not report the calving dates of this herd.
- The paper reports pregnancy to timed AI only. Final season-long pregnancy rates, which matter most to ranchers, were not collected.
- General information about reading a study; not veterinary advice. Talk to a vet about breeding programmes.
