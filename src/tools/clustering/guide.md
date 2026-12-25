---
name: Clustering
num: 4398
shelf: science
code: T2098
section: data-science-and-machine-learning
title: "Clustering: k-means, Gaussian mixture, DBSCAN, hierarchical and spectral compared (free)"
summary: "Tap points or pick blobs, moons, rings and noisy data, then watch k-means, Gaussian mixtures, DBSCAN, hierarchical clustering and spectral clustering group them, with the elbow, silhouette, dendrogram and adjusted Rand index."
seoTitle: "Clustering visualiser: k-means, DBSCAN, hierarchical"
status: live
ads: false
order: 4398
icon: sliders
works: offline
updated: 2026-12-08
related: [decision-boundaries, cluster-heatmap, bias-variance, voronoi-delaunay, small-model-trainer]
sources:
  - "k-means: S. Lloyd, Least squares quantization in PCM, IEEE Transactions on Information Theory 28 (1982); seeding by k-means++: D. Arthur and S. Vassilvitskii, SODA 2007."
  - "Expectation-maximisation: A. Dempster, N. Laird and D. Rubin, Journal of the Royal Statistical Society B 39 (1977)."
  - "DBSCAN: M. Ester, H.-P. Kriegel, J. Sander and X. Xu, KDD 1996. Silhouette: P. Rousseeuw, Journal of Computational and Applied Mathematics 20 (1987). Adjusted Rand index: L. Hubert and P. Arabie, Journal of Classification 2 (1985)."
  - "Linkage updates (Lance-Williams) and Ward's method: G. Lance and W. Williams, The Computer Journal 9 (1967); J. Ward, Journal of the American Statistical Association 58 (1963). Spectral clustering: A. Ng, M. Jordan and Y. Weiss, NIPS 2001. Reference values checked against the documentation examples of scikit-learn."
  - "All datasets are made on the page from a random generator; nothing is uploaded. Drawings are fibub's own."
flow:
  - { icon: pointer, label: "Tap points" }
  - { icon: sliders, label: "Pick method" }
  - { icon: curve, label: "See groups" }
  - { icon: check, label: "Score it" }
---

## What it does

Clustering sorts points into groups when nobody has told you the right answer. This tool lets you run five very different methods on the same picture. Choose blobs, stretched blobs, two moons, two rings, uneven sizes, uneven densities or blobs with stray noise, or tap your own points, and see how each method decides what a "group" is. **k-means** looks for round clouds around centres. A **Gaussian mixture** looks for ellipses. **DBSCAN** follows crowds and calls the loners noise. **Hierarchical** clustering builds a family tree of merges you can cut at any height. **Spectral** clustering links each point to its neighbours and groups by the shape of that web.

Because the points here are made on the page, each one also has a true group, which the methods never see. The **adjusted Rand index** compares the clusters found with the true groups: 1 means a perfect match and 0 means no better than chance. The **silhouette** needs no true groups: it asks whether each point sits closer to its own cluster than to the next one. For the step before clustering, see [[cluster-heatmap]] for ordering a table, and for the supervised cousin, where the groups are known, see [[decision-boundaries]] and [[bias-variance]].

## How to use it

1. Pick an example or a dataset. "Spread" widens the clouds; "Number of points" changes how many.
2. Choose a method and move its sliders. The picture, the scores and the second chart update at once.
3. For k-means and the Gaussian mixture, press **Play** to watch the algorithm step by step, or drag the step slider.
4. Tap the picture in "Look" mode to see which cluster the nearest point is in (and, for DBSCAN, how many points lie within eps of your tap). Choose "Add group 1, 2 or 3" to tap in your own points.
5. Tick "Ring each point with its true group" to see where the method and the truth disagree. Download the picture as PNG or the points and clusters as CSV.

## What each setting does

- **Number of clusters k**: how many groups to make (k-means, Gaussian mixture, hierarchical cut, spectral). The charts below the picture help to choose it.
- **Starting centres**: random points, or k-means++, which spreads the starting centres out and usually avoids bad local minima. **Start number** picks a different random start.
- **eps and minPts** (DBSCAN): a point with at least minPts neighbours within eps is a core point. Clusters grow from core points; border points are within eps of one; the rest is noise.
- **Linkage** (hierarchical): single joins groups by their closest pair, complete by their farthest pair, average by the mean distance, and Ward by the smallest increase in spread.
- **Neighbours in the graph** (spectral): how many nearest points each point links to.

## Worked example

Open **Broken: k-means splits the moons**: 200 points in two crescents. With k = 2, k-means scores an adjusted Rand index of only 0.25, because it draws a straight border halfway between two centres, so each cluster is half of each moon. Switch to DBSCAN with eps 0.3 and minPts 5: the index is 0.99. Open **Broken: single linkage chains through noise** (about 12% stray points over three blobs): single linkage with three clusters scores 0.43, while Ward linkage on the same points scores 0.82. And on the **Two rings** data, k-means scores 0.00 whatever you do, while spectral clustering with 8 neighbours scores 1.00.

## What it cannot do

It works in two dimensions so you can see it. Real data has many features, where distances behave differently and a picture is not possible; scaling the features first matters a great deal. No method here chooses k or eps for you reliably: the elbow, silhouette, k-distance and eigengap charts are hints. The adjusted Rand index treats DBSCAN's noise points as one extra group. At most 400 points are used so every method stays instant.

## FAQs

**Which method should I use?** Try several and look. k-means is fast and fine for round, similar-sized clouds. Use a Gaussian mixture for ellipses and uneven sizes, DBSCAN for odd shapes with noise when the density is even, and hierarchical when you want the tree.

**How do I choose k?** Plot the inertia against k and look for the elbow, and look for the highest silhouette. If they disagree, think about what the groups should mean; both are only guides.

**Why does k-means give different answers on different starts?** It only finds a local minimum. The "bad start" example shows start number 7 trapped with about six times the inertia. k-means++ and trying several starts are the standard cures.

**Is anything uploaded?** No. Everything is worked out in your browser.
