---
name: Flow gating
num: 4005
shelf: science
code: T1705
section: cell-biology-and-cell-culture
title: "Flow cytometry gating online: open FCS files, compensate, gate and export (free)"
summary: "Open .fcs files, apply the spillover compensation, view density plots and histograms on logicle, arcsinh or log scales, draw rectangle, polygon, ellipse and interval gates in a tree, and export counts, medians, CV and gated events. Files stay in your browser."
status: live
ads: false
order: 4005
icon: sliders
works: offline
updated: 2026-12-08
related: [hemocytometer, cluster-heatmap, scratch-assay, cell-doubling-time, p-value-adjuster]
sources:
  - "FCS 3.1 data file standard: Spidlen J et al. (2010) Cytometry A 77:97. Compensation: observed = true x spillover matrix, so events are multiplied by its inverse (Roederer 2001, Curr. Protoc. Cytom. 1.14)."
  - "Logicle scale: Parks DR, Roederer M, Moore WA (2006) Cytometry A 69:541; Moore WA, Parks DR (2012) Cytometry A 81:273. The same definition as GatingML 2.0; checked against flowutils. Arcsinh: GatingML 2.0 / Bendall et al. (2011) Science 332:687."
  - "Checked against files written by an independent Python writer (float, double, 16-bit integer, both byte orders), numpy and matplotlib (polygon inside test). Drawings are fibub's own; the example data are made up."
flow:
  - { icon: file, label: "Open FCS" }
  - { icon: sliders, label: "Compensate" }
  - { icon: chart, label: "Gate" }
  - { icon: download, label: "Export" }

---

## What it does

Flow cytometry measures thousands of cells one by one, and the usual way to read a tube is gating: pick the cells of interest on a plot (singlets, then live lymphocytes, then T cells, then CD4 or CD8) and count what is left. This tool does the basic gating that people open FlowJo or FCS Express for, on files that stay in your browser. It reads FCS 2.0, 3.0 and 3.1 files (float, double or integer data, either byte order, log amplifier and gain settings, spillover matrices), applies compensation, draws density dot plots and histograms, lets you draw gates inside gates, and gives counts, percent of parent, percent of total and median, mean and CV of any channel.

A synthetic blood-like sample is built in the page, with debris, doublets, lymphocytes (T cells with CD4 and CD8), monocytes and granulocytes, so a full gate tree shows the moment you load it. Open several files and the same gates are applied to all of them, with one table to compare. For counting cells before staining use the [[hemocytometer]] tool, for pooled results across groups use the [[p-value-adjuster]], and for heat maps of many markers see the [[cluster-heatmap]] tool.

**Privacy:** the .fcs files, the gates and the events you export never leave your device. Nothing is uploaded, and the page works offline once loaded.

## How to use it

1. Open one or more .fcs files (or use the synthetic samples). Tick "Compensate" to apply the file's spillover matrix.
2. Choose the population to look at, the x and y channels and their scales. Automatic uses a linear scale for scatter and logicle for fluorescence.
3. Pick a gate tool and draw on the plot: rectangle and ellipse by dragging, polygon by tapping the corners and pressing Finish, interval on a histogram. The new gate sits inside the population you are viewing.
4. Click a population in the gate tree to look inside it and draw the next gate. Rename or delete gates there.
5. Read the statistics table and download the statistics (CSV) or the gated events (CSV).

## What each setting does

- **Compensation**: fluorochromes leak into neighbouring detectors. The file's spillover matrix S says how much, and the tool multiplies the events by the inverse of S to remove it.
- **Linear, log, arcsinh and logicle scales**: linear suits scatter. Log cannot show negative values. Arcsinh (cofactor 150 by default) and logicle (width W 0.5 and 4.5 decades) are linear near zero and logarithmic above, so compensated values that fall below zero stay visible. "Biexponential" in other programs is this same family.
- **Gate types**: rectangle, polygon, ellipse (axis-aligned in the display scale) and interval (a range on one channel).
- **Statistics**: median, mean, CV (100 x SD / mean, on the linear values) and robust SD (0.7413 x the gap between the first and third quartiles, which ignores stray events; it is the spread used in spillover indices) for the channel you choose.

## Worked example

In synthetic sample 1 (30,000 events): 26,119 singlets (87.1% of all events); 15,498 lymphocytes (59.3% of singlets); 9,962 CD3+ T cells (64.3% of lymphocytes); of those 6,209 are CD4+ (62.3%) and 3,274 are CD8+ (32.9%). Sample 2 was made with fewer T cells: its CD3+ gate holds 5,243 events (34.0% of lymphocytes) under the same gates. The counts and the median, mean and CV of gated events match numpy, polygon membership matches matplotlib, and the logicle scale matches the flowutils package.

![CD4 against CD8 on CD3-positive T cells with the CD4+ and CD8+ gates and their percentages](/guides/flow-gating/cd4-cd8.png)

## Limits

FlowJo and FCS Express add rotated and quadrant gates, back-gating, batch layouts, histogram overlays, cell-cycle and proliferation models, tSNE and UMAP, and full workspaces; this tool does the basic gating workflow. It reads the first data set in a file, skips ASCII-coded data, and does not save gate files. Compensation uses the matrix stored in the file; build a better one with single-stain controls in your acquisition software.

## FAQs

**Why do negative values appear?** After compensation noisy cells near zero can go below zero. Use logicle or arcsinh so they are visible.

**Why does the file say it has no spillover matrix?** Some instruments store it elsewhere (for example $COMP in old files); this tool reads $SPILLOVER and $SPILL.

**Is my data uploaded?** No. Files are read in your browser.
