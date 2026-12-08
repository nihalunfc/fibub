---
name: Maximum likelihood tree
num: 4193
shelf: science
code: T1893
section: evolutionary-biology-and-phylogenetics
title: "Maximum likelihood tree: JC69, HKY85, GTR+G model selection and bootstrap online (free)"
summary: "Build a maximum likelihood phylogenetic tree from a pasted DNA or protein alignment: choose JC69, K80, HKY85, GTR or Poisson with gamma and invariant sites, compare models by AIC and BIC, get bootstrap support and a Newick tree."
seoTitle: "Maximum likelihood tree online: free ML phylogeny"
seoDescription: "Free ML phylogenetic tree in your browser: JC69 to GTR+G+I, model selection by AIC/BIC, bootstrap, per-site likelihoods and Newick. Private."
status: live
ads: false
order: 4193
icon: sliders
works: offline
updated: 2026-12-08
related: [tree-builder, multiple-alignment, molecular-clock]
sources:
  - "Felsenstein (1981), Journal of Molecular Evolution 17:368, maximum likelihood from DNA sequences and the pruning algorithm; Jukes and Cantor (1969); Kimura (1980); Hasegawa, Kishino and Yano (1985); Tavare (1986) for the general time-reversible model; Yang (1994), Journal of Molecular Evolution 39:306, discrete gamma rates; Reeves (1992) for invariant sites; Saitou and Nei (1987) for the neighbour-joining start; Felsenstein (1985), Evolution 39:783, bootstrap; Akaike (1974) and Schwarz (1978) for AIC and BIC. Results checked against IQ-TREE 2.0.7 (Minh et al. 2020, Molecular Biology and Evolution 37:1530) on made-up simulated data."
flow:
  - { icon: table, label: "Paste" }
  - { icon: sliders, label: "Pick model" }
  - { icon: chart, label: "Build tree" }
  - { icon: check, label: "Bootstrap" }
---

## What it does

A maximum likelihood (ML) tree is the family tree of your sequences that makes the data most probable under a model of how DNA or protein letters change. This tool builds one from an alignment you paste, in your browser. It is the small-tree everyday job people open RAxML or IQ-TREE for: tens of taxa, a few hundred or thousand sites, no cluster needed.

You get the tree drawn with branch lengths and bootstrap percentages, the log-likelihood and the model's numbers (transition/transversion ratio, gamma shape, proportion of invariant sites), a table comparing models by AIC, AICc and BIC, the likelihood of every site, and the tree as Newick text for other programs. Everything runs in a background worker, so the page never freezes, and the bootstrap has a Stop button. If you have not aligned your sequences yet, start with [[multiple-alignment]]; for a quick distance tree use [[tree-builder]], and to put dates on the branches continue with [[molecular-clock]].

## How to use it

1. Paste an alignment (FASTA, or sequential or interleaved PHYLIP) or open a file. DNA or protein is detected. The example is made up: 10 taxa, 400 sites.
2. Press **Find the best model** to compare every model by BIC and build the tree with the winner, or choose a model yourself and press **Build tree**.
3. Pick the number of bootstrap replicates and the method, and the outgroup (or the midpoint) for drawing the root.
4. Read the tree, then copy the Newick, download it as .nwk or SVG, or save a PNG, PDF or Word report. The model table and the per-site likelihoods download as CSV.

## What each setting does

- **Substitution model**: JC69 lets every change be equally likely with equal base counts; K80 gives transitions (A to G, C to T) their own rate; HKY85 adds uneven base frequencies counted from your data; GTR gives every pair of letters its own rate. For protein the choices are Poisson (all changes equal) and Poisson with observed amino-acid frequencies. Empirical protein matrices such as LG or WAG are not included.
- **Rates across sites**: gamma (4 categories) lets sites change at different speeds; "invariant" sites never change; both together is the usual +I+G.
- **Bootstrap method**: "re-search by likelihood" repeats the NNI tree search on each resampled alignment (model numbers kept); "neighbour joining" repeats only the fast distance tree and is useful as a quick check.
- **Seed**: makes the bootstrap repeatable.
- **Root the drawing**: only changes how the unrooted tree is drawn, never the likelihood.

## The method

For each site the likelihood is the sum over the unknown ancestral letters, computed with Felsenstein's pruning algorithm from the tips inwards, using transition probabilities P(t) = exp(Qt) from the model's rate matrix Q. Gamma variation averages this over four rate categories (Yang 1994, mean rates); invariant sites are an extra category of rate zero. The total is the sum of site log-likelihoods over distinct site patterns. Branch lengths are optimised by Newton's method with exact derivatives, the other numbers by Brent's method, in turn until the log-likelihood changes by under 0.01. The topology starts from neighbour joining and improves by nearest-neighbour interchange: each inner branch is swapped to its two alternatives and the swap kept if the likelihood rises. AIC = -2 ln L + 2k and BIC = -2 ln L + k ln(sites), where k counts model numbers, estimated base frequencies and branch lengths, as IQ-TREE does. Support is the percentage of bootstrap replicates containing each split.

## Worked example

The built-in alignment is simulated: 10 taxa, 400 sites, 155 variable sites of which 95 are parsimony-informative, made under HKY85 with a transition/transversion ratio near 4 and gamma-distributed rates. Under HKY85+G4 the tool finds ln L = -1849.56, kappa = 4.07, alpha = 0.43, AIC = 3743.1 and BIC = 3830.9 with k = 22 numbers; IQ-TREE 2.0.7 gives the same log-likelihood to four decimals and the same tree. Model comparison puts HKY+G4 first by BIC (3830.9), then HKY+I (3836.6); plain JC69 is 210 BIC points worse (4041.2 on the same tree). With 100 likelihood bootstrap replicates the clades (Tax_A, Tax_B) get 92 % and (Tax_C with them) 99 %, while the other branches are 100 %; the fast neighbour-joining bootstrap gives 94 % and 98 %.

![Maximum likelihood tree of the worked example with bootstrap percentages](/guides/phylogenetic-ml/tree.png)

## Limits

This is a small-tree tool: it handles tens of taxa (up to about 25 comfortably, 40 slowly) and up to a few thousand sites; hundreds of taxa are for RAxML-NG or IQ-TREE. The topology search is NNI hill climbing from one neighbour-joining start, so it can stop at a local optimum on hard data; IQ-TREE and RAxML use many starts, SPR moves and ultrafast bootstrap. No partitioned models, codon models, empirical protein matrices (LG, WAG), free-rate or mixture models, ultrafast bootstrap, aLRT, constraint trees or rooting by a molecular clock. Gaps and ambiguity codes are treated as missing data. Bootstrap percentages are conventional support, not probabilities.

## Privacy

Your alignment stays in your browser; the calculation runs in a local worker. Nothing is uploaded or stored.

## FAQs

**How many replicates do I need?** 100 shows the pattern; 500 or more for publication. Use "20" for a quick look.

**What is a good bootstrap value?** 70 % is a common lower limit and 90 % or more is strong. Low values mean the data do not decide that branch.

**Why does my tree differ from IQ-TREE's?** With strong signal they agree. If they differ, compare the log-likelihoods: the higher one is the better tree for that model.

**Do I need to remove gap columns?** No. Gaps count as missing data, but a column that is mostly gaps adds no information.

**Which model should I report?** The best by BIC for small data, or AIC for large data, and say it in the methods (for example HKY85+G4).
