---
title: "When to follow up on a job application, and what your reply rate says"
seoTitle: "When should you follow up on a job application?"
summary: "How long to wait before a follow-up, how to work out your reply and interview rates, and what they tell you to change in your job search."
tools: [job-application-tracker, ats-resume-checker, cover-letter, interview-practice]
updated: 2026-12-25
sources:
  - "No outside figures. The example applications are made up, and the waiting times are settings to try, not a rule from any employer."
---

A job search produces a lot of silence, and silence is hard to manage. Which companies are late, which have said no without saying it, and which are still deciding? Two habits help: follow up on a fixed day, and count what comes back. This guide explains both. Keep your own list in the [[job-application-tracker|job application tracker]]. If replies are rare, check the resume with the [[ats-resume-checker]] and rewrite the [[cover-letter]].

## What it is

An application moves through stages: saved, applied, replied, interview, offer. At each step some fall away. Two rates describe the shape of your search.

reply rate = applications that got any real answer ÷ applications sent

interview rate = applications that led to an interview ÷ applications sent

A rejection counts as a reply, because a person or a system looked and answered. No answer at all does not count. An interview that ended in a no still counts as an interview, so it must be noted before the row moves to "rejected".

The rates show where the leak is. Few replies means that the first page is not doing its work, or that the roles are a poor match. Replies but few interviews suggests that basic details do not fit, such as pay, place or permits. Interviews without offers means that the resume is fine and practice is needed.

**Following up** is the other half. A short message after a set number of quiet days shows interest and often tells you whether the role is still open. The number of days is a trade-off. Too short, and you write to people who have not yet opened their inbox. Too long, and the job is filled.

## How to use it

1. Add each application on the day you send it. A week later you will not remember the date.
2. Choose a follow-up time. Ten quiet days is a reasonable start.
3. Give rows with a planned step, such as a call, a date.
4. Begin each day with the rows at the top and do only those.
5. After one follow-up and another quiet stretch, set the row to "No reply" and let it go.
6. Once a month, look at the two rates and change one thing.

## A worked example

You have sent 20 applications. Twelve are still at "applied", sent 2, 3, 5, 6, 8, 9, 11, 12, 15, 18, 22 and 27 days ago. Of the other eight, one has an interview coming, one was rejected after an interview, two were rejected, one replied with a question and three are closed as no reply.

- Replies: 1 + 1 + 2 + 1 = 5 of 20, a reply rate of 25%.
- Interviews: 2 of 20, an interview rate of 10%.
- With a 10-day wait, the applications sent 11 or more days ago need a message: 6 of them.

Two of the five replies led to an interview. That is a fair share, so the resume seems to work for the people who read it. Sending better-matched applications will help more than rewriting everything.

## Checked with the tools

The counts and rates are from `summarise()` in `src/lib/everyday/job-application-tracker.ts`, which runs the page. The chart uses the same 20 applications and changes only the follow-up setting from 3 to 28 days.

<!-- fig:wait -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="With a 3-day wait 11 of the 12 quiet applications need a message, with 10 days 6, and with 21 days 2." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How the follow-up setting fills your day</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How the follow-up setting fills your day</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--line)"/><text x="52" y="258" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="207.8" y2="207.8" style="stroke:var(--line)"/><text x="52" y="211.8" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="161.5" y2="161.5" style="stroke:var(--line)"/><text x="52" y="165.5" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="115.3" y2="115.3" style="stroke:var(--line)"/><text x="52" y="119.3" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="69" y2="69" style="stroke:var(--line)"/><text x="52" y="73" text-anchor="end" style="fill:var(--muted)">10</text><line x1="97" x2="97" y1="254" y2="258" style="stroke:var(--muted)"/><text x="97" y="271" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="194.6" x2="194.6" y1="254" y2="258" style="stroke:var(--muted)"/><text x="194.6" y="271" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="292.2" x2="292.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="292.2" y="271" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="389.8" x2="389.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="389.8" y="271" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="487.4" x2="487.4" y1="254" y2="258" style="stroke:var(--muted)"/><text x="487.4" y="271" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Follow up after this many quiet days</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Things to do now</text><path d="M58 50.5L77.5 50.5L77.5 69L97 69L97 69L116.6 69L116.6 87.5L136.1 87.5L136.1 106L155.6 106L155.6 106L175.1 106L175.1 124.5L194.6 124.5L194.6 143L214.2 143L214.2 143L233.7 143L233.7 161.5L253.2 161.5L253.2 180L272.7 180L272.7 180L292.2 180L292.2 180L311.8 180L311.8 198.5L331.3 198.5L331.3 198.5L350.8 198.5L350.8 198.5L370.3 198.5L370.3 217L389.8 217L389.8 217L409.4 217L409.4 217L428.9 217L428.9 217L448.4 217L448.4 235.5L467.9 235.5L467.9 235.5L487.4 235.5L487.4 235.5L507 235.5L507 235.5L526.5 235.5L526.5 235.5L546 235.5L546 254" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>summarise() in src/lib/everyday/job-application-tracker.ts for the 20 applications in this guide.</figcaption></figure>
<!-- /fig:wait -->

At 3 days, 11 messages are due at once, and most would go to companies that have hardly started. At 10 days there are 6, at 14 days 4 and at 21 days 2. Pick a setting that gives you a list you can finish today.

## Where it is used

- **Job seekers** with more than a handful of applications open.
- **Students** applying for internships or graduate programmes with fixed dates.
- **Freelancers**, who can log pitches the same way, with "offer" as a signed job.
- **Scholarship and grant applications**, which have the same stages and the same silence.

## Common mistakes

- **Comparing your rate with a number from the internet.** Fields and countries differ too much. Compare with your own last month.
- **Changing everything at once.** If you change the resume, the roles and the letter together, you cannot tell what helped.
- **Following up again and again.** One polite message is enough, two at most.
- **Judging by a tiny sample.** With 5 applications, one reply more or less moves the rate by 20 points.

## Questions people ask

**What if the advert says not to contact them?** Then do not. Set a longer wait and let the row close by itself.

**Email or phone?** Email, unless they called you first. It lets people answer when it suits them.

**Should I tell them about another offer?** Yes, if it is real and you have a date to answer by. It is a polite reason to ask where they stand.
