---
title: "How to fit a recipe on an index card without tiny print"
seoTitle: "How to fit a recipe on an index card"
summary: "How much recipe fits on a 4x6, 3x5 or A6 card, how text size shrinks as the method grows, and how to write steps short enough to read at the stove."
tools: [recipe-card-maker, recipe-scaler, party-food-calculator]
updated: 2026-12-06
sources:
  - "Card sizes: 4 x 6 in (288 x 432 pt), 3 x 5 in (216 x 360 pt), A6 (105 x 148 mm), US Letter and A4 as defined in ISO 216 and common US paper sizes. The layout is fibub's own."
---

A recipe card has to be read with floury hands, from a metre away, in poor light. That is the real design brief, and it explains why a card with six-point text, however neat, ends up in the drawer. This guide looks at how much recipe a card holds, what happens to the text size as you add steps, and how to write a method that stays readable. The [[recipe-card-maker]] lays the card out and writes the PDF. Scale the quantities for your number of guests first with the [[recipe-scaler]], and plan a whole menu with the [[party-food-calculator]].

## What it is

A card is a fixed rectangle, so a longer recipe can only fit by shrinking the text. The tool works the way a careful person would. It starts at a comfortable size, 11 pt on a small card or 13 pt on a full page, and lowers it by half a point at a time until everything fits. If it reaches 6.5 pt and the recipe still does not fit, it stops shrinking and spreads the text over a second card marked "1 of 2".

The sizes it works with, in points (72 pt to an inch):

- **4 x 6 inch**: 288 x 432 pt, the usual recipe-box card.
- **3 x 5 inch**: 216 x 360 pt, the classic index card.
- **A6**: 105 x 148 mm, the nearest metric card.
- **Full page**: US Letter or A4, for a binder or the fridge door.

A wide (landscape) card puts ingredients in a left column and the method beside it, which uses the width well. A tall card stacks them. The cards have an 18 pt margin so a printer does not clip the edge; full pages use 40 pt.

## How to use it

1. Type the title, who it is from, the servings and the times.
2. Put one ingredient on each line. Keep the quantity first, such as "1 cup red lentils".
3. Put one step on each line. If you paste numbered steps, the old numbers are removed and the tool renumbers them.
4. Choose the card size and wide or tall, and read the status line: it says whether the recipe fits and at what text size.
5. If the text is small, shorten the steps or move up a size, then press "Download PDF" and print at 100%.

## A worked example

Take a red lentil soup with 9 ingredients and 8 steps (for example "Rinse the lentils until the water runs clear" through "Serve hot with bread"), plus a one-line note. The tool settles on these sizes, all on a single card:

| Card | Text size |
|---|---|
| 3 x 5 in, wide | 7.5 pt |
| 3 x 5 in, tall | 8 pt |
| 4 x 6 in, wide or tall | 10 pt |
| A6, wide | 10.5 pt |
| Full A4 page | 13 pt |

So a recipe of this length is comfortable on a 4 x 6 card and cramped on a 3 x 5. The banana bread sample in the tool, with 7 ingredients and 5 steps, fits at 8.5 pt on a 3 x 5 card and a full 11 pt on a 4 x 6 or A6.

## Checked with the tools

To find where each size runs out, the script takes the banana bread sample and grows its method from 5 steps to 35, each extra step about ten words. For four card sizes it asks the tool's own PDF function what text size it settles on and how many cards it needs.

<!-- fig:fit -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="With the 5-step sample, a 4 x 6 inch wide card uses 11 pt and a 3 x 5 inch card 8.5 pt. As steps are added every size shrinks toward 6.5 pt, and a line that is flat at 6.5 pt means the recipe needs a second card." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Text size the card needs as the method gets longer</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Text size the card needs as the method gets longer</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="216.5" y2="216.5" style="stroke:var(--line)"/><text x="52" y="220.5" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="161" y2="161" style="stroke:var(--line)"/><text x="52" y="165" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="105.5" y2="105.5" style="stroke:var(--line)"/><text x="52" y="109.5" text-anchor="end" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">14</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="139.3" x2="139.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="139.3" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="220.7" x2="220.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="220.7" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="464.7" x2="464.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="464.7" y="289" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="546" x2="546" y1="272" y2="276" style="stroke:var(--muted)"/><text x="546" y="289" text-anchor="middle" style="fill:var(--muted)">35</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Steps in the method</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Text size (pt)</text><line x1="58" x2="546" y1="258.1" y2="258.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="253.10000000000002" text-anchor="end" style="fill:var(--muted)">smallest size, 6.5 pt</text><path d="M58 133.3L74.3 133.3L90.5 147.1L106.8 161L123.1 174.9L139.3 174.9L155.6 188.8L171.9 202.6L188.1 216.5L204.4 230.4L220.7 244.3L236.9 244.3L253.2 258.1L269.5 258.1L285.7 258.1L302 258.1L318.3 258.1L334.5 258.1L350.8 258.1L367.1 258.1L383.3 258.1L399.6 258.1L415.9 258.1L432.1 258.1L448.4 258.1L464.7 258.1L480.9 258.1L497.2 258.1L513.5 258.1L529.7 258.1L546 258.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 202.6L74.3 216.5L90.5 216.5L106.8 230.4L123.1 244.3L139.3 258.1L155.6 258.1L171.9 258.1L188.1 258.1L204.4 258.1L220.7 258.1L236.9 258.1L253.2 258.1L269.5 258.1L285.7 258.1L302 258.1L318.3 258.1L334.5 258.1L350.8 258.1L367.1 258.1L383.3 258.1L399.6 258.1L415.9 258.1L432.1 258.1L448.4 258.1L464.7 258.1L480.9 258.1L497.2 258.1L513.5 258.1L529.7 258.1L546 258.1" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 133.3L74.3 133.3L90.5 147.1L106.8 147.1L123.1 161L139.3 174.9L155.6 188.8L171.9 202.6L188.1 216.5L204.4 216.5L220.7 230.4L236.9 244.3L253.2 258.1L269.5 258.1L285.7 258.1L302 258.1L318.3 258.1L334.5 258.1L350.8 258.1L367.1 258.1L383.3 258.1L399.6 258.1L415.9 258.1L432.1 258.1L448.4 258.1L464.7 258.1L480.9 258.1L497.2 258.1L513.5 258.1L529.7 258.1L546 258.1" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round;stroke-dasharray:2 3"/><path d="M58 77.8L74.3 77.8L90.5 77.8L106.8 77.8L123.1 77.8L139.3 77.8L155.6 77.8L171.9 77.8L188.1 77.8L204.4 77.8L220.7 77.8L236.9 77.8L253.2 77.8L269.5 77.8L285.7 77.8L302 77.8L318.3 91.6L334.5 91.6L350.8 105.5L367.1 119.4L383.3 119.4L399.6 133.3L415.9 133.3L432.1 147.1L448.4 147.1L464.7 161L480.9 161L497.2 174.9L513.5 174.9L529.7 188.8L546 188.8" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:8 3"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">4 x 6 in wide</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="193.6" y="40" style="fill:var(--muted)">3 x 5 in wide</text><line x1="297.2" x2="309.2" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:2 3"/><text x="313.2" y="40" style="fill:var(--muted)">A6 wide</text><line x1="373.6" x2="385.6" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:8 3"/><text x="389.6" y="40" style="fill:var(--muted)">US Letter page</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The Recipe card maker's banana bread sample with its method grown from 5 to 35 steps (about 10 words each), run through cardPdf() for four sizes. Each line is the text size the tool settles on, and the line goes flat at the smallest size, 6.5 pt, once the recipe no longer fits one card (the tool then adds a second card). Wide cards put the ingredients beside the method; the page is tall. Sizes from SIZES in the tool.</figcaption></figure>
<!-- /fig:fit -->

On a 4 x 6 wide card the recipe stays on one card up to 17 steps, on A6 up to 18, and on the 3 x 5 only up to 10. The full page keeps 13 pt past 35 steps. By 15 steps, the 4 x 6 card is down to 7 pt and the 3 x 5 has hit its 6.5 pt floor; by 35 steps the 4 x 6 and A6 need 2 cards and the 3 x 5 needs 3. These numbers use short, even steps, so a recipe with a few long paragraphs will fit fewer.

## Where it is used

- **Family recipe boxes**, where a handwritten card becomes a printed copy that survives spills.
- **Gifts and weddings**, such as a recipe card for each guest, in a size that fits a standard box.
- **Cookbook and blog drafts**, to check how long a method really is.
- **Teaching kitchens and clubs**, where each station gets its own full-page card.
- **Meal prep**, with a stack of cards printed after scaling a recipe up.

## Common mistakes

- **Writing paragraphs.** One action per line reads quickly and wraps better.
- **Choosing 3 x 5 for a long recipe.** The status shows tiny print; use 4 x 6 or split into two cards on purpose.
- **Printing "fit to page".** That changes the card size. Print at 100% or "actual size".
- **Leaving quantities at the end.** "Flour, 1 1/2 cups" is harder to scan than "1 1/2 cups flour".
- **Forgetting special characters.** The standard PDF font covers Western European letters, and the tool lists anything it had to leave out.

## Questions people ask

**What is the smallest text that is still readable?** The tool's floor is 6.5 pt, which is small. If you need to read the card at arm's length, aim for 9 pt or more, which means a bigger card or a shorter method.

**Can I make a card double-sided?** Not directly. A recipe that overflows becomes a second card, which you can print on the back.

**Does the tool keep my recipes?** No. Download the PDF or copy the text to keep them.
