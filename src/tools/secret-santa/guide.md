---
name: Secret Santa
num: 3554
shelf: everyday
code: T1454
section: random-games
title: "Secret Santa: draw names online with private links"
summary: "Draw Secret Santa names fairly, keep couples apart, and share the results by passing a screen round or sending private links the organiser cannot read. Nothing is stored or sent."
seoTitle: "Secret Santa name generator, free and private"
status: live
ads: false
order: 3554
icon: star
works: offline
updated: 2026-12-07
related: [spin-the-wheel, group-maker, gift-budget-planner, fair-division]
sources:
  - "The draw picks a random one-to-one pairing with nobody drawing themselves (a derangement), using the browser's crypto.getRandomValues for randomness, checked 2026-12-07."
flow:
  - { icon: pencil, label: "Names" }
  - { icon: target, label: "Draw" }
  - { icon: link, label: "Share" }
---

## What it does

Secret Santa is a gift game where each person secretly buys a present for one other person. This tool makes the draw for you. Add the names, say who should not get whom (couples, housemates), set a budget and a date note, and press Draw. Nobody gets themselves, and every valid draw is equally possible, using the browser's secure random numbers.

Three ways to share the result are built in. You can pass one screen round the group so each person sees only their own name. You can send each person a private link, built so you, the organiser, never see who got whom. Or you can open a list for the organiser to print. To pick the budget first use [[gift-budget-planner]], and for other random choices try [[spin-the-wheel]] or [[group-maker]].

## How to use it

1. Type the names, one per line. At least 3 are needed.
2. Optionally add pairs to keep apart, such as Asha + Ben, one per line.
3. Add a budget and a date or note if you like, then press Draw names.
4. Choose how to share: pass the screen, copy private links, or use the organiser list.

## What each setting does

- **Exclusions**: pairs who will not be matched, in either direction.
- **Budget and note**: shown to each giver along with their person.
- **Pass the screen round**: one name at a time, hidden again before the next person looks.
- **Private links**: each link holds one person's answer in the part after the # sign. That part is never sent to a server. It is scrambled with a random key, so a quick glance will not reveal it, but it is not strong security.
- **Organiser list**: the full list, to print or copy. Skip it if you want to be surprised too.

## Worked example

Five friends, Asha, Ben, Cleo, Dan and Eli, with Asha and Ben as a pair. Press Draw names. Five links appear, each one opens to a short note such as "Hi Cleo, you are the Secret Santa for Dan". Asha will never get herself or Ben, and no name is drawn twice.

## FAQs

**Can I see who got whom if I send links?** Not unless you open them. The organiser list is a separate tab, so just do not open it.

**What if the draw is impossible?** Too many exclusions can make a fair draw impossible. The tool tells you, and you can remove a pair.

**Is anything stored?** No. The names stay on this page, nothing is uploaded, and refreshing the page forgets them.

**Do links stop working?** Links hold the answer in themselves, so they keep working as long as the site address does.
