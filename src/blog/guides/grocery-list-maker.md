---
title: "Why shopping in aisle order saves time, and how a list sorts itself"
seoTitle: "Why shopping by aisle saves time in the supermarket"
summary: "Why a list grouped by supermarket aisle means one walk round the shop, how keyword sorting decides where each item goes, and how to write items it reads well."
tools: [grocery-list-maker, meal-planner, food-storage-times, party-food-calculator]
updated: 2026-12-06
sources:
 - "The aisle keyword list is fibub own and covers common groceries; items it does not know go to Other and you can move them. Nothing is sent anywhere."
---

A shopping list written in the order things came to mind sends you back and forth across the shop: milk at the back, then bread by the door, then back for the cheese you passed. Grouping the list by aisle turns that zig-zag into one loop. This article explains why that works, how the Grocery list maker decides which aisle an item belongs in, how it reads quantities, and how to write items so the sorting is right first time. It is for anyone who does the weekly shop or sends someone else with a list. Plan the week's food first in the [[meal-planner]], check how long the fresh things will keep with [[food-storage-times]], and for a party work out the quantities in the [[party-food-calculator]].

## What it is

**Why aisle order helps.** A supermarket is laid out in zones: fresh produce and bakery near the entrance, chilled dairy and meat along the walls, dry goods in the middle aisles, frozen near the tills, household and toiletries in their own corner. If your list follows those zones, every item you need in one zone is ticked before you leave it, and you never walk the same aisle twice.

**How the sorting works.** The tool has ten aisle groups: Produce, Bakery, Dairy and eggs, Meat and fish, Frozen, Pantry, Snacks and drinks, Household, Personal care and Other. Each group has a list of keywords. For each item it:

1. checks a short list of two-word phrases first ("ice cream", "peanut butter", "toilet paper", "dish soap"), so that "peanut butter" is not filed under nuts;
2. then looks at each word in order, also trying it without a plural "s" or "es", and uses the first word it knows;
3. puts anything it does not recognise in Other, where you can pick the right aisle from the drop-down.

**How quantities are read.** A number at the start ("6 bananas"), a number with a unit ("500 g flour", "2 tins chickpeas", "1 l milk") or "x2" at the end ("coffee x2") becomes the quantity; the rest is the item name. Lines, commas and semicolons all separate items.

## How to use it

1. Open the Grocery list maker and type or paste your items, one per line or separated by commas.
2. Press **Add to list**. Each item appears under its aisle heading with its quantity.
3. If an item is in the wrong aisle, change it in the drop-down beside it.
4. In the shop, tick items as they go in the basket. **Remove ticked** clears the ones you have.
5. Press **Copy as text** to paste the list into a chat, **Share** on a phone that offers it, or **Print**.
6. Tick **Remember this list on this device** only if you want the list kept in this browser; **Clear remembered list** wipes it.

## A worked example

Type these ten lines:

`6 bananas`, `1 l oat milk`, `peanut butter`, `2 tins chickpeas`, `frozen peas`, `sourdough loaf`, `dish soap`, `coffee x2`, `feta`, `kale`

The list comes back as:

- **Produce:** 6 Bananas, Kale
- **Bakery:** Sourdough loaf ("loaf" is a bakery word)
- **Dairy and eggs:** 1 l Oat milk ("milk" decides it; many shops shelve plant milks near dairy anyway)
- **Frozen:** Frozen peas ("frozen" is the first word it knows)
- **Pantry:** Peanut butter (caught by the phrase list), 2 tins Chickpeas
- **Snacks and drinks:** 2 Coffee
- **Household:** Dish soap
- **Other:** Feta

Ten items land in eight groups. Only "feta" is unknown, because the keyword list has "cheese" but not every kind of cheese. Move it to Dairy and eggs and the list is ready. Writing "feta cheese" would have sorted it straight away.

## Checked with the tools

The worked example was run through the tool's own `parseItems()` and `aisleOf()` (`src/lib/everyday/grocery.ts`) in Node, which gave the quantities and aisles above. For the chart we typed a made-up 40-item weekly list of common groceries, written the way people usually write them, and counted where the same functions put each one. 38 of the 40 land in a named aisle; the two in Other are "cheddar" (a kind of cheese the keyword list does not name) and "washing up liquid" (the list knows "dish soap" but not the British name). This is a test of our own list, not a survey of real shoppers. The test also caught a bug, now fixed: plurals such as "apples" and "grapes" lost their "es" and became "appl" and "grap", so they fell into Other; the tool now tries the word without "s" before trying it without "es".

<!-- fig:aisles -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 600 260" role="img" aria-label="Produce 11, Bakery 3, Dairy and eggs 4, Meat and fish 3, Frozen 3, Pantry 5, Snacks and drinks 4, Household 2, Personal care 3, Other 2" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Where a 40-item test list was sorted</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where a 40-item test list was sorted</text><line x1="58" x2="586" y1="214" y2="214" style="stroke:var(--line)"/><text x="52" y="218" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="586" y1="168.5" y2="168.5" style="stroke:var(--line)"/><text x="52" y="172.5" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="586" y1="123" y2="123" style="stroke:var(--line)"/><text x="52" y="127" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="586" y1="77.5" y2="77.5" style="stroke:var(--line)"/><text x="52" y="81.5" text-anchor="end" style="fill:var(--muted)">9</text><line x1="58" x2="586" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">12</text><line x1="84.4" x2="84.4" y1="214" y2="218" style="stroke:var(--muted)"/><text x="84.4" y="231" text-anchor="middle" style="fill:var(--muted)">Produce</text><line x1="137.2" x2="137.2" y1="214" y2="218" style="stroke:var(--muted)"/><text x="137.2" y="231" text-anchor="middle" style="fill:var(--muted)">Bakery</text><line x1="190" x2="190" y1="214" y2="218" style="stroke:var(--muted)"/><text x="190" y="231" text-anchor="middle" style="fill:var(--muted)">Dairy</text><line x1="242.8" x2="242.8" y1="214" y2="218" style="stroke:var(--muted)"/><text x="242.8" y="231" text-anchor="middle" style="fill:var(--muted)">Meat</text><line x1="295.6" x2="295.6" y1="214" y2="218" style="stroke:var(--muted)"/><text x="295.6" y="231" text-anchor="middle" style="fill:var(--muted)">Frozen</text><line x1="348.4" x2="348.4" y1="214" y2="218" style="stroke:var(--muted)"/><text x="348.4" y="231" text-anchor="middle" style="fill:var(--muted)">Pantry</text><line x1="401.2" x2="401.2" y1="214" y2="218" style="stroke:var(--muted)"/><text x="401.2" y="231" text-anchor="middle" style="fill:var(--muted)">Snacks</text><line x1="454" x2="454" y1="214" y2="218" style="stroke:var(--muted)"/><text x="454" y="231" text-anchor="middle" style="fill:var(--muted)">House</text><line x1="506.8" x2="506.8" y1="214" y2="218" style="stroke:var(--muted)"/><text x="506.8" y="231" text-anchor="middle" style="fill:var(--muted)">Care</text><line x1="559.6" x2="559.6" y1="214" y2="218" style="stroke:var(--muted)"/><text x="559.6" y="231" text-anchor="middle" style="fill:var(--muted)">Other</text><line x1="58" x2="586" y1="214" y2="214" style="stroke:var(--muted)"/><text x="322" y="252" text-anchor="middle" style="fill:var(--ink)">Aisle group</text><text transform="translate(14 123) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Items</text><circle cx="84.4" cy="47.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="137.2" cy="168.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="190" cy="153.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="242.8" cy="168.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="295.6" cy="168.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="348.4" cy="138.2" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="401.2" cy="153.3" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="454" cy="183.7" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="506.8" cy="168.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="559.6" cy="183.7" r="5" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="586" y="252" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Our own 40-item weekly list run through the tool's parseItems() and aisleOf(): 2 items (cheddar, washing up liquid) went to Other.</figcaption></figure>
<!-- /fig:aisles -->

## Where it is used

- **Weekly family shop.** Paste the whole list from a notes app and get it in walking order.
- **Shared homes.** Copy the sorted text into the group chat so whoever goes knows exactly what to get.

- **Small offices.** Kitchen and cleaning supplies sort into Pantry, Snacks and drinks and Household.

## Common mistakes

- **Very short names.** "Cheddar" or "feta" alone may land in Other. Add the kind of item ("feta cheese") or move it once.
- **Putting the quantity in the middle.** "Milk 2 litres" keeps "2 litres" in the name. Write "2 l milk" or "milk x2".
- **Commas inside an item.** "Bread, wholemeal" becomes two items. Write "wholemeal bread".
- **Forgetting the list is not saved.** Without the Remember box the list goes when the page closes. Copy it or tick the box first.

## Questions people ask

**Does the aisle order match my shop?** It follows a common layout, not any one chain. Shops differ, so treat the headings as zones and walk them in the order your shop uses.

**Why is orange juice under Snacks and drinks?** Drinks are grouped together because most shops keep juice, water and soft drinks in one aisle, even though oranges are produce.

**Is my list sent anywhere?** No. Sorting happens in your browser, and nothing leaves your device.
