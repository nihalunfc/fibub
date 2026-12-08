---
name: Gene set enrichment
num: 4068
shelf: science
code: T1768
section: genomics-and-bioinformatics
title: "Gene set enrichment: GSEA and over-representation analysis with your own GMT gene sets (free)"
summary: "Test a gene list for over-represented gene sets, or run GSEA on a ranked list with running-score plots, NES, permutation p and FDR. Bring your own GMT file; nothing is uploaded."
status: live
ads: false
order: 4068
icon: sliders
works: offline
updated: 2026-12-08
related: [differential-expression, p-value-adjuster, cluster-heatmap, metabolite-volcano-pca]
sources:
  - "Subramanian A, Tamayo P, Mootha VK et al. (2005) Gene set enrichment analysis: a knowledge-based approach for interpreting genome-wide expression profiles. PNAS 102:15545. The weighted Kolmogorov-Smirnov running sum, NES and the FDR from normalised null scores follow this paper."
  - "Over-representation: the hypergeometric test, the same as a one-sided Fisher exact test (checked against scipy.stats.hypergeom and fisher_exact); Benjamini Y, Hochberg Y (1995) J. R. Stat. Soc. B 57:289 (checked against statsmodels). Enrichment scores were checked against an independent numpy implementation. Drawings are fibub's own."
flow:
  - { icon: table, label: "Gene sets" }
  - { icon: sliders, label: "Your genes" }
  - { icon: curve, label: "Test" }
  - { icon: download, label: "Save" }
---

## What it does

After an RNA-seq or proteomics experiment you usually have a long list of genes and one question: which biological themes are in it? This tool answers that in your browser, for the everyday jobs people open the GSEA desktop program or DAVID for, using gene sets that you bring yourself. It has two modes. **Over-representation** takes a gene list (for example the significantly changed genes) and a background, and asks for each set whether more of its genes are in your list than chance predicts. **GSEA** takes a ranked list of all genes with a score (log2 fold change, a t statistic) and asks whether the genes of a set pile up near the top or bottom, drawing the running enrichment score for each set.

No gene-set database is built in. Download a GMT file from MSigDB or the Gene Ontology (or write your own), and open it here. The file is read on your device; nothing is uploaded. The fit stays in the page, so it works offline once loaded. To get a gene list or a ranking in the first place use [[differential-expression]], to adjust p-values from other tests use [[p-value-adjuster]], and to see expression patterns across samples use [[cluster-heatmap]].

![Running enrichment score of a gene set at the top of a ranked list: the curve climbs where set genes cluster near the top, ticks mark the set's genes, the grey strip shows the ranked scores](/guides/gene-set-enrichment/running-score.png)

*The made-up example: UP_PATHWAY_A has 45 genes in the ranked list and most of them sit near the top, so the running score climbs fast and peaks at 0.703 (NES 2.74).*

**Privacy:** your gene lists, rankings and gene sets stay in the browser. Nothing is uploaded or stored.

## How to use it

1. Paste or open a GMT file: one set per line, tab separated: set name, description, then the gene symbols. Or press "Use the made-up example".
2. Choose **Over-representation** and paste your gene list. Add a background (every gene that was measured) if you can. Without one, the genes in the GMT file are used, which is a weaker choice.
3. Or choose **GSEA** and paste or open a two-column list: gene, then score. Press Run GSEA. A Stop button ends a long run.
4. Read the table. Click a row to see the genes of that set; in GSEA the running-score plot and the leading-edge genes appear.
5. Save the results as CSV, copy the table, or save the plot as PNG.

Gene names are matched without regard to capital letters, so Tp53 and TP53 are the same. Both lists and the sets must use the same kind of name (symbols with symbols).

## What each setting does

- **Smallest set / Largest set**: sets with fewer or more genes (counted after keeping only genes in the background or ranked list) are left out. Tiny sets give unstable results and huge ones are rarely informative.
- **Background**: the genes that could have appeared in your list. The test compares your list with this pool.
- **Weight p** (GSEA): how much a gene's score counts. 1 is the GSEA default: genes with large scores move the running sum more. 0 is the classic Kolmogorov-Smirnov, where every gene counts the same.
- **Permutations**: how many random sets of the same size judge each set. More is steadier but slower. The smallest possible p is 1 / (permutations + 1).
- **Seed**: the same seed gives the same answer.
- **Show as significant below FDR**: only changes which rows are highlighted and counted.

## The method

Over-representation: with N background genes, K of them in the set, n in your list and k in both, the p value is the chance of k or more overlaps: the sum over x from k up of C(K, x) C(N - K, n - x) / C(N, n). This is identical to a one-sided Fisher exact test. Fold enrichment is k divided by the expected overlap n K / N. p values are adjusted with Benjamini-Hochberg across all sets tested.

GSEA: genes are sorted by score. Walking down the list, the running sum goes up at each gene of the set by |score|^p divided by the total of those weights, and down at every other gene by 1 / (N - K). The enrichment score ES is the largest departure from zero. For p, the tool draws random gene sets of the same size from the list, scores them in the same way, and counts how often they do as well; the observed score counts as one draw, so p is never 0. NES is ES divided by the mean ES of the random sets with the same sign. FDR is the share of random NES at least as extreme, divided by the share of real NES at least as extreme, as in the 2005 paper, and kept in order. The leading edge is the set genes before the peak (positive ES) or after the dip (negative ES).

## Worked example

The example has 1,500 made-up genes (GENE0001 to GENE1500) and 12 made-up sets, so no biology is implied. In over-representation mode the top 120 genes are the list. UP_PATHWAY_A has 45 genes; 19 are in the list where 120 x 45 / 1500 = 3.6 are expected, a fold of 5.28, and the hypergeometric p is 1.5e-10 (scipy.stats.hypergeom.sf(18, 1500, 45, 120) gives the same). In GSEA mode with p = 1, 1,000 permutations and seed 1, UP_PATHWAY_A has ES 0.703 and NES 2.74, DOWN_PATHWAY_C has NES -2.24, and the random sets have FDR above 0.05.

## Limits

GSEA desktop can also permute the samples (phenotype permutation), which needs the expression matrix and sample labels; this tool permutes gene sets, as the fgsea package does in its simple mode, so it suits a ranked list from any source. There is no bundled database, no gene-ID conversion, no ranked-list leading-edge heat map and no network view. Permutation p values depend on the seed and the number of permutations.

## FAQs

**Where do I get gene sets?** From the MSigDB website (Hallmark, KEGG, Reactome, GO collections as GMT files, free with a registration) or the Gene Ontology downloads. Open the file here; it stays on your device.

**Should I use a gene list or a ranked list?** If you have a score for every gene, use GSEA: it needs no cut-off and finds weak but coordinated changes. Use over-representation when all you have is a list.

**Why is my FDR shown as < 0.001?** With 1,000 permutations no random set scored as high, so the estimate is below the resolution. Raise the permutations to see more.

**Why are no genes found?** The names in your list and the GMT file are probably different kinds (symbols and IDs, or human and mouse). Convert them first.
