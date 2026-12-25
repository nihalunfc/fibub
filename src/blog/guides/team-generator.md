---
title: "How to make fair teams: why random is not always even"
summary: "Why a plain shuffle can give lopsided teams, how dealing the strongest players first evens them out, and how to keep two people apart without ruining the draw."
tools: [team-generator, group-maker, tournament-bracket-maker, league-table]
updated: 2026-12-06
sources:
  - "Random choices use the browser's crypto.getRandomValues (Web Crypto API, MDN, checked 2026-12-08) with rejection sampling, so every arrangement is equally likely. Balancing is fibub's own method: people are placed strongest first, each on the team with the lowest average skill so far. Everything else is standard arithmetic, no outside rates."
---

Picking teams by pulling names out of a hat feels fair, and in the long run it is. But on any single day a shuffle can put your three best players together. This guide explains why that happens, how skill-balanced dealing avoids it, and what to expect when the numbers do not divide evenly. It is for coaches, teachers, party hosts and anyone who has to say "you're on the red team". For classroom groups with no skill scores, [[group-maker]] is lighter; once the teams exist, run the matches with [[tournament-bracket-maker]] and keep the scores in [[league-table]].

## What it is

A fair split has two parts: **team sizes** and **team strength**.

**Sizes.** With n people and k teams, each team gets either floor(n / k) or one more. That is why 10 people in "teams of 4" give three teams of 4, 3 and 3. Nobody is left alone, and no team is more than one person bigger than another. The number of teams is n divided by the size, rounded up.

**Strength.** If every person has a skill score from 1 to 5, a team's **average skill** is its total divided by its head count. Because teams can differ in size by one, averages are the fair comparison, not totals.

**Fully random** means every possible split is equally likely, so it ignores skill. The tool uses your browser's secure random generator, with a method that avoids the small bias of the usual "random number modulo n" shortcut.

**Balanced** means people are lined up from strongest to weakest and each one joins the team with the lowest average so far. This is a greedy method: simple, quick and very good in practice, though it does not promise the mathematically perfect split every time. People with the same score are shuffled first, so you still get a new draw on each press.

## How to use it

1. Paste names, one per line. A single line separated by commas also works.
2. Add a skill after a colon for balanced teams, such as `Cy: 4`. No number means 3.
3. Choose a number of teams or a team size.
4. Pick Balanced by skill or Fully random.
5. Under Keep apart, write people who must not share a team, one group per line, like `Ann + Fay`.
6. Press Shuffle until you are happy, then Copy or Print.

## A worked example

Ten players: Ann 5, Ben 5, Cy 5, Dee 4, Eve 3, Fay 3, Gus 2, Hal 2, Ivy 1, Jo 1. The skills add up to 31, so the overall average is 3.1. With "teams of 4" you get three teams, of 4, 3 and 3 people.

Balanced dealing gave totals of 9, 12 and 10 for teams of 3, 4 and 3, which is averages of 3.00, 3.00 and 3.33. The best and worst team are only 0.33 points apart, and that is the smallest gap these skills allow, since 31 does not split evenly.

Now add `Ann + Ben`. The two 5s must be on different teams, so the tool places them first, then deals the rest. The result stays balanced. If you ask for three people to be kept apart but only two teams, it tells you it cannot be done.

## Checked with the tools

We ran this exact squad through the tool's own code (`makeTeams()` in `src/lib/gaps/team-generator.ts`) 3,000 times in each mode, with a seeded random source so the chart repeats. The chart shows how far apart the best and worst team averages were.

<!-- fig:spread -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="Over 3000 shuffles of ten players into three teams, a fully random split averages a 1.53 point gap between the best and worst team; the balanced split averages 0.33." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How uneven the teams come out</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How uneven the teams come out</text><line x1="58" x2="546" y1="250.6" y2="250.6" style="stroke:var(--line)"/><text x="52" y="254.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.3" y2="203.3" style="stroke:var(--line)"/><text x="52" y="207.3" text-anchor="end" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="156" y2="156" style="stroke:var(--line)"/><text x="52" y="160" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="108.7" y2="108.7" style="stroke:var(--line)"/><text x="52" y="112.7" text-anchor="end" style="fill:var(--muted)">75</text><line x1="58" x2="546" y1="61.4" y2="61.4" style="stroke:var(--line)"/><text x="52" y="65.4" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Gap between best and worst team average skill (points)</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of shuffles (%)</text><path d="M58 250.6L106.8 236.3L155.6 236.1L204.4 231L253.2 224.7L302 227.9L350.8 233L399.6 233L448.4 235.3L497.2 232.7L546 227" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 250.6L106.8 61.4L155.6 250.6L204.4 250.6L253.2 250.6L302 250.6L350.8 250.6L399.6 250.6L448.4 250.6L497.2 250.6L546 250.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Fully random</text><line x1="170.4" x2="182.4" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="186.4" y="40" style="fill:var(--muted)">Balanced by skill</text><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Ten made-up players (skills 5, 5, 5, 4, 3, 3, 2, 2, 1, 1) split into three teams of 4, 3 and 3, 3000 times each way with the tool's makeTeams(). Each line shows how often the best and worst team averages were that far apart. A seeded random source was used so the chart repeats.</figcaption></figure>
<!-- /fig:spread -->

Fully random splits averaged a gap of about 1.5 points between best and worst team, and some were over 3.5 points (one team full of 5s and another of 1s and 2s). Balanced splits were never more than 0.33 points apart.

## Where it is used

- **School sport and PE.** Even sides keep the game fun for everyone, and a hidden score means nobody is called "the weak team".
- **Hackathons and group projects.** Spread people with experience across teams instead of letting friends clump together.
- **Quiz nights and parties.** Keep couples apart for a laugh, or keep the one quiz expert from winning every round.
- **Volunteer rotas.** Split shifts so each crew has a mix of first-timers and regulars.

## Common mistakes

- **Comparing totals when sizes differ.** A team of four with a total of 12 is not stronger than a team of three with 10. Compare averages.
- **Scoring people in public.** Skill scores can sting. Keep the list private and share only the teams.
- **Over-using keep-apart pairs.** Every pair is a rule the dealing must obey. Many rules with few teams may have no answer.
- **Expecting the same teams twice.** Each press is a new draw by design. If you like a result, copy it before pressing again.

## Questions people ask

**Is balanced still random?** Partly. Who ends up with whom is still unpredictable, but the totals are steered to be close.

**What if the skills are guesses?** Then the balance is only as good as the guesses. Rough 1 to 5 scores are enough for a friendly game.

**Why not make the teams exactly equal?** Often it is impossible: with a total of 31 points and three teams there is always a leftover point. The goal is the smallest gap.
