---
title: "What to include in meeting minutes, and what to leave out"
summary: "The parts good minutes always have, why decisions and actions matter more than discussion, how much detail to write, and how to keep action items from slipping."
tools: [meeting-minutes-maker, planner, letter-builder, word-counter]
updated: 2026-12-06
sources:
  - "The layout follows the usual minutes structure: details, attendees and apologies, items with discussion and decisions, action items with owner, due date and status, and the next meeting. It is fibub's own template; no outside rules or figures."
---

Minutes are the written memory of a meeting. A month later nobody remembers who said what, but everyone needs to know what was agreed and who promised to do it. This article explains what belongs in minutes, what does not, and how to write them quickly enough that they go out the same day. Put the follow-up dates into the [[planner]], send the minutes with a short cover note from the [[letter-builder]], and check that a long summary has stayed short with the [[word-counter]].

## What it is

Good minutes answer four questions, in this order of importance:

1. **What was decided?** A decision is a sentence that changes what people do: "Cap spending at 700." If nothing was decided on an item, say so.
2. **Who does what, by when?** Each **action item** has one task, one owner and one due date. Two owners usually means no owner.
3. **Who was there?** Attendees, and **apologies** (people who said they could not come). Some groups need this to show a meeting had enough members to make decisions, called a **quorum**.
4. **What was discussed?** A short summary of the reasons, not a transcript.

Most minutes fail at points 1 and 2 because the writer spends their effort on point 4. A useful rule: write the discussion as **one to three sentences per agenda item**, the main facts or options, then the decision. Leave out who said what (unless your rules require it), side talk and anything "off the record".

Minutes also need the **details** that make them findable later: the meeting's name, the date written out in full ("9 February 2027" cannot be mixed up between day-first and month-first countries), the time, the place, who chaired and who took the minutes.

## How to use it

1. Fill in **The meeting**: title, date, start and end times, place or video link, chair and minutes taker.
2. List **Attendees** and **Apologies**, one name per line (commas also split names).
3. Press **Add an agenda item** for each topic and type the notes and the decision.
4. Press **Add an action** for each job, with its owner, due date and status (Open, In progress or Done). An action past its date that is not Done gets a red outline.
5. Check **Your minutes**: the summary line counts attendees, items, decisions and actions.
6. **Copy as text** for an email, **Copy Markdown** or **Download .md** for a notes app, or download a PDF, Word file or image. Tick **Keep this draft on this device** only if you want to return to it.

## A worked example

A school's parents' group plans a spring fair on 9 February 2027, from 18:30 to 19:45 in the library.

- **Attendees:** 5 people. **Apologies:** 1.
- **Item 1, date and stalls.** Notes: the hall is free on 25 April. Decision: hold the fair on Saturday 25 April.
- **Item 2, budget.** Notes: last year's tables and signs cost 640. Decision: cap spending at 700.
- **Item 3, volunteers.** Notes: 12 helpers needed, 7 named. No decision yet, so it carries to the next meeting.
- **Actions:** book the hall (due 12 February, Done); send the volunteer form (16 February, In progress); get two quotes for tables (23 February, Open).

The summary line reads **"5 attendees, 3 agenda items, 2 decisions, 3 actions (1 done)"**, and the date prints as "9 February 2027". If the minutes are opened again on 20 February, the volunteer form (due the 16th, still In progress) is outlined in red as overdue, while the done booking is not.

## Checked with the tools

The example above was run through the tool's own functions (`stats`, `toMarkdown`, `toText` and `isOverdue` in `src/lib/docs/minutes.ts`) by `scripts/blog-figures/meeting-minutes-maker-guide.mjs`, which gave the same summary counts and the same overdue result. The script also measured how long the plain-text minutes get: it starts from this example and adds one more action item at a time, then one more agenda item at a time. Each action adds one table line of about 16 words; each agenda item with a two-sentence note and a decision adds about 23. Notes are where minutes grow, so keep them short.

While checking we found that an action containing a "|" sign showed a stray backslash in the plain text copy ("form \| sign-up"). It is needed in the Markdown table but not in text, so the text copy now drops it.

<!-- fig:length -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 278" role="img" aria-label="The example minutes are 155 words. Each extra action adds about 16 words; each extra agenda item with a note and a decision adds about 23." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How long the minutes get</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How long the minutes get</text><line x1="58" x2="546" y1="190.5" y2="190.5" style="stroke:var(--line)"/><text x="52" y="194.5" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="119.8" y2="119.8" style="stroke:var(--line)"/><text x="52" y="123.8" text-anchor="end" style="fill:var(--muted)">300</text><line x1="58" x2="58" y1="232" y2="236" style="stroke:var(--muted)"/><text x="58" y="249" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="232" y2="236" style="stroke:var(--muted)"/><text x="155.6" y="249" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="253.2" x2="253.2" y1="232" y2="236" style="stroke:var(--muted)"/><text x="253.2" y="249" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="350.8" x2="350.8" y1="232" y2="236" style="stroke:var(--muted)"/><text x="350.8" y="249" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="448.4" x2="448.4" y1="232" y2="236" style="stroke:var(--muted)"/><text x="448.4" y="249" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="546" x2="546" y1="232" y2="236" style="stroke:var(--muted)"/><text x="546" y="249" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="232" y2="232" style="stroke:var(--muted)"/><text x="302" y="270" text-anchor="middle" style="fill:var(--ink)">Extra items added to the example</text><text transform="translate(14 141) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Words in the text copy</text><path d="M58 222.3L106.8 206L155.6 189.8L204.4 173.5L253.2 157.3L302 141L350.8 124.8L399.6 108.5L448.4 92.3L497.2 76L546 59.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 222.3L106.8 210.9L155.6 199.6L204.4 188.3L253.2 177L302 165.7L350.8 154.4L399.6 143.1L448.4 131.8L497.2 120.5L546 109.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Agenda items (note + decision)</text><line x1="300" x2="312" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="316" y="40" style="fill:var(--muted)">Action items</text><text class="fibub-mark" x="546" y="270" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Words in the plain-text minutes for the spring fair example (155 words), adding up to 10 more agenda items or action items, counted from the tool's own text output.</figcaption></figure>
<!-- /fig:length -->

## Where it is used

- **Committees and boards**: charities, residents' groups and school councils often must keep minutes and approve them at the next meeting.
- **Project teams**: a weekly stand-up with an actions table replaces a long status email.
- **Workplace meetings about a person**, such as a return-to-work talk: short, factual minutes that both sides read and agree are fairer than memory.

## Common mistakes

- **Writing a transcript.** Nobody reads it. Summarise the reasons in a few sentences and give the decision its own line.
- **Actions without an owner or date.** "We'll look into it" never happens. Name one person and a date, even a rough one.
- **Sending them a week later.** Memories fade and actions are already late. Fill the form during the meeting and send within a day.
- **Ambiguous dates.** 03/04 is March or April depending on the reader. The tool writes dates out in words.
- **Forgetting apologies.** They show who was absent and may matter for a quorum.

## Questions people ask

**Should minutes be approved?** In formal groups, yes: the next meeting starts by agreeing the last minutes are correct, and any fix is recorded then.

**Can I record the meeting instead?** Only with everyone's agreement and in line with local privacy law. A recording still needs minutes, because nobody replays an hour to find one decision.

**Who should take the minutes?** Ideally not the chair, who is busy running the meeting. Rotating the job spreads the work.
