# fibub.com

**Free In-Browser Utility Bubble: more than 2,300 free tools that run entirely in your browser.** Nothing you choose or type is uploaded. No sign-up, no ads, no cookies, and almost every tool keeps working with Wi-Fi off once the page has loaded.

**[Open fibub.com](https://fibub.com)** · [All tools](https://fibub.com/tools/) · [Learn](https://fibub.com/learn/) · [Discord](https://discord.gg/TcMaXGjnj)

## What's in it

| Shelf | Tools | Examples |
|---|---|---|
| Documents | 127 | compress, merge, split and fill PDFs, OCR, resume builder, barcode maker |
| Money | 206 | budget planner, mortgage and loan payoff, tax and pay calculators |
| Everyday | 493 | image resize and convert, unit converters, timers, device testers, audio and video tools |
| Science | 1,092 | physics, chemistry, astronomy, maths, statistics and engineering tools, equation visualisers |
| Learn | 372 | interactive school (NCERT, Ontario, UK, US) and exam-prep tools |
| Vehicles and more | 67 | fuel, tyres, trip costs, collecting |

Plus 44 free courses (SQL, statistics, machine learning, cosmology, exam prep) with progress kept only in your browser.

## Privacy you can check

- Every tool runs on your own device (pdf-lib, pdf.js, Tesseract in WebAssembly, canvas, Web Audio). Files are read by the browser and never sent anywhere.
- **The Wi-Fi-off test:** use a tool once, turn off Wi-Fi, use it again. It still works.
- **Check it yourself:** every tool page has a panel that lists every address the page has fetched, read from the browser's own record.
- The only server code is a tiny counter of anonymous daily page and tool totals (no IPs, IDs or cookies), and those totals are published in [`data/views/`](data/views/).

Details: [fibub.com/privacy](https://fibub.com/privacy/#check).

## Run it yourself

```
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm test         # end-to-end checks in a headless browser (run build first)
```

Built with Astro 5, served as static files by Cloudflare Workers (see `wrangler.jsonc`); merging to `main` deploys fibub.com. How to add a tool: see CLAUDE.md.

## Licence

Apache License 2.0. You may use it, also commercially, but keep the credit in [NOTICE](NOTICE). OpenNGC catalogue data is CC BY-SA 4.0.

Ideas, feedback and bugs: join the [fibub Discord community](https://discord.gg/TcMaXGjnj) or use the suggestion box on any tool page.
