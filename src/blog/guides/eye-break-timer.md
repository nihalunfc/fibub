---
title: "Why screens tire your eyes: digital eye strain and far-away breaks"
seoTitle: "Why screens tire your eyes, and how short breaks help"
summary: "Why long screen sessions leave eyes dry and tired, what the 20-20-20 rule asks you to do, and how many short breaks it adds up to in a working day."
tools: [eye-break-timer, study-timer, breathing-exercise, water-intake]
updated: 2026-12-06
sources:
 - "American Academy of Ophthalmology: the 20-20-20 rule for digital eye strain, with more blinking, from aao.org (checked 2026-12-05)."
 - "Notification API: MDN Web Docs, used only after you press the button and your browser asks permission. 20 feet = 6.096 m."
---

After a long day at a laptop, many people notice dry, gritty or tired eyes, blurred vision when they look up, or a dull headache. Eye doctors call this digital eye strain. One of the simplest habits suggested for it is the 20-20-20 rule. This article explains what happens to your eyes during screen work and what the rule asks of you. It is general information and an estimate of break counts, not medical advice: if you have eye pain, sudden changes in vision or symptoms that do not settle, see an optometrist or eye doctor. To pair breaks with focused work blocks, use the [[study-timer]]; for a longer pause that also relaxes your shoulders, try the [[breathing-exercise]]; and while you are up, the [[water-intake]] calculator gives a daily drinking target.

## What it is

**Why screens tire your eyes.** Two things happen when you stare at something close for a long time.

- **Focusing muscles stay tight.** To see a screen 50 to 70 cm away, a ring of muscle inside each eye squeezes to make the lens rounder. Holding that for hours tires it; looking far away lets it relax.
- **You blink less.** Studies of screen users find people blink much less often while concentrating, and many blinks are incomplete. The tear film that keeps the eye's surface smooth dries out between blinks, which feels gritty and can blur vision for a moment.

**The rule.** The American Academy of Ophthalmology suggests: **every 20 minutes, look at something about 20 feet (6 metres) away for 20 seconds.** Twenty feet is far enough that your eyes are focused at a relaxed distance; a window, the far wall or a corridor works. While you look away, blink fully a few times.

**The arithmetic.** For a work period of W minutes and a gap of G minutes, the number of reminders is

breaks = W ÷ G, rounded down

and the time spent looking away is breaks × break length. The rule asks for very little time: about 1.7 per cent of an 8-hour day.

## How to use it

1. Open the Eye break timer. The three boxes start at 20: **Look away every (minutes)**, **Break length (seconds)** and **Look at something this far (feet)**.
2. Change any of them if you like. The countdown shows the new gap straight away.
3. Leave **Soft beep when a break starts and ends** ticked for a sound, or untick it for silence.
4. Tick **Only remind me during work hours** and set **From** and **Until** if you want it quiet outside work. Hours that pass midnight, such as 22:00 to 06:00, work too.
5. Press **Allow desktop reminders** if you want a system notification when the tab is hidden; your browser asks first.
6. Press **Start** and keep the tab open. When the alert appears, look far away until the second beep. **Skip to break** starts one at once, and **Reset** clears the count.

## A worked example

Mei works a shift from 08:30 to 16:00 at a desk.

- **Work period:** 16:00 − 08:30 = 7 hours 30 minutes = **450 minutes**.
- **Breaks at a 20-minute gap:** 450 ÷ 20 = 22.5, rounded down to **22 reminders**.
- **Time looking away:** 22 × 20 seconds = 440 seconds = **7 minutes 20 seconds** across the whole shift.

Her colleague Tom works nights from 22:00 to 06:00. That window crosses midnight: from 22:00 to midnight is 120 minutes and from midnight to 06:00 is 360, so **480 minutes** and **24 reminders**. With work hours set to 22:00 until 06:00, the timer counts 03:00 as inside the window and 07:00 as outside, so it falls quiet after his shift.

The tool shows 20 feet as "6 m" (exactly 6.096 m), but nobody needs to measure: across the room is fine.

## Checked with the tools

The numbers above came from the timer's own helpers in `src/lib/everyday/eyebreak.ts`, run in Node: `toMin()` turned the clock times into minutes, `breaksIn()` gave 22 and 24 reminders, `inHours()` said 03:00 is inside a 22:00 to 06:00 window and 07:00 is not, and `feet(6)` gave 19.69 feet. The chart uses `breaksIn()` again for an 8-hour (480-minute) working day and different gaps, with the time spent looking away at 20 seconds a break. Halving the gap from 20 to 10 minutes doubles the breaks to 48 and the time away to 16 minutes; stretching it to 60 minutes leaves only 8 breaks. These are counts, not a measure of eye health.

<!-- fig:breaks -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="At a 10-minute gap 48 breaks (16 minutes away); at 20 minutes 24 breaks (8 minutes); at 60 minutes 8 breaks." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Breaks in an 8-hour day, by the gap between them</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Breaks in an 8-hour day, by the gap between them</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="211.6" y2="211.6" style="stroke:var(--line)"/><text x="52" y="215.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="171.2" y2="171.2" style="stroke:var(--line)"/><text x="52" y="175.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="130.8" y2="130.8" style="stroke:var(--line)"/><text x="52" y="134.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="155.6" x2="155.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="155.6" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="253.2" x2="253.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="253.2" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="350.8" x2="350.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="350.8" y="269" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="448.4" x2="448.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="448.4" y="269" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Minutes between breaks</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Breaks, or minutes away</text><line x1="155.6" x2="155.6" y1="50" y2="252" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="159.6" y="62" text-anchor="start" style="fill:var(--muted)">20-20-20: 24 breaks, 8 min</text><path d="M58 58.1L67.8 78.3L77.5 90.4L87.3 106.6L97 114.6L106.8 122.7L116.6 130.8L126.3 138.9L136.1 147L145.8 151L155.6 155L165.4 163.1L175.1 167.2L184.9 171.2L194.6 171.2L204.4 175.2L214.2 179.3L223.9 183.3L233.7 183.3L243.4 187.4L253.2 187.4L263 191.4L272.7 191.4L282.5 195.4L292.2 195.4L302 199.5L311.8 199.5L321.5 203.5L331.3 203.5L341 203.5L350.8 203.5L360.6 207.6L370.3 207.6L380.1 207.6L389.8 211.6L399.6 211.6L409.4 211.6L419.1 211.6L428.9 211.6L438.6 215.6L448.4 215.6L458.2 215.6L467.9 215.6L477.7 215.6L487.4 219.7L497.2 219.7L507 219.7L516.7 219.7L526.5 219.7L536.2 219.7L546 219.7" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 187.4L67.8 194.1L77.5 198.1L87.3 203.5L97 206.2L106.8 208.9L116.6 211.6L126.3 214.3L136.1 217L145.8 218.3L155.6 219.7L165.4 222.4L175.1 223.7L184.9 225.1L194.6 225.1L204.4 226.4L214.2 227.8L223.9 229.1L233.7 229.1L243.4 230.5L253.2 230.5L263 231.8L272.7 231.8L282.5 233.1L292.2 233.1L302 234.5L311.8 234.5L321.5 235.8L331.3 235.8L341 235.8L350.8 235.8L360.6 237.2L370.3 237.2L380.1 237.2L389.8 238.5L399.6 238.5L409.4 238.5L419.1 238.5L428.9 238.5L438.6 239.9L448.4 239.9L458.2 239.9L467.9 239.9L477.7 239.9L487.4 241.2L497.2 241.2L507 241.2L516.7 241.2L526.5 241.2L536.2 241.2L546 241.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Breaks</text><line x1="127.2" x2="139.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="143.2" y="40" style="fill:var(--muted)">Minutes looking away (20 s each)</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Reminders in a 480-minute working day for gaps of 10 to 60 minutes, and the minutes spent looking away at 20 seconds each, worked out with the timer's breaksIn(). A count of breaks, not a health measure.</figcaption></figure>
<!-- /fig:breaks -->

## Where it is used

- **Office and remote work.** Spreadsheets, coding and video calls all keep the eyes at one distance for hours.
- **Students.** Long revision sessions on a laptop or tablet; pair it with focus blocks.

- **Shift work.** Control rooms, call centres and night desks, with work hours that pass midnight.

## Common mistakes

- **Looking at your phone instead.** A phone is closer than the laptop. Look at something far away, not another screen.
- **Rushing the 20 seconds.** The focusing muscle needs a little time to relax. Wait for the second beep.
- **Ignoring the setup.** Breaks help, but so do a screen about an arm's length away, its top at or just below eye level, and less glare from windows.
- **Closing the tab.** A web page cannot remind you once it is closed. Keep it open, even behind other windows.

## Questions people ask

**Is there strong evidence for exactly 20 minutes?** The numbers are a memorable rule of thumb rather than a precise finding. The main idea, regular short breaks with distant focus and full blinks, is what eye care bodies recommend.

**Does blue light cause eye strain?** Most eye care bodies say the strain comes mainly from focusing and reduced blinking, not from blue light. Screen brightness and glare matter more for comfort.

**Why might the alert come a few seconds late?** Browsers slow timers in background tabs to save power, so the reminder can drift slightly.
