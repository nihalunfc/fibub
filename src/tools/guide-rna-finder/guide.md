---
name: Guide RNA finder
num: 4062
shelf: science
code: T1762
section: genomics-and-bioinformatics
title: "Guide RNA finder: CRISPR Cas9 and Cas12a guide design inside your sequence (free)"
summary: "Find Cas9 and Cas12a guide RNAs and PAM sites in a pasted sequence, with cut site, GC, poly-T and hairpin filters, a rough activity estimate and off-target hits inside that sequence."
seoTitle: "Guide RNA finder: free CRISPR Cas9 and Cas12a design"
seoDescription: "Find CRISPR guide RNAs in your pasted sequence: PAM, cut site, GC, off-target hits inside the sequence, repair window and CSV. Nothing is uploaded."
status: live
ads: false
order: 4062
icon: sliders
works: offline
updated: 2026-12-08
related: [sequence-tools, primer-design, sequence-alignment, restriction-digest, cloning-designer]
sources:
  - "Position weights for mismatches from Hsu et al. (2013, Nat Biotechnol 31:827), the basis of the MIT specificity score, checked against an independently written python implementation. The activity estimate is a rule of thumb from the findings of Doench et al. (2014, Nat Biotechnol 32:1262) and later screens, with fibub's own weights; it is not a published fitted model. Nuclease PAMs and cut positions are textbook facts. Example sequence is random and made up."
flow:
  - { icon: file, label: "Paste DNA" }
  - { icon: target, label: "Pick PAM" }
  - { icon: sliders, label: "Filter" }
  - { icon: table, label: "Rank guides" }
---

## What it does

The Guide RNA finder lists every CRISPR guide in a stretch of DNA you paste, on both strands, for the nuclease you choose: SpCas9 (NGG), its weaker NAG and engineered NG PAMs, SaCas9 (NNGRRT), Cas12a (TTTV) or a PAM of your own. For each guide it gives the position, strand, the PAM, where the nuclease cuts, the GC content, flags for TTTN stretches that stop a U6 promoter and for guides that fold on themselves, a rough activity estimate, and a count of similar sites elsewhere in the sequence you pasted with a specificity score. It does the within-sequence part of the job people use CRISPOR or Benchling guide design for, with no genome upload and no outside service. To put the guide into a vector use [[cloning-designer]], to design primers to check the edit use [[primer-design]], and to find where an edit would remove an enzyme site use [[restriction-digest]].

Be clear about what it cannot do: off-targets are counted only inside the pasted sequence. It does not know the rest of your genome, so a guide that looks perfectly specific here can still cut elsewhere. Use it to choose and rank candidates for an exon or a promoter, then check the best few against your organism's genome before ordering.

## How to use it

1. Paste the sequence (an exon with some flanking bases, up to 20,000) or open a FASTA file.
2. Choose the nuclease. For a custom PAM give the PAM letters, which side it is on, the guide length and the cut position.
3. Optionally limit the search to guides that cut between two bases, and give an edit position to see how far each cut is from it.
4. Adjust the filters, then click a row to see the repair window, the reasons for its activity estimate and its off-target sites.
5. Copy a guide or download the CSV, the map as SVG, or a report.

## What each setting does

- **Cuts only between bases**: keeps guides whose cut lies in a window, for example an exon.
- **Edit position**: adds a column with the distance from the cut to your edit. For a knock-in with a repair template, edits within about 10 bp of the cut work best.
- **GC limits**: very low or very high GC guides tend to work less well. 40 to 70 % is the default.
- **Reject TTTT**: four T in a row ends transcription from a U6 promoter, so the guide would not be made.
- **Self-pairing stem**: the longest stretch of the guide that can pair with another part of itself; long stems can stop it loading into Cas9.
- **Off-target mismatches up to**: how many mismatches a similar site may have and still be counted (counted over the 20 bases next to the PAM).
- **Show and order**: all guides or only those that pass, best first or by position.

## The method

Both strands are scanned for the PAM with room for a full guide. The cut for Cas9-type nucleases lies 3 bases from the PAM; Cas12a cuts the PAM strand after base 18 of the guide and the other strand after base 23. The activity estimate starts at 50 and adds or subtracts: GC in 40 to 70 % +20; a G next to the PAM +10 (a T -5); a mix of G/C and A/T in the 4 bases next to the PAM +6; TTTT -25; GGGG -15; a stem of 5 or more bases -10; a G at the start +3. These rules follow what large screens keep finding, but the weights are fibub's own, not those of a published fitted model, and they have not been calibrated on data. Use the number to sort guides, not as a percentage. Off-target sites with the same PAM get the MIT-style hit score of Hsu et al. (2013), which multiplies (1 - weight) over the mismatched positions, divides by 1 + 4 x (19 - mean gap between mismatches) / 19 and by the number of mismatches squared; specificity = 100 / (1 + the sum of those scores).

## Worked example

The built-in sequence is 480 bases of random, made-up DNA. SpCas9 (NGG) finds 65 guides on the two strands; 56 pass the defaults (GC 40 to 70 %, no TTTT, self-pairing stem of at most 4). The top-ranked guide is #6 on the minus strand, bases 65 to 84: GAGATACTTTCAACGCTCAG with the PAM CGG, cutting after base 67, GC 45 %, activity estimate 89 (50, plus 20 for GC, 10 for the G next to the PAM, 6 for the mixed bases beside the PAM and 3 for starting with G), no other site inside the sequence and specificity 100. The counts of guides, cuts and off-target scores were checked against a separate python implementation on a random 700-base sequence with planted repeats.

![Map of the guides on the 480 base example sequence, with the selected guide and its cut site marked](/guides/guide-rna-finder/guide-map.png)

## Limits

CRISPOR and Benchling also search whole genomes, use fitted activity models (Rule Set 2 or 3, CRISPRscan, Lindel), score off-targets with CFD, show exon and gene context, and give out-of-frame predictions. This tool does none of those. The activity estimate is a simple rule list and not a published fitted model, and the off-target score is the older position-weight (MIT) kind. Cas12a and SaCas9 get no activity estimate because the common rules were learned on 20-base SpCas9 guides.

## Privacy

Your sequence stays in your browser. Nothing is uploaded, no genome is searched, and nothing is stored.

## FAQs

**What is a PAM?** A short sequence next to the target that the nuclease needs before it will cut. SpCas9 needs NGG right after the 20-base guide.

**Why does a guide on the minus strand show top-strand positions?** All positions and cut sites are given on the strand you pasted, so you can find them in your sequence.

**Why are some guides marked as failing?** They break one of your filters (GC, TTTT, self-pairing) or have an identical copy elsewhere in the sequence. Choose "All guides" to see them.

**Can I trust the activity score?** Treat it as a sort order. Test two or three guides in the lab.
