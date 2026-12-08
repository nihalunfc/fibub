---
name: Aligned rank ANOVA
num: 4001
shelf: science
code: T1701
section: statistics
title: "Aligned rank transform ANOVA: nonparametric factorial ANOVA with post-hoc contrasts online (free)"
summary: "Run a nonparametric factorial ANOVA with the aligned rank transform: F, p and effect size for every main effect and interaction, ART-C post-hoc contrasts with Holm adjustment, repeated measures and an interaction plot."
seoTitle: "Aligned rank ANOVA online: free ARTool alternative"
seoDescription: "Nonparametric factorial ANOVA in your browser: aligned rank transform, effect sizes, ART-C post-hoc contrasts and interaction plot. Private."
status: live
ads: false
order: 4001
icon: sigma
works: offline
updated: 2026-12-08
related: [anova-calculator, hypothesis-tests, descriptive-stats, p-value-adjuster]
sources:
  - "Aligned rank transform: Wobbrock, Findlay, Gergle and Higgins (2011), Proceedings of CHI 2011, pages 143 to 146. Post-hoc contrasts: Elkin, Kay, Higgins and Wobbrock (2021), Proceedings of UIST 2021. Type III sums of squares with sum-to-zero contrasts. Checked against statsmodels. Example data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick factors" }
  - { icon: check, label: "Read effects" }
  - { icon: chart, label: "Plot" }
---

## What it does

Ordinary ANOVA assumes roughly normal residuals. When your data are skewed, ordinal (ratings) or have outliers, the usual fix of ranking the data breaks interactions: a rank ANOVA can show a false interaction or hide a real one. The aligned rank transform (ART, Wobbrock and colleagues 2011) fixes this. For each effect it first removes everything else (the other main effects and interactions), keeps that effect, ranks the result and runs a normal factorial ANOVA on the ranks, reading only the row for that effect. This tool does that for 2 or 3 factors and is the everyday job people open the ARTool package in R for. It reports F, degrees of freedom, p and partial eta squared for every effect, checks the alignment worked, draws an interaction plot, and gives post-hoc pairwise contrasts for main effects (ART-C, Elkin and colleagues 2021) with Holm adjustment. Unbalanced designs work (Type III sums of squares), and you can add one repeated-measures factor with a subject column. Pick the analysis for ranked data after checking the spread with [[descriptive-stats]]; for the normal-theory version see [[anova-calculator]], and for one-off tests [[hypothesis-tests]].

## How to use it

1. Paste long-format data (one row per measurement, one column per factor, one for the response) or open a CSV or Excel file.
2. Pick the response and up to three factors. Text or numbers can be factor levels.
3. For repeated measures, choose which factor is measured repeatedly and the column that identifies the subject.
4. Read the ANOVA table. Significant effects are in bold and summarised at the top. The "alignment check" column should say passed.
5. For a significant main effect with 3 or more levels, read the post-hoc table. Save the interaction plot, a CSV of results or of the ranks, or a PNG, PDF or Word report.

## What each part means

- **F, df, p**: the test of that effect on its own aligned ranks.
- **Partial eta squared**: the share of rank variance the effect explains next to its own error. About 0.01 small, 0.06 medium, 0.14 large (rules of thumb for ordinary ANOVA).
- **Alignment check**: the aligned values should add up to zero, and an ANOVA of them (before ranking) should find nothing in the other effects (F near 0). If it fails on balanced data, something is wrong with the data layout.
- **Contrasts**: pairs of levels of one factor, using the mean rank averaged over the other factors, the model's pooled error and Holm's adjustment.

## The method

Fit the full factorial model with sum-to-zero contrasts; residual e = y minus fitted. For an effect, aligned = e + (that effect's estimated part of the fit). Rank the aligned values with ties sharing the mean rank, then fit the full model to the ranks and take the Type III sum of squares of the term: F = (SS/df) / (error SS / error df). For repeated measures, effects between subjects are tested against subjects within groups and effects with the repeated factor against the subject by repeated-factor residual (the split-plot ANOVA, balanced data only).

## Worked example

The built-in data are task times (seconds, skewed) for two interfaces (Menu, Voice) by three expertise levels, with unequal group sizes (5 to 8 per group, 42 rows). ART gives interface F(1, 36) = 18.26, p = 0.00013, partial eta squared 0.34; expertise F(2, 36) = 8.72, p = 0.0008; and interface by expertise F(2, 36) = 13.13, p = 0.00005, partial eta squared 0.42. The cell means show why: Voice is much slower than Menu only for Experts (mean 21.2 s against 3.2 s). Post-hoc on expertise (Holm): Novice vs Expert p = 0.0006, Intermediate vs Expert p = 0.030, Novice vs Intermediate p = 0.073. The F and p values equal a Type III ANOVA of the aligned ranks computed in statsmodels.

![Interaction plot of task time by interface and expertise](/guides/aligned-rank-anova/example.png)

## Limits

ARTool also fits mixed models (random subject effects with lme4) for unbalanced repeated measures, supports more factors and nested designs, and its art.con can contrast interaction cells. This tool covers between-subject designs, one repeated factor in balanced data (no sphericity correction), and post-hoc contrasts for main effects only. Results are checked against statsmodels and a numpy implementation, not against an R run of ARTool.

## Privacy

Your data stay in your browser. Nothing is uploaded or stored.

## FAQs

**Why not just rank the data and run ANOVA?** Ranking the raw data changes the shape of interactions, so interaction tests are unreliable. Aligning first avoids that.

**Is this the same as Kruskal-Wallis?** For one factor, yes in spirit: the ranks are the plain ranks and the F test is the one-way ANOVA on ranks. ART becomes useful with two or more factors.

**Does it handle ties and ordinal ratings?** Yes, tied values share average ranks. Many ties reduce power a little.

**What if a combination of levels has no data?** You get a message: every combination needs at least one observation.
