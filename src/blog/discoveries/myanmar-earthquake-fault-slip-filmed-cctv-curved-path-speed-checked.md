---
title: "Myanmar earthquake fault filmed slipping 2.5 m in 1.3 seconds: the speed and curved path checked"
summary: "A security camera filmed the fault moving in Myanmar's 2025 magnitude 7.7 earthquake. We check that the published slip, time and speed fit together, and how sure the curve is."
tools: [video-motion-tracker, motion-graphs, uncertainty-calculator]
updated: 2027-01-01
published: 2027-01-02
sources:
  - "Kearse, J. and Kaneko, Y. (2025), Curved Fault Slip Captured by CCTV Video During the 2025 Mw 7.7 Myanmar Earthquake, The Seismic Record 5(3): 281-288. Licence CC BY 2.0, checked in the Crossref record, 2027-01-01. The journal page could not be opened, so the details come from the authors' own version on EarthArXiv (repository item 9430) and the headline values from the published abstract."
  - "Values used: slip 2.5 ± 0.5 m; duration 1.3 ± 0.2 s; peak speed 3.2 ± 1.0 m/s about 0.5 s after the start; 1.2 m slipped at that moment; dip slip 0.3 ± 0.25 m, then 0.2 ± 0.25 m; steepest rake 35°; 24 frames per second; 0.2 s moving average; pixel shifts of the two tracked areas; rupture of more than 400 km in about 90 s."
  - "Our assumptions: the exact shape of the speed curve, the shape of the curved path, and random pixel errors of 0.3, 1 and 2 pixels."
paper:
  title: "Curved Fault Slip Captured by CCTV Video During the 2025 Mw 7.7 Myanmar Earthquake"
  authors: "Kearse J, Kaneko Y"
  journal: "The Seismic Record"
  year: 2025
  doi: "10.1785/0320250024"
  url: "https://doi.org/10.1785/0320250024"
  licence: "CC BY 2.0"
  reviewed: true
---

On 28 March 2025, a security camera in Myanmar was pointing across a fault when a magnitude 7.7 earthquake tore through. The film shows the far side of the ground slide past the near side. It is back in the science news this week. Two researchers measured the movement frame by frame: **2.5 m of slip in 1.3 seconds**, along a path that **curved**. Do those numbers fit together, and how sure is the curve? We test both with the maths of the [[video-motion-tracker]]. To see how speed and distance are linked, try [[motion-graphs]]; to combine errors, use the [[uncertainty-calculator]].

## The paper in brief

- **The camera** stood about 20 m east of the fault and 120 km south of where the earthquake began. It filmed 24 frames a second.
- **The method.** A computer followed small patches of the picture on the far side. It also followed patches on the near side, to remove the shaking of the camera itself. Fence posts of known spacing gave the scale.
- **The speed.** The ground reached 3.2 ± 1.0 m/s after about half a second, then slowed for 0.8 s.
- **The curve.** At first the far side also moved down, by up to 0.3 m. Then it moved almost purely sideways. Scratches on faults, called slickenlines, are sometimes curved too. The authors say this film shows how such curves can form.

## Checked with the tools

These are **our calculations and a simulated film**. We did not measure the real video.

**Step 1: do slip, time and speed agree?** Distance is the area under a speed graph. The simplest pulse rises and falls in straight lines. With a top speed of 3.2 m/s for 1.3 s, it gives only **2.08 m**. That is within the error of 2.5 ± 0.5 m, but low.

The paper has one more clue: 1.2 m had already slipped at top speed. A straight rise would give only 0.80 m by then. So the fault must have **jumped into motion**, gaining most of its speed early. We built a pulse like that:

| | Paper | Our pulse |
|---|---|---|
| Slip at top speed | 1.2 m | 1.20 m (built in) |
| Slip while slowing down, in a straight line | – | 1.28 m |
| Total slip | 2.5 ± 0.5 m | **2.48 m** |

The total was not built in. So the printed numbers describe one consistent movement: a sudden start, then a steady slowdown.

<!-- fig:speed -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Slip speed against time: a pulse that jumps to 3.2 m/s in half a second and falls to zero by 1.3 s, with the smoothed values a 24 frames per second camera would give." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How fast the fault slipped</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How fast the fault slipped</text><line x1="58" x2="546" y1="256.5" y2="256.5" style="stroke:var(--line)"/><text x="52" y="260.5" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="204.9" y2="204.9" style="stroke:var(--line)"/><text x="52" y="208.9" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="153.3" y2="153.3" style="stroke:var(--line)"/><text x="52" y="157.3" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="101.6" y2="101.6" style="stroke:var(--line)"/><text x="52" y="105.6" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">4</text><line x1="112.2" x2="112.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="112.2" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="247.8" x2="247.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="247.8" y="289" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="383.3" x2="383.3" y1="272" y2="276" style="stroke:var(--muted)"/><text x="383.3" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="518.9" x2="518.9" y1="272" y2="276" style="stroke:var(--muted)"/><text x="518.9" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Time since slip began (s)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Speed (m/s)</text><path d="M58 256.5L64.5 256.5L71 256.5L77.5 256.5L84 256.5L90.5 256.5L97 256.5L103.5 256.5L110.1 256.5L116.6 204.1L123.1 185.3L129.6 173.2L136.1 163.9L142.6 156.2L149.1 149.5L155.6 143.5L162.1 138.1L168.6 133.2L175.1 128.6L181.6 124.3L188.1 120.3L194.6 116.5L201.1 113L207.7 109.5L214.2 106.3L220.7 103.1L227.2 100.1L233.7 97.2L240.2 94.5L246.7 91.8L253.2 95.4L259.7 100.4L266.2 105.3L272.7 110.3L279.2 115.3L285.7 120.2L292.2 125.2L298.7 130.1L305.3 135.1L311.8 140L318.3 145L324.8 150L331.3 154.9L337.8 159.9L344.3 164.8L350.8 169.8L357.3 174.7L363.8 179.7L370.3 184.6L376.8 189.6L383.3 194.6L389.8 199.5L396.3 204.5L402.9 209.4L409.4 214.4L415.9 219.3L422.4 224.3L428.9 229.3L435.4 234.2L441.9 239.2L448.4 244.1L454.9 249.1L461.4 254L467.9 256.5L474.4 256.5L480.9 256.5L487.4 256.5L493.9 256.5L500.5 256.5L507 256.5L513.5 256.5L520 256.5L526.5 256.5L533 256.5L539.5 256.5L546 256.5" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 256.5L64.5 256.5L71 256.5L77.5 256.5L84 256.5L90.5 256.5L97 256.5L103.5 256.5L110.1 256.5L116.6 251.2L123.1 243.3L129.6 235.3L136.1 227.4L142.6 219.5L149.1 211.6L155.6 203.6L162.1 195.7L168.6 187.8L175.1 179.8L181.6 171.9L188.1 164L194.6 156L201.1 148.1L207.7 140.2L214.2 132.3L220.7 124.3L227.2 116.4L233.7 108.5L240.2 100.5L246.7 92.6L253.2 95.4L259.7 100.4L266.2 105.3L272.7 110.3L279.2 115.3L285.7 120.2L292.2 125.2L298.7 130.1L305.3 135.1L311.8 140L318.3 145L324.8 150L331.3 154.9L337.8 159.9L344.3 164.8L350.8 169.8L357.3 174.7L363.8 179.7L370.3 184.6L376.8 189.6L383.3 194.6L389.8 199.5L396.3 204.5L402.9 209.4L409.4 214.4L415.9 219.3L422.4 224.3L428.9 229.3L435.4 234.2L441.9 239.2L448.4 244.1L454.9 249.1L461.4 254L467.9 256.5L474.4 256.5L480.9 256.5L487.4 256.5L493.9 256.5L500.5 256.5L507 256.5L513.5 256.5L520 256.5L526.5 256.5L533 256.5L539.5 256.5L546 256.5" style="fill:none;stroke:var(--muted);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="67" cy="256.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="78.3" cy="256.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="89.6" cy="247.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="100.9" cy="229.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="112.2" cy="220.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="123.5" cy="203" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="134.8" cy="167.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="146.1" cy="158.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="157.4" cy="158.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="168.7" cy="131.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="180" cy="122.7" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="191.3" cy="131.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="202.6" cy="113.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="213.9" cy="104.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="225.2" cy="104.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="236.5" cy="95.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="247.8" cy="95.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="259.1" cy="95.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="270.4" cy="95.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="281.7" cy="113.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="293" cy="131.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="304.3" cy="140.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="315.6" cy="158.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="326.9" cy="167.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="338.1" cy="167.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="349.4" cy="167.3" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="360.7" cy="176.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="372" cy="185.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="383.3" cy="185.2" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="394.6" cy="194" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="405.9" cy="211.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="417.2" cy="211.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="428.5" cy="211.9" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="439.8" cy="229.8" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="451.1" cy="238.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="462.4" cy="247.6" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="473.7" cy="256.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="485" cy="256.5" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="496.3" cy="265.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="518.9" cy="265.4" r="3" style="fill:var(--c-tools);opacity:1"/><circle cx="530.2" cy="265.4" r="3" style="fill:var(--c-tools);opacity:1"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">our pulse</text><line x1="148.8" x2="160.8" y1="36" y2="36" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:5 4"/><text x="164.8" y="40" style="fill:var(--muted)">straight up and down</text><circle cx="323.8" cy="36" r="4" style="fill:var(--c-tools)"/><text x="334.8" y="40" style="fill:var(--muted)">as filmed, smoothed</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Our model pulse, built from the paper’s printed numbers, against a simple triangle with the same peak. Dots: what the Video motion tracker’s maths recovers from a simulated 24 frames per second film after a 0.2 s moving average.</figcaption></figure>
<!-- /fig:speed -->

On average the ground gained speed at 6.4 m/s², about two thirds of the pull of gravity. Its top speed, 3.2 m/s, is about that of a jogger.

**Step 2: can 24 frames a second catch this?** The tracked patches moved about 34.5 pixels relative to each other. So one pixel is worth about **72 mm** of slip. We filmed our pulse with a simulated camera 2,000 times, adding random errors to each position:

| Error per position | Top speed, frame by frame | Top speed, 0.2 s average | Total slip |
|---|---|---|---|
| 0.3 pixel | 3.60 ± 0.32 m/s | **3.13 ± 0.11 m/s** | 2.48 ± 0.04 m |
| 1 pixel | 5.08 ± 0.72 m/s | **3.42 ± 0.24 m/s** | 2.48 ± 0.10 m |
| 2 pixels | 7.75 ± 1.55 m/s | **3.96 ± 0.46 m/s** | 2.48 ± 0.21 m |

The true top speed was 3.2 m/s. Read frame by frame, small errors make the speed look far too high. The paper's 0.2 s average was the right choice, and its error of ± 1.0 m/s covers all three cases. Total slip hardly suffers.

**Step 3: how sure is the curve?** The downward part is small: 0.3 m is about **4 pixels**, and its error of 0.25 m is about 3.5 pixels. Taken alone, that is only 1.2 times its error. The final 0.2 ± 0.25 m could be zero.

<!-- fig:path -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 318" role="img" aria-label="Downward slip against slip along the fault: it grows to 0.3 m over the first 1.2 m, then eases to 0.2 m. Error bars of 0.25 m almost reach zero or pass it." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>The curved path of the far side</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The curved path of the far side</text><line x1="58" x2="546" y1="81.7" y2="81.7" style="stroke:var(--line)"/><text x="52" y="85.7" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="113.4" y2="113.4" style="stroke:var(--line)"/><text x="52" y="117.4" text-anchor="end" style="fill:var(--muted)">0.1</text><line x1="58" x2="546" y1="145.1" y2="145.1" style="stroke:var(--line)"/><text x="52" y="149.1" text-anchor="end" style="fill:var(--muted)">0.2</text><line x1="58" x2="546" y1="176.9" y2="176.9" style="stroke:var(--line)"/><text x="52" y="180.9" text-anchor="end" style="fill:var(--muted)">0.3</text><line x1="58" x2="546" y1="208.6" y2="208.6" style="stroke:var(--line)"/><text x="52" y="212.6" text-anchor="end" style="fill:var(--muted)">0.4</text><line x1="58" x2="546" y1="240.3" y2="240.3" style="stroke:var(--line)"/><text x="52" y="244.3" text-anchor="end" style="fill:var(--muted)">0.5</text><line x1="58" x2="58" y1="272" y2="276" style="stroke:var(--muted)"/><text x="58" y="289" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="151.8" x2="151.8" y1="272" y2="276" style="stroke:var(--muted)"/><text x="151.8" y="289" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="245.7" x2="245.7" y1="272" y2="276" style="stroke:var(--muted)"/><text x="245.7" y="289" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="339.5" x2="339.5" y1="272" y2="276" style="stroke:var(--muted)"/><text x="339.5" y="289" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="433.4" x2="433.4" y1="272" y2="276" style="stroke:var(--muted)"/><text x="433.4" y="289" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="527.2" x2="527.2" y1="272" y2="276" style="stroke:var(--muted)"/><text x="527.2" y="289" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="272" y2="272" style="stroke:var(--muted)"/><text x="302" y="310" text-anchor="middle" style="fill:var(--ink)">Slip along the fault (m)</text><text transform="translate(14 161) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Downward slip (m)</text><path d="M58 81.7L67.4 92.2L76.6 102L86 111.2L95.2 119.5L104.5 127.1L113.9 134L123.1 140.4L132.5 146.1L141.7 150.9L151.1 155.6L160.5 159.4L169.7 162.9L179.1 165.8L188.3 168.3L197.6 170.5L207 172.4L216.2 173.7L225.6 174.6L234.8 175.6L244.2 176.2L253.6 176.5L262.8 176.9L272.2 176.9L281.4 176.9L290.7 175.9L300.1 174.6L309.3 173.4L318.7 172.1L327.9 170.8L337.3 169.6L346.7 168.6L355.9 167.3L365.3 166.1L374.4 164.8L383.8 163.5L393.2 162.3L402.4 161L411.8 159.7L421 158.8L430.4 157.5L439.8 156.2L449 155L458.3 153.7L467.5 152.4L476.9 151.2L486.3 149.9L495.5 148.9L504.9 147.7L514.1 146.4L523.5 145.1" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="283.2" cy="176.9" r="4" style="fill:var(--c-tools);opacity:1"/><circle cx="523.5" cy="145.1" r="4" style="fill:var(--c-tools);opacity:1"/><line x1="283.2" x2="283.2" y1="97.6" y2="256.1" style="stroke:var(--c-tools)"/><line x1="523.5" x2="523.5" y1="65.9" y2="224.4" style="stroke:var(--c-tools)"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">our path</text><circle cx="146.6" cy="36" r="4" style="fill:var(--c-tools)"/><text x="157.6" y="40" style="fill:var(--muted)">paper: most and final</text><text class="fibub-mark" x="546" y="310" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 2. A path that fits the printed values: 35° at its steepest, 0.3 m down at most, 0.2 m at the end. Down is down on the chart, and the vertical scale is stretched. Bars show the paper’s ± 0.25 m.</figcaption></figure>
<!-- /fig:path -->

So no single height proves the curve. The case rests on its shape over many frames, and on the match with computer models and with curved scratches left by other earthquakes. We could not test the frame-by-frame shape, because those data are in a supplement we could not open. The path is also gentle. Over the first metre the average angle is about **17°**; 35° is the steepest moment. Over the whole slip it is under 5°.

**Step 4: how long was the moving patch?** The rupture ran more than 400 km in about 90 s, or roughly 4.4 km/s on average. At that speed, 1.3 s of slip means a moving strip about **6 km long**. This is rough, because the speed varied along the fault. But it shows the point: each place slid for about 1.4 % of the earthquake. The fault moved like a ripple in a carpet, not all at once.

## How we made the graphs

The script `scripts/blog-figures/myanmar-earthquake-fault-slip-filmed-cctv-curved-path-speed-checked.mjs` uses `toWorld`, `gradient` and `analyse` from `src/lib/sci/phmotion.ts`, which power the Video motion tracker. The moving average and the random pixel errors are written in the script. In our pulse the speed rises with the cube root of time, which is our choice: it is a simple curve that puts 1.2 m before the peak. The pixel shifts, times and slips come from the paper.

## How we test the maths

`tests/sci-tools/video-motion-tracker.mjs` checks the tool against NumPy, a standard maths library. Speeds from uneven frames must match `numpy.gradient`. A falling ball must give exactly **−9.81 m/s²**. Two clicks 200 pixels apart on a 0.5 m object must give 2.5 mm per pixel. This article adds a check: the 15 points below must give **2.45 m** of slip and a top speed of **3.17 m/s**.

## Check it yourself

1. Open [[video-motion-tracker]]. You do not need a video: clear the box of points and paste these (time, x, y).

```
0, 100, 100
0.125, 100, 100
0.25, 100, 100
0.375, 103, 102
0.5, 107, 103
0.625, 111, 104
0.75, 117, 104
0.875, 122, 104
1, 126, 103
1.125, 129, 103
1.25, 132, 103
1.375, 134, 103
1.5, 134, 103
1.625, 134, 103
1.75, 134, 103
```

2. Set *Scale point 1* to **0, 0** and *Scale point 2* to **1000, 0**. Set the *Real distance between them* to **72** m. The page should say 72 mm per pixel.
3. *Distance moved* reads about **2.45 m across** and **−0.216 m up**. The minus sign means down.
4. *Top speed between points* reads **3.17 m/s**. The velocity graph shows the quick start and slower end.
5. Change one x value in the middle by 3 pixels. Watch how much the speed jumps and how little the total slip changes.

## What researchers can use it for

- **Plan a camera near a fault or landslide**: work out the slip per pixel and the frame rate you need before you install it.
- **Check a published pulse**: see whether its slip, duration and top speed can all be true.
- **Choose a smoothing window**, by testing it on a made-up movement with a known answer.
- **Teach** that distance is the area under a speed graph, with a real event.

## The fine print

- Our pulse is one of many shapes that fit. It shows that the numbers agree, not what the fault did at every moment.
- Our errors are random from frame to frame. A wrong scale or a tilted view would shift all frames together, and averaging cannot fix that. This is probably why the paper's slip error is larger than ours.
- The 72 mm per pixel is an average along the direction of slip. Up and down may have a slightly different scale.
- This is one spot on a fault more than 400 km long. Elsewhere the ground moved over 6 m.
