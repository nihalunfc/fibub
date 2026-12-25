---
name: Baluster spacing
num: 4497
shelf: everyday
code: T2197
section: woodwork
title: "Baluster spacing calculator: how many balusters and what gap?"
summary: "Work out how many balusters a deck or stair railing needs and the exact gap and on-centre spacing, so a 4 in (100 mm) sphere cannot pass. Check local code."
status: live
ads: false
order: 4497
icon: sliders
works: offline
updated: 2026-12-08
related: [deck-calculator, stair-calculator, fence-calculator, fraction-calculator]
sources:
  - "The 4 in (100 mm) sphere rule is the common residential guard requirement (for example the International Residential Code, section R312). Not re-opened on 2026-12-08: it varies by country, state and city, and stairs, tall drops and commercial buildings can differ. Check your local building code and the official source."
  - "The spacing is fibub's own arithmetic: n balusters of width w in a clear run L leave n + 1 equal gaps, g = (L - n x w) / (n + 1), and n is the fewest whole number that keeps g under the limit."
flow:
  - { icon: ruler, label: "Measure" }
  - { icon: calculator, label: "Count" }
  - { icon: check, label: "Gap" }
  - { icon: table, label: "Mark" }
---

## What it does

This tool tells you how many balusters (spindles) to buy for a railing between two posts, and exactly where each one goes. You type the clear length between the posts, the width of one baluster and the biggest gap allowed. It finds the fewest balusters that keep every gap under the limit, then shares the leftover space into equal gaps, so the rail looks even instead of ending in one odd space.

The usual limit is 4 inches (100 mm): a 4 in ball must not pass between balusters. That is a common rule for decks and stairs, but it is not the same everywhere, so check your local building code before you build. Nothing you type leaves your browser. For the rest of the project, see the [[deck-calculator]] for boards and joists and the [[stair-calculator]] for rise and run, and use the [[fraction-calculator]] when your tape reads in sixteenths.

## How to use it

1. Pick inches or millimetres.
2. Type the clear length between the posts: the open space from post face to post face (or post to wall), measured along the rail.
3. Type the baluster width. A 2x2 is really 1 1/2 in (38 mm) wide, and a 2x4 laid flat is 3 1/2 in.
4. Leave the gap limit at 4 in (100 mm) unless your local code says otherwise.
5. Read the number of balusters, the gap between them and the on-centre spacing. Press "Copy result" to paste it, or download the list of marks as a CSV file.
6. Open "Where to mark each baluster" and mark each centre on the rail, measured from the left post.

## What each setting does

- **Clear length between posts**: the open space the balusters share.
- **Baluster width**: how much of that space the balusters themselves use up.
- **Gap must stay under**: the sphere size. A gap exactly equal to the limit still lets the sphere through, so the tool keeps every gap strictly smaller.
- **Extra balusters**: adds one to three more than the minimum for a tighter, more solid look; every gap gets smaller.

## Worked example

A deck rail has 72 in clear between posts and uses 2x2 balusters, 1 1/2 in wide. With 12 balusters the gap would be (72 - 18) / 13 = 4.15 in, which lets a 4 in sphere through. With 13: 13 x 1.5 = 19.5 in of wood, 72 - 19.5 = 52.5 in left, shared by 14 gaps: **3.75 in (3 3/4 in)** each. On centre that is 3.75 + 1.5 = **5 1/4 in**, and the first baluster's centre sits 4 1/2 in from the post. Adding one extra baluster gives 14 balusters and gaps of 3.4 in (about 3 3/8 in).

## FAQs

**Is the 4 in rule the same everywhere?** No. Many residential codes use a 4 in sphere, but some places use other numbers, and stairs, high decks and public buildings can have extra rules. Check your local building code.

**Do I measure the gap to the post as well?** Yes. The gaps next to the posts count too; the tool makes them equal to the gaps between balusters.

**Can I use it on a sloped stair rail?** Measure the level (horizontal) length, because the sphere test is about the opening you can see from the side. Stair rules often have extra limits, so check the code for stairs.

**What if my balusters are not all one width?** Use the widest one as a safe choice, or work each section on its own.
