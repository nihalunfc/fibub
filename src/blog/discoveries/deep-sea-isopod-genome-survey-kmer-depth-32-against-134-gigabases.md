---
title: "A deep-sea isopod genome survey: the 17-mer peak of 32x fits 38 Gb of reads, not 134"
summary: "A 2025 genome survey of a deep-sea parasitic isopod reports 134 Gb of reads, a 1.06 Gb genome and a 17-mer peak at 32x. We rebuild the spectrum with fibub's k-mer counter and show those three numbers cannot describe one run."
tools: [kmer-counter, fastq-inspector, interval-tools]
updated: 2026-12-07
sources:
  - "Wang, A., Hui, M. and Sha, Z. (2025), First Genomic Survey of Pleurocryptella shinkai Provides Preliminary Insights into Genome Characteristics and Evolution of a Deep-Sea Parasitic Isopod, Diversity 17(4): 297, doi:10.3390/d17040297. Licence CC BY 4.0, taken from the Crossref record, checked 2026-12-07 (the MDPI page's own rights metadata says CC BY 3.0, which MDPI prints for CC BY 4.0 articles). A correction exists, doi:10.3390/d17070498, which changes the species name from P. fimbriata to P. shinkai throughout and removes one photograph; it changes no genome, k-mer or sequencing value. Values used here, from the paper's running text: raw data 136.21 Gb, clean data 134.09 Gb, effective rate 98.45 %, sequencing depth 128x, k = 17, heterozygous peak at depth 16, main peak at 32, repeat peak at 64, estimated genome size 1,056,738,515 bp, heterozygosity 1.14 %, repeat content 66.31 %, GC 32.40 % in clean reads and 35.09 % in scaffolds, Illumina PE150 library. The paper's tables are published as images, so nothing was read from them."
  - "k-mer counting, the spectrum and the peak-based genome size are fibub's own implementation (src/lib/sci/kmer.ts), checked against a separate Python counter in the tests."
paper:
  title: "First Genomic Survey of Pleurocryptella shinkai Provides Preliminary Insights into Genome Characteristics and Evolution of a Deep-Sea Parasitic Isopod"
  authors: "Wang A, Hui M, Sha Z"
  journal: "Diversity"
  year: 2025
  doi: "10.3390/d17040297"
  url: "https://www.mdpi.com/1424-2818/17/4/297"
  licence: "CC BY 4.0"
  reviewed: true
---

A genome survey is the cheap first look at a species nobody has sequenced: shotgun the DNA, chop the reads into short words, and read the genome's size, its heterozygosity and its repeat load off a histogram of how often each word turns up. The histogram is called the **k-mer spectrum**, and almost every genome paper prints one. A 2025 paper in *Diversity* did this for *Pleurocryptella shinkai*, a parasitic isopod that lives on deep-sea crabs, and reported a 1.06 Gb genome with 1.14 % heterozygosity from a 17-mer spectrum with peaks at 16x, 32x and 64x. This article rebuilds that spectrum with the [[kmer-counter]] and finds that the paper's depth figures do not all belong to the same run. For the steps either side, check read quality with the [[fastq-inspector]] and work with the annotation coordinates in the [[interval-tools]].

## The paper in brief

The authors collected the isopod from a cold seep in the South China Sea, sequenced it on an Illumina PE150 library, and used the reads for a survey assembly plus a mitochondrial genome and a phylogeny. Their reported numbers: **136.21 Gb raw** data, **134.09 Gb clean** (a 98.45 % effective rate), a **sequencing depth of 128x**, and a 17-mer analysis with a **heterozygous peak at depth 16, a main peak at 32 and a repeat peak at 64**. From that spectrum they give an **estimated genome size of 1,056,738,515 bp**, a **heterozygosity of 1.14 %** and a **repeat content of 66.31 %**. GC content is 32.40 % in the clean reads and 35.09 % in the scaffolds.

That is a lot of over-determined arithmetic in one paragraph, which is exactly what makes it checkable. The paper's tables are published as images, so everything used here comes from its running text.

## Checked with the tools

### The data volumes agree with each other

The simple checks pass. 134.09 ÷ 136.21 = **98.44 %**, against the paper's stated effective rate of 98.45 % — a rounding difference, nothing more. And the reported depth is real arithmetic: 136.21 Gb ÷ 1,056,738,515 bp = **128.9x**, while the clean data gives **126.9x**. So the paper's "128x" is the **raw** data divided by the genome size, not the clean data. Worth knowing if you ever quote that number.

### But the 17-mer peak belongs to a much smaller pile of reads

Here is the problem. Read depth and k-mer depth are not the same number. A read of length L yields L − k + 1 words of length k, so

> k-mer depth = read depth × (L − k + 1) ÷ L

For 150-base reads and k = 17 that factor is 134 ÷ 150 = **0.8933**. Put the paper's own clean data through it: 126.9x read depth × 0.8933 = a 17-mer peak at **113x**. The paper reports 32x.

Run it the other way. A main peak at 32x needs a read depth of 32 ÷ 0.8933 = 35.8x, which for a 1,056,738,515 bp genome is **37.9 Gb of reads** — about **28 %** of the clean data. Figure 2 shows the straight line and where the paper's three numbers fall on it.

<!-- fig:depth -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="17-mer depth rises in a straight line with the data used. The paper's main peak of 32 times corresponds to about 38 Gb of reads, not the 134.09 Gb of clean data it reports." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>What data volume puts the 17-mer peak at 32×?</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">What data volume puts the 17-mer peak at 32×?</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--line)"/><text x="52" y="238" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="156.3" y2="156.3" style="stroke:var(--line)"/><text x="52" y="160.3" text-anchor="end" style="fill:var(--muted)">50</text><line x1="58" x2="546" y1="78.6" y2="78.6" style="stroke:var(--line)"/><text x="52" y="82.6" text-anchor="end" style="fill:var(--muted)">100</text><line x1="123.1" x2="123.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="123.1" y="251" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="204.4" x2="204.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="204.4" y="251" text-anchor="middle" style="fill:var(--muted)">50</text><line x1="285.7" x2="285.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="285.7" y="251" text-anchor="middle" style="fill:var(--muted)">75</text><line x1="367.1" x2="367.1" y1="234" y2="238" style="stroke:var(--muted)"/><text x="367.1" y="251" text-anchor="middle" style="fill:var(--muted)">100</text><line x1="448.4" x2="448.4" y1="234" y2="238" style="stroke:var(--muted)"/><text x="448.4" y="251" text-anchor="middle" style="fill:var(--muted)">125</text><line x1="529.7" x2="529.7" y1="234" y2="238" style="stroke:var(--muted)"/><text x="529.7" y="251" text-anchor="middle" style="fill:var(--muted)">150</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Sequence data used (Gb)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">17-mer depth of the main peak (×)</text><line x1="58" x2="546" y1="184.3" y2="184.3" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="179.3" text-anchor="end" style="fill:var(--muted)">paper’s main peak, 32×</text><line x1="58" x2="546" y1="57.8" y2="57.8" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="52.8" text-anchor="end" style="fill:var(--muted)">all 134.09 Gb would give 113×</text><line x1="165" x2="165" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="169" y="44" text-anchor="start" style="fill:var(--muted)">37.9 Gb</text><line x1="478" x2="478" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="474" y="58" text-anchor="end" style="fill:var(--muted)">134.09 Gb</text><path d="M58 227.4L66.1 224.1L74.3 220.9L82.4 217.6L90.5 214.3L98.7 211L106.8 207.7L114.9 204.4L123.1 201.2L131.2 197.9L139.3 194.6L147.5 191.3L155.6 188L163.7 184.7L171.9 181.5L180 178.2L188.1 174.9L196.3 171.6L204.4 168.3L212.5 165L220.7 161.7L228.8 158.5L236.9 155.2L245.1 151.9L253.2 148.6L261.3 145.3L269.5 142L277.6 138.8L285.7 135.5L293.9 132.2L302 128.9L310.1 125.6L318.3 122.3L326.4 119.1L334.5 115.8L342.7 112.5L350.8 109.2L358.9 105.9L367.1 102.6L375.2 99.4L383.3 96.1L391.5 92.8L399.6 89.5L407.7 86.2L415.9 82.9L424 79.7L432.1 76.4L440.3 73.1L448.4 69.8L456.5 66.5L464.7 63.2L472.8 60L480.9 56.7L489.1 53.4L497.2 50.1L505.3 46.8L513.5 43.5L521.6 40.3L529.7 37L537.9 33.7L546 30.4" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. 17-mer depth against the amount of sequence used, for a 1.0567 Gb genome and 150-base reads. The paper’s own three numbers do not meet at one point.</figcaption></figure>
<!-- /fig:depth -->

Both readings are internally consistent on their own, so this is not an error in the genome size: the size formula divides the counted k-mers by whatever peak the spectrum actually had, and if the survey step used a subsample the size still comes out right. What it means is that **"128x" and "main peak 32x" cannot both describe the same pile of reads**, and a reader who assumes the k-mer analysis saw all 134 Gb will mis-read the spectrum by a factor of 3.5.

### Rebuilding the spectrum

To see whether the paper's 16 / 32 / 64 pattern is what its stated heterozygosity and depth really produce, we **simulated** a scaled-down version and put it through the K-mer counter itself: a 1 Mb haploid sequence, a second haplotype carrying SNPs at a rate of 1.14 % (the paper's figure), a 60 kb block present in two copies so that some words sit at double depth, 150-base reads with a 0.1 % per-base error rate, and just enough reads to place the homozygous peak at 32x. This is **our simulation**, not the paper's data.

<!-- fig:spectrum -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 280" role="img" aria-label="A simulated 17-mer spectrum for a 1 Mb diploid genome with 1.14 per cent heterozygosity, counted by fibub's k-mer counter. Peaks fall at 15, 31 and 62 times, the same 16, 32 and 64 pattern the paper reports." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>A 17-mer spectrum at the paper’s heterozygosity</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">A 17-mer spectrum at the paper’s heterozygosity</text><line x1="58" x2="546" y1="223.2" y2="223.2" style="stroke:var(--line)"/><text x="52" y="227.2" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="154" y2="154" style="stroke:var(--line)"/><text x="52" y="158" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="84.7" y2="84.7" style="stroke:var(--line)"/><text x="52" y="88.7" text-anchor="end" style="fill:var(--muted)">40</text><line x1="148.8" x2="148.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="148.8" y="251" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="262.3" x2="262.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="262.3" y="251" text-anchor="middle" style="fill:var(--muted)">40</text><line x1="375.8" x2="375.8" y1="234" y2="238" style="stroke:var(--muted)"/><text x="375.8" y="251" text-anchor="middle" style="fill:var(--muted)">60</text><line x1="489.3" x2="489.3" y1="234" y2="238" style="stroke:var(--muted)"/><text x="489.3" y="251" text-anchor="middle" style="fill:var(--muted)">80</text><line x1="58" x2="546" y1="234" y2="234" style="stroke:var(--muted)"/><text x="302" y="272" text-anchor="middle" style="fill:var(--ink)">Times a 17-mer is seen (multiplicity)</text><text transform="translate(14 133) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Distinct 17-mers (thousands)</text><line x1="120.4" x2="120.4" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="124.4" y="44" text-anchor="start" style="fill:var(--muted)">15× one haplotype</text><line x1="211.2" x2="211.2" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="215.2" y="58" text-anchor="start" style="fill:var(--muted)">31× both</text><line x1="387.1" x2="387.1" y1="32" y2="234" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="383.1" y="72" text-anchor="end" style="fill:var(--muted)">62× two-copy repeat</text><path d="M58 222.7L63.7 221.9L69.3 219.8L75 214.3L80.7 208.1L86.4 197.4L92 180.3L97.7 162.4L103.4 143.9L109.1 125.2L114.7 112.7L120.4 106.5L126.1 106.7L131.8 112L137.4 121.5L143.1 131.4L148.8 143.3L154.5 147.7L160.1 147.4L165.8 142.4L171.5 132.4L177.2 118.5L182.8 104.3L188.5 86.4L194.2 71.2L199.9 57.4L205.5 47.5L211.2 42.8L216.9 45.7L222.6 55.5L228.2 66L233.9 79.8L239.6 100.9L245.3 118.3L250.9 134.1L256.6 149.3L262.3 161.4L268 175.9L273.6 185.6L279.3 194.3L285 201.4L290.7 206.9L296.3 211.4L302 213.7L307.7 214.9L313.3 216.2L319 216.8L324.7 217.3L330.4 217.4L336 217.2L341.7 216.7L347.4 216.8L353.1 216.7L358.7 216.4L364.4 215.9L370.1 215.5L375.8 215.6L381.4 215L387.1 214.9L392.8 215.4L398.5 216.2L404.1 216.3L409.8 217L415.5 217.4L421.2 217.7L426.8 218.3L432.5 218.9L438.2 219.3L443.9 219.9L449.5 220.4L455.2 220.5L460.9 221L466.6 221.3L472.2 221.7L477.9 222L483.6 222.1L489.3 222.3L494.9 222.6L500.6 222.6L506.3 222.9L512 223L517.6 223L523.3 223.1L529 223.1L534.7 223.1L540.3 223.2L546 223.2" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><text class="fibub-mark" x="546" y="272" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. A 17-mer spectrum our simulation puts through the K-mer counter: a 1 Mb diploid genome with 1.14 % heterozygosity and a two-copy 20 kb repeat, read at enough depth to place the homozygous peak at 32x. The three peaks land at 15x, 31x and 62x, the pattern the paper reports. Simulated, not the paper's data.</figcaption></figure>
<!-- /fig:spectrum -->

The counter read 238,806 reads (35.8 Mb of sequence, 32,000,004 seventeen-mer positions) and the spectrum's three humps land at **15x, 31x and 62x**. That near-miss is itself useful: the peak you read off a spectrum is the **mode**, and the mode of a Poisson distribution sits at the floor of its mean, a little below it. Reading 31 instead of 32 pushes the genome size up by about 3 %. The counter's own estimate came out at **1,019,158 bp** against a true 1,000,000 bp, **1.9 % high**, with the valley placed at 3x.

### The heterozygous peak is exactly as big as 1.14 % predicts

A 17-mer is heterozygous when its window spans at least one of the differences between the two haplotypes. At a per-base rate h, the share of windows with no difference is (1 − h)¹⁷ = **82.3 %**, so **17.7 %** of windows carry one, and each of those contributes **two** distinct words instead of one. The predicted number of distinct genomic 17-mers is therefore

> G × [(1 − h)¹⁷ + 2 × (1 − (1 − h)¹⁷)] = 1,000,000 × 1.1771 = **1,177,094**

In a repeat-free rerun, the counter found **1,173,030** distinct 17-mers seen 8 times or more — **0.35 % below** the prediction. The formula works.

One warning that follows from the same maths: you cannot split the two peaks with a single cut. With means of 16 and 32, **8.8 %** of the homozygous words fall below multiplicity 25 and **2.2 %** of the heterozygous words reach it or beyond (both from the Poisson probabilities). A naive cut at 25 made the measured ratio of peak areas 0.565 where the true ratio of distinct words is 0.430. If you want heterozygosity from a spectrum, fit the two components; do not count either side of a line.

<!-- fig:hetk -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="At 1.14 per cent heterozygosity, 30 per cent of distinct 17-mers carry a difference between the two haplotypes, which is why the half-depth peak is so plain in this genome." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Share of distinct k-mers that are heterozygous</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Share of distinct k-mers that are heterozygous</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--line)"/><text x="52" y="246" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="203.6" y2="203.6" style="stroke:var(--line)"/><text x="52" y="207.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="165.2" y2="165.2" style="stroke:var(--line)"/><text x="52" y="169.2" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="126.8" y2="126.8" style="stroke:var(--line)"/><text x="52" y="130.8" text-anchor="end" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="88.4" y2="88.4" style="stroke:var(--line)"/><text x="52" y="92.4" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">50</text><line x1="110.3" x2="110.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="110.3" y="259" text-anchor="middle" style="fill:var(--muted)">12.5</text><line x1="197.4" x2="197.4" y1="242" y2="246" style="stroke:var(--muted)"/><text x="197.4" y="259" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="284.6" x2="284.6" y1="242" y2="246" style="stroke:var(--muted)"/><text x="284.6" y="259" text-anchor="middle" style="fill:var(--muted)">17.5</text><line x1="371.7" x2="371.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="371.7" y="259" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="458.9" x2="458.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="458.9" y="259" text-anchor="middle" style="fill:var(--muted)">22.5</text><line x1="546" x2="546" y1="242" y2="246" style="stroke:var(--muted)"/><text x="546" y="259" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Word length k</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Share of distinct k-mers (%)</text><path d="M58 160.6L127.7 148.7L197.4 137.2L267.1 126.4L336.9 116.4L406.6 106.4L546 88.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 217.8L127.7 213.6L197.4 209.7L267.1 205.5L336.9 201.7L406.6 197.8L546 190.2" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">At 1.14 % heterozygosity</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">At 0.3 % (a typical animal)</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 3. The share of distinct k-mers that differ between the two haplotypes, against word length, at the paper’s heterozygosity and at a more usual animal value.</figcaption></figure>
<!-- /fig:hetk -->

| Check | Paper | Our tool result |
| --- | --- | --- |
| Effective rate, clean ÷ raw | 98.45 % | 98.44 % |
| Depth from raw data ÷ genome size | 128x | 128.9x |
| Depth from clean data ÷ genome size | — | 126.9x |
| 17-mer depth if all 134.09 Gb were used | — | 113x |
| Data volume that puts the main peak at 32x | — | 37.9 Gb (28 % of the clean data) |
| 17-mers behind the stated genome size | — | 33,815,632,480 |
| Spectrum peaks (simulation at 1.14 % and 32x) | 16, 32, 64 | 15, 31, 62 (Poisson modes) |
| Distinct genomic 17-mers (repeat-free rerun) | — | 1,173,030 against 1,177,094 predicted |
| Genome size recovered from the simulation | — | 1,019,158 bp against a true 1,000,000 bp |

## How we made the graphs

Every chart and number comes from `scripts/blog-figures/deep-sea-isopod-genome-survey-kmer-depth-32-against-134-gigabases.mjs` in fibub's public code. It calls the `KmerCounter` class, `spectrum` and `genomeEstimate` from `src/lib/sci/kmer.ts`, the maths behind the [[kmer-counter]], and `poisson` from `src/lib/sci/sbssa.ts` (the [[gillespie-simulator]]'s maths) for the two peak-overlap percentages.

From the paper's text: k = 17, the peaks at 16, 32 and 64, the genome size of 1,056,738,515 bp, the heterozygosity of 1.14 %, the raw and clean data volumes, the 128x depth and the PE150 read length. **Our assumptions** in the simulation: the 1 Mb scaled-down haploid length, the 60 kb two-copy block, the 0.1 % per-base error rate, uniform coverage and a random sequence composition (the real genome is GC-poor at 32.4 %). The spectrum in Figure 1 is **simulated**; the paper's own spectrum is published only as an image.

## How we test the maths

On every change to fibub, `tests/sci.mjs` runs the k-mer checks:

- The counter's counts, spectrum and most common k-mers are pinned against a separate Python `Counter` script for k = 5, 21 and 25, with and without reverse complements.
- Canonical counting must merge each word with its reverse complement, so a palindromic word is counted once.
- New with this article, in `tests/sci-tools/kmer-counter.mjs`: a 200 kb diploid sequence with 1.14 % heterozygosity and a 20 kb block present twice, read as 47,761 FASTQ records of 150 bases at a nominal 32x 17-mer depth. The counter must report 6,399,974 seventeen-mer positions (reads × 134); the spectrum's three modes must each sit within one or two steps of 16, 32 and 64 (they come out at 15, 32 and 62); `genomeEstimate` must land within 2 % of the true 200,000 bp (it gives 197,467 bp, peak 32x, valley 3x); and the 214,589 distinct genomic 17-mers must match the (1 − h)¹⁷ prediction of 211,877 to within 4 %.

## Check it yourself

On the [[kmer-counter]] page:

1. Press **Use the example** (10,000 simulated 100-base reads from a made-up 40,000-base genome with a repeat and 1 % errors).
2. Set **k (letters per word)** to **17** and leave **Count a word and its reverse complement together (canonical)** ticked, as you should for reads.
3. Read **Genome size (rough)**. The caption under the chart tells you the valley and the peak it used, and the words to the right of the peak are the repeat.
4. Now change **k** to **21**, then **25**. The peak depth falls each time, because a 100-base read yields fewer long words: the factor is (100 − k + 1) ÷ 100. The genome size should barely move.
5. Type a word into **Look up a k-mer** to see how many times it was seen — a word from the repeat sits at about three times the peak.
6. **Download the spectrum (CSV)** if you want to fit the two peaks properly in a spreadsheet.

To redo the depth arithmetic in this article, divide any reported k-mer peak by (L − k + 1) ÷ L to get read depth, then multiply by the genome size to get the data volume that peak implies.

## What researchers can use it for

- **Audit a genome survey before you cite it.** Peak depth, read length, genome size and data volume form a closed loop; if they do not meet, the paper used a subsample somewhere.
- **Choose k for a heterozygous genome.** The share of distinct k-mers that carry a haplotype difference rises with k (Figure 3): at 1.14 % it is 21 % at k = 11 and 40 % at k = 25. A larger k separates the two peaks but wastes more of each read.
- **Sanity-check a genome size by hand** from a published spectrum: counted k-mers divided by the peak, and remember the mode sits below the mean.
- **Spot an assembly masquerading as reads.** The tool refuses a genome size when the hump holds less than a quarter of the k-mers, which is what an assembly looks like.
- **Screen reads first** with the [[fastq-inspector]] for quality and adapter content, since error k-mers are what build the spike at multiplicity 1.

## The fine print

- The paper's own spectrum, tables and figures are images; everything here comes from its running text, and Figure 1 is our simulation at a thousandth of the real genome's size.
- We take the read length as 150 bases from the stated PE150 library. The paper does not print a read length or a read count; if the survey used trimmed reads, the 0.8933 factor rises a little and the implied data volume falls slightly.
- "128x" matching the raw rather than the clean data is a one-line observation, not an error: both are defensible, but say which you mean.
- Our simulation uses uniform coverage, a uniform base composition and independent SNPs. Real coverage is uneven and real heterozygosity is clustered, which widens all three peaks.
- The species name in the paper was corrected after publication (*P. shinkai*, not *P. fimbriata*); no numeric value changed.
