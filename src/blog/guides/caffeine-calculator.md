---
title: "How long caffeine stays in your body: half-life, bedtime and the 400 mg guide"
seoTitle: "How long caffeine stays in your body: half-life explained"
summary: "What caffeine half-life means, why an afternoon drink is still with you at bedtime, where the 400 mg guide comes from, and what changes how fast you clear it."
tools: [caffeine-calculator, sleep-calculator, water-intake, health-log]
updated: 2026-12-06
sources:
  - "Daily guide of 400 mg for healthy adults: US FDA, Spilling the Beans: How Much Caffeine Is Too Much? (fda.gov, checked 2026-12-05); EFSA Scientific Opinion on the safety of caffeine, EFSA Journal 2015;13(5):4102 (efsa.europa.eu, checked 2026-12-05): 400 mg a day, single doses up to 200 mg, and 200 mg a day for pregnant women, and 3 mg per kg of body weight a day for children and teenagers."
  - "Typical caffeine per serving (brewed coffee about 95 mg per 240 mL, espresso shot about 63 mg, black tea about 47 mg, green tea about 28 mg, cola about 34 mg per 330 mL): USDA FoodData Central and the FDA page above. Energy drink about 80 mg per 250 mL follows the EU label limit of 32 mg per 100 mL. Real drinks vary a lot, so every number is editable."
  - "Half-life: caffeine leaves the blood roughly in half every 5 hours in healthy adults (range about 3 to 7 hours; longer in pregnancy and with some medicines), after Institute of Medicine, Caffeine for the Sustainment of Mental Task Performance (2001) and the EFSA opinion. The tool uses simple first-order decay, with each drink taken in at once. Estimates, not medical advice. Check the official source."
---

Caffeine wears off much more slowly than the buzz suggests. The lift fades in an hour or two, but the caffeine itself lingers, and a mid-afternoon energy drink can still be in your blood at midnight. This article explains how the body clears caffeine, what the official daily guides say, and why the same drinks leave some people wide awake and others not. The numbers are estimates for healthy adults, not medical advice; if you are pregnant, on medicine or have a heart or liver condition, ask a doctor or pharmacist and check the official source. To plan when to go to bed, use the [[sleep-calculator]]; to keep your fluids up without more coffee, try [[water-intake]]; and to note how you slept against what you drank, keep a [[health-log]].

## What it is

Your liver breaks caffeine down at a rate roughly in proportion to how much is left. That pattern, called **first-order decay**, means the amount halves over a fixed time, the **half-life**, whatever the starting dose:

amount left = dose × 0.5^(hours since the drink ÷ half-life)

For most healthy adults the half-life is about **5 hours**, with a usual range of **3 to 7 hours**. After one half-life half is left, after two a quarter, after three an eighth. Several drinks simply add up: each decays on its own clock.

Half-life varies more than most people think:

- **Smoking** speeds clearance, so smokers often have shorter half-lives.
- **Pregnancy**, especially late on, slows it a lot, and so do some **hormonal contraceptives**.
- **Some medicines** (certain antidepressants and antibiotics among them) slow it sharply.
- **Liver conditions** slow it.
- **Genes** matter too: people differ in how active their caffeine-clearing enzyme is.

The **400 mg a day** guide from the US FDA and the European Food Safety Authority (EFSA) is for healthy adults, with no more than **200 mg** in one go. EFSA gives **200 mg a day** in pregnancy and about **3 mg per kg** of body weight a day for children and teenagers.

## How to use it

1. Check the two starting drinks or press **Add a drink**. Pick a type from the list, or type your own mg (a can's label usually gives it).
2. Set the **time** of each drink; the tool counts it as taken all at once.
3. Set your **Bedtime** and the **Half-life** (5 hours unless you know yours is different).
4. Tick **Pregnant or advised to limit** to compare with 200 mg instead of 400 mg.
5. Read the bedtime level, the daily total and the curve. **Copy result** and **Download CSV** save them.

## A worked example

A student has an **espresso (63 mg) at 07:30**, an **energy drink (80 mg) at 15:00** and a **cola (34 mg) at 19:00**, and goes to bed at **23:30**. Half-life 5 hours.

- Espresso, 16 hours earlier: 63 × 0.5^(16 ÷ 5) = **6.9 mg**.
- Energy drink, 8.5 hours earlier: 80 × 0.5^(8.5 ÷ 5) = **24.6 mg**.
- Cola, 4.5 hours earlier: 34 × 0.5^(4.5 ÷ 5) = **18.2 mg**.
- Left at bedtime: about **50 mg**, close to a whole cola still in the body.
- Daily total: 63 + 80 + 34 = **177 mg**, 44% of the 400 mg guide.

The total is well inside the guide, yet the bedtime level is not small. Most of it comes from the two afternoon and evening drinks, not the morning espresso. With a 3-hour half-life the bedtime level is about **25 mg**; with 7 hours it is about **69 mg**.

## Checked with the tools

The calculator's maths is inside its page (`src/tools/caffeine-calculator/Tool.astro`), so `scripts/blog-figures/caffeine-calculator-guide.mjs` copies its `at()` function line for line and runs the student's day at half-lives of 3, 5 and 7 hours. The bedtime figures above come from that run, and the chart shows the whole day.

While checking we found that with a bedtime after midnight, a drink at, say, 00:30 was counted as if taken at 00:30 the morning before, almost a full day earlier. Drinks between midnight and 04:00 now belong to that same night when bedtime is after midnight, and a test checks it.

<!-- fig:curve -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At 23:30 about 50 mg is left with a 5-hour half-life, 25 mg with 3 hours and 69 mg with 7 hours." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Espresso 07:30, energy drink 15:00, cola 19:00</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Espresso 07:30, energy drink 15:00, cola 19:00</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="202" y2="202" style="stroke:var(--line)"/><text x="52" y="206" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="162" y2="162" style="stroke:var(--line)"/><text x="52" y="166" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="122" y2="122" style="stroke:var(--line)"/><text x="52" y="126" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="82" y2="82" style="stroke:var(--line)"/><text x="52" y="86" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">06:00</text><line x1="139.3" x2="139.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="139.3" y="259" text-anchor="middle" style="fill:var(--muted)">10:00</text><line x1="220.7" x2="220.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="220.7" y="259" text-anchor="middle" style="fill:var(--muted)">14:00</text><line x1="302" x2="302" y1="242" y2="246" style="stroke:var(--muted)"/><text x="302" y="259" text-anchor="middle" style="fill:var(--muted)">18:00</text><line x1="383.3" x2="383.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="383.3" y="259" text-anchor="middle" style="fill:var(--muted)">22:00</text><line x1="464.7" x2="464.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="464.7" y="259" text-anchor="middle" style="fill:var(--muted)">02:00</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">06:00</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Time of day</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Caffeine in the body (mg)</text><line x1="413.8" x2="413.8" y1="50" y2="242" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="409.8" y="62" text-anchor="end" style="fill:var(--muted)">bed 23:30</text><path d="M58 242L62.1 242L66.1 242L70.2 242L74.3 242L78.3 242L82.4 242L86.5 242L90.5 143.4L94.6 147.9L98.7 152.2L102.7 156.2L106.8 160.1L110.9 163.8L114.9 167.3L119 170.8L123.1 174L127.1 177L131.2 179.9L135.3 182.8L139.3 185.4L143.4 187.9L147.5 190.5L151.5 192.7L155.6 195L159.7 197L163.7 199.1L167.8 201L171.9 203L175.9 204.7L180 206.3L184.1 207.9L188.1 209.5L192.2 211L196.3 212.4L200.3 213.7L204.4 215L208.5 216.2L212.5 217.4L216.6 218.5L220.7 219.6L224.7 220.6L228.8 221.5L232.9 222.5L236.9 223.3L241 96.2L245.1 102.8L249.1 109L253.2 115.1L257.3 120.7L261.3 126.3L265.4 131.4L269.5 136.6L273.5 141.2L277.6 145.8L281.7 150.2L285.7 154.3L289.8 158.3L293.9 162L297.9 165.7L302 169L306.1 172.4L310.1 175.6L314.2 178.5L318.3 181.4L322.3 129.7L326.4 134.8L330.5 139.6L334.5 144.2L338.6 148.7L342.7 152.9L346.7 156.9L350.8 160.7L354.9 164.4L358.9 167.9L363 171.3L367.1 174.5L371.1 177.5L375.2 180.4L379.3 183.3L383.3 185.8L387.4 188.4L391.5 190.8L395.5 193.2L399.6 195.3L403.7 197.5L407.7 199.4L411.8 201.4L415.9 203.3L419.9 205L424 206.6L428.1 208.2L432.1 209.7L436.2 211.3L440.3 212.6L444.3 214L448.4 215.3L452.5 216.4L456.5 217.5L460.6 218.6L464.7 219.8L468.7 220.7L472.8 221.7L476.9 222.6L480.9 223.4L485 224.2L489.1 225L493.1 225.8L497.2 226.6L501.3 227.3L505.3 227.9L509.4 228.6L513.5 229.2L517.5 229.8L521.6 230.3L525.7 230.8L529.7 231.4L533.8 231.9L537.9 232.2L541.9 232.7L546 233.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:6 4"/><path d="M58 242L62.1 242L66.1 242L70.2 242L74.3 242L78.3 242L82.4 242L86.5 242L90.5 142.6L94.6 145.4L98.7 147.9L102.7 150.5L106.8 153L110.9 155.4L114.9 157.8L119 160.1L123.1 162.3L127.1 164.6L131.2 166.6L135.3 168.7L139.3 170.8L143.4 172.7L147.5 174.6L151.5 176.4L155.6 178.2L159.7 179.9L163.7 181.7L167.8 183.3L171.9 184.9L175.9 186.5L180 187.9L184.1 189.5L188.1 191L192.2 192.2L196.3 193.7L200.3 195L204.4 196.2L208.5 197.5L212.5 198.8L216.6 199.9L220.7 201L224.7 202.2L228.8 203.3L232.9 204.4L236.9 205.4L241 78.3L245.1 82.8L249.1 87.1L253.2 91.4L257.3 95.6L261.3 99.6L265.4 103.4L269.5 107.3L273.5 111L277.6 114.5L281.7 118L285.7 121.4L289.8 124.7L293.9 127.9L297.9 131L302 134L306.1 137L310.1 139.9L314.2 142.6L318.3 145.4L322.3 93.7L326.4 97.7L330.5 101.7L334.5 105.5L338.6 109.2L342.7 112.9L346.7 116.4L350.8 119.8L354.9 123.1L358.9 126.3L363 129.5L367.1 132.6L371.1 135.6L375.2 138.5L379.3 141.4L383.3 144.1L387.4 146.8L391.5 149.4L395.5 151.9L399.6 154.3L403.7 156.7L407.7 159.1L411.8 161.4L415.9 163.6L419.9 165.7L424 167.8L428.1 169.8L432.1 171.8L436.2 173.7L440.3 175.6L444.3 177.4L448.4 179.1L452.5 180.9L456.5 182.6L460.6 184.2L464.7 185.8L468.7 187.3L472.8 188.9L476.9 190.3L480.9 191.6L485 193L489.1 194.3L493.1 195.8L497.2 196.9L501.3 198.2L505.3 199.4L509.4 200.6L513.5 201.7L517.5 202.8L521.6 203.9L525.7 204.9L529.7 205.8L533.8 207L537.9 207.9L541.9 208.7L546 209.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 242L62.1 242L66.1 242L70.2 242L74.3 242L78.3 242L82.4 242L86.5 242L90.5 142.2L94.6 144.1L98.7 146L102.7 147.9L106.8 149.8L110.9 151.6L114.9 153.4L119 155.1L123.1 156.9L127.1 158.5L131.2 160.1L135.3 161.7L139.3 163.3L143.4 164.9L147.5 166.3L151.5 167.9L155.6 169.4L159.7 170.8L163.7 172.1L167.8 173.5L171.9 174.8L175.9 176.1L180 177.5L184.1 178.6L188.1 179.9L192.2 181.2L196.3 182.3L200.3 183.6L204.4 184.7L208.5 185.8L212.5 187L216.6 187.9L220.7 189L224.7 190.2L228.8 191.1L232.9 192.1L236.9 193L241 66L245.1 69.5L249.1 72.9L253.2 76.2L257.3 79.4L261.3 82.6L265.4 85.7L269.5 88.9L273.5 91.8L277.6 94.8L281.7 97.7L285.7 100.4L289.8 103.3L293.9 106L297.9 108.7L302 111.3L306.1 113.8L310.1 116.4L314.2 118.8L318.3 121.2L322.3 69.2L326.4 72.6L330.5 75.9L334.5 79.1L338.6 82.3L342.7 85.5L346.7 88.6L350.8 91.6L354.9 94.5L358.9 97.4L363 100.2L367.1 103L371.1 105.7L375.2 108.4L379.3 111L383.3 113.5L387.4 116.1L391.5 118.6L395.5 121L399.6 123.4L403.7 125.7L407.7 127.9L411.8 130.2L415.9 132.4L419.9 134.6L424 136.7L428.1 138.8L432.1 140.7L436.2 142.8L440.3 144.7L444.3 146.6L448.4 148.4L452.5 150.3L456.5 152.1L460.6 153.8L464.7 155.6L468.7 157.4L472.8 159L476.9 160.6L480.9 162.2L485 163.8L489.1 165.2L493.1 166.8L497.2 168.2L501.3 169.7L505.3 171.1L509.4 172.6L513.5 173.8L517.5 175.3L521.6 176.6L525.7 177.8L529.7 179.1L533.8 180.2L537.9 181.5L541.9 182.6L546 183.9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:6 4"/><text x="74" y="40" style="fill:var(--muted)">Half-life 3 h</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">Half-life 5 h</text><line x1="297.2" x2="309.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="313.2" y="40" style="fill:var(--muted)">Half-life 7 h</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Estimated caffeine in the body from 06:00 to 06:00 the next day for the student in the example (177 mg in all), at half-lives of 3, 5 and 7 hours, worked out with the calculator's own formula. An estimate, not medical advice.</figcaption></figure>
<!-- /fig:curve -->

## Where it is used

- **Shift workers** can see how a coffee before a night shift will sit at the morning bedtime.
- **Students** in exam season can space drinks so the total stays under the guide.
- **Athletes** who use caffeine before training can check what is left by evening.
- **People cutting down** can try "no caffeine after 14:00" and watch the bedtime number fall.

## Common mistakes

- **Trusting the label "a cup".** Coffee shop sizes often hold two or three times the 95 mg of a standard 240 mL mug. Type the real mg if you know it.
- **Forgetting hidden caffeine.** Cola, iced tea, chocolate, pre-workout powders and some pain relievers contain it.
- **Judging by feel.** Regular drinkers grow tolerant to the alertness, but caffeine can still make sleep lighter.
- **Using the adult guide for teenagers.** For a 50 kg teenager, 3 mg per kg is 150 mg a day, well under 400.

## Questions people ask

**How long until caffeine is fully gone?** In practice, about five half-lives, roughly a day at 5 hours, leaves around 3% of a dose.

**Does exercise or water flush it out faster?** Not noticeably. The liver sets the pace.

**Is 50 mg at bedtime a problem?** There is no official cut-off. Some people sleep fine; others notice lighter or shorter sleep. Trying earlier cut-off times is the simplest test.
