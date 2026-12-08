---
name: Instrument logbook
num: 3728
shelf: science
code: T1598
section: lab-management
title: "Instrument logbook: usage log, maintenance and calibration schedule for shared lab equipment"
seoTitle: "Lab instrument logbook with maintenance schedule"
seoDescription: "A free shared-instrument logbook: log use, set maintenance and calibration intervals, see what is overdue, total hours per user and month, export CSV or PDF."
summary: "Keep a logbook for shared lab instruments: who used what and for how long, when maintenance and calibration are due, and what is overdue. Totals per user and month with a chart, CSV and PDF exports, and a JSON backup that a lab can keep on a shared drive. It runs in your browser."
status: live
ads: false
order: 3715
icon: sliders
works: offline
updated: 2026-12-08
related: [equipment-booking, calibration-drift, lab-notebook]
sources:
  - "Due dates are last done + interval in whole calendar days (no time zones), with a typed-in certificate date taking priority for calibration. Written by fibub and checked in the tests; the example instruments and users are made up."
  - "Your logbook is saved only in this browser (IndexedDB), and only if you tick the box. It is never uploaded."
flow:
  - { icon: pencil, label: "Add" }
  - { icon: calendar, label: "Schedule" }
  - { icon: clock, label: "Log use" }
  - { icon: download, label: "Export" }
---

## What it does

A shared microscope, centrifuge or balance needs three records: who used it, when it was last serviced, and when it was last calibrated. This page keeps all three. Each instrument has a maintenance interval and a calibration interval in days; each log entry says who used it, when, for how many hours, how many samples, and whether anything went wrong. The instrument list always shows what is overdue, what is due soon, the calibration certificate number, and the last reported issue.

You get usage totals per user and per month (with a chart of the last 12 months), which is what you need for facility charging, grant reports and "who left the rotor dirty". Logging a maintenance or calibration entry moves that schedule forward on its own. It does not book time slots: use [[equipment-booking]] for that, and [[calibration-drift]] to see how an instrument's readings have moved between calibrations. Keep method details in the [[lab-notebook]].

## How to use it

1. **Add an instrument** with its name, location, model, the maintenance interval and the date of the last maintenance, and the calibration interval, last calibration date and certificate number. If the certificate says "valid until", type that date and it is used instead of the interval.
2. **Log entries.** Choose the instrument, what happened (used, maintenance done, calibrated), the date, your name and, for use, hours and samples. Add a note, or an issue if something went wrong. A calibration entry can carry the new certificate number and its valid-until date.
3. **Read the list.** Red means overdue, amber means due within the "due soon" days you set (30 by default). A schedule due today is not yet overdue.
4. **Summarise and export.** Pick one instrument or all, and a starting month. Download the log as CSV, or the instrument status and usage tables as PDF, Word or image.

## What each option does

- **Keep this logbook in this browser**: off until you tick it. Ticked, the logbook is stored in this browser on this device only. Untick or *Clear everything* removes it.
- **Download backup / Merge a backup / Replace with a backup**: the backup is one JSON file. To share a logbook, keep that file on a shared drive: after your entries, download it there; others press *Merge a backup*, which adds new entries and instruments and never doubles ones already present. *Replace* swaps the whole logbook.
- **Delete instrument**: removes the instrument and its log entries after a second press.

## Worked example

Press *Load the example*: three made-up instruments, 6 uses. The ultracentrifuge has a 180-day maintenance interval and was last serviced 200 days ago, so it was due 20 days ago: **20 days overdue**. The spectrometer has a 90-day interval, last done 80 days ago: due in 10 days, so it is amber. Log "Maintenance done" for the ultracentrifuge today and its next due date becomes today + 180 days. The example uses add up to 2.5 + 4 + 3 + 1.5 + 6 + 0.5 = 17.5 hours and 59 samples across 3 users; Ana has 3 uses, 6 hours and 34 samples.

## FAQs

**Can the whole lab use it at once?** Not live, since nothing is uploaded. Use the shared backup file as described above; if two people edit at the same time, merge both files and you keep both sets of entries.

**Why is my name typed rather than picked?** There are no accounts: the page never knows who you are. Type the same name each time so the per-user totals add up.

**Is it a validated record for GLP or ISO 17025?** No. It is a convenient log; accredited labs need their own controlled records, so use this to keep track and export what you need.

**What if a date is wrong?** Delete the entry in the log table and add it again; maintenance dates on the instrument can be edited with *Edit*.
