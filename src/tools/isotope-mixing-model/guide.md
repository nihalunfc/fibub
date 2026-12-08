---
name: Isotope mixing
num: 4073
shelf: science
code: T1773
section: geochemistry-and-geochronology
title: "Isotope mixing model: source proportions from d13C, d15N and other tracers, with credible intervals"
summary: "Paste source and mixture isotope values (1 to 3 tracers) with fractionation and concentration dependence: exact solution, or a seeded Bayesian and feasible-solution Monte Carlo for more sources, with a biplot and intervals."
seoTitle: "Isotope mixing model online: SIAR-style source shares"
seoDescription: "Free isotope mixing model in your browser: exact solution, Bayesian and feasible-solution search, biplot with source polygon and credible intervals."
status: live
ads: false
order: 4073
icon: sliders
works: offline
updated: 2026-12-08
related: [mixing-model-calculator, isotope-delta-converter, radiometric-age-calculator, uncertainty-calculator]
sources:
  - "Mixing equations and the mixing-polygon check: Phillips and Gregg (2003), Oecologia 136, 261 and Phillips et al. (2014), Can. J. Zool. 92, 823. Bayesian mixing models: Parnell et al. (2010), PLoS ONE 5, e9672 (SIAR); Stock et al. (2018), PeerJ 6, e5096 (MixSIAR). Feasible-solution search: Phillips and Gregg (2003, IsoSource). Checked against scipy fsolve and a 1 % simplex grid in numpy. Example data are made up."
flow:
  - { icon: table, label: "Paste values" }
  - { icon: sliders, label: "Fractionation" }
  - { icon: chart, label: "Biplot" }
  - { icon: check, label: "Read shares" }
---

## What it does

An isotope mixing model answers one question: what share of a mixture comes from each of several sources, given how their isotope values differ. Ecologists use it for diets (what a consumer ate, from carbon and nitrogen values), hydrologists for stream water (new rain against old groundwater), and geochemists for sediment and rock sources. You paste the source values (mean and spread for each tracer), the mixture values, and the fractionation (trophic enrichment) that changes the tracer between source and mixture. The tool does the everyday part of what people open SIAR or MixSIAR for.

When there are as many sources as tracers plus one (for example 3 sources and 2 tracers) the answer is exact, and the tool shows it together with a version that carries the uncertainty of every number. With more sources the problem has many answers, so it runs a seeded Monte Carlo search and reports each source as a distribution: either Bayesian (the probable shares, with a 95 % credible interval) or IsoSource-style feasible solutions (every mix that matches within a tolerance). A biplot shows the sources, the polygon they form and the mixture, and a histogram shows each share. It is a simplified model, not MixSIAR: see the limits below. Everything runs in your browser and nothing is uploaded. If you only need an exact unmixing of two or three end-members use the [[mixing-model-calculator]], to convert delta values and standards use the [[isotope-delta-converter]], and for ages from isotope ratios use the [[radiometric-age-calculator]].

## How to use it

1. Choose the number of tracers (1 to 3) and name them. Paste one source per line: its name, then the mean and SD of each tracer, separated by tabs or commas. An optional last number is how many samples the source came from, which turns the SD into a standard error of the mean.
2. Paste the mixture: one row per sample, one value per tracer. The mean is used, with the SD when there are 3 or more rows.
3. Enter the fractionation for each tracer (mean and SD). It is added to every source. Use 0 for water or sediment, about 0.4 and 3.4 per mil for delta 13C and delta 15N in many consumers (the right value depends on the animal, tissue and diet).
4. Read the headline and the table, then the biplot. The mixture should sit inside the polygon of the sources: if not, the tool says so.
5. Open Method and options to change the method, the number of draws, the seed or the prior, and download a CSV, a plot or a report.

## What each setting does

- **Concentration dependence:** adds a concentration column for each tracer. A source rich in carbon or nitrogen then counts for more in the mixture than its share of the mass.
- **Method, Bayesian:** draws shares from a flat prior, source and fractionation values from their normal distributions, and weights each draw by how well it reproduces the mixture.
- **Method, feasible solutions:** keeps only mixes that match the mixture within the tolerance (source means only) and shows their ranges, as IsoSource does.
- **Mixture SD if fewer than 3 rows:** the spread assumed for the mixture when there are too few rows to measure it.
- **Prior weight alpha:** 1 is a flat prior. Below 1 favours a few dominant sources, above 1 favours an even mix.
- **Seed and draws:** the same seed gives the same result. More draws steady the intervals.

## The method

Each tracer k gives one equation: m_k = sum over sources of p_i c_ik (s_ik + D_k) / sum of p_i c_ik, with the shares p adding to 1. With T tracers and T + 1 sources this is a linear system, solved directly; the uncertainty version solves it for many draws of the sources, fractionation and mixture and keeps those with all shares positive. For more sources the Monte Carlo search draws shares from a Dirichlet distribution and either weights them by a normal likelihood (Bayesian) or accepts them inside a tolerance (feasible). The effective sample size is reported so you can see how many draws really count.

## Worked example

The first example is made up: a consumer with three food sources and delta 13C and delta 15N values, 6 samples, fractionation 0.4 and 3.4 per mil. Three sources and two tracers have one exact answer: Phytoplankton 50 %, Seagrass 30 %, Terrestrial plants 20 % (the same as scipy fsolve). With the uncertainty of the sources and the fractionation, the 95 % intervals are wide: Phytoplankton 47 % (11 to 80 %), Seagrass 31 % (10 to 50 %), Terrestrial plants 23 % (2 to 49 %), and 88 % of the exact solutions have all shares positive. Add a fourth source, Macroalgae, and there is no longer one answer. The Bayesian run (300,000 draws, seed 1) gives Phytoplankton 34 %, Seagrass 17 %, Terrestrial plants 19 % and Macroalgae 31 %, with 95 % intervals such as 3 to 67 % for Phytoplankton and 1 to 71 % for Macroalgae: the data cannot tell those two apart well. The feasible-solution search with tolerance 0.1 agrees on the means and shows that Terrestrial plants can only be 15 to 21 %. The Bayesian and feasible means were checked against a grid over all mixes in steps of 1 %.

![Posterior distributions of the four source proportions in the worked example](/guides/isotope-mixing-model/proportions.png)

![Biplot of delta 13C and delta 15N with the source polygon and the mixture](/guides/isotope-mixing-model/biplot.png)

## Limits

MixSIAR and SIAR also fit a residual error for each tracer, individual and group random effects, covariates, informative priors and several consumers at once, and they report convergence checks. This tool fits one mixture (the mean of your rows), uses the mixture SD you give or measure as the error, and has no random effects or covariates. The sampler draws from the prior, so very tight data need many draws; the effective sample size warns you. Fractionation is the same for every source, the source SD is treated as the uncertainty of the source value, and tracers are assumed independent. Results for 4 or more sources are mostly a statement of what the data cannot separate: combine similar sources, or add a tracer, before reading small differences.

## Privacy

Your values stay in your browser. Nothing is uploaded or stored.

## FAQs

**Which fractionation should I use?** The one published for your consumer, tissue and diet, with its SD. For water, sediment and rocks use 0 unless a process changes the tracer.

**The mixture is outside the polygon. What now?** No mix of the listed sources can make it. Check the fractionation, add a missing source, or check that a value was not entered in the wrong order.

**Why do the intervals look so wide?** Because source values overlap and the fractionation is uncertain. Wide intervals are the honest answer; more samples per source and one more tracer narrow them most.

**Is the Bayesian answer the same as SIAR?** No: it is a simplified version (no fitted residual error, no hierarchy). Use it to explore and to check a hand calculation, and use SIAR or MixSIAR for a paper.
