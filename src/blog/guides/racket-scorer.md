---
title: "How scoring works in tennis, badminton, table tennis, pickleball and squash"
seoTitle: "How scoring works in five racket sports, explained"
summary: "Plain rules for counting points in tennis, badminton, table tennis, pickleball and squash: deuce, win by two, caps, tie-breaks and who serves next."
tools: [racket-scorer, scoreboard, darts-scorer, tournament-bracket-maker]
updated: 2026-12-06
sources:
  - "Tennis: ITF Rules of Tennis (itftennis.com, rules and regulations page): points 15-30-40, deuce and advantage, set to 6 games by 2, 7-point tie-break at 6-6. Page link recorded 2026-12-08; the page could not be opened by the builder that day, so check the official source."
  - "Badminton: BWF Laws of Badminton (bwfbadminton.com, laws and regulations): rally scoring, 21 points, 2-point lead, 30 is the cap. Page link recorded 2026-12-08, not re-read that day; check the official source."
  - "Table tennis: ITTF Laws of Table Tennis (ittf.com, rules): game to 11, 2-point lead, serve changes every 2 points and every point from 10-10. Page link recorded 2026-12-08, not re-read that day; check the official source."
  - "Pickleball: USA Pickleball Official Rulebook (usapickleball.org): side-out scoring, server number 1 and 2, start 0-0-2, game to 11 by 2. Rally scoring and games to 15 or 21 are offered for casual and tournament variants. Page link recorded 2026-12-08, not re-read that day; check the official source."
  - "Squash: World Squash Rules of Singles Squash (worldsquash.com): point-a-rally to 11 with a 2-point lead, best of 5 games. Page link recorded 2026-12-08, not re-read that day; check the official source."
---

Anyone who has watched a friendly match stall over "whose serve is it?" knows that racket-sport scoring is full of small rules. This guide explains the counting in five sports in plain words, for players, parents and umpires-for-the-afternoon. The rules here are a summary, and your league or tournament may change details, so check the governing body's current rules for any competition that matters. For simple counting without rules use the [[scoreboard]], to keep a darts game try the [[darts-scorer]], and to draw a knockout for the whole group use the [[tournament-bracket-maker]].

## What it is

Most racket sports score in one of two ways.

**Rally scoring** means every rally gives a point to whoever wins it, whether they served or not. Badminton, table tennis and squash all work like this. A game goes to a target number (21 or 11) and you must also be **2 points ahead**, so 11-10 is not over but 12-10 is.

**Side-out scoring** is used in traditional pickleball: only the serving side can score. If the server wins the rally, they get a point and serve again; if they lose it, the serve passes on and nobody scores.

Tennis is its own system. Points inside a game are called 0 (love), 15, 30 and 40, and the player needs four points and a 2-point lead to win the game. At 40-40 it is **deuce**; the next point gives **advantage**, and if the player with advantage loses the next rally it goes back to deuce. A set is first to 6 games with a lead of 2. At 6-6 a **tie-break** is played to 7 points, again winning by 2, and the winner takes the set 7-6.

The sports compared:

- **Badminton**: 21 points, 2-point lead, but at 29-29 the next point wins, so the highest score is 30-29. The rally winner serves next.
- **Table tennis**: 11 points, 2-point lead. Each player serves two points in turn; from 10-10 the serve changes after every point.
- **Pickleball**: 11 points, win by 2, in doubles starting at 0-0-2 so the first team gets only one serve. Casual groups sometimes play to 15 or 21 or use rally scoring.
- **Squash**: 11 points, 2-point lead, best of 5 games. Whoever wins the rally serves next.

## How to use it

1. Choose the sport, then whether the match is one set or game, best of 3 or best of 5.
2. Type the two names if you like.
3. After every rally, press the button for the side that won it. Keep the [[racket-scorer|racket scoreboard]] where both sides can see it.
4. Read the big numbers, the serve marker and the call. In pickleball the call is the server's score, the receiver's score and the server number.
5. Use Undo last point if you tapped the wrong side, and New match to start again.

## A worked example

**Badminton.** Both sides reach 29-29. A normal game would go on until someone leads by 2, but here the next rally decides it: 30-29, game over.

**Table tennis serve at the end.** Player A serves the first two points, B the next two, and so on. At 10-10 the serve alternates every point. If A wins the next rally it is 11-10 and the game is not over; B serves, and if B wins it is 11-11 and A serves again.

**Pickleball doubles, side-out.** The call starts 0-0-2. If the other side wins the first rally, nobody scores, the serve passes and the call is 0-0-1 for the new serving team. If that team's server then wins two rallies in a row, the call becomes 2-0-1. If they lose the next rally the second player serves (2-0-2); if they lose again it is a side-out and the other team calls 0-2-1.

**Tennis tie-break serve.** The first server serves one point, then the serve changes every two points until someone reaches 7 with a 2-point lead.

## Checked with the tools

Every score and call above was run through the scorer's own rules (`point()`, `newMatch()`, `pickleCall()` and `ttServer()` in `src/lib/everyday/racket-scorer.ts`): badminton at 29-29 then one more point gave a 30-29 win; the table tennis server alternated every point from 10-10; the pickleball calls ran 0-0-2, 0-0-1, 2-0-1, 2-0-2 and 0-2-1; and the tennis tie-break served in the 1, 2, 2, 2 pattern.

The chart is a simulation, not real match data. We let side A win each rally with a chance from 50% to 70% and played 3,000 games per point through `point()`, one set in tennis and one game in the other sports, then plotted how often A wins the whole game.

<!-- fig:edge -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With a 60% chance on each rally, the stronger side wins a whole game about Tennis (one set) 96%, Badminton 91%, Table tennis 85%, Pickleball (side-out) 93%." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Chance the stronger side wins one game</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Chance the stronger side wins one game</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="198" y2="198" style="stroke:var(--line)"/><text x="52" y="202" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="124" y2="124" style="stroke:var(--line)"/><text x="52" y="128" text-anchor="end" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="180" x2="180" y1="272" y2="276" style="stroke:var(--muted)"/><text x="180" y="289" text-anchor="middle" style="fill:var(--muted)">55</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="424" x2="424" y1="272" y2="276" style="stroke:var(--muted)"/><text x="424" y="289" text-anchor="middle" style="fill:var(--muted)">65</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">70</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Chance A wins any single rally (%)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Chance A wins the game (%)</text><path d="M58 236.1L106.8 183.9L155.6 141L204.4 102.5L253.2 77.8L302 63.3L350.8 57.8L399.6 53L448.4 51.5L497.2 50.4L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 233.9L106.8 198.4L155.6 153.6L204.4 129.2L253.2 105.5L302 82.9L350.8 72.6L399.6 63L448.4 55.9L497.2 52.6L546 50.7" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 239.8L106.8 206.9L155.6 176.9L204.4 146.6L253.2 128.8L302 106.6L350.8 94.8L399.6 81.5L448.4 71.5L497.2 64.4L546 57.4" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 221.3L106.8 185.8L155.6 152.9L204.4 118.5L253.2 93.3L302 77L350.8 65.9L399.6 58.9L448.4 55.6L497.2 51.9L546 51.1" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Tennis (one set)</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="215.2" y="40" style="fill:var(--muted)">Badminton</text><line x1="290" x2="302" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="306" y="40" style="fill:var(--muted)">Table tennis</text><line x1="402.4" x2="414.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2"/><text x="418.4" y="40" style="fill:var(--muted)">Pickleball (side-out)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Simulated games, 3000 per point, played through the scorer's own point() rules with an even rally chance for each side. Not real match data. A small edge on each rally turns into a large edge over a whole game, and longer games (badminton to 21, a tennis set) magnify it more than games to 11.</figcaption></figure>
<!-- /fig:edge -->

An edge of 60% per rally turns into about 96% for a tennis set, 91% in badminton and 93% in side-out pickleball, but only about 85% in table tennis, which has the shortest games. The longer the game, the more it favours the stronger side. At 50% the pickleball line sits above 50 because the side that serves first can score first, which side-out scoring rewards.

## Where it is used

- **Club nights and school sports days**: a shared score that every player trusts.
- **Coaching**: a coach can replay a game and see where a lead was lost.
- **Learning the rules**: new players see why 29-29 in badminton ends differently from 10-10 in table tennis.

## Common mistakes

- **Stopping at 11-10 or 21-20.** You must lead by 2, except at the badminton cap of 30.
- **Scoring for the receiver in side-out pickleball.** Only the serving side scores.
- **Forgetting the serve swap at 10-10 in table tennis.** The serve changes after every point from then on.
- **Assuming local rules are official.** Leagues often use shorter sets, no-ad scoring or a different game target. Agree the format beforehand.

## Questions people ask

**What does "love" mean?** It is the tennis word for zero. "Love-15" is 0 to 15.

**Why does the scorer not track court sides?** It follows points, games, sets and the server. In pickleball the server stands on the right when their own score is even and on the left when it is odd.

**What if my league uses different rules?** Use the options in the scorer, such as the pickleball target and the last-set tie-break for tennis, and check the governing body's current rules for anything official.
