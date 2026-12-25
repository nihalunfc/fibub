---
title: "How many vegetables fit in a raised bed, and how frost dates set your sowing calendar"
seoTitle: "How many vegetables fit in a raised bed?"
summary: "How square-foot and row spacing decide how many plants a bed holds, why hardy and tender crops go in at different times, and how frost dates set a calendar."
tools: [garden-planner, seeding-rate-calculator, mulch-calculator, irrigation-scheduler]
updated: 2026-12-06
sources:
  - "Spacings, plants per square foot, days to maturity, frost tolerance and planting offsets in the crop table are fibub's own rounded working, in the style of university extension vegetable planting guides (for example University of Minnesota Extension and Oregon State University Extension). They were written from general knowledge and not re-checked line by line on 2026-12-05. Seed packets and your local extension office come first. Check the official source."
  - "Frost dates are averages you type in; find them from a local extension service or weather office. The 4 ft (1.2 m) maximum bed width is the common reach rule of thumb."
---

A new vegetable bed raises two questions at once: how many plants will fit, and when should each one go in? This article explains the two common spacing methods, how frost dates turn into a sowing calendar, and where the rules bend. For a large plot sown by weight of seed, use the [[seeding-rate-calculator]]; to cover the soil once plants are in, the [[mulch-calculator]]; and to plan watering through the summer, the [[irrigation-scheduler]].

## What it is

**Spacing** is about giving each plant enough light, water and root room. There are two ways to set it.

- **Square-foot method.** The bed is divided into 1 ft by 1 ft squares with no paths inside, and each crop has a number per square: 1 for big plants such as tomatoes or peppers, 4 for lettuce, 9 for spinach, onions or bush beans, 16 for carrots or radishes. It suits small raised beds reached from the sides, kept to about 4 ft (1.2 m) wide.
- **Row method.** Plants sit a set distance apart in rows, with a wider gap between rows for walking and hoeing. Each plant takes up (in-row gap × row gap), so plants = area ÷ (in-row gap × row gap). With gaps in inches and area in sq ft, the area is first multiplied by 144, because a square foot holds 144 square inches. Rows give lower counts but suit big plots.

Both counts are rounded down, because half a plant does not grow.

**Timing** is set by frost. The **last spring frost** is the average date after which frost becomes unlikely; the **first autumn frost** is when it returns. Crops fall into three groups:

- **Hardy** crops (lettuce, spinach, peas, kale) survive light frost and are sown weeks before the last frost.
- **Half-hardy** crops (chard, potatoes) go in a little before it.
- **Tender** crops (tomatoes, peppers, beans, cucumbers) are killed by frost and go out only after it.

Slow crops get a head start indoors: tomatoes about 6 weeks before planting out, peppers about 8. Adding the crop's **days to first harvest** to the sowing or planting date gives the first picking, which should fall before the first autumn frost for tender crops.

## How to use it

1. Under **1. Your bed**, choose **Units** and type the **Bed length** and **Bed width**, then pick the **Method**: square-foot or rows.
2. Under **2. Your frost dates**, type the **Average last spring frost** and **Average first autumn frost**.
3. Under **3. Pick what to grow**, tap the crops you want. The bed is shared evenly; type a different area for any crop, or press **Share the bed evenly** to reset.
4. Read the plant counts, the bed drawing and the **Sowing and planting calendar**, with any warnings.
5. Press **Copy plan**, **Download CSV** or **Print plan**. Tick **Remember my plan on this device** only if you want it kept in this browser.

## A worked example

A 10 ft by 3 ft bed (30 sq ft) with tomatoes, peppers and spinach, each given 10 sq ft. Last spring frost 15 May 2027, first autumn frost 25 September 2027.

**Square-foot method:** tomatoes 10 × 1 = **10**, peppers 10 × 1 = **10**, spinach 10 × 9 = **90**, so 110 plants.

**Row method:** 10 sq ft is 1,440 square inches.

- Tomatoes at 24 in by 36 in: 1,440 ÷ 864 = 1.67, so **1** plant.
- Peppers at 18 in by 30 in: 1,440 ÷ 540 = 2.67, so **2**.
- Spinach at 4 in by 12 in: 1,440 ÷ 48 = **30**.

**Calendar:**

- 3 Apr: start pepper seeds indoors (8 weeks before planting out).
- 10 Apr: sow spinach outdoors (5 weeks before the last frost); start tomato seeds indoors.
- 22 May: plant tomatoes out (1 week after the last frost).
- 25 May: first spinach harvest (45 days).
- 29 May: plant peppers out (2 weeks after the last frost).
- 5 Aug and 12 Aug: first tomatoes and peppers (75 days each), well before the September frost, so no warnings.

## Checked with the tools

Every number above came from the planner's own functions in `src/lib/everyday/garden-planner.ts`, run in Node: `plantsFor()` gave 10, 10 and 90 by square feet and 1, 2 and 30 by rows, and `planDates()` gave the eight calendar lines with no warnings. The chart runs `plantsFor()` for 10 sq ft of seven crops under each method. The gap is widest for small crops sown in rows with wide paths, such as bush beans: 90 by square feet against 15 in rows.

<!-- fig:methods -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="In 10 sq ft: Tomato 10 by squares, 1 in rows; Pepper 10 by squares, 2 in rows; Lettuce 40 by squares, 15 in rows; Bush beans 90 by squares, 15 in rows; Spinach 90 by squares, 30 in rows; Onion 90 by squares, 30 in rows; Carrot 160 by squares, 40 in rows." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Plants that fit in 10 sq ft of bed</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Plants that fit in 10 sq ft of bed</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="192.6" y2="192.6" style="stroke:var(--line)"/><text x="52" y="196.6" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="133.2" y2="133.2" style="stroke:var(--line)"/><text x="52" y="137.2" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="73.8" y2="73.8" style="stroke:var(--line)"/><text x="52" y="77.8" text-anchor="end" style="fill:var(--muted)">150</text><line x1="92.9" x2="92.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="92.9" y="269" text-anchor="middle" style="fill:var(--muted)">Tomato</text><line x1="162.6" x2="162.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="162.6" y="269" text-anchor="middle" style="fill:var(--muted)">Pepper</text><line x1="232.3" x2="232.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="232.3" y="269" text-anchor="middle" style="fill:var(--muted)">Lettuce</text><line x1="302" x2="302" y1="252" y2="256" style="stroke:var(--muted)"/><text x="302" y="269" text-anchor="middle" style="fill:var(--muted)">Beans</text><line x1="371.7" x2="371.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="371.7" y="269" text-anchor="middle" style="fill:var(--muted)">Spinach</text><line x1="441.4" x2="441.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="441.4" y="269" text-anchor="middle" style="fill:var(--muted)">Onion</text><line x1="511.1" x2="511.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="511.1" y="269" text-anchor="middle" style="fill:var(--muted)">Carrot</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Crop</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Plants</text><circle cx="92.9" cy="240.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="162.6" cy="240.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="232.3" cy="204.5" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="145.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="371.7" cy="145.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="441.4" cy="145.1" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="511.1" cy="61.9" r="5" style="fill:var(--c-blog);opacity:1"/><circle cx="92.9" cy="250.8" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="162.6" cy="249.6" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="232.3" cy="234.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="234.2" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="371.7" cy="216.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="441.4" cy="216.4" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="511.1" cy="204.5" r="5" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Square-foot method</text><circle cx="218.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="229.6" y="40" style="fill:var(--muted)">Row method</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>plantsFor() from the tool for 10 sq ft of each crop. Square-foot counts use plants per square; row counts divide the area by in-row gap times row gap, rounded down.</figcaption></figure>
<!-- /fig:methods -->

While checking we also fixed a false warning: sharing a 32 sq ft bed evenly between three crops gives 10.7 sq ft each, which the page added up to 32.1 and wrongly reported as more than the bed.

## Where it is used

- **Home and community gardens.** Planning a bed before buying seedlings avoids buying twelve tomatoes for room for four.
- **School gardens.** A dated calendar fits sowing jobs around term dates.
- **Allotments.** Row spacing helps plan paths on a larger plot.

## Common mistakes

- **Using the wrong frost date.** Averages vary a lot between nearby places. Ask a local extension office or weather service.
- **Planting tender crops on the frost date itself.** The date is an average; a cold spell after it is common. Wait a week or two and watch the forecast.
- **Making the bed too wide.** If you cannot reach the middle without stepping on the soil, it gets packed down.

## Questions people ask

**Can I grow a second crop after the first harvest?** Often, yes. Quick crops like radishes and lettuce can be sown again in the same square once the first is picked.

**Why are my packet's spacings different?** Varieties differ. The packet comes first; type your own area to fit fewer or more.
