---
name: ANOVA calculator
num: 3315
shelf: science
code: T1292
section: statistics
title: "ANOVA calculator: two-way and repeated-measures ANOVA with post hoc tests online"
summary: "Two-way ANOVA with interaction (Type I, II or III sums of squares, balanced or not) and one-way repeated-measures ANOVA with Mauchly, Greenhouse-Geisser and Huynh-Feldt, plus Tukey, Bonferroni, Holm and Šidák post hoc tests, effect sizes and an interaction plot. Free and private."
status: live
ads: false
order: 3315
icon: sigma
works: offline
updated: 2026-12-06
related: [hypothesis-tests, regression-workbench, sample-size, descriptive-stats, ancova-calculator, mixed-models, friedman-test, aligned-rank-anova]
sources:
  - "Sums of squares by comparing least-squares fits (Type III with sum-to-zero coding), checked against R aov and TukeyHSD on the ToothGrowth data (Crampton 1946, R datasets) and against numpy for unbalanced data. Mauchly (1940); Greenhouse and Geisser (1959); Huynh and Feldt (1976), as in pingouin rm_anova. Effect sizes: Olejnik and Algina (2003). Tukey with the studentized range distribution. Example repeated-measures data made up."
flow:
  - { icon: table, label: "Paste data" }
  - { icon: sliders, label: "Pick design" }
  - { icon: sigma, label: "Run ANOVA" }
  - { icon: chart, label: "Post hoc" }
---

## What it does

When you compare means across groups, one-way ANOVA is not always enough. This tool covers the two designs that scientists meet next. **Two-way ANOVA** tests two factors at once (for example supplement and dose) and their interaction, with equal or unequal group sizes, using Type I, II or III sums of squares. **One-way repeated-measures ANOVA** is for the same subjects measured under several conditions or times, with Mauchly's test of sphericity and the Greenhouse-Geisser and Huynh-Feldt corrections. Both give effect sizes, assumption checks, post hoc comparisons and a plot, and run entirely in your browser.

For a single factor with independent groups, use the one-way ANOVA and Tukey in [[hypothesis-tests]]; for continuous predictors, use [[regression-workbench]]. Plan the group sizes first with [[sample-size]], and summarise each group with [[descriptive-stats]].

## How to use it

1. Choose the design. For two-way, either paste a grid (row 1: level of factor A above each column, row 2: level of factor B, then one value per row below) or a long table of three columns (factor A, factor B, value). For repeated measures, paste one row per subject and one column per condition.
2. Pick the sums of squares type (two-way), the post hoc method and α.
3. Read the ANOVA table: sums of squares, degrees of freedom, F, p, partial η² and ω².
4. Check the assumptions, look at the plot, then use the post hoc tables.

## What each setting does

- **Type III** (SPSS, SAS default) tests each effect after all others, including the interaction. **Type II** (R car::Anova) tests main effects after the other main effect, ignoring the interaction; it is more powerful when there is no interaction. **Type I** is sequential and depends on the order of factors. With equal group sizes all three agree.
- **Post hoc** compares estimated marginal means (the average of the cell means), with Tukey HSD, Bonferroni, Holm or Šidák adjustment. **Simple effects** compare one factor's levels inside each level of the other, using the pooled error of the full model, which is what you read when the interaction is significant.
- **Partial η²** is SS / (SS + error SS); **ω²** is a less biased estimate. For repeated measures you also get generalised η².
- **Greenhouse-Geisser / Huynh-Feldt**: ε shrinks the degrees of freedom when sphericity fails. The page uses the GG row when Mauchly's test is significant.
- **Levene** (median-centred) checks equal spread; **Shapiro-Wilk** checks the residuals.

## Worked example

The preloaded data are R's ToothGrowth: tooth length of 60 guinea pigs given vitamin C (VC) or orange juice (OJ) at doses 0.5, 1 and 2 mg, 10 per cell. The table gives supplement F(1, 54) = 15.57, p = 0.0002; dose F(2, 54) = 92.0, p < 0.0001; interaction F(2, 54) = 4.107, p = 0.022 (SS 205.35, 2426.43, 108.32; error 712.11). That matches R. The significant interaction sends you to the simple effects: OJ beats VC at 0.5 mg (difference 5.25) and 1 mg (5.93) but not at 2 mg (−0.08).

For repeated measures, switch the design: eight subjects at four time points give F(3, 21) = 23.74, Mauchly W = 0.308 (p = 0.24), ε(GG) = 0.656 and ε(HF) = 0.911, and the corrected p-values are 0.00004 and 0.000002.

## FAQs

**Why do two programs give different two-way ANOVA results?** Almost always the sums-of-squares type, with unbalanced data. R's `aov` is Type I; SPSS and SAS default to Type III. Choose the same type.

**Can I run it with an empty cell?** No: every combination of the two factors needs at least one value, otherwise the interaction cannot be estimated.

**What if each cell has only one value?** The interaction cannot be tested; the tool then shows the two main effects only.

**Why no Tukey for simple effects across all cells?** Tukey is applied within each family (each level of the other factor), which is the usual convention (as emmeans with by-groups).

**Is Tukey valid for repeated measures?** Only under sphericity; paired t tests with Holm or Bonferroni adjustment are safer.
