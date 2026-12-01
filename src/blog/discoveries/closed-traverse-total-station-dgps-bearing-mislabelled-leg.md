---
title: "Total station and DGPS agree to 17 mm on a 879 m closed traverse, and one printed bearing belongs to the wrong leg"
summary: "A 2025 case study prints a nine-station loop twice. The traverse calculator reproduces its area exactly and finds a bearing copied from the leg before."
tools: [traverse-calculator, utm-converter, gps-track-analyser, level-book-reducer]
updated: 2026-11-30
sources:
  - "Varur S, Shah S V and Singh T P (2025), Operational Efficiency of Advanced Surveying Tools: A Case Study, E3S Web of Conferences 648, 01002 (ICCEAS 2025), doi:10.1051/e3sconf/202564801002. Licence CC BY 4.0, from the Crossref licence record (version of record) and from the line printed on page 1 of the PDF: 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0 (https://creativecommons.org/licenses/by/4.0/)'. Checked 2026-11-30; no update-to entry in Crossref and no retraction mark on the PDF. Values used, read twice: Table 2, the easting, northing and height of 19 horizontal control points (HCP 1 to HCP 19) measured both with a total station and with DGPS; Table 3, nine legs of the Site No. 1 loop with a distance in metres and a whole-circle bearing in degrees, minutes and seconds for each instrument, the last leg labelled 'HCP 9 - 10'; Table 4, traverse area 39,680.02 sq m (9.805041 acre) from the total station and 39,683.84 sq m (9.805984 acre) from DGPS, and boundary areas of 108,333.93 sq m (26.76961 acre) and 108,502.4 sq m (26.81124 acre)."
  - "Traverse closure, the Bowditch (compass) rule and the shoelace area formula: standard plane surveying, as implemented in fibub's Traverse calculator. The international acre, 4046.8564224 square metres exactly, and the US survey acre, 4046.872609874 square metres (defining values)."
paper:
  title: "Operational Efficiency of Advanced Surveying Tools: A Case Study"
  authors: "Varur S, Shah S V, Singh T P"
  journal: "E3S Web of Conferences"
  year: 2025
  doi: "10.1051/e3sconf/202564801002"
  url: "https://doi.org/10.1051/e3sconf/202564801002"
  licence: "CC BY 4.0"
  reviewed: true
---

A 2025 conference paper surveys the same piece of ground twice, once with a total station and once with differential GPS, and prints both results side by side: 19 control points, nine traverse legs and the enclosed area. That is an unusually complete set of numbers for a short paper, and it means the whole survey can be re-checked from the page. The [[traverse-calculator]] reproduces the paper's area to the square centimetre, confirms that the two instruments agree to about 17 mm, and turns up one printed bearing that belongs to the leg before it. If you need the surrounding steps, the [[utm-converter]] handles the grid the coordinates are on, the [[level-book-reducer]] the heights, and the [[gps-track-analyser]] a recorded track.

## The paper in brief

The authors compare three ways of surveying a site: a total station, differential GPS and (for a second site) drone photogrammetry, and ask which is quicker and which is accurate enough for cadastral and engineering work. Their Site No. 1 is a closed traverse of **nine horizontal control points**, with another ten points filled in around it, 19 in all. Every point is listed twice, with an easting, a northing and a height from each instrument, in what is clearly a metric projected grid.

Table 3 lists the nine legs with a distance and a whole-circle bearing for each instrument. Table 4 gives the enclosed areas: **39,680.02 m²** from the total station and **39,683.84 m²** from DGPS, a difference of under 4 m² on nearly 4 hectares.

What the paper does not print is any closure figure: no angular misclosure, no linear misclosure, no precision ratio. That is the gap a traverse tool fills, and filling it is what turns up the error.

## Checked with the tools

Everything here is a **recomputation** from the paper's own printed tables. Nothing is simulated and no value is assumed.

**The area is exactly right.** Running the nine total-station stations through the tool's shoelace area gives **39,680.020 m²**, which is the paper's printed figure to the square centimetre. For DGPS it gives **39,683.507 m²** against a printed **39,683.84 m²**, 0.33 m² apart, or 8 parts per million — consistent with the last digit of the coordinates. So Table 4 was computed from Table 2, correctly, and the headline comparison stands.

**The acre column uses the wrong acre.** Dividing each printed area in square metres by its printed area in acres gives **4046.900 m² per acre** in all four cases. The international acre is 4046.8564224 m² exactly and the US survey acre 4046.872610 m². The paper's figure is neither; it is high by 10.8 parts per million, which puts the acre column 0.43 m² out on the traverse area. Nobody will lose a boundary dispute over that, but if you reuse the acre figures, convert from the square metres instead.

**One bearing belongs to the leg before it.** This is the real find. For eight of the nine legs, the bearing computed from the printed coordinates matches the printed bearing to within 10 arcseconds. For the leg from HCP 7 to HCP 8 it does not:

| Leg | Printed bearing | From the printed coordinates | Out by |
|---|---|---|---|
| HCP 1 to 2 | 19°57′10″ | 19°57′01.3″ | 9″ |
| HCP 2 to 3 | 302°52′43″ | 302°52′42.9″ | 0″ |
| HCP 3 to 4 | 10°03′27″ | 10°03′27.3″ | 0″ |
| HCP 4 to 5 | 78°45′48″ | 78°45′48.3″ | 0″ |
| HCP 5 to 6 | 139°17′16″ | 139°17′15.8″ | 0″ |
| HCP 6 to 7 | 167°13′47″ | 167°13′46.7″ | 0″ |
| **HCP 7 to 8** | **347°13′47″** | **255°37′23.5″** | **91°36′24″** |
| HCP 8 to 9 | 355°37′46″ | 355°37′45.7″ | 0″ |
| HCP 9 to 1 | 303°50′42″ | 303°50′52.2″ | 10″ |

347°13′47″ is exactly 167°13′47″ plus 180°: the **back bearing of the previous leg**. The same slip appears in the DGPS column, where the printed 347°13′42″ is again the previous leg's 167°13′42″ plus 180°. The distance for that leg, 166.925 m, is right (the coordinates give 166.924 m), so only the bearing was copied from the wrong row.

**What the slip costs.** Walk the loop from the printed distances and bearings, starting at HCP 1, and you finish **239.39 m** away from where you began, on a bearing of 31°26′13″ — a precision of **1 : 4** on an 879 m traverse (Figure 1). Replace that one bearing with the one the coordinates give, and the loop closes to **0.058 m**, a precision of **1 : 15,200**. For context, a 1 : 10,000 closure is a common specification for engineering control, so the survey itself is comfortably good; only the table is wrong.

<!-- fig:loop -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 348" role="img" aria-label="The nine-station loop drawn from the printed coordinates closes neatly, while the same loop walked leg by leg from the printed bearings and distances ends 239 m away from where it started." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The same traverse, two ways</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The same traverse, two ways</text><line x1="58" x2="546" y1="241.6" y2="241.6" style="stroke:var(--line)"/><text x="52" y="245.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="172.8" y2="172.8" style="stroke:var(--line)"/><text x="52" y="176.8" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="103.9" y2="103.9" style="stroke:var(--line)"/><text x="52" y="107.9" text-anchor="end" style="fill:var(--muted)">300</text><line x1="126.1" x2="126.1" y1="302" y2="306" style="stroke:var(--muted)"/><text x="126.1" y="319" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="224.1" x2="224.1" y1="302" y2="306" style="stroke:var(--muted)"/><text x="224.1" y="319" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="322.1" x2="322.1" y1="302" y2="306" style="stroke:var(--muted)"/><text x="322.1" y="319" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="420.1" x2="420.1" y1="302" y2="306" style="stroke:var(--muted)"/><text x="420.1" y="319" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="518.2" x2="518.2" y1="302" y2="306" style="stroke:var(--muted)"/><text x="518.2" y="319" text-anchor="middle" style="fill:var(--muted)">250</text><line x1="58" x2="546" y1="302" y2="302" style="stroke:var(--muted)"/><text x="302" y="340" text-anchor="middle" style="fill:var(--ink)">Easting − 421,200 m</text><text transform="translate(14 176) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Northing − 1,841,250 m</text><path d="M139.8 204.2L171.9 173.1L58 147.2L81.4 100.8L242.5 89.5L505.1 196.8L545.9 260L228.9 288.5L214.4 221.7L139.8 204.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M139.8 204.2L171.9 173.1L58 147.2L81.5 100.8L242.6 89.5L505.2 196.7L546 260L473.7 147.8L459.2 81.1L384.5 63.5" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">From the printed coordinates</text><line x1="285.6" x2="297.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="301.6" y="40" style="fill:var(--muted)">Walked from the printed bearings</text><text class="fibub-mark" x="546" y="340" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The nine-station loop. The solid outline comes from the printed total-station coordinates; the dashed path is the same loop walked from the printed distances and bearings, which ends 239 m from its start because one leg carries the previous leg’s back bearing.</figcaption></figure>
<!-- /fig:loop -->

**One distance is 58 mm out, too.** On the leg from HCP 4 to HCP 5 the printed total-station distance is 83.841 m while the printed coordinates give **83.783 m**, a 58 mm gap. Every other leg agrees to 1 mm. In the DGPS column the same leg's printed 83.751 m matches its coordinates exactly, so the odd number is in the total-station row, not in the geometry.

**Do the two instruments really agree?** Figure 2 answers that from Table 2 directly. Horizontally the two lists put the same point between **3.6 mm and 24.8 mm** apart, with a mean of **17.0 mm**. In height they differ by at most 20 mm, and the sign flips from point to point, with a signed mean of −1.1 mm: no systematic offset between the instruments, just noise at the last printed digit. That supports the paper's conclusion, and it quantifies it, which the paper does not.

| Check | Paper | Traverse calculator |
|---|---|---|
| Traverse area, total station | 39,680.02 m² | 39,680.020 m² |
| Traverse area, DGPS | 39,683.84 m² | 39,683.507 m² |
| Area in acres, total station | 9.805041 | 9.805146 (international acre) |
| Perimeter of the loop | 878.985 m (sum of Table 3) | 878.926 m from the coordinates |
| Linear misclosure | not given | 239.39 m as printed; 0.058 m with the one bearing corrected |
| Precision | not given | 1 : 4 as printed; 1 : 15,200 corrected |
| Total station against DGPS | "comparable" | 3.6 to 24.8 mm horizontally, mean 17.0 mm |

<!-- fig:agree -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Horizontal differences between the two instruments run from 3.6 to 24.8 mm with a mean of 17.0 mm; height differences are within 20 mm and change sign from point to point." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Total station against DGPS at 19 control points</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Total station against DGPS at 19 control points</text><line x1="58" x2="546" y1="251.8" y2="251.8" style="stroke:var(--line)"/><text x="52" y="255.8" text-anchor="end" style="fill:var(--muted)">-20</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--line)"/><text x="52" y="175.1" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="90.4" y2="90.4" style="stroke:var(--line)"/><text x="52" y="94.4" text-anchor="end" style="fill:var(--muted)">20</text><line x1="70.8" x2="70.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="70.8" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="173.6" x2="173.6" y1="272" y2="276" style="stroke:var(--muted)"/><text x="173.6" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="430.4" x2="430.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="430.4" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="533.2" x2="533.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="533.2" y="289" text-anchor="middle" style="fill:var(--muted)">19</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Control point (HCP number)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Difference (mm)</text><line x1="58" x2="546" y1="102.6" y2="102.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="97.6" text-anchor="end" style="fill:var(--muted)">mean 17.0 mm horizontal</text><line x1="58" x2="546" y1="171.1" y2="171.1" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="70.8" cy="156.5" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="96.5" cy="114.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="122.2" cy="104.3" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="147.9" cy="71.2" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="173.6" cy="103.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="199.3" cy="94.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="224.9" cy="96.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="250.6" cy="89.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="276.3" cy="94.5" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="109.5" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="327.7" cy="91.5" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="353.4" cy="112.9" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="379.1" cy="111.5" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="404.7" cy="81.5" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="430.4" cy="82.2" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="456.1" cy="142" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="481.8" cy="116.2" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="507.5" cy="102.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="533.2" cy="73.4" r="3.2" style="fill:var(--c-blog);opacity:1"/><circle cx="70.8" cy="134.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="96.5" cy="110.5" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="122.2" cy="126.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="147.9" cy="98.4" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="173.6" cy="247.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="199.3" cy="90.4" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="224.9" cy="122.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="250.6" cy="211.5" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="276.3" cy="126.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="239.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="327.7" cy="207.4" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="353.4" cy="126.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="379.1" cy="247.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="404.7" cy="239.7" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="430.4" cy="247.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="456.1" cy="195.3" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="481.8" cy="102.5" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="507.5" cy="207.4" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="533.2" cy="251.8" r="3.2" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Horizontal distance apart</text><circle cx="269" cy="36" r="4" style="fill:var(--c-tools)"/><text x="280" y="40" style="fill:var(--muted)">Height difference (TS − DGPS)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. How far apart the two instruments put each of the 19 control points: horizontally (upper points) and in height (scattered about zero). Worked out from the paper’s own two coordinate lists.</figcaption></figure>
<!-- /fig:agree -->

**A note on the last leg's label.** Table 3's final row is labelled "HCP 9 - 10", but its numbers (45.830 m on 303°50′42″) are the leg from HCP 9 back to **HCP 1**, which closes the loop. The real HCP 9 to HCP 10 leg is 115.922 m on 343°23′44″. HCP 10 is one of the infill points, not a traverse station. The data are right; only the label is wrong, and it is the sort of thing a closure check catches immediately.

**What cannot be checked.** The paper prints no field angles, only bearings. Interior angles worked out from coordinates always add up to (n − 2) × 180° exactly — our nine stations give 1260.000000° — so that is an identity, not a test. A genuine angular misclosure needs the angles as they were turned in the field, and those are not in the paper.

## How we made the graphs

Both charts and every number here come from `scripts/blog-figures/closed-traverse-total-station-dgps-bearing-mislabelled-leg.mjs` in fibub's public code. It calls three functions from `src/lib/sci/traverse.ts`, the maths behind the [[traverse-calculator]]:

- `inverse(a, b)` for the bearing and distance between two coordinate pairs, used for every row of the table above.
- `close(legs, start, null, 'bowditch')` for the misclosure, its direction, the precision ratio and the Bowditch-adjusted coordinates, run twice: once with the bearings exactly as printed, once with the HCP 7 to 8 bearing taken from the coordinates.
- `area(points)` for the shoelace area of the nine-station loop, for each instrument.

The inputs are the paper's Table 2 (19 points, both instruments), Table 3 (nine distances and bearings, both instruments) and Table 4 (the areas), typed in once and read back twice. The only numbers from outside the paper are the defining sizes of the international and US survey acre. Figure 1 plots coordinates with 421,200 m and 1,841,250 m taken off, purely so the axes are readable.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/traverse-calculator.mjs` on every change to fibub. It pins the traverse maths against hand-worked plane surveying:

- A square of side 100 m walked from its own bearings closes exactly, has an area of 10,000 m² and a precision of infinity; the same square with 0.1 m added to one leg gives a misclosure of 0.1 m and a precision of 1 : 4001.
- The Bowditch and transit rules move a deliberately mis-closed four-leg traverse to the same corrected end point, and the Bowditch corrections are in proportion to leg length.
- Degrees-minutes-seconds, gons and quadrant bearings ("S 45°30′ W") all parse to the same azimuth, and bad angles return NaN rather than a wrong number.
- New with this article: the paper's nine total-station stations must give an area of 39,680.020 m²; the printed bearings and distances must close at 239.39 m with a precision of 1 : 4; with the HCP 7 to 8 bearing replaced by the one the coordinates give, the misclosure must fall to 0.058 m and the precision rise to about 1 : 15,200; the printed 347°13′47″ must equal the previous leg's bearing plus 180° exactly; and the printed "HCP 9 - 10" row must match HCP 9 to HCP 1, not HCP 9 to HCP 10.

## Check it yourself

On the [[traverse-calculator]] page:

1. Set *What you measured* to **Bearings and distances**, *Angles in* to **Degrees (45 30 15, 45°30′15″ or 45.5)**, *Shape* to **Closed loop (ends where it starts)** and *Distance unit* to **metres**.
2. Put **421256.977** in *Start E (easting)* and **1841404.441** in *Start N (northing)*.
3. Paste the paper's nine legs into *One leg per row*, bearing then distance:
   **19 57 10, 47.974** / **302 52 43, 69.187** / **10 3 27, 68.502** / **78 45 48, 83.841** / **139 17 16, 205.384** / **167 13 47, 94.108** / **347 13 47, 166.925** / **355 37 46, 97.234** / **303 50 42, 45.830**.
4. Leave *Adjustment* on **Bowditch (compass) rule**. The closure panel reads a misclosure of about **239.39 m** and a precision of about **1 : 4**. Something is badly wrong, and the drawing shows where.
5. Change the seventh row's bearing from **347 13 47** to **255 37 24**. The misclosure drops to about **0.06 m** and the precision to **1 : 15,200**, and the plotted loop closes.
6. In the coordinate-geometry card, put **421464.147** and **1841323.410** in *Point A E* and *Point A N*, **421302.450** and **1841281.963** in *Point B E* and *Point B N*. The inverse reads **255°37′24″** and **166.924 m**: that is where the corrected bearing came from.
7. The area panel for the closed loop reads about **39,680 m²**, the paper's figure.

## What researchers can use it for

- **Check a published traverse before you cite it.** One paste of distances and bearings gives the misclosure and precision a paper may not report, and a gross error shows up as a precision in the single digits.
- **Rebuild a boundary from a deed or a report.** Bearings and distances in degrees-minutes-seconds, gons or quadrant form all go in as written, and the tool returns coordinates, the enclosed area and the closure.
- **Compare two instruments honestly.** Put both coordinate lists through the inverse and you get the spread point by point, as in Figure 2, instead of a word like "comparable".
- **Audit an area conversion.** Divide the square metres by the acres or hectares a report prints; if the ratio is not the defined one, the conversion factor is wrong somewhere.
- **Spot a copied row.** A bearing that is exactly another leg's plus 180° is almost always a transcription slip, and closure makes it obvious.

## The fine print

- The paper does not name the datum, grid or units of its coordinates. We treat them as metres on a plane grid, which is what the distances and bearings imply. No projection scale factor has been applied; over 879 m it would matter at the centimetre level at most, and the [[utm-converter]] gives the factor if the grid is ever identified.
- "255°37′24″" is our value from the printed coordinates. We cannot know what the field bearing was.
- The 58 mm distance gap on the HCP 4 to 5 leg could be a typing slip in the distance or in a coordinate; the paper gives no third source to settle it.
- The DGPS area differs from ours by 0.33 m². With coordinates printed to the millimetre that is at the edge of what rounding explains, so it may reflect a slightly different point order or a recomputation.
- We checked Site No. 1 only. Site No. 2 in the paper is a set of boundary points, not a traverse.
