---
title: "Why cakes sink at altitude, and how recipes change above 3,000 feet"
seoTitle: "Why cakes sink at altitude and how to fix them"
summary: "Why thin air makes cakes dome and sink, which ingredients to cut or add from 3,000 to 7,000 ft, and why water boils at a lower temperature up high."
tools: [high-altitude-baking, baking-converter, recipe-scaler, ingredient-swaps]
updated: 2026-12-08
sources:
  - "Altitude steps at 3,000, 5,000 and 7,000 ft follow the high-altitude baking chart of university extension services such as Colorado State University Extension and USDA guidance; not re-opened on 2026-12-08, so check the official source for your altitude."
  - "The flour step, the baking-soda rule, the shorter time and the straight-line steps between rows are fibub's own rounded rules of thumb. Water boils about 1 F lower per 500 ft: standard physics, rounded."
---

A cake that rises like a dome in the oven and then collapses in the middle is the classic sign of a recipe written for sea level and baked in the mountains. This guide explains what is going on and how much to change. The [[high-altitude-baking]] tool does the arithmetic for your own recipe, [[baking-converter]] turns cups and spoons into grams, and [[recipe-scaler]] changes the batch size before you adjust it.

## What it is

Air pressure falls as you climb, by about 3 percent for every 1,000 ft (300 m). With less air pressing down on the batter, three things happen:

1. **Gas expands more.** Baking powder, steam and air bubbles swell faster, so the batter rises before the structure of flour and egg has set. Then the bubbles burst and it sinks.
2. **Water evaporates sooner.** Liquid leaves the batter faster, so the cake dries out and the sugar becomes more concentrated.
3. **Water boils cooler.** It boils about 1 °F lower for every 500 ft, so starches set later and syrups behave differently.

The usual fixes, below 3,000 ft needing none, are a little less baking powder and sugar, more liquid, sometimes more flour, a slightly hotter oven and a slightly shorter bake. Extension services publish a chart for 3,000, 5,000 and 7,000 ft, and the tool fills in the steps between them.

## How to use it

1. Find your altitude, for example from a weather app or map.
2. Copy the sea-level amounts: baking powder, baking soda, sugar, liquid, flour, oven temperature and time.
3. Read the changes the tool shows and bake one test cake using the middle of each range.
4. Adjust: a cake that still sinks wants a little less leavener; a dry cake wants more liquid or less time.

## A worked example

At 5,000 ft a cake with 2 tsp baking powder, 1 cup sugar and 1 cup milk, baked at 350 °F for 30 minutes, becomes: baking powder 1½ to 1¾ tsp (1/8 to 1/4 tsp less per teaspoon), sugar 14 Tbsp to 1 cup, milk 1 cup + 2 Tbsp to 1 cup + 4 Tbsp, oven 370 °F, start checking at 27 minutes. Water boils at about 202 °F. At 7,000 ft the baking powder drops to 1½ tsp, the sugar to 13 Tbsp to 15 Tbsp and the milk rises by 3 to 4 Tbsp.

## Checked with the tools

Every number above came from the tool's own code, `adjustRecipe()` in `src/lib/everyday/high-altitude-baking.ts`, run in Node. The first chart shows how much liquid to add and sugar to remove per cup as altitude rises; both are flat below 3,000 ft and climb in straight lines to the 7,000 ft row. The second shows the boiling point of water falling 1 °F per 500 ft.

<!-- fig:adjust -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Nothing changes below 3,000 ft. At 5,000 ft add 2 to 4 tablespoons of liquid and take off up to 2 tablespoons of sugar per cup; from 7,000 ft the chart is held at 3 to 4 and up to 3." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Changes per cup by altitude</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Changes per cup by altitude</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="227.6" y2="227.6" style="stroke:var(--line)"/><text x="52" y="231.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="183.2" y2="183.2" style="stroke:var(--line)"/><text x="52" y="187.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="138.8" y2="138.8" style="stroke:var(--line)"/><text x="52" y="142.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="94.4" y2="94.4" style="stroke:var(--line)"/><text x="52" y="98.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="197.4" x2="197.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="197.4" y="289" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="336.9" x2="336.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="336.9" y="289" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">8e+3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Altitude (ft)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Tablespoons per cup</text><path d="M58 272L92.9 272L127.7 183.2L162.6 161L197.4 138.8L232.3 116.6L267.1 94.4L302 94.4L336.9 94.4L371.7 94.4L406.6 94.4L441.4 94.4L476.3 94.4L511.1 94.4L546 94.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 272L92.9 272L127.7 227.6L162.6 216.5L197.4 205.4L232.3 194.3L267.1 183.2L302 172.1L336.9 161L371.7 149.9L406.6 138.8L441.4 138.8L476.3 138.8L511.1 138.8L546 138.8" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 272L92.9 272L127.7 227.6L162.6 216.5L197.4 205.4L232.3 194.3L267.1 183.2L302 172.1L336.9 161L371.7 149.9L406.6 138.8L441.4 138.8L476.3 138.8L511.1 138.8L546 138.8" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Liquid to add (high)</text><line x1="228" x2="240" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="244" y="40" style="fill:var(--muted)">Liquid to add (low)</text><line x1="390.8" x2="402.8" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="406.8" y="40" style="fill:var(--muted)">Sugar to take off (high)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Tablespoons per cup from adjustmentsAt() in src/lib/everyday/high-altitude-baking.ts, 2,000 to 9,000 ft. The chart steps are at 3,000, 5,000 and 7,000 ft with straight lines between; above 7,000 ft the 7,000 ft row is held.</figcaption></figure>
<!-- /fig:adjust -->

Liquid goes up and sugar goes down together. The shaded gap between the low and high lines is the testing range, not an error.

<!-- fig:boil -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="Water boils at 212 °F at sea level, 202 °F at 5,000 ft and 192 °F at 10,000 ft." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Boiling point of water by altitude</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Boiling point of water by altitude</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">190</text><line x1="58" x2="546" y1="193.6" y2="193.6" style="stroke:var(--line)"/><text x="52" y="197.6" text-anchor="end" style="fill:var(--muted)">195</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="112.8" y2="112.8" style="stroke:var(--line)"/><text x="52" y="116.8" text-anchor="end" style="fill:var(--muted)">205</text><line x1="58" x2="546" y1="72.4" y2="72.4" style="stroke:var(--line)"/><text x="52" y="76.4" text-anchor="end" style="fill:var(--muted)">210</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">215</text><line x1="58" x2="58" y1="234" y2="238" style="stroke:var(--muted)"/><text x="58" y="251" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="234" y2="238" style="stroke:var(--muted)"/><text x="155.6" y="251" text-anchor="middle" style="fill:var(--muted)">2e+3</text><line x1="253.2" x2="253.2" y1="234" y2="238" style="stroke:var(--muted)"/><text x="253.2" y="251" text-anchor="middle" style="fill:var(--muted)">4e+3</text><line x1="350.8" x2="350.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="350.8" y="251" text-anchor="middle" style="fill:var(--muted)">6e+3</text><line x1="448.4" x2="448.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="448.4" y="251" text-anchor="middle" style="fill:var(--muted)">8e+3</text><line x1="546" x2="546" y1="234" y2="238" style="stroke:var(--muted)"/><text x="546" y="251" text-anchor="middle" style="fill:var(--muted)">1e+4</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Altitude (ft)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Boiling point (°F)</text><path d="M58 56.2L106.8 72.4L155.6 88.6L204.4 104.7L253.2 120.9L302 137L350.8 153.2L399.6 169.4L448.4 185.5L497.2 201.7L546 217.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Boiling point from boilF(): 212 minus altitude in feet over 500, in °F, for 0 to 10,000 ft.</figcaption></figure>
<!-- /fig:boil -->

At 5,000 ft water boils at 202 °F, ten degrees under the sea-level value. Jam, candy and soft-boiled eggs all need adjusting by temperature, not time alone.

## Where it is used

- **Cakes and quick breads.** These are the ones that fall most visibly.
- **Cookies and brownies.** They need only small changes: a little less baking soda, perhaps an extra spoonful of flour.
- **Candy, jam and syrups.** Cook to the target temperature minus the drop in boiling point, not to the number in a sea-level recipe.
- **Pressure cooking.** A pressure cooker lets food cook at a higher temperature than open water can at altitude.

## Common mistakes

- **Changing everything at once.** Change the leavener first, then the liquid, and see what each does.
- **Using the deepest change for a rich cake.** High-fat cakes have more structure and need less correction.
- **Cutting baking soda in a buttermilk recipe.** The soda is neutralising acid; cutting it can leave a sour taste.
- **Forgetting yeast doughs.** They rise faster, so let them rise less rather than changing amounts.
- **Trusting a chart for exactness.** Ovens, flour and humidity differ; treat the tool as a starting point.

## Questions people ask

**From what height do I need to change a recipe?** Roughly 3,000 ft (about 900 m). Some bakers notice small effects from 2,500 ft.

**Do I need to change a box mix?** Many boxes print high-altitude directions; follow them first, since the maker tested that mix.

**Is it really baking powder and not the oven?** Both matter. The leavener controls how big the bubbles grow; the hotter oven sets the cake sooner.

**Why does the bake time go down?** Moisture leaves faster and a hotter oven cooks the middle sooner, so look at the cake earlier than the recipe says.
