---
name: Differential expression
num: 4003
shelf: science
code: T1703
section: genomics-and-bioinformatics
title: "Differential expression: DESeq2-style RNA-seq analysis with volcano, MA and PCA plots (free)"
summary: "Paste or open a raw count table, say which samples are which, and get a DESeq2-style two-group test: size factors or TMM, shrunken dispersions, log2 fold changes, adjusted p-values, volcano, MA and PCA plots and a CSV. Runs in your browser; nothing is uploaded."
status: live
ads: false
order: 4003
icon: sliders
works: offline
updated: 2026-12-08
related: [metabolite-volcano-pca, cluster-heatmap, p-value-adjuster, qpcr-analyser, hypothesis-tests, gene-set-enrichment]
sources:
  - "Love MI, Huber W, Anders S (2014) Moderated estimation of fold change and dispersion for RNA-seq data with DESeq2. Genome Biology 15:550. Median of ratios, Cox-Reid dispersions, the parametric trend, the prior and the Wald test follow this paper."
  - "Robinson MD, Oshlack A (2010) A scaling normalization method for differential expression analysis of RNA-seq data. Genome Biology 11:R25 (TMM). Benjamini Y, Hochberg Y (1995) J. R. Stat. Soc. B 57:289 (false discovery rate). Cleveland WS (1979) J. Am. Stat. Assoc. 74:829 (lowess, used by independent filtering)."
  - "Checked against numpy, statsmodels and pydeseq2 (a Python port of DESeq2) on simulated counts; see the worked example. Drawings are fibub's own."
flow:
  - { icon: table, label: "Paste counts" }
  - { icon: sliders, label: "Pick groups" }
  - { icon: curve, label: "Test" }
  - { icon: download, label: "Save" }

---

## What it does

RNA-seq gives a count of reads for every gene in every sample. To find genes that differ between two conditions you cannot just compare the averages: counts are whole numbers, big genes vary more in absolute terms, and samples are sequenced to different depths. This tool does the job people open DESeq2 or edgeR for in everyday two-group experiments (control against treated, wild type against knockout). It scales each sample for sequencing depth, models every gene with a negative binomial distribution, borrows strength across genes to stabilise the noise estimate, tests the group difference and corrects for testing thousands of genes at once.

It is built to be honest rather than flashy: the parts that have an exact answer (size factors, TMM, the Benjamini-Hochberg correction, the negative binomial test at a fixed dispersion) are checked to machine precision against Python, and the rest is checked against pydeseq2, a port of DESeq2. The result is close to DESeq2, not identical, and the Limits section says where they differ. Your table stays in the browser and the work happens in a background thread, so even 20,000 genes by 12 samples does not freeze the page. For the step before or after, see the [[metabolite-volcano-pca]] tool for non-count data, the [[p-value-adjuster]] for other corrections, and the [[cluster-heatmap]] for heat maps of the genes you find.

**Privacy:** the counts and the file you open stay in your browser. Nothing is uploaded or sent anywhere, and the page keeps working offline once loaded.

## How to use it

1. Paste a raw count table, or open a CSV, TSV or Excel file. Sample names go in the first row and gene ids in the first column. Use raw counts (from featureCounts, HTSeq, STAR or Salmon's estimated counts rounded), not TPM or FPKM.
2. Check the groups. The tool guesses them from the names (ctrl1, ctrl2, treat1, treat2). Name the reference group (the baseline) and the compared group, and fix any sample that is in the wrong group. Each group needs at least two samples; three or more is much better.
3. Read the headline, the figures and the table. Click a column heading to sort, type a gene id to find it, and download the full result as CSV.

## What each setting does

- **Normalisation**: median of ratios (DESeq2) or TMM (edgeR). Both correct for sequencing depth and assume most genes do not change.
- **Multiple-testing correction**: Benjamini-Hochberg (the default and what DESeq2 and edgeR report) controls the false discovery rate: of the genes you call, about this share are false calls. Bonferroni multiplies each p-value by the number of genes tested (capped at 1) and controls the chance of even one false call; it is the right choice when a single false gene is costly, but with thousands of genes it finds far fewer. Independent filtering works with either.
- **Fold change cut-off for plots (log2)**: genes must pass both the adjusted p-value cut-off and this size of change (in either direction) to be counted in the headline, coloured in the table and the volcano and MA plots. It does not change the test or the adjusted p-values: the test is still of "no change", not of "change by at least this much". Set it to 0 to count by adjusted p alone.
- **Dispersion**: Cox-Reid maximum likelihood (the default and what DESeq2 does) or a quick method of moments.
- **Drop genes with fewer total counts than**: removes genes that cannot carry any signal. Default 10 counts over all samples.
- **Adjusted p-value cut-off** and **fold change cut-off for plots**: decide which genes are coloured and counted in the headline. They do not change the test.
- **Independent filtering**: as in DESeq2, picks the average-count cut-off that gives the most discoveries at your false discovery rate, and sets the weakest genes aside.

## The method

1. Size factors s_j: median over genes of count / geometric mean of the gene's counts (genes with a zero are skipped). TMM trims 30% of log ratios and 5% of average intensity against a reference sample.
2. For each gene the counts k_j follow a negative binomial with mean s_j times m_g (m_g is the mean for the sample's group) and variance mu + alpha mu^2. The dispersion alpha is the value that maximises the likelihood minus the Cox-Reid term 0.5 log det(X'WX).
3. A trend alpha(m) = a0 + a1/m is fitted to all genes with a gamma regression; each gene's alpha is then pulled toward the trend by a log-normal prior whose spread is estimated from the data. Genes far above the trend keep their own estimate.
4. The group log fold change is found by iteratively reweighted least squares and tested with a Wald test (estimate divided by its standard error, compared with a normal distribution). Adjusted p-values use Benjamini-Hochberg, or Bonferroni (p times the number of tests, at most 1) if you choose it.

## Worked example

The built-in example is simulated: 2,000 genes, four control and four treated samples, with about 12% of genes truly changed. Median-of-ratios size factors run from 0.705 to 1.22. The fitted dispersion trend is 0.0876 + 3.28 / mean. At adjusted p < 0.05, 141 genes differ (82 higher in treated, 59 lower) and 137 of them also change by at least a factor of 2. The strongest is GENE0539 with a log2 fold change of -2.37 and an adjusted p of 4.1e-21. Switching to TMM gives 142 genes. On the same kind of simulated data (400 genes, 4 against 4) the size factors match pydeseq2 to 1e-15, TMM matches an independent port of edgeR's code to 1e-15, and the negative binomial Wald test matches statsmodels' GLM to 4 digits.

![Volcano plot of the example: genes with a higher log2 fold change in treated on the right, lower on the left, higher up means more significant](/guides/differential-expression/volcano.png)

## Limits

DESeq2 and edgeR do more: designs with several factors, batches and interactions, likelihood ratio tests, Cook's distance outlier handling and refitting, log fold change shrinkage (apeglm), and edgeR's quasi-likelihood tests. This tool does two groups only, with no outlier handling and no shrinkage of fold changes. For very small experiments (two samples per group) DESeq2 estimates the spread of the dispersions by simulation and this tool uses a formula, so results can differ more. Genes with all zeros in one group get a large finite fold change, as in DESeq2, but the exact value differs. Use the real packages for publication-grade work with complex designs.

## FAQs

**Why not just use a t-test on log counts?** With few samples the variance of each gene is badly estimated. Sharing information across genes is what gives the test its power.

**Can I see a result without my own data?** Yes: the page opens with the built-in simulated example already loaded (2,000 made-up genes, four samples per group), and the button above the table loads it again.

**What does an empty adjusted p-value mean?** Independent filtering set the gene aside because its average count was too low to ever be significant.

**Can I use TPM or FPKM?** No. The model needs raw counts because it uses the count scale to know how noisy each value is. Non-integer values are rounded and flagged.

**Is my data uploaded?** No. Everything runs in your browser.
