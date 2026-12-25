---
title: "What is the STAR method? Answering 'tell me about a time' questions"
seoTitle: "What is the STAR method? Interview answers explained"
summary: "What the STAR method is, why interviewers ask about past behaviour, how to split a two-minute answer, and why practising out loud with a timer helps."
tools: [interview-practice, resume-builder, cover-letter, ats-resume-checker]
updated: 2026-12-06
sources:
  - "Questions are fibub's own wording. The STAR method (Situation, Task, Action, Result) is a standard way to structure answers about past experience. No official source or country rule applies."
---

"Tell me about a time when..." questions are the ones people dread, because a good answer needs a real story told in the right order in about two minutes. The STAR method gives that order. This article explains what STAR is, why interviewers use these questions, and how the interview practice tool's timer and note boxes help you rehearse. It is for school leavers, graduates, people changing careers and anyone with an interview coming up. Before practising, make sure your stories match what you have written in the [[resume-builder]] and [[cover-letter]]; to check your résumé reads well for screening software, run the [[ats-resume-checker]].

## What it is

**Behavioural questions** ask what you did in a real past situation, not what you would do. The idea behind them is simple: the way someone handled a problem before is a good clue to how they will handle the next one. So "Describe a time you missed a deadline" is really asking: do you notice problems early, tell people, and fix them?

**STAR** is a four-part shape for the answer:

- **S, Situation:** where and when, in one or two sentences. Just enough for the listener to picture it.
- **T, Task:** what you were responsible for, and what was at stake.
- **A, Action:** what *you* did, step by step. This is the heart of the answer, so it gets the most time. Say "I", not "we".
- **R, Result:** what happened, with a number if you can, and what you learned.

A common split for a two-minute answer is a short S and T, a long A and a clear R. Many people run out of time before the result, which is the part the interviewer remembers.

**Why out loud and timed?** Reading answers in your head feels fluent, but speaking them shows the gaps: long pauses, filler words, stories that wander. A timer adds the mild pressure of the real room. The tool gives you a **think time** (to plan, no talking) and then an **answer time** (to speak), and can record your voice so you can listen back.

**Random questions** stop you rehearsing only the ones you like. The tool picks at random from its bank, never repeating the question it has just shown. The behavioural bank has 10 questions; "Any type" mixes all six banks, 52 questions in all, and you can add your own.

## How to use it

1. Pick a **Question type**, and set **Think time (seconds)** and **Answer time (seconds)**.
2. Optionally open **Write your own questions**, type one per line, and choose whether to **Mix them into the random pick** or use **Only my own questions**.
3. Tick **Record my answer with the microphone** if you want to hear yourself back. The sound stays in the page.
4. Press **New question**, then **Start timer**. Use the think time to jot S, T, A and R in the note boxes. Press **Skip to answer** if you are ready early.
5. Answer out loud until the clock runs out, or press **Stop**.
6. Play the recording, then use **Download notes (.txt)** to keep your plan, or **Clear notes** for the next round.

## A worked example

You set the think time to **45** seconds and the answer time to **90**. The clock shows **0:45**, and the tool picks: "Describe a time you had several priorities at once. How did you choose?"

In the think time you plan a 90-second answer and write:

- **S (about 15 s):** "In my second month at a call centre, two team leads asked me for reports on the same Friday."
- **T (about 10 s):** "Both were mine, and one fed a client meeting on Monday."
- **A (about 45 s):** "I asked both leads which decision depended on each report, did the client one first, and agreed a Tuesday deadline for the other."
- **R (about 20 s):** "Both landed on time; the client meeting went ahead with the figures, and I now ask about deadlines when work is assigned."

15 + 10 + 45 + 20 = 90 seconds, which the timer shows as **1:30**. On playback you notice you spent most of the time on the situation, so next round you start the action sooner. If you type an answer time below 10 seconds, the tool uses 10, its minimum.

## Checked with the tools

The timings above were checked in Node with the tool's own helpers in `src/lib/everyday/interview-practice.ts`: `fmt(45)` gave 0:45, `fmt(90)` gave 1:30, and `secs('5', 10, 1800, 120)` gave 10. The question counts come from its `BANK` and `pool()`. The script `scripts/blog-figures/interview-practice-guide.mjs` then pressed "New question" thousands of times in simulation, using the tool's `pick()` with a repeatable random source.

<!-- fig:seen -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="After 10 presses you have seen 6.87 of the 10 behavioural questions on average; after 20 presses of Any type, 16.97 of 52." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>New questions seen as you keep pressing New question</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">New questions seen as you keep pressing New question</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="178.5" y2="178.5" style="stroke:var(--line)"/><text x="52" y="182.5" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="105.1" y2="105.1" style="stroke:var(--line)"/><text x="52" y="109.1" text-anchor="end" style="fill:var(--muted)">40</text><line x1="175.4" x2="175.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="175.4" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="298.9" x2="298.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="298.9" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="422.5" x2="422.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="422.5" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Presses of New question</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Different questions seen</text><path d="M58 248.3L64.2 244.7L70.4 241.4L76.5 238.5L82.7 235.9L88.9 233.6L95.1 231.5L101.2 229.8L107.4 228.2L113.6 226.8L119.8 225.5L125.9 224.4L132.1 223.4L138.3 222.5L144.5 221.8L150.7 221L156.8 220.4L163 219.8L169.2 219.3L175.4 218.9L181.5 218.4L187.7 218.1L193.9 217.7L200.1 217.4L206.3 217.2L212.4 217L218.6 216.8L224.8 216.6L231 216.5L237.1 216.4L243.3 216.2L249.5 216.1L255.7 216L261.8 215.9L268 215.9L274.2 215.8L280.4 215.8L286.6 215.7L292.7 215.6L298.9 215.6L305.1 215.6L311.3 215.5L317.4 215.5L323.6 215.5L329.8 215.5L336 215.5L342.2 215.4L348.3 215.4L354.5 215.4L360.7 215.4L366.9 215.4L373 215.3L379.2 215.3L385.4 215.3L391.6 215.3L397.7 215.3L403.9 215.3L410.1 215.3L416.3 215.3L422.5 215.3L428.6 215.3L434.8 215.3L441 215.3L447.2 215.3L453.3 215.3L459.5 215.3L465.7 215.3L471.9 215.3L478.1 215.3L484.2 215.3L490.4 215.3L496.6 215.3L502.8 215.3L508.9 215.3L515.1 215.3L521.3 215.3L527.5 215.3L533.6 215.3L539.8 215.3L546 215.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 248.3L64.2 244.7L70.4 241.1L76.5 237.5L82.7 234.1L88.9 230.7L95.1 227.4L101.2 224.1L107.4 220.9L113.6 217.8L119.8 214.7L125.9 211.7L132.1 208.7L138.3 205.8L144.5 203L150.7 200.2L156.8 197.5L163 194.8L169.2 192.2L175.4 189.7L181.5 187.1L187.7 184.6L193.9 182.3L200.1 179.8L206.3 177.6L212.4 175.4L218.6 173.1L224.8 170.9L231 168.7L237.1 166.6L243.3 164.5L249.5 162.5L255.7 160.4L261.8 158.5L268 156.6L274.2 154.7L280.4 152.9L286.6 151.1L292.7 149.3L298.9 147.6L305.1 146L311.3 144.4L317.4 142.8L323.6 141.2L329.8 139.6L336 138.1L342.2 136.5L348.3 135.1L354.5 133.6L360.7 132.2L366.9 130.8L373 129.3L379.2 128L385.4 126.7L391.6 125.5L397.7 124.3L403.9 123L410.1 121.8L416.3 120.6L422.5 119.4L428.6 118.3L434.8 117.1L441 116.1L447.2 115L453.3 113.9L459.5 112.9L465.7 111.9L471.9 110.9L478.1 110L484.2 109L490.4 108.1L496.6 107.2L502.8 106.4L508.9 105.5L515.1 104.6L521.3 103.7L527.5 102.9L533.6 102.1L539.8 101.3L546 100.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Behavioural (10)</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Any type (52)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Average number of different questions met after each press, from 2000 simulated practice runs per line using the tool's pick() (which never repeats the question just shown). Random picks mean some questions come up twice before others appear once.</figcaption></figure>
<!-- /fig:seen -->

Because picks are random, ten presses in the behavioural bank show about 7 different questions on average, and it takes around 26 presses to meet all 10. With all 52 questions, 52 presses show only about 33. If you want to cover every question, write the ones you have done in your notes, or paste a set into "Only my own questions".

## Where it is used

- **Job interviews** in almost every field, from retail and care work to IT and analysis.
- **University and scholarship interviews**, which often ask about teamwork or a challenge overcome.
- **Promotion reviews and appraisals**, where examples of results matter.

## Common mistakes

- **Telling a team story.** "We did" hides your part. Say what you did.
- **No result.** Finish with what changed, even if it is small, and what you learned.
- **A story that is too old or too big.** Pick something recent and something you can tell in two minutes.
- **Only practising easy questions.** Use the random pick so the hard ones come up too.

## Questions people ask

**Can I use the same story twice?** Yes, for different questions, as long as you bring out the part that fits each one. Have five or six stories ready.

**How long should an answer be?** Around one and a half to two minutes for most behavioural questions. Long enough for the action, short enough to keep attention.
