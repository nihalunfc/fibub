---
name: Variogram kriging
num: 3572
shelf: science
code: T1472
section: mining-and-economic-geology
title: "Variogram and ordinary kriging calculator: fit a semivariogram and estimate a grade with its error"
summary: "Paste sample locations with values. Get the experimental semivariogram, spherical, exponential and Gaussian models fitted by weighted least squares, ordinary kriging at a point or on a grid with the kriging variance and weights, and leave-one-out cross-validation."
status: live
ads: false
order: 3551
icon: mountain
works: offline
updated: 2026-12-07
related: [grade-tonnage-calculator, drill-hole-composites, uncertainty-calculator]
sources:
  - "Semivariogram, weighted-least-squares fitting and ordinary kriging: standard geostatistics, written by fibub from first principles. The models use the practical range a, so the spherical reaches its sill at a and the exponential and Gaussian reach 95 % of it there (scales a/3 and a/√3)."
  - "The kriging system is solved by Gaussian elimination with partial pivoting; no outside library is used."
  - "The example data is made up by fibub: 60 samples drawn from a known spherical variogram (nugget 1500, partial sill 8500, range 180 m, around 1000 ppm), so you can see the tool find it again."
flow:
  - { icon: table, label: "Samples" }
  - { icon: curve, label: "Variogram" }
  - { icon: sliders, label: "Fit" }
  - { icon: target, label: "Krige" }
---

## What it does

Samples taken close together usually look alike, and samples far apart do not. A **semivariogram** measures exactly how quickly that likeness fades with distance, and **kriging** uses it to estimate the value at a place nobody sampled — together with an honest error bar on that estimate. This page does the whole job in your browser: it pairs up your samples, bins the pairs by distance, fits spherical, exponential and Gaussian models by weighted least squares, and then kriges a point or a whole grid, showing the weight it puts on each nearby sample.

It is built for grade control, soil geochemistry, contamination surveys, groundwater levels, rainfall and soil properties — anything measured at scattered points over a map. Composite your drill-hole assays to equal lengths first with [[drill-hole-composites]], take the kriged block estimates on to [[grade-tonnage-calculator]] for a cut-off and a grade-tonnage curve, and put the kriging standard deviations through the [[uncertainty-calculator]] if you need to combine them with other errors.

## How to use it

1. **Paste your samples**: one row per sample, `x`, `y`, `value`, with a name in any extra column if you like. CSV, tabs or plain spaces all work, and a first row of words is treated as a header. If you already have a lag table from other software, switch to **A lag table** and paste mean distance, pairs and semivariance instead.
2. **Check the lags.** The lag width and the number of lags start from your own data (bins out to half the widest separation). Widen the lag if a bin holds only a handful of pairs; narrow it if the first few points look too smooth.
3. **Look at the fit.** All three models are fitted at once and the best one by weighted sum of squares is used. Pick a shape by hand if you prefer, and type a nugget, partial sill or range into the boxes to pin it; leave a box blank and it is fitted.
4. **Krige.** Give the x and y of the point you want. You get the estimate, the kriging variance, the standard deviation and the weight on every sample used. Tick the grid box for a map of the whole area.
5. **Read the cross-validation.** Every sample is kriged from all the others, so you can see how the model actually performs before you trust it.

## What each setting does

- **Lag width** — how wide each distance bin is. Lag 1 holds pairs from 0 up to one width, lag 2 from one to two widths, and so on.
- **Number of lags** — how far out the variogram goes. Past about half the widest separation there are too few pairs to mean much.
- **Direction** — *All directions* gives the omnidirectional variogram. *One direction* keeps only pairs whose line lies within the tolerance of your azimuth (degrees clockwise from north; a direction and its opposite are the same). The **bandwidth** throws out pairs that drift too far sideways from the search line. Compare two directions at right angles to spot anisotropy.
- **Nugget, partial sill, range** — the nugget is the jump at zero distance (sampling error plus variation finer than your spacing). The partial sill is how much more variance appears over the range. The sill is the two added together, and usually lands near the sample variance, drawn as a dashed line on the chart. The **range** is the practical range: the spherical model reaches its sill exactly there, and the exponential and Gaussian reach 95 % of it.
- **Nearest samples used** — kriging each point from its closest neighbours (16 by default) rather than all of them. Faster, and a distant sample would get almost no weight anyway.
- **Ignore samples beyond** — a hard search radius.
- **Grid columns and rows** — how fine the map is. The shade is the estimate, or the kriging standard deviation if you switch it: that one shows where the data is thin, and is zero at every sample.

## Worked example

Open the page and the example loads: 60 made-up soil samples of zinc in ppm, scattered over about 411 by 412 m. The tool suggests a **lag width of 20 m and 13 lags**, which puts all 1,770 pairs to work — 13 pairs in the first lag at a mean distance of 11.3 m with a semivariance of 2,328 ppm², rising to 9,198 ppm² at 250 m.

The **spherical model fits best**: nugget **2,214 ppm²**, partial sill **8,450 ppm²** (so a sill of 10,665 ppm², close to the sample variance of 10,379) and a range of **193 m**. The exponential and Gaussian both give a larger weighted sum of squares. Because the example was drawn from a spherical variogram with a nugget of 1,500, a partial sill of 8,500 and a range of 180 m, the fit has landed close to the truth.

Kriging at **(250, 200)** with 16 neighbours gives **998.3 ppm**, a kriging variance of 4,903 ppm² and so a standard deviation of **70.0 ppm**. The nearest sample is 31 m away and takes a weight of 0.28; the sixteen weights add up to 1.000000, as they must. Cross-validation over all 60 samples gives a mean error of **−1.97 ppm** (near zero, so no bias), an **RMSE of 72.4 ppm**, a correlation of **0.698** between estimate and truth, and a mean standardised squared error of **0.973** — near 1, which says the kriging variances are about the right size.

## FAQs

**Why do the kriging weights have to add up to 1?** Ordinary kriging assumes an unknown but constant mean. Weights summing to one make the estimator unbiased whatever that mean is; the extra unknown in the system (the Lagrange multiplier μ) is the price of not knowing it.

**Why is the estimate at a sample exactly that sample's value?** Because every model has γ(0) = 0, the kriging system has an exact solution there: all the weight on that sample and a kriging variance of zero. Kriging is an exact interpolator, nugget or no nugget. If your data has real measurement error and you want a smoothed value instead, that is kriging with a measurement-error term, which this page does not do.

**What does the mean standardised squared error tell me?** It is the average of (error ÷ kriging standard deviation)². If the variance model is right it should sit near 1. Much above 1 and your kriging variances are too small (perhaps too little nugget); much below 1 and they are too big.

**My variogram never flattens out.** That usually means a trend — the values climb steadily across the map — and the plain variogram keeps rising. Ordinary kriging in a small search neighbourhood copes with a mild trend; a strong one wants the trend removed first, or universal kriging.

**Which model should I pick?** Let the weighted sum of squares choose unless you have a reason not to. The spherical is the usual choice in mining. The exponential rises faster near the origin and is common for soil and hydrology. The Gaussian is very smooth at short distances and can make kriging systems unstable without a nugget, so use it with care.

**Can I check a variogram or statistics table in a published report?** The lag table here is a good start: a bin's pair count must fall away at long distances, and the sill should sit near the sample variance. A printed summary table over-determines itself too: mean, min, max, standard deviation, variance and CV cannot all be free, because the variance is capped by Popoviciu's inequality at (max − min)² ÷ 4 and, more tightly, by (mean − min) × (max − mean). A printed standard deviation can therefore be shown to be impossible without having the data at all — which is exactly what [[stats-auditor]] does for a whole summary row.

**Does any of this leave my computer?** No. The samples, the fitting and the kriging all run in your browser, and the page keeps working with no internet once it has loaded.
