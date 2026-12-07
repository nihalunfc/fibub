---
title: "Two new Monodontomerus wasps: the revised key's three couplets need renumbering"
summary: "A 2025 paper adds two parasitoid wasp species and three replacement key couplets. The couplets are clean on their own, but numbered 1 to 3 while replacing 8 to 10, so pasting them in leaves three species unreachable."
tools: [dichotomous-key-builder, gram-stain-key, herbarium-label-maker, tree-viewer]
updated: 2026-11-30
sources:
  - "Chitty, J. S. and Duran, D. P. (2025), Two new species of Monodontomerus (Hymenoptera, Torymidae) from the Pacific Northwest of North America and a revised key to the genus, Biodiversity Data Journal 13: e122993, doi:10.3897/BDJ.13.e122993. Licence CC BY 4.0, stated verbatim in the article's own licence line ('This is an open access article distributed under the terms of the Creative Commons Attribution License (CC BY 4.0)') and confirmed on the Crossref record (checked 2026-11-30); no correction or retraction in the Crossref record. Facts used here, from the paper's text: two new species, Monodontomerus verdigris and Monodontomerus rhinokopia; the New World fauna includes 25 described species and was last revised 25 years ago; the replacement key carries the footnote that the couplets below are modified couplets 8 through 10 from Grissell (2000); the printed couplets are numbered 1, 2 and 3; their internal destinations are printed as 2 and 3; the four taxa the couplets lead to are M. tectus, M. verdigris, M. dianthidii and M. rhinokopia."
  - "Grissell, E. E. (2000), A revision of New World species of Monodontomerus Westwood (Hymenoptera: Torymidae), Contributions of the American Entomological Institute 32(1): 1-90, the revision whose couplets 8 to 10 the new key replaces. We did not read it; it is named here only because the paper's footnote refers to it."
  - "Dichotomous key structure (a couplet is two contrasting leads, and a key with n end taxa and no repeats needs n - 1 couplets): standard taxonomic practice, as in Winston, J. E. (1999), Describing Species, Columbia University Press."
  - "The lead wordings in our figure and in Check it yourself are our own short paraphrases, not the paper's sentences."
paper:
  title: "Two new species of Monodontomerus (Hymenoptera, Torymidae) from the Pacific Northwest of North America and a revised key to the genus"
  authors: "Chitty JS, Duran DP"
  journal: "Biodiversity Data Journal"
  year: 2025
  doi: "10.3897/BDJ.13.e122993"
  url: "https://bdj.pensoft.net/article/122993/"
  licence: "CC BY 4.0"
  reviewed: true
---

*Monodontomerus* is a genus of small metallic parasitoid wasps that attack solitary bees and other insects in their nests, which makes them a nuisance in managed bee shelters and a useful group for biological control. A 2025 paper in *Biodiversity Data Journal* describes two new species from the Pacific Northwest and, instead of rewriting the whole 2000 revision of the genus, publishes **three replacement couplets** for the existing identification key. We ran those couplets through the [[dichotomous-key-builder]] and found something worth knowing before anyone uses them: as printed they are a clean, loop-free little key, but their couplet numbers are 1, 2 and 3 while the footnote says they replace couplets **8 to 10** of the older key. Paste them in as printed and three of the four species they cover can no longer be reached. For other kinds of keys see [[gram-stain-key]], and for the specimen side of the same job, [[herbarium-label-maker]] and [[tree-viewer]].

## The paper in brief

The authors revise part of a genus that, in their words, has 25 described New World species and was last revised 25 years ago. They add two species, *Monodontomerus verdigris* and *Monodontomerus rhinokopia*, both from the Pacific Northwest, and separate them from the two species they are most easily confused with, *M. tectus* and *M. dianthidii*.

The separating characters are all hard-surface sculpture: whether the median depression of the **propodeum** (the plate at the back of the thorax) narrows to a triangle or stays broadly rounded, whether a V-shaped raised area of fine ridges is present there, whether the **dorsellum** carries a small downward tooth or a ridge that splits in two, whether the front corner of the **mesepimeron** is striated, and whether the **funicular segments** of the antenna are wider than long or square. These are the right characters for the group, but they are also the reason the key matters so much: nobody identifies a 3 mm wasp from a description, they identify it by running a key.

Rather than republish the key to all 27 species, the paper prints a short section headed as modified couplets from the 2000 revision, with a footnote saying the couplets below are modified couplets 8 through 10 of that work.

## Checked with the tools

The [[dichotomous-key-builder]] reads a key as one lead per line and then does what a reader does: it walks every path from the start, and reports loops, leads that point at a couplet that does not exist, couplets nothing reaches, and taxa named in the key that no path reaches. We typed the paper's three couplets in, with the character descriptions shortened into our own words (the structure is what is being checked, not the wording) and the destinations exactly as the paper prints them.

**As printed, the fragment is sound.** The tool reports **no errors and no warnings at all**. All three couplets are reached, each has exactly two leads, there are no loops and no dead ends, and four taxa key out:

| What the tool checks | Result for the printed couplets |
|---|---|
| Parse errors | none |
| Errors and warnings | none |
| Couplets reached from the start | 3 of 3 |
| Taxa reached | 4 |
| Longest path | 3 steps |
| Mean path | 2.25 steps |
| Loops, dead ends, unreached taxa | none |

The paths it lists are *M. tectus* in one step, *M. verdigris* in two, and *M. dianthidii* and *M. rhinokopia* in three. Figure 1 draws that structure from the tool's own path list.

<!-- fig:tree -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="The three printed couplets as a tree: couplet 1 splits off Monodontomerus tectus, couplet 2 splits off M. verdigris, couplet 3 separates M. dianthidii from M. rhinokopia." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The printed couplets as a tree</title><text x="20" y="20" style="fill:var(--ink);font-weight:600;font-size:14px">The three printed couplets, as the key builder walks them</text><line x1="120" x2="270" y1="54" y2="54" style="stroke:var(--line);stroke-width:1.5"/><text x="276" y="58" style="fill:var(--ink);font-style:italic">M. tectus</text><text x="126" y="47" style="fill:var(--muted)">1b</text><line x1="120" x2="120" y1="54" y2="108" style="stroke:var(--line);stroke-width:1.5"/><line x1="120" x2="216" y1="108" y2="108" style="stroke:var(--line);stroke-width:1.5"/><text x="126" y="101" style="fill:var(--muted)">1a</text><circle cx="120" cy="54" r="13" style="fill:var(--bg);stroke:var(--c-blog);stroke-width:2"/><text x="120" y="58" text-anchor="middle" style="fill:var(--ink);font-weight:600">1</text><line x1="216" x2="366" y1="108" y2="108" style="stroke:var(--line);stroke-width:1.5"/><text x="372" y="112" style="fill:var(--ink);font-style:italic">M. verdigris</text><text x="222" y="101" style="fill:var(--muted)">2b</text><line x1="216" x2="216" y1="108" y2="162" style="stroke:var(--line);stroke-width:1.5"/><line x1="216" x2="312" y1="162" y2="162" style="stroke:var(--line);stroke-width:1.5"/><text x="222" y="155" style="fill:var(--muted)">2a</text><circle cx="216" cy="108" r="13" style="fill:var(--bg);stroke:var(--c-blog);stroke-width:2"/><text x="216" y="112" text-anchor="middle" style="fill:var(--ink);font-weight:600">2</text><line x1="312" x2="462" y1="162" y2="162" style="stroke:var(--line);stroke-width:1.5"/><text x="468" y="166" style="fill:var(--ink);font-style:italic">M. rhinokopia</text><text x="318" y="155" style="fill:var(--muted)">3b</text><circle cx="312" cy="162" r="13" style="fill:var(--bg);stroke:var(--c-blog);stroke-width:2"/><text x="312" y="166" text-anchor="middle" style="fill:var(--ink);font-weight:600">3</text><line x1="312" x2="462" y1="196" y2="196" style="stroke:var(--line);stroke-width:1.5"/><line x1="312" x2="312" y1="162" y2="196" style="stroke:var(--line);stroke-width:1.5"/><text x="468" y="200" style="fill:var(--ink);font-style:italic">M. dianthidii</text><text x="318" y="189" style="fill:var(--muted)">3a</text><text x="20" y="236" style="fill:var(--muted)">Longest path 3 steps · mean 2.25 · 4 taxa · 0 issues</text><text class="fibub-mark" x="554" y="244" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. The paper's three replacement couplets as the Dichotomous key builder walks them: 4 species key out, the longest path takes 3 steps, and the tool finds no structural problem. Drawn from the tool's own path list; the character wordings are ours, the numbers and destinations are the paper's.</figcaption></figure>
<!-- /fig:tree -->

Two of those numbers are worth a sentence because they are identities, not discoveries. A key whose taxa each key out once needs exactly one couplet fewer than it has taxa, so 4 taxa in 3 couplets tells you only that no lead has gone missing — which is still worth confirming, because a missing lead is the commonest mistake in a printed key. The mean of 2.25 steps, on the other hand, is a property of the shape: this fragment is a **ladder**, splitting one species off at a time, which is the slowest shape a key can have.

**Spliced in as the footnote instructs, it breaks.** Now do what the footnote tells a reader to do and put the three couplets back in the old key, as couplets 8, 9 and 10. Their internal destinations are printed as 2 and 3. Renumber only the couplets, as the footnote asks, and the tool's verdict changes completely:

- *error* — dead end: lead 8a goes to couplet 2, which does not exist
- *error* — dead end: lead 9a goes to couplet 3, which does not exist
- *error* — unreached taxa: *M. verdigris*, *M. dianthidii* and *M. rhinokopia* are named but no path leads there
- *warning* — couplets 9 and 10 cannot be reached from couplet 8
- *warning* — there is no couplet 1, so the key starts at couplet 8

Three errors, two warnings, and **only one of the four species still reachable**. In the real 2000 key the destinations 2 and 3 are not missing, they exist and lead somewhere entirely different, so the reader is not even warned: they follow lead 8a, land in couplet 2 near the top of the key, and key out the wrong wasp. The repair is one line long: the destinations must read 9 and 10, not 2 and 3.

**How much of the genus the fragment covers.** Four taxa, against 25 described New World species plus the two new ones. Figure 2 puts the fragment's 2.25 mean steps next to what a complete key to 27 species would cost: as a ladder, 13.96 steps on average; as a balanced key that halves the remaining species each time, 4.81 (the theoretical floor, log₂ 27, is 4.75). That gap is the practical argument for the paper's approach — patching three couplets of a working key is far better for readers than a new ladder — and the argument for getting the numbering right.

<!-- fig:steps -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Mean path length against number of taxa for a ladder key and a balanced key, both read by the key builder. The printed Monodontomerus fragment sits at 4 taxa and 2.25 steps; a complete key to 27 species costs 13.96 steps as a ladder and 4.81 balanced." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Mean steps to an answer, by key shape</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Mean steps to an answer, by key shape</text><line x1="58" x2="546" y1="201.2" y2="201.2" style="stroke:var(--line)"/><text x="52" y="205.2" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="127.6" y2="127.6" style="stroke:var(--line)"/><text x="52" y="131.6" text-anchor="end" style="fill:var(--muted)">10</text><line x1="58" x2="546" y1="54" y2="54" style="stroke:var(--line)"/><text x="52" y="58" text-anchor="end" style="fill:var(--muted)">15</text><line x1="114.3" x2="114.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="114.3" y="289" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="208.2" x2="208.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="208.2" y="289" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="302" x2="302" y1="272" y2="276" style="stroke:var(--muted)"/><text x="302" y="289" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="395.8" x2="395.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="395.8" y="289" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="489.7" x2="489.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="489.7" y="289" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Species the key separates</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Mean steps to a name</text><line x1="527.2" x2="527.2" y1="50" y2="272" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="523.2" y="62" text-anchor="end" style="fill:var(--muted)">27 species</text><path d="M58 260.1L76.8 250.3L95.5 241.7L114.3 233.6L133.1 225.8L151.8 218L170.6 210.4L189.4 202.9L208.2 195.3L226.9 187.8L245.7 180.4L264.5 172.9L283.2 165.5L302 158L320.8 150.6L339.5 143.2L358.3 135.8L377.1 128.4L395.8 121L414.6 113.6L433.4 106.2L452.2 98.8L470.9 91.4L489.7 84L508.5 76.7L527.2 69.3L546 61.9" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 260.1L76.8 250.3L95.5 245.4L114.3 239.5L133.1 235.6L151.8 232.8L170.6 230.7L189.4 227.4L208.2 224.8L226.9 222.6L245.7 220.8L264.5 219.3L283.2 218L302 216.9L320.8 215.9L339.5 214.2L358.3 212.7L377.1 211.3L395.8 210.1L414.6 208.9L433.4 207.9L452.2 207L470.9 206.1L489.7 205.3L508.5 204.6L527.2 203.9L546 203.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><circle cx="95.5" cy="241.7" r="5" style="fill:var(--ink);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Ladder (one species at a time)</text><line x1="300" x2="312" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="316" y="40" style="fill:var(--muted)">Balanced (halve each time)</text><circle cx="518.2" cy="36" r="4" style="fill:var(--ink)"/><text x="529.2" y="40" style="fill:var(--muted)">The printed fragment</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. What a key's shape costs its reader. Both curves are mean path lengths the Dichotomous key builder measured on keys the script generated and the tool then read. The paper's fragment (black dot) separates 4 species in 2.25 steps on average; a full ladder to all 27 would average 13.96, a balanced key 4.81.</figcaption></figure>
<!-- /fig:steps -->

**One thing the tool cannot check.** Each lead in this fragment bundles three or four separate characters, joined by commas. That is normal in revisionary taxonomy, and it makes a lead more reliable when the whole bundle agrees. It also means a specimen that matches two characters of three has no rule to follow, and the key is silent. The builder counts a lead as one choice however many characters it names, so its 2.25 mean steps is a count of decisions, not of observations: a reader of this fragment actually scores about ten characters to reach *M. rhinokopia*.

## How we made the graphs

Both figures and every number above come from `scripts/blog-figures/monodontomerus-revised-key-couplets-renumbered-1-3-not-8-10.mjs` in fibub's public code. It calls `parseKey` and `checkKey` from `src/lib/sci/dkey.ts`, the maths behind the [[dichotomous-key-builder]]: the issue lists, the path to each taxon, the reached-couplet set, the longest path and the mean path are all return values of `checkKey`, not written by hand.

Figure 1 is drawn from `checkKey`'s path list, so the tree is the structure the tool found and not a picture we composed. For figure 2 the script **builds** ladder-shaped and balanced keys for 2 to 28 taxa as plain key text, parses them with `parseKey` and reads their mean path from `checkKey`, which is why those curves are the tool's own arithmetic. The couplet numbers, lead destinations, species names and the 25-described-species figure come from the paper's text; the shortened character wordings are ours.

## How we test the maths

`node tests/sci.mjs` runs `tests/sci-tools/dichotomous-key-builder.mjs` on every change to fibub. It pins the key logic against an independent Python check with networkx 3.7 (descendants for reached couplets, `simple_cycles` for loops, `all_simple_paths` for the path to each taxon):

- On the tool page's example key to seven insect orders: 6 couplets, no issues, all 6 reached, 7 taxa, longest path 4 and mean path exactly 3, with the path to Hymenoptera reading 1b 3b 5b 6a.
- On a deliberately broken key: it must find the loop 2 → 3 → 2, the dead end to couplet 7, the lead with no destination, and couplets 4 and 5 that nothing reaches.
- New with this article: the printed *Monodontomerus* fragment must give 3 couplets, 4 taxa, no issues, longest path 3 and mean path 2.25, with *M. rhinokopia* at 1a 2a 3b; and the same leads renumbered 8, 9 and 10 with their destinations left alone must give exactly two dead ends and three unreachable taxa.

## Check it yourself

On the [[dichotomous-key-builder]] page:

1. In the box *One lead per line*, clear the example and paste these six lines (our wordings, the paper's structure and destinations):
   **1a. Propodeal depression narrowly triangular to the nucha ... 2**
   **1b. Propodeal depression broadly rounded, V-shaped raised area present ... Monodontomerus tectus**
   **2a. Body blue, mesepimeron corner without striation ... 3**
   **2b. Body greenish-black, mesepimeron corner striated ... Monodontomerus verdigris**
   **3a. Funicle segments wider than long, scutellum rim notched ... Monodontomerus dianthidii**
   **3b. Funicle segments square, scutellum rim not notched ... Monodontomerus rhinokopia**
2. The *Check* panel should show no errors and no warnings, and *Path to each taxon* should list **1b**, **1a 2b**, **1a 2a 3a** and **1a 2a 3b**.
3. In *Taxa the key should reach*, type the four species names on four lines. The check stays clean. Add a fifth name, say **Monodontomerus obscurus**, and it turns into an error naming the taxon the key never reaches — the same check that tells you a patch has left a species behind.
4. Now change the three couplet numbers at the start of the lines from 1, 2 and 3 to **8**, **9** and **10**, and leave the destinations after the dots alone. The panel turns up two dead ends, three unreached taxa, and a note that the key now starts at couplet 8.
5. Fix the two destinations to **9** and **10** and the check goes clean again, with the same four paths one couplet number longer.
6. Press **Try the key** and walk it as a reader would: three clicks reach *M. rhinokopia*. **Printable text** gives the patch with dot leaders, ready to paste into a manuscript.

## What researchers can use it for

- **Check a key before a manuscript goes out.** Paste the key, read the panel. Dead ends, loops and taxa nothing reaches are exactly the mistakes reviewers miss and readers hit.
- **Check a patch against the key it patches.** Renumber the replacement couplets to their real numbers and make sure every destination was renumbered too. That is the fault in this paper, and it takes one minute to catch.
- **Audit coverage.** Put the full species list in *Taxa the key should reach* and the tool names the ones no path reaches — a quick way to see whether a revision's key kept up with its own taxonomy.
- **Compare shapes when writing a key.** A ladder to 27 taxa averages 14 steps, a balanced one 4.81. Try both structures and read the mean path.
- **Teach keying.** *Try the key* turns any key into a step-by-step exercise, and the path list is the answer sheet.

## The fine print

- We checked the key's **structure**, not its biology. Whether those characters really separate the species is a question for specimens, not for software.
- The character wordings we typed are our own abbreviations. The destinations, couplet numbers, species names and the footnote are the paper's.
- We did not read Grissell (2000), so we do not know what its couplets 2 and 3 say. That is the point: a reader following lead 8a would land on whatever they are, with no warning.
- A fragment of a key cannot reach species the fragment does not cover, so the 4-of-27 coverage is not a fault. The numbering is.
