---
title: "How much food to ask for at a potluck: dishes per course and guest"
seoTitle: "How many dishes a potluck needs for your guests"
summary: "A simple way to decide how many mains, sides, desserts and drinks a potluck needs, how to avoid ten desserts, and how to cover dietary needs without a fuss."
tools: [potluck-planner, party-food-calculator, recipe-scaler, grocery-list-maker]
updated: 2026-12-08
sources:
  - "Servings per guest (mains 1, sides 1.5, desserts 1, drinks 1.5) and 8 servings per shared dish are common planning estimates chosen by fibub, not an official standard and not re-opened on 2026-12-08. For food safety (keeping food hot or cold), check the official source in your country."
---

A potluck is cheap and friendly, but only if the food adds up: not five salads and no main. This guide shows a simple way to decide how many dishes of each kind to ask for, and how to keep the list balanced as people sign up. To build the sheet for your event, use the [[potluck-planner]]. If you are cooking a big dish yourself, the [[recipe-scaler]] changes its amounts to feed the group, the [[party-food-calculator]] helps when you buy all the food, and the [[grocery-list-maker]] turns your own dish into a shopping list.

## What it is

The idea is to count servings, not dishes. First decide how many servings each guest will eat from each course. A reasonable start is one serving of a main, one and a half of sides and salads (people take a little of several), one of dessert, and one and a half drinks. Multiply by the number of guests to get the servings needed per course.

Then think about how big a shared dish is. A standard casserole or tray feeds about eight, so divide the servings needed by 8 and round up to get the number of dishes to ask for. Rounding up matters: a potluck should run a bit over rather than under.

Finally, list what is signed up. The gap between servings needed and servings promised shows where help is wanted. A course with no gap is covered and can be closed to new sign-ups.

Dietary needs sit alongside this. If a guest is vegetarian, vegan, avoids gluten or has a nut allergy, they need at least a main or a few sides they can safely eat. Tags on each dish make that visible, and a label on the table helps everyone.

## How to use it

1. Decide the guest count and the dish size.
2. Ask in your invite for the course you most need, rather than leaving it open.
3. Record each reply, with who, dish, servings and tags.
4. Update the invite when a course is covered ("mains are done, we still need drinks").
5. Print the sheet or copy it into the group chat.

## A worked example

20 guests, 8 servings a dish. Mains: 20 servings, so 3 dishes. Sides: 30 servings, so 4 dishes. Desserts: 20 servings, 3 dishes. Drinks: 30 servings, 4 dishes. Together that is 14 dishes. For 8 guests it is 1 main, 2 sides, 1 dessert and 2 drinks: 6 dishes, since each course rounds up. If Asha signs up a lasagne for 8 servings, 12 servings of mains (2 dishes) are still needed.

## Checked with the tools

Every number above was run through the planner's own code (`src/lib/everyday/potluck-planner.ts`) in Node: `slots(20, per, 8)` gave 3, 4, 3 and 4 dishes for the four courses (14 in all); `slots(8, per, 8)` gave 1, 2, 1 and 2; and `summary()` showed a gap of 12 mains servings after the lasagne.

The chart asks `slots()` for 4 to 60 guests.

<!-- fig:dishes -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 338" role="img" aria-label="Dishes needed per course by guests: at 20 guests it is 3 mains, 4 sides, 3 desserts and 4 drinks; at 60 guests it is 8 mains, 12 sides, 8 desserts and 12 drinks. Sides and drinks share one line shape and mains and desserts another." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Dishes to ask for, by number of guests (8 servings a dish)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Dishes to ask for, by number of guests (8 servings a dish)</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--line)"/><text x="52" y="296" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="241.6" y2="241.6" style="stroke:var(--line)"/><text x="52" y="245.6" text-anchor="end" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="191.2" y2="191.2" style="stroke:var(--line)"/><text x="52" y="195.2" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="140.8" y2="140.8" style="stroke:var(--line)"/><text x="52" y="144.8" text-anchor="end" style="fill:var(--muted)">7.5</text><line x1="58" x2="546" y1="90.3" y2="90.3" style="stroke:var(--line)"/><text x="52" y="94.3" text-anchor="end" style="fill:var(--muted)">10</text><line x1="110.3" x2="110.3" y1="292" y2="296" style="stroke:var(--muted)"/><text x="110.3" y="309" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="197.4" x2="197.4" y1="292" y2="296" style="stroke:var(--muted)"/><text x="197.4" y="309" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="284.6" x2="284.6" y1="292" y2="296" style="stroke:var(--muted)"/><text x="284.6" y="309" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="371.7" x2="371.7" y1="292" y2="296" style="stroke:var(--muted)"/><text x="371.7" y="309" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="458.9" x2="458.9" y1="292" y2="296" style="stroke:var(--muted)"/><text x="458.9" y="309" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="546" x2="546" y1="292" y2="296" style="stroke:var(--muted)"/><text x="546" y="309" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="58" x2="546" y1="292" y2="292" style="stroke:var(--muted)"/><text x="302" y="330" text-anchor="middle" style="fill:var(--ink)">Guests</text><text transform="translate(14 171) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Dishes</text><path d="M58 271.8L75.4 251.7L92.9 251.7L110.3 251.7L127.7 231.5L145.1 231.5L162.6 231.5L180 211.3L197.4 211.3L214.9 191.2L232.3 191.2L249.7 191.2L267.1 171L284.6 171L302 171L319.4 150.8L336.9 150.8L354.3 130.7L371.7 130.7L389.1 130.7L406.6 110.5L424 110.5L441.4 110.5L458.9 90.3L476.3 90.3L493.7 70.2L511.1 70.2L528.6 70.2L546 50" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 271.8L75.4 251.7L92.9 251.7L110.3 251.7L127.7 231.5L145.1 231.5L162.6 231.5L180 211.3L197.4 211.3L214.9 191.2L232.3 191.2L249.7 191.2L267.1 171L284.6 171L302 171L319.4 150.8L336.9 150.8L354.3 130.7L371.7 130.7L389.1 130.7L406.6 110.5L424 110.5L441.4 110.5L458.9 90.3L476.3 90.3L493.7 70.2L511.1 70.2L528.6 70.2L546 50" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 271.8L75.4 271.8L92.9 271.8L110.3 251.7L127.7 251.7L145.1 251.7L162.6 251.7L180 231.5L197.4 231.5L214.9 231.5L232.3 231.5L249.7 211.3L267.1 211.3L284.6 211.3L302 211.3L319.4 191.2L336.9 191.2L354.3 191.2L371.7 191.2L389.1 171L406.6 171L424 171L441.4 171L458.9 150.8L476.3 150.8L493.7 150.8L511.1 150.8L528.6 130.7L546 130.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><path d="M58 271.8L75.4 271.8L92.9 271.8L110.3 251.7L127.7 251.7L145.1 251.7L162.6 251.7L180 231.5L197.4 231.5L214.9 231.5L232.3 231.5L249.7 211.3L267.1 211.3L284.6 211.3L302 211.3L319.4 191.2L336.9 191.2L354.3 191.2L371.7 191.2L389.1 171L406.6 171L424 171L441.4 171L458.9 150.8L476.3 150.8L493.7 150.8L511.1 150.8L528.6 130.7L546 130.7" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Sides and salads</text><line x1="199.2" x2="211.2" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="215.2" y="40" style="fill:var(--muted)">Drinks</text><line x1="268.4" x2="280.4" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="284.4" y="40" style="fill:var(--muted)">Mains</text><line x1="330.4" x2="342.4" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:2 3"/><text x="346.4" y="40" style="fill:var(--muted)">Desserts</text><text class="fibub-mark" x="546" y="330" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Dish slots from slots() in src/lib/everyday/potluck-planner.ts: guests times servings per guest (mains 1, sides 1.5, desserts 1, drinks 1.5) divided by 8 servings a dish, rounded up. Sides and drinks overlap on the chart because they use the same 1.5 servings; so do mains and desserts at 1.</figcaption></figure>
<!-- /fig:dishes -->

The lines step upward because the answer is rounded up to whole dishes. Sides and drinks, and mains and desserts, follow the same numbers because they use the same servings per guest.

## Where it is used

- **Offices and schools** with a lunch for the team or class.
- **Family gatherings and street parties** where people bring what they cook best.
- **Community events** where a printed sheet on a board lets people sign up.
- **Teams planning a big shared meal** who want a gentle way to balance the dishes.

## Common mistakes

- **Counting dishes, not servings.** One small salad is not the same as a tray of rice.
- **Rounding down.** A little extra is better than not enough.
- **Leaving drinks to the end.** They are easy to forget and always needed.
- **Not asking about allergies.** Tag dishes with nuts clearly. Ask guests directly.
- **Ignoring food safety.** Keep hot food hot and cold food cold; check the official source in your country.

## Questions people ask

**What if people bring more than needed?** Great: freeze or share leftovers within safe times.

**Can I ask for specific dishes?** Yes: set the course in your invite and keep your sheet up to date.

**Is the sheet stored anywhere?** Only in this browser if you tick the keep box. Nothing is sent anywhere.
