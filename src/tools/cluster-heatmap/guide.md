---
name: Cluster heatmap
num: 3319
shelf: science
code: T1296
section: figures-and-data-presentation
title: "Cluster heatmap: hierarchical clustering of rows and columns with dendrograms, z-scores and k-means colours"
seoTitle: "Cluster heatmap maker: free online, with dendrograms"
summary: "Paste or open a labelled matrix (genes by samples, say), optionally take log2 and z-scores, cluster rows and columns hierarchically (Euclidean, Pearson or Manhattan distance; average, complete, single or Ward linkage), and get a heatmap with dendrograms, a colour legend and optional k-means colour strips. Download SVG, PNG at 300 dpi and the re-ordered matrix as CSV."
status: live
ads: false
order: 3319
icon: table
works: offline
updated: 2026-12-06
related: [correlation-matrix, community-ordination, metabolite-volcano-pca, plot-maker, persistent-homology, differential-expression, clustering]
sources:
  - "Agglomerative linkage (single, complete, average, Ward) with the Lance-Williams update, as in scipy.cluster.hierarchy.linkage. Heights, merge order, cluster sizes and the leaf order of the dendrogram were checked against SciPy 1.18 for Ward, average, complete and single linkage with Euclidean, Manhattan and 1 - Pearson distances, in tests written for this page."
  - "Ward linkage is defined for Euclidean distances (Ward 1963; Murtagh and Legendre 2014), so this page switches to Euclidean when Ward is chosen."
  - "k-means with k-means++ starting points (Arthur and Vassilvitskii 2007), 20 restarts and a fixed seed so the same data always gives the same groups."
  - "Colour scales: the blue-white-red ends of ColorBrewer RdBu for diverging data and a viridis-style scale for one-directional data. The example table is made up from a fixed random seed."
flow:
  - { icon: table, label: "Matrix" }
  - { icon: sliders, label: "Cluster" }
  - { icon: chart, label: "Heatmap" }
  - { icon: download, label: "Save" }
---

## What it does

A cluster heatmap puts a whole table of numbers into one picture. Each cell is a coloured square; rows and columns are re-ordered so that similar ones sit together, and tree diagrams (**dendrograms**) at the side and top show how the grouping was built. It is the standard figure for gene expression (genes by samples), but works for any labelled matrix: species by sites, compounds by treatments, students by questions.

Paste your table (row names down the first column, column names along the first row), pick how to scale and cluster it, and the figure updates as you change settings. Everything stays in your browser. To see how columns relate to each other, try [[correlation-matrix]]; for ordination plots see [[community-ordination]] and [[metabolite-volcano-pca]].

## How to use it

1. Paste a matrix or press **Open a file** (CSV, TSV, TXT or Excel .xlsx). The first row holds column names and the first column holds row names. Blank cells are allowed.
2. Choose a **transform** (log2 for counts) and a **scale**. Z-scoring each row puts every gene on the same footing, so the picture shows which samples are high or low for that gene rather than which gene is large.
3. Choose the distance and linkage, and whether to cluster rows, columns or both.
4. Add k-means colours if you want a colour strip marking a chosen number of groups.
5. Download the figure as SVG (editable in Illustrator or Inkscape) or PNG at 300 dpi, and the re-ordered matrix as CSV.

## What each setting does

- **log2(x + 1)**: shrinks the big counts so a few huge values do not wash out the rest. Zero becomes 0.
- **Z-score each row / column**: subtract the mean and divide by the standard deviation (n - 1), so values read as "standard deviations above or below average". A row that never changes becomes all zeros.
- **Euclidean**: ordinary straight-line distance. **Pearson (1 - r)**: groups rows with the same shape of up and down even when their size differs. **Manhattan**: sum of absolute differences, gentler on single big differences.
- **Average linkage**: the distance between groups is the mean distance between their members; a good default. **Complete**: the farthest members, giving compact groups. **Single**: the nearest members; it can chain unlike things together. **Ward**: joins the pair that adds least within-group spread (needs Euclidean distance).
- **k-means colours**: splits the rows (or columns) into the number of groups you choose and shows them as a coloured strip beside the heatmap. The CSV gets a matching column.
- **Keep only the most variable rows**: for big tables, keeps the rows that change most so the picture stays readable. Clustering is limited to 1,500 rows.
- **Clip colours at**: stops one extreme cell from stretching the colour scale.

## Worked example

The built-in table has 24 genes by 9 samples (3 control, 3 Drug A, 3 Drug B) made up with a fixed seed. With the defaults (log2, row z-scores, Euclidean, average linkage) the three treatment groups separate cleanly in the column dendrogram: Drug A, then Drug B, then control. The top split of the gene tree joins at height 4.80. Setting "Colour rows by k-means" to 4 gives four coloured groups of genes (sizes 5, 5, 6 and 8 here), each a set of genes that rise or fall together across the treatments.

## FAQs

**Why do my row names look cut off or missing?** When there are too many rows to print readable names (cells under about 9 pixels), the names are left out. Keep the most variable rows or download the SVG and zoom in.

**What happens to blank cells?** They are drawn grey. For clustering only, each is filled with the mean of its row; the page tells you how many.

**Does Ward work with Pearson distance?** Not in the usual definition, so the page uses Euclidean for Ward and says so.

**Is my data uploaded?** No. Everything is computed in your browser.

**Can I match R or Python?** Yes. Linkage heights and the order of leaves were checked against scipy.cluster.hierarchy; R's hclust with method "ward.D2" gives the same Ward tree.
