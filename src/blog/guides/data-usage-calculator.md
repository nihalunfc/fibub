---
title: "How much internet data do you really use in a month?"
summary: "What uses internet data, how many GB an hour video, music and calls take, and how to turn your daily habits into a monthly figure that matches a plan."
tools: [data-usage-calculator, internet-speed-test, download-time, video-file-size]
updated: 2026-12-08
sources:
  - "GB per hour are rounded planning figures. Video: Netflix Help Center data-use figures (about 0.7 GB an hour standard, up to 3 GB HD, up to 7 GB 4K); recalled, not re-opened on 2026-12-08, so check the official source for your service."
  - "Music, calls, social media, browsing and gaming are fibub's own rounded estimates from typical bit rates (GB per hour = Mbit/s x 0.45). 1 GB = 1,000 MB."
---

Plans are sold in gigabytes, but nobody thinks about their day in gigabytes. We think in episodes, playlists and calls. This guide explains how those habits turn into data, why video dominates the bill, and how to size a mobile or home plan without guessing. Before you pick a plan, find out what your line can really deliver with the [[internet-speed-test]]; and for one big download rather than a month of habits, [[download-time]] and [[video-file-size]] answer the question directly.

## What it is

Data is the number of bits that travel to your device. Everything online is a stream of bits, and the rate decides the total. A simple rule links the two: **one megabit per second, kept up for one hour, is 0.45 GB** (1,000,000 bits × 3,600 seconds ÷ 8 bits per byte ÷ 1,000,000,000). So a video at 5 Mbit/s uses 2.25 GB an hour, and music at 0.16 Mbit/s uses about 0.07 GB.

Speed and data are different things. Speed is how fast bits can arrive; data is how many arrive. A fast line does not use more data by itself, but it lets apps pick higher quality, and quality is what makes the total grow.

Rounded planning figures for one hour:

- Video in standard quality: about 0.7 GB
- Video in HD: up to about 3 GB
- Video in 4K: up to about 7 GB
- Video calls: about 0.5 GB
- Social media and short videos: about 0.3 GB
- Web browsing and email: about 0.1 GB
- Music: about 0.07 GB
- Voice calls over the internet: about 0.03 GB

The monthly figure is hours a day × GB an hour × days × people.

## How to use it

1. Open the data usage calculator and type your hours a day for each activity. Half an hour is 0.5.
2. Check the GB an hour. If your phone's data screen shows what an app used, you can replace the default.
3. Set the days in the month and the number of people on the connection.
4. Type your plan size to see the bar turn amber above 80% of it, and red above 100%.
5. Use the table to see which activity takes the biggest share and decide what to change first.
6. Download the CSV if you want to compare two situations side by side.

## A worked example

Two people share a home line. Each watches 1 hour of HD video a day, listens to 1 hour of music, spends 1 hour on social media and takes a 30 minute video call. Per person per day that is 3 + 0.07 + 0.3 + 0.25 = 3.62 GB. For two people over 30 days the total is **217.2 GB**. Video is 180 GB of that, which is 83%. If they watch in standard quality (0.7 GB an hour) instead of HD, the total falls to **79.2 GB**. A 100 GB plan would then fit with room to spare, while HD would need a 250 GB plan.

## Checked with the tools

The chart below comes from `monthly()` in `src/lib/everyday/data-usage-calculator.ts`, the same code the tool uses. It varies only the hours of video a day for one person, in standard, HD and 4K, over 30 days. Doubling the quality step changes the total far more than an extra hour does: two hours a day is 42 GB in standard quality, 180 GB in HD and 420 GB in 4K.

<!-- fig:video -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 308" role="img" aria-label="One person watching 2 hours a day uses 42 GB a month in standard quality, 180 in HD and 420 in 4K." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Video data per month by quality</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Video data per month by quality</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--line)"/><text x="52" y="266" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.9" y2="184.9" style="stroke:var(--line)"/><text x="52" y="188.9" text-anchor="end" style="fill:var(--muted)">200</text><line x1="58" x2="546" y1="107.8" y2="107.8" style="stroke:var(--line)"/><text x="52" y="111.8" text-anchor="end" style="fill:var(--muted)">400</text><line x1="58" x2="58" y1="262" y2="266" style="stroke:var(--muted)"/><text x="58" y="279" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="155.6" x2="155.6" y1="262" y2="266" style="stroke:var(--muted)"/><text x="155.6" y="279" text-anchor="middle" style="fill:var(--muted)">0.5</text><line x1="253.2" x2="253.2" y1="262" y2="266" style="stroke:var(--muted)"/><text x="253.2" y="279" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="350.8" x2="350.8" y1="262" y2="266" style="stroke:var(--muted)"/><text x="350.8" y="279" text-anchor="middle" style="fill:var(--muted)">1.5</text><line x1="448.4" x2="448.4" y1="262" y2="266" style="stroke:var(--muted)"/><text x="448.4" y="279" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="546" x2="546" y1="262" y2="266" style="stroke:var(--muted)"/><text x="546" y="279" text-anchor="middle" style="fill:var(--muted)">2.5</text><line x1="58" x2="546" y1="262" y2="262" style="stroke:var(--muted)"/><text x="302" y="300" text-anchor="middle" style="fill:var(--ink)">Hours of video a day</text><text transform="translate(14 156) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">GB a month (one person)</text><line x1="58" x2="546" y1="223.5" y2="223.5" style="stroke:var(--muted);stroke-dasharray:4 4"/><text x="542" y="218.5" text-anchor="end" style="fill:var(--muted)">100 GB plan</text><path d="M58 262L155.6 258L253.2 253.9L350.8 249.9L448.4 245.8L546 241.8" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L155.6 244.7L253.2 227.3L350.8 210L448.4 192.6L546 175.3" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 262L155.6 221.5L253.2 181.1L350.8 140.6L448.4 100.1L546 59.6" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Standard (SD)</text><line x1="177.6" x2="189.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="193.6" y="40" style="fill:var(--muted)">HD</text><line x1="218" x2="230" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="234" y="40" style="fill:var(--muted)">4K</text><text class="fibub-mark" x="546" y="300" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>From monthly() in the data usage calculator with its default rates (0.7, 3 and 7 GB an hour) over 30 days. Doubling the quality step multiplies the data, so 2 hours a day of HD is 180 GB, already more than a 100 GB plan.</figcaption></figure>
<!-- /fig:video -->

## Where it is used

- **Choosing a mobile plan.** Work out your mobile-only habits, since Wi-Fi at home does not count against it.
- **Home broadband caps.** Some home plans are capped, and a family of four watching 2 hours of HD each a day uses about 720 GB.
- **Travel and roaming.** A few hours of maps, messages and photos is a small total, and video is the thing to turn off.
- **Remote work.** Daily video meetings add up to about 7.5 GB a month for one person on half an hour a day.
- **Shared houses and offices.** People multiply the total, which helps split a plan fairly.

## Common mistakes

- **Counting speed as data.** A 500 Mbit/s line does not use 500 times more data. Only what you watch or download counts.
- **Forgetting updates.** Phone and game updates can be 20 to 100 GB in a month and are not in the habit figures. Add a line for them if you play games.
- **Using HD figures for everything.** If you mostly watch on a phone, the app often picks a lower quality. Set quality to standard to save data.
- **Ignoring the people.** One line, four users: multiply.
- **Treating the suggestion as a promise.** Plan sizes and rules differ by provider; check yours.

## Questions people ask

**Does a video call use less than a film?** Usually yes. A film in HD can use 3 GB an hour, while a video call is about 0.5 GB an hour, though a big group call in HD can use more.

**Is 1 GB the same as 1,024 MB?** Plans usually count 1 GB as 1,000 MB, and some phones count 1,024. The difference is small, about 2.4%, but it explains small mismatches.

**Why does my phone show a different number?** Phones count data per app and per network, and may reset the counter on a different day to the bill. Compare over a whole bill period.
