---
title: "How the written driving test works: sign shapes, colours and rules that differ"
seoTitle: "How the written driving test works: signs, colours and rules"
summary: "What written driving tests check, how road sign shapes and colours carry meaning, which rules change between Ontario, the UK, India and the US, and how to practise well."
tools: [driving-test-practice, tyre-pressure, used-car-checklist, road-trip]
updated: 2026-12-06
sources:
  - "Ontario: Ministry of Transportation, Official Driver's Handbook (ontario.ca). UK: The Highway Code and DVSA theory test guidance (gov.uk). India: Motor Vehicles Act 1988, Central Motor Vehicles Rules 1989 and the Rules of Regulation of Driving 2017 (MoRTH; parivahan.gov.in). US: your state's driver handbook and the federal Manual on Uniform Traffic Control Devices; rules differ by state."
  - "All questions are fibub's own wording of well-known rules; no handbook text or official test questions are copied, and this is not the real test. The topic shown with each answer says where in the handbook to read the rule. The handbooks were not re-read line by line on 2026-12-05, so check the official handbook: rules and numbers change, and a few answers (for example school bus rules and right turn on red) differ by state or province."
  - "UK car theory test pass mark of 43 out of 50 multiple choice questions: DVSA guidance on gov.uk, from general knowledge and not re-checked on 2026-12-06. Check the official source."
---

Before you can drive alone almost anywhere, you sit a written or computer test on the rules of the road and road signs. The questions look like trivia, but they follow a clear logic: signs use shape and colour to say what kind of message they carry, and most rules exist to manage speed, priority and visibility. This guide explains that logic, where the rules differ between Ontario, the UK, India and the US, and how to practise so that the knowledge sticks. Once you have your licence, the car matters too: keep the [[tyre-pressure]] right, run through the [[used-car-checklist]] before buying, and plan longer drives with the [[road-trip]] tool.

## What it is

A written driving test checks two things: that you **recognise signs** and that you **know the rules**, such as speed limits, who gives way, alcohol limits and what to do around school buses, pedestrians and emergency vehicles.

**Signs speak through shape and colour**, so you can read them before you can read the words:

- **Triangles warn** of something ahead in the UK and India; an upside-down triangle means give way.
- **Circles give orders** in the UK and India: a red ring forbids something, and a blue circle tells you what you must do.
- **The octagon means stop** in all four places, so it is recognised even from behind.
- **In the US**, a yellow diamond warns, a white rectangle states a rule such as a speed limit, orange marks work zones, and a sideways pennant marks a no-passing zone.

**Rules differ by place.** India and the UK drive on the left; Canada and the US on the right. Limits are in km/h in Ontario and India and in mph in the UK and US. The legal alcohol limit is 30 mg per 100 ml of blood in India and 0.08% for adults in most US states, while new drivers in Ontario must have none. Some rules, like turning right on red or passing a school bus on a divided road, vary by state or province.

## How to use it

1. Choose your region: Ontario (G1), the UK theory test, India's learner's licence or general US rules.
2. Leave **Shuffle questions and answers** ticked so each round comes in a new order.
3. Press **Start** and tap an answer. The page says whether it was right, explains the rule and names the handbook topic.
4. Press **Next** to move on through the 12 questions.
5. At the end, read your score and the list of questions to revisit.
6. Look up each missed topic in the official handbook, then press **Start** for a fresh round.

## A worked example

Take the UK set. A learner meets "About how far does a car travel to stop from 30 mph, in total?" and picks 23 metres. That is right: thinking distance plus braking distance comes to about 23 metres (75 feet) at 30 mph. On a wet road, the next question reminds them, that distance at least doubles, so the gap to the car in front should double too.

By the end of the round they have **10 of 12** right. The tool rounds 10 ÷ 12 = 0.833 to **83%**. That sounds good, but the real UK car theory test asks 50 multiple choice questions and needs 43 right, which is 86%. At this rate, they would expect about 50 × 10 ÷ 12 = 41.7 right, just short. The two missed topics are the ones to study first.

Pure guessing would give 1 in 3 on each question, since every question has three choices: about **4 of 12**, or 33%.

## Checked with the tools

The scores above use the tool's own rounding, `Math.round(right ÷ questions × 100)`, from `src/tools/driving-test-practice/Tool.astro`. The script `scripts/blog-figures/driving-test-practice-guide.mjs` then counted all 48 questions in `src/lib/everyday/driving-test-practice.ts` (12 per region, each with 3 choices) and used the tool's own `shuffle` with a fixed random seed for 1,000 rounds of every region.

<!-- fig:order -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="In written order the right answer is first in 18 of 48 questions, second in 30 and third in 0; with Shuffle on each place gets about a third." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where the right answer sits among the three choices</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the right answer sits among the three choices</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--line)"/><text x="52" y="236" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="180" y2="180" style="stroke:var(--line)"/><text x="52" y="184" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="128" y2="128" style="stroke:var(--line)"/><text x="52" y="132" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="76" y2="76" style="stroke:var(--line)"/><text x="52" y="80" text-anchor="end" style="fill:var(--muted)">60</text><line x1="139.3" x2="139.3" y1="232" y2="236" style="stroke:var(--muted)"/><text x="139.3" y="249" text-anchor="middle" style="fill:var(--muted)">First</text><line x1="302" x2="302" y1="232" y2="236" style="stroke:var(--muted)"/><text x="302" y="249" text-anchor="middle" style="fill:var(--muted)">Second</text><line x1="464.7" x2="464.7" y1="232" y2="236" style="stroke:var(--muted)"/><text x="464.7" y="249" text-anchor="middle" style="fill:var(--muted)">Third</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Position of the right answer on screen</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of questions (%)</text><line x1="58" x2="546" y1="145.3" y2="145.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="140.3" text-anchor="end" style="fill:var(--muted)">a third</text><circle cx="139.3" cy="134.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="69.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="464.7" cy="232" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="139.3" cy="145.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="144.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="464.7" cy="145.7" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Shuffle off (written order)</text><circle cx="283.4" cy="36" r="4" style="fill:var(--c-tools)"/><text x="294.4" y="40" style="fill:var(--muted)">Shuffle on (1,000 rounds)</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>All 48 questions in the tool (4 regions of 12). Shuffle is on by default, which spreads the right answer evenly; with it off, the answer is never in the third place.</figcaption></figure>
<!-- /fig:order -->

In the written order, the right answer is the first choice in 18 questions, the second in 30 and the third in none. In the Ontario and UK sets, always tapping the second choice would score 10 of 12 with Shuffle off. Shuffle is on by default, and with it on the right answer lands in each place about a third of the time (33.3%, 33.6% and 33.2%), so the pattern cannot be used. Keep it ticked.

## Where it is used

- **New learners** before booking the official test.
- **People moving country**, who already drive but must learn local signs, units and rules for a licence exchange.
- **Parents and driving instructors**, as a quick quiz during lessons.
- **Experienced drivers**, to refresh rules that have changed since they passed, such as phone laws.

## Common mistakes

- **Learning answers instead of rules.** Real tests word questions differently. Read the explanation and the handbook topic each time.
- **Using another country's handbook.** Limits and priorities differ. Practise the set for the place you will be tested.
- **Turning Shuffle off.** The same order lets you remember positions rather than answers.
- **Stopping at one good score.** Do several rounds on different days, and look up every missed topic.

## Questions people ask

**Are these the real test questions?** No. They are written in our own words for practice, and the official test uses its own question bank.

**How many rounds should I do?** Keep going until you can explain the rule behind each answer, not just pick it.

**Do the rules change?** Yes, from time to time, such as phone and alcohol laws. Always check the official handbook before your test.
