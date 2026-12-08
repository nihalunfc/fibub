---
name: Decision boundaries
num: 4254
shelf: science
code: T1954
section: data-science-and-machine-learning
title: "Decision boundaries: see how logistic regression, k-NN, SVM, trees and neural nets split the plane (free)"
summary: "Tap points of two or three classes or pick moons, circles, XOR and spiral datasets, then see the boundary and confidence shading of logistic regression, k-nearest neighbours, linear and RBF SVMs, decision trees, naive Bayes and a small neural net, with a train and test split."
seoTitle: "Decision boundary visualiser: SVM, k-NN, tree, neural net"
status: live
ads: false
order: 4254
icon: pointer
works: offline
updated: 2026-12-08
related: [small-model-trainer, neural-network-toys, cluster-heatmap, voronoi-delaunay, optimiser-paths, bias-variance, clustering]
sources:
  - "Support vector machines: C. Cortes and V. Vapnik, Machine Learning 20 (1995). The training here is a simplified sequential minimal optimisation (SMO) after J. Platt (1998)."
  - "Decision trees (CART, Gini impurity): L. Breiman, J. Friedman, R. Olshen and C. Stone, Classification and Regression Trees (1984). Nearest neighbours: T. Cover and P. Hart, IEEE Transactions on Information Theory 13 (1967)."
  - "Logistic regression, naive Bayes and neural networks: T. Hastie, R. Tibshirani and J. Friedman, The Elements of Statistical Learning, 2nd edition (2009)."
  - "All datasets are made on the page from a random generator; nothing is uploaded. Drawings are fibub's own."
flow:
  - { icon: pointer, label: "Tap points" }
  - { icon: sliders, label: "Pick model" }
  - { icon: curve, label: "See boundary" }
  - { icon: check, label: "Check test" }
---

## What it does

A classifier looks at a point and says which class it belongs to. A **decision boundary** is the line where it changes its mind. This tool draws that boundary, and shades every spot by how confident the model is, so you can see how differently seven methods carve up the same points. Tap the picture to add points of two or three classes, or load two blobs, three blobs, two moons, a circle in a ring, XOR or two spirals, with a noise slider.

The models are **logistic regression** (a line, or a curve when you add polynomial features), **k-nearest neighbours**, **linear and RBF support vector machines** (with support vectors ringed and the margin drawn), a **decision tree** (its cuts drawn as lines), **Gaussian naive Bayes** and a small **neural network** that trains live. To go further, see [[small-model-trainer]] for training on your own table, [[neural-network-toys]] for networks and [[voronoi-delaunay]] for the map k-NN draws when k is 1.

## How to use it

1. Choose a dataset and a noise level, or pick "My points" and tap to add your own. Choose "Add class 1/2/3" first; "Read" shows the model's probabilities where you tap.
2. Choose a model and move its sliders. The picture and the accuracies update at once.
3. Keep **Hold back 30% to test** ticked. Test points are drawn as open shapes and are never used to train. Training accuracy only says how well the model remembers; **test accuracy** says how well it generalises.
4. For the neural net, press Train and watch the boundary bend.
5. Download the picture as PNG or the points as CSV.

## What each setting does

- **Polynomial degree** (logistic): degree 2 adds x², xy and y², which allows ellipses and the XOR pattern. Penalty λ keeps the weights small and the curve smooth.
- **Neighbours k**: how many nearby points vote. k = 1 follows every point; large k blurs.
- **Cost C**: how hard the SVM punishes points on the wrong side or inside the street. **Kernel width γ** (RBF): how local each point's influence is; large γ means tiny islands.
- **Maximum depth** (tree): the number of questions in a row.
- **Hidden units and layers** (net): how curvy the boundary can get.

## Worked example

Load **Broken: XOR defeats any linear model**: 120 points on opposite corners, 84 used for training. Logistic regression with a straight line gets only about 48% right on the training points, no better than guessing, and the page says a straight line cannot separate this. Change the polynomial degree to 2 and it reaches 100%, because the product x times y is exactly the feature that separates the corners.

Load **Broken: RBF with a huge gamma**: with γ = 500 and C = 1000 the SVM scores 100% on its training points but only about 39% on the held-back points, worse than guessing; the boundary is a scatter of islands around single points. Setting C = 1 and γ = 3 gives 87% training and 86% test, a much smaller gap. Likewise with k = 1 the training accuracy is 100% by construction (each point is its own nearest neighbour) while the test accuracy was 78% against 86% for k = 15 in our run.

## What it cannot do

It works on two features only, so you can draw it. Real data has many features, and a picture of two of them can hide a lot. The SVM shading is a squashed distance from the line, not a calibrated probability. Datasets come from a random generator, so a different seed gives a slightly different picture.

## Broken cases to try

- **XOR with a line**: no straight boundary can do it.
- **Huge γ or k = 1**: memorising the training set. Watch the overfitting warning appear when training beats test by 10 points.
- **A tree on perfectly balanced XOR**: every first cut leaves both sides exactly as mixed as before, so a greedy tree cannot even start. Noise breaks the tie by luck, which is why trees on XOR need more levels than you would expect.

## FAQs

**Which model is best?** None. It depends on the shape of the data and how much of it you have. A simple model with a good test score beats a complicated one that only remembers.

**Why are the tree's boundaries squared off?** Every cut is vertical or horizontal, so diagonals become staircases.

**What are support vectors?** The few points that touch the margin or sit inside it. Moving any other point changes nothing.

**Is anything uploaded?** No. All datasets are generated and trained in your browser, offline.
