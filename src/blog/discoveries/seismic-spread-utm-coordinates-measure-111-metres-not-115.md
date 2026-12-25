---
title: "A 115 m seismic spread whose own UTM coordinates measure 111 m"
summary: "A 2023 refraction survey of a liquefaction site states 24 geophones 5 m apart over 115 m, and prints the grid coordinates of the first and last. The three lines come out 111.0, 113.9 and 111.5 m long, and the map projection accounts for a tenth of a metre of it."
tools: [vector-map-viewer, utm-converter, seismic-refraction, gps-track-analyser]
updated: 2026-12-08
sources:
  - "Andika, P. P., Tohari, A. and Wardhana, D. D. (2023), Study of the sub-surface geological condition of the Sibalaya flow liquefaction using seismic refraction method, E3S Web of Conferences 464: 02008, doi:10.1051/e3sconf/202346402008. Licence: the PDF carries 'This is an open access article distributed under the terms of the Creative Commons Attribution License 4.0' with the CC BY 4.0 URL; checked on www.e3s-conferences.org/articles/e3sconf/pdf/2023/101/e3sconf_icdmm2023_02008.pdf, 2026-12-08. Values used here, all from the paper's own Table 1 and text: the UTM easting and northing of the 1st and 24th geophone of lines S1 (825390, 9873072 and 825387, 9872961), S2 (825338, 9873017 and 825451, 9873003) and S3 (825372, 9873076 and 825361, 9872965); 24 recording channels with 28 Hz geophones, a geophone spacing of 5 m, a total spread length of 115 m and 5 shot points at 27.5 m intervals; and the velocity and thickness ranges quoted for the four layers (300-900 m/s and about 7 m, 900-1500 m/s and 5-7.5 m, 1500-2000 m/s and 5-17.5 m, above 2000 m/s). The paper writes only 'UTM' and names no zone or datum, and prints no elevations."
  - "UTM zone 50S parameters (central meridian 117 degrees east, scale factor 0.9996, false easting 500,000 m, false northing 10,000,000 m) and the WGS 84 ellipsoid: the published definition of the Universal Transverse Mercator grid, as implemented in src/lib/sci/vecmap.ts from Snyder, Map Projections: A Working Manual (USGS, 1987, public domain)."
  - "Geodesic distances: Vincenty's inverse formula on the WGS 84 ellipsoid, as implemented in the same module."
paper:
  title: "Study of the sub-surface geological condition of the Sibalaya flow liquefaction using seismic refraction method"
  authors: "Andika PP, Tohari A, Wardhana DD"
  journal: "E3S Web of Conferences"
  year: 2023
  doi: "10.1051/e3sconf/202346402008"
  url: "https://www.e3s-conferences.org/articles/e3sconf/pdf/2023/101/e3sconf_icdmm2023_02008.pdf"
  licence: "CC BY 4.0"
  reviewed: true
---

A seismic refraction survey turns arrival times into velocities and depths, and the only length in the whole calculation is the distance from the shot to each geophone. Get that wrong by three per cent and every velocity and every depth is wrong by three per cent. A 2023 paper on a flow-liquefaction site in Central Sulawesi says its spreads were 24 channels at 5 m, 115 m long, and — unusually and helpfully — prints the grid coordinates of the first and twenty-fourth geophone of all three lines. We read those coordinates into the [[vector-map-viewer]] as three survey lines. They measure **111.0, 113.9 and 111.5 metres**. The map projection explains ten centimetres of that, rounding can explain one metre at most, and what is left comes down to three readings — a spacing a little under 5 m, end coordinates a few metres out, or a hillside steep enough to hide four metres of tape — which the paper gives no elevations to choose between. To convert between grid coordinates and latitude and longitude by hand, use the [[utm-converter]]; to see what a change in offset does to a layer model, the [[seismic-refraction]] interpreter.

## The paper in brief

The paper investigates the subsurface at Sibalaya, where flow liquefaction occurred, using shallow seismic refraction. Three lines, named S1, S2 and S3, were shot with 24 channels of 28 Hz geophones at 5 m spacing and five shot points at 27.5 m intervals. The interpretation gives four layers: about 300 to 900 m/s and roughly 7 m thick, then 900 to 1500 m/s over 5 to 7.5 m, then 1500 to 2000 m/s over 5 to 17.5 m, then above 2000 m/s.

Its Table 1 is the part that makes the survey checkable by anyone. For each line it gives the UTM easting and northing of geophone 1 and geophone 24, to the metre. It does not say which UTM zone, and it gives no elevations.

Two statements of the same length are therefore in the paper: 23 intervals of 5 m, which is **exactly 115 m**, and a pair of coordinates per line. They should agree.

## Checked with the tools

### The zone the paper does not name

The Vector map viewer unprojects a projected layer by reading its `.prj` file, so the first job is to know what projection to tell it. The coordinates settle it themselves. An easting near 825,000 with a northing near 9,873,000 is a southern-hemisphere UTM zone — the 10,000,000 m false northing makes the northing a little under ten million just south of the equator. Unprojecting with a central meridian of 117 degrees east puts the site at **1.1469 degrees south, 119.9235 degrees east**, which is Sibalaya in Central Sulawesi. That is **UTM zone 50S**, and no neighbouring zone puts the coordinates anywhere near Sulawesi. One line in a `.prj` file recovers a piece of metadata the paper left out, which is worth doing before you plot anybody's coordinates on a map.

### All three spreads are shorter than 115 metres

With the projection known, the lengths follow. Because the printed coordinates are whole metres, each line's grid length is an exact square root:

| Line | Δeast | Δnorth | Grid length | On the ground | Stated | Short by |
|---|---|---|---|---|---|---|
| S1 | −3 | −111 | √12330 = **111.041 m** | 110.939 m | 115 m | **3.96 m** (3.44 %) |
| S2 | +113 | −14 | √12965 = **113.864 m** | 113.760 m | 115 m | **1.14 m** (0.99 %) |
| S3 | −11 | −111 | √12442 = **111.544 m** | 111.442 m | 115 m | **3.46 m** (3.01 %) |

<!-- fig:lengths -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="All three lines are shorter than the stated 115 metres by more than the printed coordinates could be rounded." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Three "115 metre" spreads, measured from their own coordinates</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Three "115 metre" spreads, measured from their own coordinates</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--line)"/><text x="52" y="276" text-anchor="end" style="fill:var(--muted)">108</text><line x1="58" x2="546" y1="219.8" y2="219.8" style="stroke:var(--line)"/><text x="52" y="223.8" text-anchor="end" style="fill:var(--muted)">110</text><line x1="58" x2="546" y1="167.5" y2="167.5" style="stroke:var(--line)"/><text x="52" y="171.5" text-anchor="end" style="fill:var(--muted)">112</text><line x1="58" x2="546" y1="115.3" y2="115.3" style="stroke:var(--line)"/><text x="52" y="119.3" text-anchor="end" style="fill:var(--muted)">114</text><line x1="58" x2="546" y1="63.1" y2="63.1" style="stroke:var(--line)"/><text x="52" y="67.1" text-anchor="end" style="fill:var(--muted)">116</text><line x1="127.7" x2="127.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="127.7" y="289" text-anchor="middle" style="fill:var(--muted)">S1</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">S2</text><line x1="476.3" x2="476.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="476.3" y="289" text-anchor="middle" style="fill:var(--muted)">S3</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Survey line</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Length of the spread (m)</text><line x1="58" x2="546" y1="89.2" y2="89.2" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="84.2" text-anchor="end" style="fill:var(--muted)">23 intervals of 5 m = 115 m</text><circle cx="127.7" cy="192.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="302" cy="118.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="476.3" cy="179.4" r="4" style="fill:var(--c-blog);opacity:1"/><line x1="127.7" x2="127.7" y1="219.4" y2="165.8" style="stroke:var(--c-blog)"/><line x1="302" x2="302" y1="148" y2="89.7" style="stroke:var(--c-blog)"/><line x1="476.3" x2="476.3" y1="208" y2="150.9" style="stroke:var(--c-blog)"/><circle cx="127.7" cy="195.2" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="302" cy="121.6" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="476.3" cy="182.1" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">from the grid coordinates</text><circle cx="269" cy="36" r="4" style="fill:var(--c-tools)"/><text x="280" y="40" style="fill:var(--muted)">on the ground (geodesic)</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The length of each of the three spreads worked out from the first and twenty-fourth geophone coordinates printed in the paper: on the map grid (amber, with the worst length change the whole-metre rounding of the coordinates could produce) and on the ground after unprojecting to latitude and longitude (blue). All three fall below the 115 m that 23 intervals of 5 m give, by more than rounding allows.</figcaption></figure>
<!-- /fig:lengths -->

Before calling that a disagreement it has to clear the rounding. The coordinates are printed to the metre, so each one can be out by up to half a metre and each coordinate *difference* by up to a whole metre. The length changes by

dL = (Δx · δΔx + Δy · δΔy) / L

so the worst a line's length can move is (|Δx| + |Δy|) / L metres — **1.03 m for S1, 1.12 m for S2 and 1.09 m for S3**. And if the four roundings are independent, the standard deviation of dL is exactly **1/√6 = 0.408 m**, whatever direction the line runs, because the Δx and Δy terms recombine to give L back.

Every shortfall is larger than its own worst case. S1 is short by 3.86 times the most rounding could do, S3 by 3.16 times, and S2 — the one that nearly passes — by 1.02 times. In standard deviations the three are 9.7, 2.8 and 8.5. Rounding is not the explanation for any of them.

### It is not the map projection either

The natural second suspect is the grid. A transverse Mercator grid does not preserve distance: a grid length and a ground length differ by the point scale factor. Here the site sits 325 km east of the central meridian, where the tool's own projection gives a scale factor of **1.000911**. So the grid lengths are 0.091 per cent *longer* than the ground lengths, and unprojecting makes the lines shorter still: 110.94, 113.76 and 111.44 m, deepening the shortfalls to 4.06, 1.24 and 3.56 m.

More usefully, the projection can be ruled out for good rather than just at this site. Sweep the easting across a whole UTM zone and ask what happens to a 115 m line.

<!-- fig:stretch -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 300" role="img" aria-label="Across a whole UTM zone the grid length of a 115 metre line differs from its ground length by between minus 5 and plus 12 centimetres." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How far a 115 m line can be stretched by the map, anywhere in a UTM zone</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How far a 115 m line can be stretched by the map, anywhere in a UTM zone</text><line x1="58" x2="546" y1="247.1" y2="247.1" style="stroke:var(--line)"/><text x="52" y="251.1" text-anchor="end" style="fill:var(--muted)">-0.05</text><line x1="58" x2="546" y1="184.6" y2="184.6" style="stroke:var(--line)"/><text x="52" y="188.6" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="122.2" y2="122.2" style="stroke:var(--line)"/><text x="52" y="126.2" text-anchor="end" style="fill:var(--muted)">0.05</text><line x1="58" x2="546" y1="59.8" y2="59.8" style="stroke:var(--line)"/><text x="52" y="63.8" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="82.8" x2="82.8" y1="254" y2="258" style="stroke:var(--muted)"/><text x="82.8" y="271" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="228.9" x2="228.9" y1="254" y2="258" style="stroke:var(--muted)"/><text x="228.9" y="271" text-anchor="middle" style="fill:var(--muted)">400</text><line x1="375.1" x2="375.1" y1="254" y2="258" style="stroke:var(--muted)"/><text x="375.1" y="271" text-anchor="middle" style="fill:var(--muted)">600</text><line x1="521.2" x2="521.2" y1="254" y2="258" style="stroke:var(--muted)"/><text x="521.2" y="271" text-anchor="middle" style="fill:var(--muted)">800</text><line x1="58" x2="546" y1="254" y2="254" style="stroke:var(--muted)"/><text x="302" y="292" text-anchor="middle" style="fill:var(--ink)">Easting (km)</text><text transform="translate(14 143) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Grid length minus ground length (m)</text><line x1="58" x2="546" y1="184.6" y2="184.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><line x1="539.7" x2="539.7" y1="32" y2="254" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="535.7" y="44" text-anchor="end" style="fill:var(--muted)">the site</text><path d="M58 43.9L64.1 53.7L70.2 63.2L76.3 72.5L82.4 81.5L88.5 90.3L94.6 98.9L100.7 107.1L106.8 115.2L112.9 123L119 130.6L125.1 137.9L131.2 144.9L137.3 151.7L143.4 158.3L149.5 164.6L155.6 170.7L161.7 176.5L167.8 182.1L173.9 187.4L180 192.5L186.1 197.3L192.2 201.9L198.3 206.3L204.4 210.4L210.5 214.2L216.6 217.8L222.7 221.1L228.8 224.2L234.9 227.1L241 229.7L247.1 232.1L253.2 234.2L259.3 236L265.4 237.6L271.5 239L277.6 240.1L283.7 241L289.8 241.6L295.9 242L302 242.1L308.1 242L314.2 241.6L320.3 241L326.4 240.1L332.5 239L338.6 237.6L344.7 236L350.8 234.2L356.9 232.1L363 229.7L369.1 227.1L375.2 224.2L381.3 221.1L387.4 217.8L393.5 214.2L399.6 210.4L405.7 206.3L411.8 201.9L417.9 197.3L424 192.5L430.1 187.4L436.2 182.1L442.3 176.5L448.4 170.7L454.5 164.6L460.6 158.3L466.7 151.7L472.8 144.9L478.9 137.9L485 130.6L491.1 123L497.2 115.2L503.3 107.1L509.4 98.9L515.5 90.3L521.6 81.5L527.7 72.5L533.8 63.2L539.9 53.7L546 43.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="292" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The most a map projection can do to a 115 metre line. Across the full width of a UTM zone the grid length differs from the ground length by between −4.6 cm (on the central meridian, where the scale factor is 0.9996) and +11.3 cm (at the zone edge). At this site it is +10.5 cm, so the projection makes the shortfall slightly worse and can never explain metres.</figcaption></figure>
<!-- /fig:stretch -->

The answer is between **−4.6 cm** (on the central meridian, where the scale factor is exactly 0.9996) and **+11.3 cm** (at the zone edge), passing through zero at 180 km either side of the central meridian. A UTM grid can move a 115 m line by about a tenth of a metre, anywhere, ever. The paper's gap is forty times that on two of its three lines.

Topography is a different matter, and it is the one explanation the coordinates cannot rule out. Grid coordinates are horizontal, so a tape run along sloping ground gives a plan length shorter than the tape distance. We come back to that below, because the paper prints no elevations.

### What the coordinates imply instead

Twenty-four geophones make 23 intervals, so the printed coordinates imply an actual spacing of

| Line | Implied interval (grid) | Implied interval (ground) |
|---|---|---|
| S1 | **4.828 m** | 4.824 m |
| S2 | **4.951 m** | 4.946 m |
| S3 | **4.850 m** | 4.845 m |

Three readings are possible, and they point in different directions, so all three are worth stating.

**If the coordinates are right and the spacing was horizontal**, the real geophone interval was 4.83 to 4.95 m, not 5.00. Refraction velocity is offset over time, and layer depth derived from a crossover distance is proportional to offset, so every velocity and every depth in the paper scales by the same factor. For S1 that factor is **96.56 per cent**: the first layer's quoted 300 to 900 m/s becomes **290 to 869 m/s** and its roughly 7 m thickness becomes **6.76 m**. Three and a half per cent is small next to the width of the quoted velocity bands, so none of the paper's geological conclusions changes — but anyone re-using its velocity numbers in a correlation or a liquefaction screening should know they carry that bias, and it is one-sided.

**If the spacing really was 5.00 m horizontally**, then the printed end coordinates are wrong by up to four metres. That is not a rounding error, and it matters in a different way: four metres is a fifth of the 18.4 m that separates lines S1 and S3. Anyone re-occupying the lines, stacking the three sections into one model, or overlaying them on a hazard map is working from end points that could be a geophone and a half out of place.

**If the 5 m was tape distance down a slope**, nothing is wrong at all: the offsets used in the interpretation are the tape distances, and the printed coordinates are simply their horizontal projection. This is the reading that would clear the paper, and it is worth pricing. To stretch a plan length of L to a tape length of 115 m the ground has to fall by √(115² − L²) over the spread:

| Line | Plan length | Drop needed | Surface slope |
|---|---|---|---|
| S1 | 111.04 m | **29.92 m** | 15.1° |
| S2 | 113.86 m | **16.13 m** | 8.1° |
| S3 | 111.54 m | **27.98 m** | 14.1° |

Thirty metres of fall over a 111 m run is a steep hillside, though not an impossible one at a flow-liquefaction site. The three figures are also hard to reconcile with each other. S1 and S3 are nearly parallel and 18 m apart, so they should see nearly the same slope, and they roughly do — 15.1 and 14.1 degrees. But S2 crosses them at 84 degrees and needs only 8.1. Fit a single sloping plane to S1 and S3 and it comes out dipping **20.1°**; that plane then predicts a fall of **31.2 m** along S2 and so a tape length of **118.1 m**, three metres more than the stated 115. No single plane satisfies all three lines. The ground would have to be distinctly convex or concave across a 115 m square, which a landslide deposit may well be.

There is no way to test it from the paper, because it prints no elevations — and that is the practical lesson. A refraction paper that prints its station coordinates should print their heights too, or say in one line whether the quoted spacing is along the ground or in plan. A 14 to 15 degree surface slope would also need handling in the interpretation itself, since apparent velocities differ shooting up-dip and down-dip; the paper's five shot points per line are enough to do that.

### A free check the data allows

The three lines are not parallel. S1 and S3 run almost due south (azimuths 181.6 and 185.7 degrees) about 18 m apart, and S2 crosses both nearly due east (97.1 degrees).

<!-- fig:plan -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 320 350" role="img" aria-label="Two nearly north-south lines crossed by one nearly east-west line; the crossings sit near the middle of each spread." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The three spreads in plan</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The three spreads in plan</text><line x1="58" x2="306" y1="276" y2="276" style="stroke:var(--line)"/><text x="52" y="280" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="306" y1="176" y2="176" style="stroke:var(--line)"/><text x="52" y="180" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="306" y1="76" y2="76" style="stroke:var(--line)"/><text x="52" y="80" text-anchor="end" style="fill:var(--muted)">100</text><line x1="69.8" x2="69.8" y1="288" y2="292" style="stroke:var(--muted)"/><text x="69.8" y="305" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="119" x2="119" y1="288" y2="292" style="stroke:var(--muted)"/><text x="119" y="305" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="168.2" x2="168.2" y1="288" y2="292" style="stroke:var(--muted)"/><text x="168.2" y="305" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="217.4" x2="217.4" y1="288" y2="292" style="stroke:var(--muted)"/><text x="217.4" y="305" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="266.6" x2="266.6" y1="288" y2="292" style="stroke:var(--muted)"/><text x="266.6" y="305" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="306" y1="288" y2="288" style="stroke:var(--muted)"/><text x="182" y="326" text-anchor="middle" style="fill:var(--ink)">Metres east of the westernmost point</text><text transform="translate(14 160) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Metres north of the southernmost point</text><path d="M172.2 54L166.3 276" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text x="176.2" y="48" text-anchor="start" style="fill:var(--ink)">S1</text><path d="M69.8 164L292.2 192" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><text x="73.8" y="158" text-anchor="start" style="fill:var(--ink)">S2</text><path d="M136.7 46L115.1 268" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><text x="140.7" y="40" text-anchor="start" style="fill:var(--ink)">S3</text><circle cx="168.9" cy="176.5" r="4" style="fill:var(--muted);opacity:1"/><circle cx="124.5" cy="170.9" r="4" style="fill:var(--muted);opacity:1"/><text class="fibub-mark" x="306" y="344" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. The three spreads drawn from their printed end coordinates. S1 and S3 run almost due south, 18 m apart, and S2 crosses both. The grey dots are the crossings, which fall near the middle of each spread and are where the three interpretations have to agree on depth.</figcaption></figure>
<!-- /fig:plan -->

The tool's geometry puts the crossings at **61.3 m along S1** — between geophones 13 and 14 — and 50.7 m along S2, and at **62.8 m along S3** and 28.0 m along S2. Those two points are tie points: three independent interpretations pass through them, and at each one the two lines that meet must agree on the depth to every interface. The paper does not use them that way, and because its depth profiles are drawn rather than tabulated we cannot do the comparison here. But the coordinates are enough to say exactly where on each section to look, and any survey that publishes its end coordinates hands its readers that check for nothing.

## How we made the graphs

`scripts/blog-figures/seismic-spread-utm-coordinates-measure-111-metres-not-115.mjs` imports `src/lib/sci/vecmap.ts`, the module behind the Vector map viewer. It builds the zone 50S projection with `projectionFromPrj` from a `.prj` string — the same code path the tool uses when you open a zipped shapefile — unprojects each end point with that projection's inverse, and measures each line with `measure`, which calls `geoDist` (Vincenty's inverse formula on the WGS 84 ellipsoid) edge by edge. The scale-factor sweep in Figure 3 is measured the honest way, by projecting two points 100 m apart on the grid, unprojecting them and dividing.

Inputs: the twelve coordinates, the 24 channels, the 5 m spacing and the 115 m spread length, and the layer velocities and thicknesses, are all from the paper's Table 1 and text. The zone, 50S, is **our inference** from the coordinates themselves — the paper says only "UTM" — and the whole analysis would be unchanged by a different central meridian, since the scale factor can only ever move the lengths by a tenth of a metre. The rounding bounds, the slope angles each spread would need and the plane fitted to S1 and S3 are our arithmetic on the paper's numbers, printed in the same script. We have no raw seismic records, no elevations and have not re-picked any arrival.

## How we test the maths

`tests/sci-tools/vector-map-viewer.mjs` already pins the module hard: 429 polygons from a square metre to continents agree with pyproj to 3 parts in a hundred million, eleven shapefiles written by pyshp round-trip to 1e-13 degrees, and nine `.prj` files match pyproj both ways. Added with this article are checks pinned to exact identities rather than to reference values:

- On the equator a geodesic is a circle of radius a, so the distance between two meridians one degree apart is exactly a·π/180 = 111,319.4908 m. The tool gives it to four parts in ten thousand billion.
- A point on the central meridian projects to exactly the false easting, and its longitude comes back exactly. Along the central meridian the grid is the meridian arc times the scale factor, so a grid separation of 100 m is a ground separation of exactly 100/0.9996 m. The tool agrees to a part in a hundred billion.
- The three lines of this paper have grid lengths of exactly √12330, √12965 and √12442 metres, and each one falls short of 23 × 5 m by more than its own rounding bound (|Δx| + |Δy|)/L. That last is an inequality, not a decimal, so it cannot drift.

They run on every change with `node tests/sci.mjs`.

## Check it yourself

1. Open the [[vector-map-viewer|shapefile, GeoJSON and KML viewer]].
2. Paste this into **Or paste GeoJSON, KML or CSV text** and press **Read the pasted text**. It is the paper's six end points, converted to longitude and latitude:

```
line,wkt
S1,"LINESTRING (119.923503 -1.146852, 119.923477 -1.147855)"
S2,"LINESTRING (119.923037 -1.147349, 119.924051 -1.147475)"
S3,"LINESTRING (119.923341 -1.146816, 119.923243 -1.147819)"
```

3. Set **Length unit** to **metres**. The **Features** table gives lengths of about **110.9, 113.7 and 111.4 m** — the differences of a few centimetres from the table above come from rounding the longitudes and latitudes to six decimal places, which is about 11 cm on the ground.
4. Compare with 23 × 5 = 115 m. Every line is short, and the worst by nearly four metres.
5. To see the tool do the unprojection itself, zip a shapefile of the three lines in grid coordinates with a `.prj` holding `PROJCS["WGS 84 / UTM zone 50S", ... PARAMETER["central_meridian",117], PARAMETER["scale_factor",0.9996], PARAMETER["false_easting",500000], PARAMETER["false_northing",10000000] ...]` and open it with **Open files**. The layer note names the projection and the lengths come out at 110.939, 113.760 and 111.442 m.
6. For one pair of points at a time, the [[utm-converter|UTM converter]] does the same conversion: type easting 825390, northing 9873072, zone 50, hemisphere south, and read 1.146852° S, 119.923503° E.

## What researchers can use it for

- **Audit a published survey layout in one minute.** Any paper that prints the coordinates of its first and last station over-determines its own stated line length. One subtraction, one square root, and a rounding bound decides whether a mismatch is real.
- **Recover a missing coordinate system.** An easting, a northing and a rough idea where the field area is are usually enough to pin the zone and hemisphere, which a surprising number of papers leave out.
- **Keep grid and ground distances apart.** Over a short line a UTM scale factor is a tenth of a metre, so it never rescues a metre-scale discrepancy — but over a kilometre it is a metre, and over a 20 km traverse it is twenty. The tool reports geodesic lengths, so you can see the difference rather than assume it.
- **Price the slope before you blame the survey.** Plan length and tape length differ by the cosine of the slope, so √(tape² − plan²) is the fall the discrepancy would need. Work that out for every line at once: if the lines cross, one hillside has to explain all of them, and often it cannot.
- **Find the tie points before you interpret.** Crossing lines must agree on depth where they meet. The coordinates say where that is, to the geophone.
- **Carry the offset error through.** A refraction velocity scales directly with the assumed offset, so once you know the spread's real length you know the bias in every velocity and depth. Put both versions through the [[seismic-refraction]] interpreter and see what moves.
- **Check a hand-held GPS track against a tape.** The same arithmetic on a logged track is what the [[gps-track-analyser]] does, with the ellipsoid option on.

## The fine print

This is a geometric audit of printed coordinates, not a reinterpretation of the survey. We have no raw records, no shot-time data and no elevations, so we cannot say which of the two possible readings is right: the geophone interval may have been a little under 5 m, or the end coordinates may be a few metres out. We did not re-pick any arrival and make no claim about the site's geology, its liquefaction history or its safety.

What the arithmetic does show rests on the paper's own Table 1 and its own stated geometry. All three spreads measure less than the 115 m that 24 geophones at 5 m require, by 3.96, 1.14 and 3.46 m, and each shortfall exceeds the largest change the whole-metre rounding of the coordinates could cause. The map projection accounts for about a tenth of a metre, in the wrong direction, and no UTM zone anywhere could account for more. Sloping ground could account for all of it, and that is the reading we cannot test: it would need falls of 30, 16 and 28 m, which no single plane provides but a landslide surface might. If instead the spacing was horizontal and a little under 5 m, a three and a half per cent bias in offset is a three and a half per cent bias in every velocity and depth, which does not change the paper's layered picture but does change its numbers. The paper is peer-reviewed conference proceedings and carries no correction or retraction notice as of 2026-12-08.
