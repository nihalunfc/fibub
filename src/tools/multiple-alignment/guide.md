---
name: Multiple alignment
num: 3946
shelf: science
code: T1647
section: molecular-biology
title: "Multiple alignment: align DNA or protein sequences in your browser, with Clustal colours and export"
summary: "Align up to about 50 DNA or protein sequences from FASTA by progressive alignment with a guide tree, affine gaps and optional refinement. See a Clustal-coloured view with consensus and conservation, a percent identity matrix and the guide tree, and export FASTA, Clustal or Newick."
seoTitle: "Multiple alignment: free online DNA and protein aligner"
status: live
ads: false
order: 3712
icon: sliders
works: offline
updated: 2026-12-08
related: [sequence-alignment, tree-builder, sequence-tools, phylogenetic-ml]
sources:
  - "Progressive alignment along a guide tree with sequence weights from the tree: Thompson, Higgins and Gibson, Clustal W, Nucleic Acids Res 22 (1994) 4673. K-mer distances, UPGMA guide tree, profile-profile alignment and tree-dependent refinement follow the stages of MUSCLE: Edgar, Nucleic Acids Res 32 (2004) 1792."
  - "Affine gap costs by the Gotoh algorithm (Gotoh, J Mol Biol 162 (1982) 705): a gap of length n costs open + (n - 1) x extend. Protein scores use BLOSUM62 (Henikoff and Henikoff, PNAS 89 (1992) 10915); DNA scores are +5 for a match and -4 for a mismatch."
  - "Checks: BLOSUM62 and optimal pairwise scores equal Biopython's (PairwiseAligner); the sum-of-pairs score was recomputed by an independent script; alignment quality was measured on made-up protein families with a known true alignment (Q score and total-column score as in BAliBASE). No comparison against MUSCLE or Clustal itself was possible here, so quality on hard, distant families is untested."
  - "Conservation symbols and the strong and weak similarity groups are those of Clustal; residue colours follow the Clustal colour scheme by residue class. Example sequences are made up."
flow:
  - { icon: file, label: "Paste FASTA" }
  - { icon: sliders, label: "Align" }
  - { icon: eye, label: "View" }
  - { icon: download, label: "Save" }
---

## What it does

A multiple sequence alignment lines up three or more DNA or protein sequences so that equivalent positions share a column, with gaps where one sequence has an insertion or deletion. This page does it in your browser with the classic progressive method: it measures how similar every pair is, builds a **guide tree** (UPGMA or neighbour joining), and then aligns the closest sequences first, joining groups of sequences along the tree with profile-to-profile alignment and affine gap costs. An optional **refinement** step splits the alignment along each branch, realigns the two halves and keeps the change only if the weighted sum-of-pairs score goes up. You get a Clustal-coloured view with a conservation line, consensus and conservation bars, a percent identity matrix, and the guide tree. It aligns up to about 50 sequences of about 2,000 residues; nothing is uploaded and it works offline.

It is a smaller program than Clustal Omega or MUSCLE, and it has been tested only on made-up families and against Biopython for pairwise scores, so use it for everyday alignments and check hard cases against your usual tool. To align just two sequences, use the [[sequence-alignment]] tool; to build a phylogenetic tree from the result, use the [[tree-builder]]; for other sequence jobs, use [[sequence-tools]].

## How to use it

1. Paste FASTA or open a file. Any gaps already in it are removed first.
2. Leave the sequence type on Detect, or choose protein or DNA.
3. Press **Align**. Large sets take longer; the page stays usable and has a Stop button.
4. Read the coloured alignment, then export FASTA or Clustal, the guide tree in Newick, a PNG picture, or the identity matrix as CSV.

## What each setting does

- **Distances for the guide tree**: shared k-mers (short words, 3 residues for protein and 6 bases for DNA) is fast and fine for similar sequences. Full pairwise alignments are slower, better for distant ones.
- **Guide tree**: UPGMA assumes equal rates; neighbour joining does not and is rooted at the midpoint. Neither changes the alignment much for close sequences.
- **Refinement rounds**: how many times to try improving the alignment by realigning halves. 1 is usually enough.
- **Gap opening and extension cost**: a gap of length n costs open + (n - 1) x extend. Higher values give fewer, shorter gaps. The defaults, 10 and 0.5, are the common EMBOSS values for BLOSUM62.
- **Gaps at the ends cost**: sequences of different lengths overhang. Half cost, the default, is gentler on ends; "nothing" lets fragments sit anywhere.

## Worked example

The protein example is a made-up family of 10 sequences of 120 to 134 residues, evolved from one ancestor with 7 % substitutions per branch and occasional short insertions and deletions, so its true alignment is known. The page aligns it into 161 columns with a mean pairwise identity of 72.4 %, 37 columns identical in every sequence, and a weighted sum-of-pairs score of 149.0 after the first pass and 151.2 after one refinement round (two changes kept). Against the true alignment, 92.9 % of the truly aligned residue pairs are recovered (the Q score) and 73.0 % of the true columns are exactly right (the TC score). Two sequences aligned this way score exactly as Biopython's global aligner does with BLOSUM62, gap open 10, extend 0.5.

## FAQs

**How many sequences can it do?** About 50 of 2,000 residues take roughly 15 to 25 seconds. More sequences or longer ones take longer; over 200 sequences or 20,000 residues in one sequence are refused.

**Are the gaps always in the best place?** A progressive method fixes early mistakes. Refinement helps, and sequences below about 30 % identity (the twilight zone) are hard for any aligner.

**What do the symbols mean?** * is a column identical in every sequence, : is strongly similar (all residues in one Clustal strong group), . weakly similar, and a space means neither or a gap in the column.

**Can I align RNA?** Yes: U is treated as T. Other IUPAC codes count as N, which scores 0 with everything.

**Is the guide tree a phylogeny?** No. It is a quick tree used only to decide the order of alignment. To make a tree, use the alignment in the tree builder.
