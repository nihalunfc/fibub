---
name: Species distribution
num: 4074
shelf: science
code: T1774
section: ecology
title: "Species distribution model: MaxEnt-style, logistic and BIOCLIM from your own presence points"
summary: "Paste presence and background points with environmental values: fit a MaxEnt-style, logistic or BIOCLIM model, cross-validate (AUC, TSS), see variable importance, response curves and a suitability surface or map."
seoTitle: "Species distribution model online: MaxEnt-style and BIOCLIM"
seoDescription: "Free species distribution modelling in your browser: MaxEnt-style, logistic and BIOCLIM models from your presence points, with AUC, TSS and response curves."
status: live
ads: false
order: 4074
icon: sliders
works: offline
updated: 2026-12-08
related: [occupancy-estimator, distance-sampling, roc-curve]
sources:
  - "Maximum-entropy modelling: Phillips, Anderson and Schapire (2006), Ecol. Modelling 190, 231; Phillips et al. (2017), Ecography 40, 887 (cloglog output); Elith et al. (2011), Divers. Distrib. 17, 43. Logistic regression of presence against background: Fithian and Hastie (2013), Ann. Appl. Stat. 7, 1917. BIOCLIM: Nix (1986) and Busby (1991). TSS: Allouche, Tsoar and Kadmon (2006), J. Appl. Ecol. 43, 1223. Checked against statsmodels Logit, an independent scipy L-BFGS-B fit of the L1 problem and numpy. Example data are made up."
flow:
  - { icon: table, label: "Paste points" }
  - { icon: sliders, label: "Pick model" }
  - { icon: curve, label: "See response" }
  - { icon: check, label: "Check AUC" }
---

## What it does

A species distribution model links where a species has been recorded to the environment at those places (temperature, rainfall, height above sea level and so on), and then scores every other place by how similar it is. You paste two tables: presence points (where the species was seen) and background points (a random sample of the area, showing what is available), each with the same environmental columns, and optionally lat and lon. The tool fits a MaxEnt-style model, a logistic regression or a BIOCLIM envelope, and shows how well it separates presences from the background, which variables matter, how suitability changes along each variable, and your points coloured by suitability.

Everything runs in your browser and nothing is uploaded, so you can try it with unpublished records. It does not read raster layers or draw a map over a region: you give it the values at your points. To correct for imperfect detection first use the [[occupancy-estimator]], to count animals from transects use [[distance-sampling]], and to read the ROC curve in detail use the [[roc-curve]] tool.

## How to use it

1. Paste the presence table: a header row, then one place per line. Columns called lat and lon (or latitude and longitude) are the coordinates; every other column is an environmental value. Or use Open a file for a CSV or Excel sheet.
2. Paste the background table with the same columns, or load the made-up example to see how it looks. If the second table holds places surveyed where the species was really absent, tick that box.
3. Untick any variable you do not want to use, then choose the model and the cross-validation. The page updates as you type.
4. Read the headline first (AUC and TSS, and the cross-validated AUC), then the table of which variables matter, then the plots. Use Try one place to score a site you have not recorded.
5. Download the scores per point as CSV, a plot as PNG or SVG, or the whole report.

## What each setting does

- **MaxEnt-style:** the usual choice with presence and background data. It keeps only the terms the data support and gives a smooth score from 0 to 1.
- **Logistic regression:** the same inputs, with standard errors and p-values for each term. It is the better choice with real absences.
- **BIOCLIM envelope:** scores a site by how central it is in the range of the presences on every variable, and 0 outside the range. Simple, but it ignores the background.
- **Squared terms:** let a response rise and then fall (a species that likes a middle temperature). **Products:** let two variables act together.
- **Regularisation (MaxEnt only):** larger values shrink weak terms to exactly zero and give a smoother model.
- **Cross-validation:** fits the model several times, each time leaving out one part of the points, and scores only the left-out part. It is a more honest measure than the training line.

## The method

Variables are standardised first. For logistic regression the log-odds of presence are a sum of the terms, fitted by Newton-Raphson on all points together. For the MaxEnt-style model the weights are found so that the weighted background matches the average of each term at the presences, with an L1 penalty that scales with each term's spread at the presences and with 1 divided by the square root of the number of presences; the output is the cloglog transform. AUC is the chance a random presence outscores a random background point; TSS is sensitivity plus specificity minus 1 at the best threshold. Importance is the AUC lost when one variable is shuffled.

## Worked example

The example is made up: 110 presences and 320 background points in a 10 by 10 degree box, with temperature, precipitation and elevation. The species likes cool places. The MaxEnt-style model with squared terms has a training AUC of 0.89 and TSS of 0.64, and a 5-fold cross-validated AUC of 0.88 with an SD of 0.06 (seed 1). Temperature carries 82 % of the importance, precipitation 18 % and elevation almost none; the L1 penalty drops two squared terms completely. Logistic regression gives about the same (AUC 0.895, AIC 311.0, temperature coefficient -2.97 with a standard error of 0.61), and the BIOCLIM envelope is a little worse (AUC 0.84). These numbers equal statsmodels Logit and an independent L-BFGS-B fit of the same L1 problem. The best possible AUC with background data is below 1, so 0.89 is a good score here.

![Suitability over temperature and precipitation, with the presence points](/guides/species-distribution/suitability-surface.png)

![Points coloured by modelled suitability](/guides/species-distribution/suitability-map.png)

## Limits

Maxent and the maxnet and dismo packages in R add hinge, threshold and product-of-hinge features, tune the regularisation per feature, predict over whole raster layers to make a map, and come with tools for sampling bias, spatial thinning and model selection. This tool has linear, squared and product terms only, takes a simple L1 penalty, does no spatial thinning or block cross-validation, and does not draw a map over a region. Random cross-validation is optimistic when points sit close together, so the true skill on a new region will be lower. With background points the scores are relative suitability, not the probability the species is there; prevalence is unknown. Check that your background sample covers the area the species could reach.

## Privacy

Your points stay in your browser. Nothing is uploaded or stored.

## FAQs

**How many background points do I need?** A few hundred is enough for a few variables; thousands are better for many. Draw them at random across the study area, not only near the presences.

**Why is my AUC so high or so low?** A high AUC with a large study area can be easy to reach, because far-away places are obviously unsuitable. A low value means the variables do not separate the presences from the background.

**What does 0 (dropped) in the MaxEnt-style table mean?** The L1 penalty removed that term: the data did not support it.

**Can I use presence-absence data?** Yes: tick the absence box and use logistic regression. The scores are then closer to probabilities.
