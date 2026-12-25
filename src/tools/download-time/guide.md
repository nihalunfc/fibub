---
name: Download time
num: 3553
shelf: everyday
code: T1453
section: connection
title: "Download time: how long a file takes to download or upload"
summary: "Type a file size and your connection speed to see how long a download or upload takes, with overhead included. Add several files, or work backwards to the speed you need."
seoTitle: "Download time calculator: file size and speed"
status: live
ads: false
order: 3553
icon: clock
works: offline
updated: 2026-12-07
related: [internet-speed-test, number-base-converter, unit-converter, video-file-size, data-usage-calculator]
sources:
  - "SI prefixes (kilo, mega, giga as powers of 1000) from the BIPM SI Brochure, and binary prefixes (kibi, mebi, gibi as powers of 1024) from IEC 80000-13, checked 2026-12-07."
  - "The 10% overhead default is a rule of thumb for headers and retries, not a measured value. Real speeds vary, so check your own speed on the day."
flow:
  - { icon: file, label: "File size" }
  - { icon: wave, label: "Speed" }
  - { icon: clock, label: "Time" }
---

## What it does

This tool works out how long a file takes to download or upload. Enter the size of the file and the speed of your connection, and it shows the time in plain words, such as 1 minute 29 seconds. It also takes off a share of your speed for overhead, because no connection delivers its full advertised rate once headers, retries and busy servers get in the way.

You can add several files and it adds them up. A table shows the same files on common connections, from mobile 4G to a 10 Gigabit line. The reverse box tells you what speed you need to finish in a given time, which helps when you are planning a big upload before a deadline. To measure the speed you really get, use [[internet-speed-test]]; to swap sizes between units, try [[unit-converter]].

## How to use it

1. Type your speed and pick its unit (Mbps for most home plans, MB/s for what a download window shows).
2. Type the file size and pick its unit. Use Add another file to sum several.
3. Leave overhead at 10%, or change it. Read the time at the top.
4. To work backwards, type the time you can wait in the "How fast do I need to be?" box.

## What each setting does

- **Speed unit**: Mbps means megabits per second. MB/s means megabytes per second and is 8 times bigger for the same number.
- **Overhead %**: the share of your speed lost on the way. 0 gives the best case, 10 is a fair guess, 25 or more suits a weak wireless link.
- **File unit**: KB, MB, GB, TB count in thousands. KiB, MiB, GiB, TiB count in 1024s, as many operating systems do.
- **Finish within**: the time you want, used only for the speed-needed answer.

## Worked example

A 1 GB file on a 100 Mbps connection. One gigabyte is 8,000,000,000 bits. With no overhead that takes 80 seconds. With 10% overhead you effectively get 90 Mbps, so it takes 88.9 seconds, shown as 1 minute 29 seconds. Add a second file of 100 MB and the total of 1.1 GB takes about 98 seconds.

## FAQs

**Why is my download slower than the speed I pay for?** The plan speed is a maximum. Wi-Fi, distance, the server and other people on your network all take a share, so use the overhead box to be realistic.

**What is the difference between Mbps and MB/s?** Mbps is megabits and MB/s is megabytes. There are 8 bits in a byte, so 100 Mbps is at most 12.5 MB/s.

**What is the difference between MB and MiB?** A megabyte is 1,000,000 bytes. A mebibyte is 1,048,576 bytes. The gap grows with size: a GiB is about 7% bigger than a GB.

**Is upload time worked out the same way?** Yes. Use your upload speed, which is often much lower than your download speed.
