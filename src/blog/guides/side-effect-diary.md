---
title: "Chemotherapy side effects: when to call and why a diary helps"
seoTitle: "Chemo side effects: when to call your team, and why log them"
summary: "Why a daily record of symptoms and temperature during chemotherapy helps you and your team, what the 0 to 4 severity scores mean, why 38 °C is the number to remember, and how patterns across cycles guide changes."
tools: [side-effect-diary, chemo-calendar, chemo-blood-counts, oncology-questions]
updated: 2026-12-19
sources:
  - "Basch E et al. (2016), Symptom monitoring with patient-reported outcomes during routine cancer treatment: a randomized controlled trial, J Clin Oncol 34: 557-565; Basch E et al. (2017), JAMA 318: 197-198 (overall survival)."
  - "US National Cancer Institute, PRO-CTCAE (patient-reported version of the Common Terminology Criteria for Adverse Events): symptoms rated none, mild, moderate, severe, very severe."
  - "NICE CG151, Neutropenic sepsis (2012, updated 2020); UK Oncology Nursing Society (UKONS) 24-hour triage tool; American Cancer Society, Fever and neutropenia (all checked 2026-12-19). Units differ in the exact temperature they give."
  - "The diary in this article is made up; the flags come from the tool's own code."
---

> **For learning, not medical advice.** Follow the instructions your own treatment team gives you. If you have a temperature of 38 °C (100.4 °F) or more, or your team's lower number, or you feel unwell during chemotherapy, call your 24-hour treatment helpline now. Do not wait to fill in a diary.

The side-effect diary is a daily record for people having chemotherapy: score each of 14 common symptoms from 0 (none) to 4 (very severe), note your temperature and anything that helped, and see the worst symptoms over time on a chart. It flags a temperature at or above 38 °C and any symptom scored severe, and exports a CSV or PDF for your next appointment. This guide explains why recording symptoms matters and how to read the patterns. The [[chemo-calendar|chemotherapy calendar]] shows which days to expect the hardest ones, the [[chemo-blood-counts|blood count tracker]] lines them up with your neutrophils, and the [[oncology-questions|question list]] has questions about side effects to ask.

## What it is

Chemotherapy side effects follow patterns. Nausea is often worst in the first few days of a cycle, tiredness builds through the course, mouth sores and infections tend to come when blood counts are lowest (often days 7 to 14), and tingling in the hands and feet (neuropathy) can build slowly with certain drugs. Without a record, it is hard to remember on clinic day how bad day 3 was two weeks ago.

A diary helps in three ways:

1. **It turns "I felt rough" into facts.** "Nausea 3 for three days, vomiting twice, anti-sickness tablets helped on day 4" lets the team change your medicines.
2. **It shows patterns across cycles.** If tingling scores creep up every cycle, the team may lower a dose before it becomes permanent.
3. **It catches danger early.** In a large trial, people whose symptoms were tracked weekly and passed to nurses had fewer emergency visits, better quality of life and lived longer on average than those with usual care.

The **0 to 4 scale** follows the way the US National Cancer Institute asks patients to rate symptoms: 0 none, 1 mild, 2 moderate, 3 severe, 4 very severe. Scores of 3 or 4 are worth telling your team about the same day.

The one number every person on chemotherapy should know is the **fever threshold**. Most units say to call at **38 °C (100.4 °F)** or more; some UK units use **37.5 °C**. A fever when neutrophils are low can become a serious infection within hours, and early antibiotics save lives.

## How to use it

1. Pick the **date**, and type your **temperature** in °C or °F if you took it (the tool works out which).
2. Score each **symptom** from 0 to 4; leave the rest at 0.
3. Add a short **note**: medicines taken, what helped.
4. Press **Save this day**. Read any flags, the table and the chart (the three worst symptoms, any one symptom, or temperature).
5. Tick **Remember my diary on this device** only if you want it kept in this browser. Download a CSV or PDF before appointments, or open a saved CSV later.

## A worked example

A made-up person starts cycle 2 on day 1 and keeps the diary for three weeks:

- **Days 1 to 4:** nausea scores 2, 3, 3, then 1 after anti-sickness tablets were changed. No flags except "severe nausea" on days 2 and 3.
- **Day 10:** temperature **100.6 °F**. The tool converts it to 38.1 °C and flags it: at or above 38.0 °C, call the helpline now. They call, are seen the same evening, and start antibiotics.
- **Day 18:** tingling in the fingers scored 2, up from 1 in cycle 1.

At the next appointment the diary shows the team exactly when the nausea peaked, that the fever came on day 10, at the expected low point, and that the tingling is rising. The doctor adjusts the anti-sickness plan and keeps an eye on the nerve symptoms.

## Checked with the tools

The chart plots the made-up temperatures for this example, with the tool's own `flags()` and 38 °C threshold (`src/lib/health/chemo.ts`) marking the day that would show a fever warning.

<!-- fig:temp -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="Temperatures stay near 36.7 °C except day 10, typed as 100.6 °F, which the tool converts to 38.11 °C and flags." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Temperature over one cycle</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Temperature over one cycle</text><rect x="213.3" y="50" width="155.3" height="192" style="fill:var(--accent-soft)"/><text x="290.9" y="64" text-anchor="middle" style="fill:var(--muted)">counts usually lowest</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">36</text><line x1="58" x2="546" y1="178" y2="178" style="stroke:var(--line)"/><text x="52" y="182" text-anchor="end" style="fill:var(--muted)">37</text><line x1="58" x2="546" y1="114" y2="114" style="stroke:var(--line)"/><text x="52" y="118" text-anchor="end" style="fill:var(--muted)">38</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">39</text><line x1="58" x2="58" y1="242" y2="246" style="stroke:var(--muted)"/><text x="58" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="168.9" x2="168.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="168.9" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="279.8" x2="279.8" y1="242" y2="246" style="stroke:var(--muted)"/><text x="279.8" y="259" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="390.7" x2="390.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="390.7" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="501.6" x2="501.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="501.6" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Day of cycle</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Temperature (°C)</text><line x1="58" x2="546" y1="114" y2="114" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="109" text-anchor="end" style="fill:var(--muted)">38.0 °C, call now</text><path d="M80.2 203.6L102.4 190.8L124.5 197.2L146.7 203.6L168.9 184.4L191.1 197.2L213.3 178L235.5 171.6L257.6 152.4L279.8 107L302 120.4L324.2 165.2L346.4 184.4L368.5 190.8L390.7 197.2L412.9 190.8L435.1 203.6L457.3 197.2L479.5 203.6L501.6 190.8L523.8 197.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="279.8" cy="107" r="2.2" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Temperature</text><circle cx="168.2" cy="36" r="4" style="fill:var(--c-tools)"/><text x="179.2" y="40" style="fill:var(--muted)">Flagged by the tool</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>A made-up diary: one temperature a day for 21 days. The tool converts °F to °C (100.6 °F is 38.11 °C) and flags day 10 at or above 38.0 °C. Not medical advice.</figcaption></figure>
<!-- /fig:temp -->

## Where it is used

- **At home**, two minutes each evening, especially in the first cycle when you do not yet know your pattern.
- **At clinic**, as a printed page or CSV the nurse can scan quickly.
- **In research**, patient-reported symptoms are now collected in many cancer trials in much the same way.

## Common mistakes

1. **Writing the diary instead of calling.** A fever or a severe symptom needs a call first.
2. **Only recording bad days.** Zeros show when things improved and what helped.
3. **Taking your temperature after paracetamol or ibuprofen.** They can hide a fever; check with your team before taking them.
4. **Scoring against other people.** The scale is about how it feels for you, compared with your usual self.

## Questions people ask

**Which thermometer should I use?** A digital thermometer under the tongue or in the armpit, used the same way each time.

**Should I record side effects from hormone therapy or radiotherapy too?** Yes. The symptoms list includes hot flushes, joint aches and skin changes.

**Will my team see the diary automatically?** No. It stays on your device; bring or send the export yourself.
