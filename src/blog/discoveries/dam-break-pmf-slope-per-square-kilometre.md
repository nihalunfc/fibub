---
title: "Indonesian dam-break model: the flood slope is per km², not per m²"
summary: "A 2025 study fits the probable maximum flood of twelve Indonesian dams to their catchment area. The fit reproduces exactly, but the sentence reading its slope is out by a factor of a million, and the units show what the inundation model is really assuming."
tools: [unit-converter, regression-workbench, dimensional-analysis, runoff-calculator, uncertainty-calculator]
updated: 2026-11-30
sources:
  - "Asmaranto, R., Juwono, P. T. and Rastanto, R. N. A. (2025), Linking the Reservoir Volume to the Flood Inundation Extent: A Multi-Dam Empirical Model for Indonesian Dam Safety, Engineering, Technology & Applied Science Research 15(5): 27006-27016, doi:10.48084/etasr.12018. Licence CC BY 4.0, from Crossref (licence start 2025-10-06) and matching the line on the article PDF, \"Licensed under a CC-BY 4.0 license\"; checked 2026-11-30. No Crossref update-to record, so the paper is neither retracted nor corrected."
  - "Values used here: the paper's Table I for twelve dams (catchment area CA in km2, probable maximum flood Q_PMF in m3/s, dam height H in m, storage at high water level S1 in 10^6 m3, reservoir inundation area Ag in ha, downstream overtopping inundation area Ao-flood in ha), its equation (10) with the coefficients 12.872 and 540.75 and R-squared 0.8178, and the sentence that reads the slope (\"According to (10), for every additional m2 of CA, the PMF discharge increases by approximately 12.87 m3/s\")."
  - "Unit definitions: 1 ha = 10,000 m2 and 1 km2 = 10^6 m2 by SI definition; the converter's factors are written from the BIPM SI brochure and the 1959 international yard and pound agreement."
  - "Comparison figure: the long-term mean discharge of the Amazon, about 209,000 m3/s, a standard hydrological reference value."
paper:
  title: "Linking the Reservoir Volume to the Flood Inundation Extent: A Multi-Dam Empirical Model for Indonesian Dam Safety"
  authors: "Asmaranto R, Juwono PT, Rastanto RNA"
  journal: "Engineering, Technology & Applied Science Research"
  year: 2025
  doi: "10.48084/etasr.12018"
  url: "https://doi.org/10.48084/etasr.12018"
  licence: "CC BY 4.0"
  reviewed: true
---

Dam safety planning needs a quick answer to an awkward question: if this dam failed, how much land would flood? Full hydraulic modelling gives the right answer and takes months per dam, so an empirical shortcut that works from a reservoir's own numbers is genuinely useful. A 2025 paper in *Engineering, Technology & Applied Science Research* builds one from twelve Indonesian dams, relating the probable maximum flood to catchment area and the downstream inundation extent to reservoir storage. Its arithmetic is sound — we refit every coefficient and they come back to four figures — but one sentence interpreting the main equation is out by a factor of a million, and putting the whole model through fibub's [[unit-converter]] turns its fitted constants into physical quantities that can be sanity-checked in a way the paper never does. For the fitting side, [[regression-workbench]] gives the coefficients with standard errors; [[dimensional-analysis]] checks that an empirical formula is dimensionally possible at all.

## The paper in brief

The authors collected hydrological and dam-break modelling results for twelve dams across Indonesia, from Banyukuwung (13.5 m high, 3.19 million m³ of storage) to Rukoh (85 m, 128.65 million m³). Table I prints, for each dam, the catchment area, the probable maximum flood discharge, the dam height, the storage at high water level, the reservoir's own surface area, and the predicted downstream inundation area for an overtopping failure.

They then fit a set of single-variable relations. The one this article concentrates on is equation (10), between the probable maximum flood **Q_PMF** (m³/s) and the catchment area **CA**:

> Q_PMF = 12.872 × CA + 540.75,  R² = 0.8178

and a pair of relations (equations 11 and 12) predicting the inundation area in hectares from reservoir storage, with R² of 0.54 for overtopping and 0.49 for piping. The paper's conclusion is that reservoir storage is a usable first-order predictor of downstream flood extent, which is a reasonable and useful claim for screening a national dam portfolio.

Immediately after equation (10) the paper writes: "According to (10), for every additional m² of CA, the PMF discharge increases by approximately 12.87 m³/s." Table I gives CA in km². Those two statements differ by a factor of 10⁶, and everything below follows from taking that seriously.

## Checked with the tools

### Step 1: the fit itself reproduces

Table I contains the raw data for equation (10), so the fit can be done again. Running the twelve (CA, Q_PMF) pairs through the ordinary least squares in `src/lib/sci/regression.ts`, the maths behind [[regression-workbench]]:

| Quantity | Paper | Tool |
|---|---|---|
| Slope | 12.872 | 12.8725 m³ s⁻¹ per km² |
| Intercept | 540.75 | 540.752 m³/s |
| R² | 0.8178 | 0.81782 |

That is an exact match, which also confirms that the twelve rows of Table I are the data behind the equation. The tool adds what the paper leaves out: the slope's standard error is **1.921**, so its 95 % confidence interval is **8.59 to 17.15** m³ s⁻¹ km⁻²; the intercept's standard error is **172.9**, interval **155 to 926** m³/s; the residual standard deviation is **428 m³/s**; and F = 44.89 on 1 and 10 degrees of freedom, p = 5.4 × 10⁻⁵. A slope known only to ±33 % matters for how the relation should be used, and we come back to it.

### Step 2: what the slope actually is, in units

Type `12.872 m^3/s/km^2` into the [[unit-converter]] and the first thing it reports is the dimension: **L·T⁻¹**, which it names **speed**. A volume flow divided by an area is a velocity. In hydrology that velocity has a name — **specific discharge**, or runoff rate — and its natural units are millimetres per day. The converter gives:

- **12.872 m³ s⁻¹ km⁻² = 1,112.14 mm/day**, with the confidence interval running from **742 to 1,482 mm/day**.

That is a number a hydrologist can judge at a glance. A probable maximum flood peak of the order of a metre of water per day off a tropical catchment is entirely plausible, so the slope passes a test the paper never applies to it.

Now read the slope the way the paper's sentence does, per square metre. The converter turns 12.872 m³ s⁻¹ km⁻² into **1.2872 × 10⁻⁵ m³ s⁻¹ m⁻²**, so "12.87 m³/s per m²" is larger than the fitted value by 10⁶. Taken literally it would mean that a catchment of one square kilometre produces 1.29 × 10⁷ m³/s — roughly **sixty times the average discharge of the Amazon**. The sentence is a slip of units rather than a modelling error, and the equation itself is right, but a reader who takes the sentence at face value and scales a catchment in square metres will be out by a factor of a million.

### Step 3: the intercept is doing most of the work for small dams

Equation (10) is a straight line with a large intercept, and that has a consequence the paper does not discuss. The slope term equals the intercept when CA = 540.752 / 12.8725 = **42.0 km²**. Below that, more than half the predicted flood comes from a constant that does not depend on the catchment at all.

Converting each dam's own flood to a specific discharge shows the effect:

<!-- fig:specific -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 303" role="img" aria-label="Specific probable-maximum-flood discharge for the twelve dams against catchment area, in millimetres per day, with the paper’s fitted line rewritten in the same units. Small catchments give four times the slope value." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>PMF discharge per unit catchment area</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">PMF discharge per unit catchment area</text><line x1="58" x2="546" y1="257" y2="257" style="stroke:var(--line)"/><text x="52" y="261" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="183.1" y2="183.1" style="stroke:var(--line)"/><text x="52" y="187.1" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="109.1" y2="109.1" style="stroke:var(--line)"/><text x="52" y="113.1" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="58" y1="257" y2="261" style="stroke:var(--muted)"/><text x="58" y="274" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="164.1" x2="164.1" y1="257" y2="261" style="stroke:var(--muted)"/><text x="164.1" y="274" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="270.2" x2="270.2" y1="257" y2="261" style="stroke:var(--muted)"/><text x="270.2" y="274" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="376.3" x2="376.3" y1="257" y2="261" style="stroke:var(--muted)"/><text x="376.3" y="274" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="482.3" x2="482.3" y1="257" y2="261" style="stroke:var(--muted)"/><text x="482.3" y="274" text-anchor="middle" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="257" y2="257" style="stroke:var(--muted)"/><text x="302" y="295" text-anchor="middle" style="fill:var(--ink)">Catchment area (km²)</text><text transform="translate(14 153.5) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Specific PMF discharge (mm/day)</text><line x1="58" x2="546" y1="215.9" y2="215.9" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="210.9" text-anchor="end" style="fill:var(--muted)">the slope alone: 1112 mm/day</text><line x1="147.1" x2="147.1" y1="50" y2="257" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="151.1" y="62" text-anchor="start" style="fill:var(--muted)">intercept = slope term at 42 km²</text><circle cx="189.5" cy="174.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="86" cy="74.6" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="194.9" cy="174.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="82.9" cy="126.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="177.8" cy="141.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="434.8" cy="199.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="245.8" cy="190.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="89.8" cy="102.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="99.6" cy="172.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="507.8" cy="217.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="78.7" cy="104.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="112.8" cy="219.9" r="4" style="fill:var(--c-blog);opacity:1"/><path d="M75 0L78.9 40.6L82.8 68.3L86.7 88.4L90.7 103.7L94.6 115.8L98.5 125.5L102.5 133.5L106.4 140.2L110.3 145.8L114.2 150.7L118.2 155L122.1 158.7L126 162L129.9 165L133.9 167.6L137.8 169.9L141.7 172.1L145.6 174.1L149.6 175.9L153.5 177.5L157.4 179L161.3 180.4L165.3 181.7L169.2 182.9L173.1 184.1L177 185.1L181 186.1L184.9 187L188.8 187.9L192.7 188.7L196.7 189.5L200.6 190.2L204.5 190.9L208.4 191.5L212.4 192.2L216.3 192.8L220.2 193.3L224.1 193.8L228.1 194.3L232 194.8L235.9 195.3L239.8 195.8L243.8 196.2L247.7 196.6L251.6 197L255.5 197.3L259.5 197.7L263.4 198L267.3 198.4L271.2 198.7L275.2 199L279.1 199.3L283 199.6L286.9 199.9L290.9 200.1L294.8 200.4L298.7 200.7L302.6 200.9L306.6 201.1L310.5 201.4L314.4 201.6L318.3 201.8L322.3 202L326.2 202.2L330.1 202.4L334 202.6L338 202.8L341.9 203L345.8 203.1L349.7 203.3L353.7 203.5L357.6 203.7L361.5 203.8L365.4 204L369.4 204.1L373.3 204.3L377.2 204.4L381.1 204.5L385.1 204.7L389 204.8L392.9 205L396.8 205.1L400.8 205.2L404.7 205.3L408.6 205.4L412.5 205.5L416.5 205.7L420.4 205.8L424.3 205.9L428.2 206L432.2 206.1L436.1 206.2L440 206.3L443.9 206.4L447.9 206.5L451.8 206.6L455.7 206.7L459.6 206.8L463.6 206.8L467.5 207L471.4 207L475.3 207.1L479.3 207.2L483.2 207.3L487.1 207.4L491 207.4L495 207.5L498.9 207.6L502.8 207.7L506.7 207.7L510.7 207.8L514.6 207.9L518.5 207.9L522.4 208L526.4 208.1L530.3 208.1L534.2 208.2L538.1 208.2L542.1 208.3L546 208.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">The twelve dams</text><line x1="192" x2="204" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="208" y="40" style="fill:var(--muted)">Equation (10) rewritten per km²</text><text class="fibub-mark" x="546" y="295" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Each dam’s probable maximum flood divided by its catchment area, converted to millimetres per day, against catchment area. The dashed horizontal line is the fitted slope on its own; the curve is the whole fitted equation in the same units. The two meet only for very large catchments, which is what the intercept does to the relation.</figcaption></figure>
<!-- /fig:specific -->

The twelve dams' specific discharges run from **1,004 mm/day** (Darma, 25.85 km²) to **4,934 mm/day** (Salomekko, 13.2 km²), and they fall systematically with catchment area, which is the well-known areal-reduction behaviour of flood peaks. The fitted line reproduces that fall — but only because of its intercept, since a straight line through the origin would give a constant specific discharge. So the intercept is not a nuisance term: it is standing in for the physics of areal reduction. That also means the relation should not be extrapolated below about 10 km², where the intercept alone would predict 540 m³/s from essentially no catchment, nor far above 212 km², where the slope alone takes over and the specific discharge flattens out at 1,112 mm/day.

### Step 4: the inundation model, read as a depth

The paper's headline relations predict an inundation **area** in hectares from a storage **volume** in millions of cubic metres. Divide one by the other and you get a length: the mean depth of water if the released volume were spread evenly over the predicted extent. The converter does it in one line — `29.11e6 m^3 / (16032.26 ha) to m` gives **0.182 m** for Malahayu — and across the twelve dams:

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 270" role="img" aria-label="The mean water depth implied by each dam’s storage spread over its predicted downstream inundation area, against storage. The values run from 6 centimetres to 1.15 metres, a nineteenfold spread." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Mean depth implied by storage over inundation area</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Mean depth implied by storage over inundation area</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--line)"/><text x="52" y="228" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="150.2" y2="150.2" style="stroke:var(--line)"/><text x="52" y="154.2" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="546" y1="76.3" y2="76.3" style="stroke:var(--line)"/><text x="52" y="80.3" text-anchor="end" style="fill:var(--muted)">1</text><line x1="64.7" x2="64.7" y1="224" y2="228" style="stroke:var(--muted)"/><text x="64.7" y="241" text-anchor="middle" style="fill:var(--muted)">3.2</text><line x1="210.9" x2="210.9" y1="224" y2="228" style="stroke:var(--muted)"/><text x="210.9" y="241" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="357.1" x2="357.1" y1="224" y2="228" style="stroke:var(--muted)"/><text x="357.1" y="241" text-anchor="middle" style="fill:var(--muted)">32</text><line x1="503.3" x2="503.3" y1="224" y2="228" style="stroke:var(--muted)"/><text x="503.3" y="241" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="58" x2="546" y1="224" y2="224" style="stroke:var(--muted)"/><text x="302" y="262" text-anchor="middle" style="fill:var(--ink)">Reservoir storage at high water level (million m³, log scale)</text><text transform="translate(14 128) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Implied mean depth (m)</text><line x1="58" x2="546" y1="171.6" y2="171.6" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="166.6" text-anchor="end" style="fill:var(--muted)">median 0.36 m</text><circle cx="346.6" cy="197.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="215.1" cy="126.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="355.1" cy="172.2" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="65.8" cy="190.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="236.8" cy="171" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="174" cy="213.7" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="155.2" cy="215.1" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="204.4" cy="198.3" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="535.3" cy="144" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="449.4" cy="54.9" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="244.7" cy="117.5" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="380.1" cy="114.3" r="4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="18" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. Reservoir storage divided by the predicted downstream inundation area, converted into a mean depth. Nothing in the paper fixes this quantity, and across the twelve dams it varies nineteenfold, from 6 cm to 1.15 m.</figcaption></figure>
<!-- /fig:depth -->

| Dam | Storage (10⁶ m³) | Flood extent (ha) | Implied mean depth |
|---|---|---|---|
| Ciawi | 6.45 | 10,803.87 | 0.060 m |
| Pengga | 7.48 | 10,702.47 | 0.070 m |
| Gembong | 9.50 | 5,468.20 | 0.174 m |
| Malahayu | 29.11 | 16,032.26 | 0.182 m |
| Banyukuwung | 3.19 | 1,423.72 | 0.224 m |
| Pandanduri | 31.14 | 8,861.12 | 0.351 m |
| Batujai | 12.26 | 3,412.66 | 0.359 m |
| Rukoh | 128.65 | 23,737.34 | 0.542 m |
| Salomekko | 10.34 | 1,569.40 | 0.659 m |
| Muka Kuning | 13.05 | 1,811.00 | 0.721 m |
| Darma | 37.90 | 5,104.10 | 0.743 m |
| Bintang Bano | 65.40 | 5,714.14 | 1.145 m |

The spread is **nineteenfold**, from 6 cm to 1.15 m, with a median of 0.36 m. That is the hidden variable in any area-from-volume model: predicting extent from storage alone is the same as assuming a mean depth, and here the mean depth varies by a factor of nineteen between dams. It explains the modest R² of 0.54 better than any statistical argument, and it tells a user exactly which dams the relation will get wrong — the ones in steep, confined valleys (deep, small extent) and those on flat coastal plains (thin, wide extent). It also suggests the obvious improvement: divide the inundation area by a terrain slope term, or fit depth rather than area.

### Step 5: the table checks itself

One more conversion closes the loop. The same division applied to the **reservoir's own** surface area gives its mean depth, which must be smaller than the dam height:

- mean reservoir depth runs from **0.63 m** (Pengga, a very shallow barrage) to **23.6 m** (Bintang Bano);
- expressed as a fraction of dam height, from **0.035 to 0.417**;
- all twelve are below 0.5, and all are well below 1.

A reservoir with a roughly triangular valley cross-section and a roughly linear bed slope has a mean depth near a third of its maximum, so values between about 0.1 and 0.35 are what geometry predicts. Ten of the twelve dams fall in that band. Nothing in Table I is physically impossible, and the two outliers (Pengga and Salomekko, both very shallow for their height) are barrage-type structures where that is expected. This is the kind of audit a dam portfolio spreadsheet should run automatically, and it needs only two columns and one unit conversion.

## How we made the graphs

Both charts and every number above come from `scripts/blog-figures/dam-break-pmf-slope-per-square-kilometre.mjs` in fibub's public code.

- The unit work uses `convert()`, `parse()`, `dimText()`, `dimName()` and `siText()` from `src/lib/sci/eng-units.ts`, the maths behind the [[unit-converter]]. Every conversion in this article — m³ s⁻¹ km⁻² to mm/day, m³ per hectare to metres, hectares to square metres — is the tool's own arithmetic on exact SI definitions, not a hand-typed factor.
- The regression uses `readTable()`, `design()` and `ols()` from `src/lib/sci/regression.ts`, which power [[regression-workbench]], and supplies the standard errors, confidence intervals, F and residual standard deviation.
- **Every input number is from the paper's Table I**, transcribed as printed, plus the coefficients of its equation (10). The Amazon's mean discharge, used only as a vivid comparison, is a standard reference value cited in `sources:`.
- **Our assumptions**, labelled as such: that the mean depth of a reservoir with a triangular valley section is about a third of the dam height (a geometric rule of thumb, used only as a band to compare against), and that the inundation areas in Table I are the same quantity the paper's equations (11) and (12) predict.

While writing this article the converter refused the expression `29.11e6 m^3 / (16032.26 ha)`, reporting a missing closing bracket. The cause was in its exponent parser: a bracketed exponent such as `^(1/2)` is allowed, and the pattern that read it would also swallow a closing bracket that belonged to an enclosing group, so `km^2)` ate the `)`. That is fixed in `src/lib/sci/eng-units.ts`, with a test, and expressions like `1 m^3/s / (2 km^2)` now work.

## How we test the maths

`tests/sci.mjs` runs `tests/sci-tools/unit-converter.mjs` on every change to fibub. It pins the converter against the Python `pint` package and against exact definitions:

- 3 kN·m must convert to 2212.6864478318 lbf·ft, and 1 m² to 10.7639104167 ft², exactly as `pint` gives;
- a conversion between different dimensions must be refused with a message naming both dimensions, so that `m` to `s` cannot silently succeed;
- offset units (°C, °F) must be handled as absolute temperatures where that is meaningful and refused where it is not.

New with this article, in the same file:

- `12.872 m^3/s/km^2` must have dimension L·T⁻¹, be named *speed*, and convert to 1112.1408 mm/day, 1.2872 × 10⁻⁵ m³ s⁻¹ m⁻² and 0.012872 mm/s — so a slope per km² is 10⁶ times the same slope per m²;
- `29.11e6 m^3 / (16032.26 ha) to m` must give 0.1815714067, and `6.45e6 m^3 / (10803.87 ha) to cm` 5.9700829425, the two end-member inundation depths of Table I;
- `1 m^3/ha` must be exactly 0.1 mm, and `1 ha` exactly 10,000 m²;
- `1 m^3/s / (2 km^2) to mm/day` must give 43.2 mm/day, the expression that uncovered the parser bug this article fixed;
- a bare bracketed number after a unit, as in `2 m (2 km)`, must still be read as multiplication and give 4,000 m².

The regression side is pinned in `tests/sci-tools/regression-workbench.mjs`, which checks `ols()` against statsmodels on several data sets, including the coefficients, their standard errors, R² and the F statistic.

## Check it yourself

On the [[unit-converter]] page, in the *Convert anything* card (the box labelled *Quantity, then "to" and the unit you want*):

1. Type `12.872 m^3/s/km^2` and press convert. The tool reports the dimension **L·T⁻¹** with the name **speed**, and the value in SI base units, **1.2872e-5 m/s**.
2. Type `12.872 m^3/s/km^2 to mm/day`. The answer is **1112.14 mm/day**: the specific discharge the paper's slope stands for.
3. Type `12.872 m^3/s/km^2 to m^3/s/m^2`. The answer is **1.2872e-5**, which is what "per m² of CA" would have to mean.
4. Type `29.11e6 m^3 / (16032.26 ha) to m` for Malahayu's implied mean flood depth: **0.1816 m**. Swap in `6.45e6` and `10803.87` for Ciawi and it falls to **0.0597 m**.
5. Type `1 m^3/ha to mm`. The answer is exactly **0.1**, which is the conversion factor to keep in your head: one cubic metre per hectare is a tenth of a millimetre of depth.
6. Try `12.872 m^3/s/km^2 to kg` and the tool refuses, naming both dimensions. That refusal is the feature: it is what catches a unit slip before it reaches a paper.

To redo the fit, paste the twelve `CA,QPMF` pairs from Table I into [[regression-workbench]], choose a linear model with QPMF as the response, and read off the slope **12.8725 ± 1.9213** and R² **0.8178**.

## What researchers can use it for

- **Turn every fitted coefficient into a physical quantity before you believe it.** A slope of volume flow over area is a speed; a slope of area over volume is one over a depth. The [[unit-converter]] names the dimension for you, and a named dimension can be judged against experience.
- **Check an empirical correlation for dimensional consistency** with [[dimensional-analysis]] before fitting it. A constant whose units are not stated is a constant that will be misread.
- **Audit a dam or reservoir table in two columns.** Storage over surface area is a mean depth, and it must be below the dam height; storage over flood extent is the depth the inundation model is assuming.
- **Report a slope with its interval.** Here the slope is 12.87 ± 1.92, so the useful statement is "roughly 750 to 1,500 mm/day of specific discharge", not a four-figure coefficient. [[uncertainty-calculator]] propagates that interval through any later calculation.
- **Convert runoff between volume and depth units** when comparing a flood model with rainfall data, which the [[runoff-calculator]] does for a catchment directly.

## The fine print

- We checked equation (10) in full because Table I contains its data. Equations (11) to (15), which predict inundation area, came through the PDF's text layer with their exponents garbled, so we did not refit them; the implied-depth analysis uses only Table I's own columns, not those equations' coefficients.
- The implied mean depths are what the **data** say, not what the paper's fitted relation says. They are a property of the twelve dams, and they bound what any area-from-storage model can achieve.
- The one-third rule for mean reservoir depth is a rough geometric expectation, not a standard. It is used here only as a band, and two dams fall outside it for understandable reasons.
- The paper's inundation areas come from its own dam-break simulations, so they are model output, not measurements. An audit of units cannot test the simulations themselves.
- The unit slip is in a sentence of interpretation, not in the equation, and it does not affect the paper's results. We single it out because that is exactly the kind of error that survives review and then propagates into someone else's spreadsheet.
