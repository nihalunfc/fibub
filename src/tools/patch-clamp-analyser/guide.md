---
name: Patch clamp analyser
num: 4190
shelf: science
code: T1890
section: neuroscience
title: "Patch clamp analyser: I-V curve, Boltzmann fit, decay time constants and spike measures from sweeps online (free)"
summary: "Open an Axon ABF, ATF or HEKA ASCII recording, or paste sweeps as text, and get leak-subtracted I-V curves, reversal potential, G/Gmax and Boltzmann fits for activation or inactivation, decay time constants, spike threshold, half-width, F-I curve, input resistance and sag."
seoTitle: "Patch clamp analyser online: free I-V, Boltzmann, spikes"
seoDescription: "Free patch-clamp analysis in your browser: leak-subtracted I-V, reversal potential, Boltzmann V1/2, decay tau, spike threshold, F-I curve, Rin. Private."
status: live
ads: false
order: 4190
icon: sliders
works: offline
updated: 2026-12-08
related: [action-potential, spike-train-analyser, hodgkin-huxley-simulator]
sources:
  - "Boltzmann activation and inactivation curves after Hodgkin and Huxley (1952), Journal of Physiology 117:500; threshold by the rate of rise of voltage (dV/dt) as used for cortical neurons by Naundorf, Wolf and Volgushev (2006), Nature 440:1060 and reviewed by Bean (2007), Nature Reviews Neuroscience 8:451; series-resistance voltage error Verror = I x Rs from Sakmann and Neher (eds), Single-Channel Recording, 2nd ed. (1995); mono- and bi-exponential fits by Levenberg-Marquardt least squares with an extra-sum-of-squares F test. ABF 1 and ABF 2 files are read from the header layouts in Axon's ABF file format guide and checked sample by sample against the pyabf reader on generated files. Fits are checked against numpy and scipy (curve_fit, linregress, polyfit) on made-up example recordings. Drawings are fibub's own."
flow:
  - { icon: table, label: "Open / paste" }
  - { icon: sliders, label: "Set windows" }
  - { icon: check, label: "Read results" }
---

## What it does

When you record from a cell in voltage clamp, each sweep steps the voltage and the amplifier records the current. When you record in current clamp, each sweep injects a current and the amplifier records the voltage. The questions after that are always the same: how big is the peak, where does the curve cross zero, at what voltage is half of the channels open, how fast does the current decay, and how does the cell fire?

This tool answers them from the recording itself: open an Axon ABF file (pCLAMP 9, 10 or 11), an Axon text (ATF) file or a HEKA ASCII export, or paste a plain-text table of your sweeps (a time column and one column per sweep, from Clampfit's text export, Stimfit, WinWCP, a spreadsheet or your own script). Nothing is uploaded, the page keeps working offline, and every number comes with the window it was measured in, so you can check it against the trace. If you also look at the cell's firing pattern, [[spike-train-analyser]] works on spike times, [[action-potential]] explains the shape of one spike and [[hodgkin-huxley-simulator]] lets you make a model cell to compare with.

![Normalised conductance of the example sodium-like current with its Boltzmann curve](/guides/patch-clamp-analyser/activation-curve.png)

## How to use it

1. Pick an example, or paste your sweeps, or press **Open a recording file** and choose an .abf, .atf or .asc file (or drop it on the box). The tool says how many sweeps and points it found and the sampling interval. If the time column is in seconds it converts to milliseconds; if it guesses wrong, use "Time column is in".
2. Choose what you recorded: voltage-clamp activation, voltage-clamp inactivation, or current clamp.
3. Enter the first command (voltage or current) and the step between sweeps, or type a full list when the steps are not even.
4. Check the time windows against the grey plot of all sweeps (dashed lines mark the start and end of the step). Move them until the baseline sits before the step and the steady-state window sits at the end.
5. Read the result sentence, the table and the two plots. Use "Look at one sweep" to see the fit on a single sweep, or the spikes found on it.
6. Copy the result, download the sweep table as CSV, or save the plots as PNG, SVG, PDF or Word.

## Opening a recording file

**Open a recording file** reads the file inside this page. Nothing is uploaded, and it works offline.

- **ABF 2 (pCLAMP 10 and 11) and ABF 1 (pCLAMP 9 and older):** the tool reads the header, the number of channels, the sweeps (episodes) and the sample interval, and turns the stored integers into amperes or volts with the scale factors in the header (ADC range and resolution, instrument scale factor, signal and programmable gain, the telegraph gain when it is switched on, and the offsets). It shows the channel names and units written by the amplifier. Gap-free (continuous) recordings and sweep-based (episodic) ones both open; a gap-free recording is one long sweep, and you can analyse a part of it with "from" and "to".
- **Channel and sweeps:** pick the channel to analyse and the sweeps to use, such as "1-8" or "1,3,5-9". The units are converted for the analysis: nA, uA and A become pA, and V becomes mV. If the file says so, the tool switches to voltage clamp for a current channel and to current clamp for a voltage channel; you can change it.
- **The protocol:** where the file stores Clampex's waveform (epoch) table, the tool lists the epochs (type, level, duration, how much the level changes each sweep) under "The file's protocol, channels and notes". With "Fill the commands and time windows from the file's protocol" ticked, the step that changes from sweep to sweep becomes the command list and the step window, and the baseline, skip, peak and steady-state windows are set from it. Change any box afterwards. The first epoch starts one sixty-fourth of the way into the sweep, as in Clampex.
- **Axon text (ATF):** a time column and one column per sweep, with units in the column names, for example "Time (s)" and "Trace #1 (pA)". If the header lists several signals, the columns are shared out between channels in turn.
- **HEKA ASCII:** a delimited table whose columns are named with units in square brackets, such as "Time[s]" and "Imon-1[A]". Currents in amperes and voltages in volts are converted to pA and mV. Columns with the same name are read as the sweeps of one channel. This reader follows the column naming of PatchMaster exports as documented, but it was tested only on files made for the checks, not on files from every PatchMaster version, so look at the plot of all sweeps before you trust the numbers.

Anything the tool cannot read it names instead of guessing: compressed ABF files, sweeps of different lengths, samples that are not 16-bit integers or 32-bit floats, files cut off in the header, and other binary formats.

## What each setting does

- **Skip after step start:** the capacitive transient at the start of a step is thousands of times larger than the channel current. The peak is only looked for after this skip.
- **Smooth the peak over:** the peak is the highest point of a short running mean, so one noisy sample does not count as the peak.
- **Subtract a linear leak:** fits a straight line to the steady-state current of the most negative sweeps (where no voltage-gated channel should open) and removes it from every sweep.
- **Reversal potential:** found from the I-V curve, or typed in if you know the Nernst potential. Conductance points within 10 mV of it are left out, because dividing by a tiny voltage is unreliable.
- **Series resistance and compensation:** gives the voltage error the access resistance causes at each step (current times Rs, reduced by the compensation you used).
- **Time constants:** one exponential, two, or a choice by an F test; the second is used only when it clearly lowers the error.
- **Threshold slope (current clamp):** a spike starts where the voltage rises faster than this many mV per ms; 20 mV/ms is a common choice for cortical neurons.

## The method

The baseline is the mean before the step. The peak is the largest deviation from the baseline and the leak line inside the peak window. G is I divided by (V minus the reversal potential), scaled by its largest value, and fitted with G/Gmax = 1 / (1 + exp((V1/2 minus V) / k)) by Levenberg-Marquardt least squares. For inactivation the same curve is used with the sign reversed. Decays are fitted as C + A exp(minus t over tau). In current clamp, spikes come from the central-difference slope, the half-width from the crossings of half the spike height, and the input resistance from the slope of steady voltage change against current over the sweeps without spikes.

## Worked example

The first example is a made-up sodium-like current (no real cell): holding at -90 mV, 15 steps from -80 to +60 mV, 20 kHz, with a 1 nS leak. With the leak fitted on the two most negative sweeps (0.94 nS) and removed:

- The largest peak is -705 pA at -10 mV.
- The reversal potential is 53.4 mV.
- G/Gmax gives V1/2 = -21.0 mV (standard error 0.16) and k = 4.31 mV, R squared 0.9996.
- At 0 mV the decay has tau = 0.59 ms.

The inactivation example (30 ms prepulses from -120 to -20 mV, test step to -10 mV) gives V1/2 = -60.1 mV and k = 6.87 mV. The current-clamp example (a Hodgkin-Huxley-type model, steps from -40 to +120 pA) gives an input resistance of 64.6 MOhm (standard error 4.3), a rheobase of 40 pA, an F-I slope of 0.85 Hz per pA, a sag ratio of 1.53, and for the first spike of the 120 pA sweep a threshold of -50.2 mV, a height of 90 mV, a half-width of 1.26 ms and an afterhyperpolarisation of 25.6 mV. Every one of these was also computed in numpy and scipy and agrees. The checks also saved the sodium and current-clamp examples as ABF files and opened them again: the file gives the same step times and commands from its protocol and the same results (V1/2 -21.0 mV, rheobase 40 pA), apart from the 0.03 pA rounding of 16-bit samples.

## Limits

- It reads Axon ABF 1 and ABF 2, ATF and HEKA ASCII files, and pasted text. It does not read HEKA .dat, WinWCP .wcp, Igor .pxp, NWB or .h5 files: export those as text first. Compressed ABF files and event-driven files whose sweeps have different lengths are refused with a message.
- Epochs other than steps and ramps (pulse, triangle, cosine and biphasic trains) are listed but not used to set the windows. A stimulus read from a DAC file is not in the recording, so no commands can be filled in. The ABF 1 holding level before the first epoch is not read. The telegraph and instrument names in the header are shown only as far as the channel name and units.
- The channel names and units of an ABF 2 file come from its strings table; if that table cannot be found the channels are called Channel 1, 2 ... with unit "?", and the page says so. The link between an input channel and the output that drove it is not stored simply, so the tool uses the first output with a step and tells you which one ("DAC 0").
- It does not do channel-event detection (single-channel idealisation), P/N leak subtraction from separate sweeps, filtering or artefact removal, or batch analysis of many files. Those are what Clampfit, Stimfit or Python libraries add.
- Leak is a straight line. Cells with a non-linear leak need a different correction.
- Peak-based conductance assumes an ohmic (straight) open channel; check the plot.
- Time constants need a clean decay. Sweeps with a small current are skipped and the table says so.

## Privacy

Your recording or file is read and analysed in this browser tab only. It is not uploaded, saved or counted, and nothing is stored on the device.

## FAQs

**Why is my reversal potential missing?** The I-V curve must cross zero from inward to outward. Widen the voltage range, or type the Nernst potential in.

**Why does the peak look too small?** The skip may be too long, or the peak window may miss it. Look at the grey plot and the one-sweep view.

**Which threshold slope should I use?** Start at 20 mV/ms and check the triangles on a sweep. Slow neurons may need 5 to 10.

**Is it a replacement for Clampfit or Stimfit?** For the everyday measurements above, yes. Event detection and some file formats (HEKA .dat, WinWCP) are not covered.

**The file opened but the windows look wrong.** The windows come from the file's epoch table, which describes what the amplifier was told to do; a protocol with several steps per sweep or a stimulus from a file can need different windows. Look at the grey plot of all sweeps and move them.

**Why are my numbers slightly different from the pasted text export of the same file?** Clampfit's text export rounds the values; the numbers here come straight from the stored integers and the scale factors, so they are the more exact ones.
