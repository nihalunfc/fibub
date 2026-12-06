---
title: "How binary, hex and two's complement work, and why 1 TB shows as 931 GB"
seoTitle: "How binary, hex and two's complement work, explained"
summary: "Place value in any base, why programmers use hex, how two's complement stores negative numbers, and why decimal and binary size prefixes drift apart."
tools: [number-base-converter, text-encoder, base64-converter, hash-checker]
updated: 2026-12-06
sources:
  - "Base conversion and two's complement are standard arithmetic, done here with exact big-integer maths so no digit is ever rounded. Data sizes: 1 KB = 1,000 bytes and 1 KiB = 1,024 bytes (IEC 80000-13 prefixes, checked 2026-12-05). Download time is size in bits divided by speed in bits per second, an ideal figure."
---

Binary, octal, decimal and hex are all place value with a different number of digits. Once that clicks, two's complement and KB versus KiB make sense too. This article explains the ideas behind the number base converter, for computing students, people learning to code and anyone puzzled by a new drive that looks smaller than the box said. To see the bytes behind letters and emoji, open the [[text-encoder]]; to pack binary data into plain text, use the [[base64-converter]]; and to fingerprint a whole file, try the [[hash-checker]].

## What it is

**Place value.** In base 10, the number 352 means 3 × 10² + 5 × 10¹ + 2 × 10⁰. In any base *b* the rule is the same: each digit is multiplied by *b* raised to its position, counting from 0 at the right. Base *b* needs *b* different digits, so base 2 uses 0 and 1, base 16 uses 0 to 9 then A to F, and base 36 runs all the way to Z.

To go **from** decimal to another base, divide by the base again and again and read the remainders from last to first. To go **to** decimal, multiply each digit by its place value and add.

**Why hex?** 16 is 2⁴, so one hex digit stands for exactly four bits. A byte (8 bits) is always two hex digits, which is why colours (`#C8102E`), memory addresses and error codes are written in hex. Octal (three bits a digit) survives in Unix file permissions such as 755.

**Two's complement** is how nearly every computer stores negative whole numbers. With *n* bits there are 2ⁿ patterns. Patterns whose top bit is 0 mean 0 up to 2ⁿ⁻¹ − 1. Patterns whose top bit is 1 mean the pattern's value minus 2ⁿ. So in 8 bits the range is −128 to 127. To write −*x*, flip every bit of *x* and add 1. Ordinary addition just works: −1 (11111111) plus 1 rolls over to 00000000.

**Size prefixes.** Shops and drive makers use decimal prefixes: 1 KB = 1,000 bytes, 1 GB = 10⁹ bytes. Many operating systems count in binary steps of 1,024 and call them KiB, MiB, GiB. Each step up the ladder adds another factor of 1,024 ÷ 1,000, so the gap grows: 2.3% at kilo, 4.6% at mega, 6.9% at giga and 9.1% at tera.

## How to use it

1. Type a whole number in **Type a number**. Spaces, underscores and a leading `0x`, `0b` or `0o` are fine.
2. Pick the base it is written in under **It is written in**, or choose **Another base...** for 2 to 36.
3. Read the **In every base** table. Binary is grouped in fours so you can match it to hex digits.
4. Set **Also show base** if you need, say, base 3 or base 36.
5. Look at the **Two's complement** table for 8, 16, 32 and 64 bits.
6. Use **Data size converter** and **Download time** for file and speed sums.

## A worked example

Take 200 in decimal.

- Binary: 200 = 128 + 64 + 8, so the bits are **1100 1000**.
- Hex: split the bits into fours, 1100 = C and 1000 = 8, giving **C8**.
- Octal: 200 = 3 × 64 + 1 × 8 + 0, so **310**. Base 36: 200 = 5 × 36 + 20, and digit 20 is K, so **5K**.

Now store it in 8 bits. The pattern 11001000 fits as an unsigned number (0 to 255) but not as a signed one (−128 to 127). Read as signed, the same bits mean 200 − 256 = **−56**. So if a program reads a byte of 200 as a signed value, it sees −56. In 16 bits there is room, and 200 is 0000 0000 1100 1000 either way. Type −56 instead and the 16-bit pattern is 1111 1111 1100 1000 (FFC8), which as unsigned reads 65,480.

Sizes: a drive sold as 2 TB holds 2 × 10¹² bytes. Divide by 1,024³ and it is **1,862.65 GiB**, or 1.819 TiB, which is what many computers display as "1.81 TB". Download time: a 4.7 GB file over a 50 Mbps line is 4.7 × 8,000 = 37,600 megabits ÷ 50 = 752 seconds, **12 minutes 32 seconds**, at best.

## Checked with the tools

Every number above came from the converter's own code (`src/lib/dev/bases.ts`) run in Node: `parseBase()` read 200, `0b1100_1000`, `c8` and `-0x38`; `toBase()` and `group()` gave 1100 1000, 310, C8 and 5K; `twos()` gave the 8-bit pattern 11001000 read as −56 and the 16-bit FFC8 read as 65,480 unsigned; and the `SIZE_UNITS` table with `fmtDuration()` gave 1,862.65 GiB and 12 minutes 32 seconds. The chart uses the same `SIZE_UNITS` table.

<!-- fig:gap -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 250" role="img" aria-label="1 KB is 2.34% less than 1 KiB, 1 MB 4.63%, 1 GB 6.87% and 1 TB 9.05% less than its binary partner." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How much smaller a decimal size looks in binary units</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How much smaller a decimal size looks in binary units</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--line)"/><text x="52" y="208" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="169.6" y2="169.6" style="stroke:var(--line)"/><text x="52" y="173.6" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="135.2" y2="135.2" style="stroke:var(--line)"/><text x="52" y="139.2" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="100.8" y2="100.8" style="stroke:var(--line)"/><text x="52" y="104.8" text-anchor="end" style="fill:var(--muted)">6</text><line x1="58" x2="546" y1="66.4" y2="66.4" style="stroke:var(--line)"/><text x="52" y="70.4" text-anchor="end" style="fill:var(--muted)">8</text><line x1="58" x2="546" y1="32" y2="32" style="stroke:var(--line)"/><text x="52" y="36" text-anchor="end" style="fill:var(--muted)">10</text><line x1="109.4" x2="109.4" y1="204" y2="208" style="stroke:var(--muted)"/><text x="109.4" y="221" text-anchor="middle" style="fill:var(--muted)">KB vs KiB</text><line x1="237.8" x2="237.8" y1="204" y2="208" style="stroke:var(--muted)"/><text x="237.8" y="221" text-anchor="middle" style="fill:var(--muted)">MB vs MiB</text><line x1="366.2" x2="366.2" y1="204" y2="208" style="stroke:var(--muted)"/><text x="366.2" y="221" text-anchor="middle" style="fill:var(--muted)">GB vs GiB</text><line x1="494.6" x2="494.6" y1="204" y2="208" style="stroke:var(--muted)"/><text x="494.6" y="221" text-anchor="middle" style="fill:var(--muted)">TB vs TiB</text><line x1="58" x2="546" y1="204" y2="204" style="stroke:var(--muted)"/><text x="302" y="242" text-anchor="middle" style="fill:var(--ink)">Prefix</text><text transform="translate(14 118) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Shortfall (%)</text><path d="M109.4 163.8L237.8 124.4L366.2 85.8L494.6 48.3" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><circle cx="109.4" cy="163.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="237.8" cy="124.4" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="366.2" cy="85.8" r="4" style="fill:var(--c-blog);opacity:1"/><circle cx="494.6" cy="48.3" r="4" style="fill:var(--c-blog);opacity:1"/><text class="fibub-mark" x="546" y="242" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The shortfall when a decimal unit (1,000 steps) is shown in binary units (1,024 steps), from the converter's own size table. It grows by about 2.3 points with each prefix.</figcaption></figure>
<!-- /fig:gap -->

## Where it is used

- **Programming and debugging.** Bit flags, colour codes, network packets and memory dumps are all read in hex or binary.
- **Electronics.** An 8-bit sensor reading of 200 may really mean −56 if the sensor is signed.
- **Buying storage and broadband.** Knowing that speeds are in bits and drives in decimal bytes stops nasty surprises.

## Common mistakes

- **Mixing bits and bytes.** 100 Mbps is 12.5 MB/s at most. Divide line speed by 8 before comparing with a download bar.
- **Reading a signed byte as unsigned (or the reverse).** Always know whether the data is signed and how many bits wide it is.
- **Expecting digits above 9 in the wrong base.** "12" is not a binary number; the converter says which digit is not allowed.

## Questions people ask

**Why not just use a minus sign in binary?** That scheme (sign and magnitude) exists, but it has two zeros, +0 and −0, and needs special circuits to add. Two's complement has one zero and uses the same adder for positive and negative numbers.

**What happens when a number overflows?** In two's complement, 127 + 1 in 8 bits wraps to −128. Many bugs come from this, which is why the table says "Does not fit" when a value is out of range.
