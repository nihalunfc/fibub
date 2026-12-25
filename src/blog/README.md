# Writing for the fibub Blog

One Markdown file per article: `src/blog/<kind>/<slug>.md`, shown at `/blog/<kind>/<slug>/`.
Check your files with `node scripts/check-links.mjs src/blog/<kind>/<slug>.md` (prints only problems and one OK line).

## Kinds
- `guides/<tool-id>.md`: one per tool. The slug is the tool id. Explains the tool completely.
- `howto/<slug>.md`: one task people search for ("how to calculate molarity"), answered step by step with fibub tools. Title in the searcher's words. Sections: opening (the answer in one or two sentences), ## What you need, ## Step by step, ## A worked example, ## Check your answer, ## Questions people ask.
- `life/<slug>.md`: an evergreen, step-by-step guide for students and workers in one country (benefits, work, money, paperwork), such as how to apply for EI in Canada. Not research. Needs `country:` and `sources:` that name the official page, its "date modified" and the date you checked it (`npm run build` and `check-links` fail without them). Use only figures stated on official government pages; never guess an amount or a deadline. Sections: opening (the answer in two or three sentences), ## Who can get it, ## What you need, ## Step by step, ## After you apply (or what happens next), ## Checked with the tools, ## Common mistakes, ## Questions people ask. Link the fibub tools that help at the step where they help. The page adds a "General information, not advice" box by itself. Refresh the article when the official page changes, and bump `updated:`.
- `together/<slug>.md`: one real job that takes 2 to 5 tools, step by step.
- `kids/<slug>.md`: for school students (Class 8 to 12), usually one per NCERT chapter. Set `level:`.
- `discoveries/<slug>.md`: one new open-access paper in plain words, and above all how fibub tools let anyone check or extend its numbers. Needs `paper:`. Title: the paper's key finding in the words a researcher would search (topic, object, method), not a pun. Pick papers a fibub tool can genuinely help with. No tool fits? Add `## A tool we could build` and append one line (subject, tool idea, paper DOI) to /mnt/project-files/fibub/blog/tool-ideas-from-papers.md.

- `canada/<slug>.md`: Canada by the numbers (ArticlePipeline02), a data story from official statistics that compares Canada with other countries. Never written here by hand: `node scripts/import-canada.mjs <article folder> [--published YYYY-MM-DD]` makes the article, its charts and its thumbnail from the pipeline's `article.md` and PNGs. See "Canada by the numbers" below.

## Canada by the numbers (nihal, 2026-12-22)
- 1,500 to 2,000 words, text and static images only: no scripts, embeds or interactive charts. Charts and thumbnails show real findings from the data, never AI-made or stock pictures.
- Front matter: `topic` (one of `CANADA_TOPICS` in `src/content.config.ts`; the Subject filter on the list) and `imageAlt`. The thumbnail (1200x675) is `public/og/blog/canada-<slug>.png`: it opens the article, sits in the lists and is the share image. `npm run images` does not make it.
- Charts are PNGs in `src/blog/canada/img/<slug>/`; the build turns them into WebP with their size set. Text in them must be readable on a phone 375 px wide. The import script adds the fibub.com mark.
- The byline is nihal's author page, `/authors/nihal-sulaiman/` (`AUTHOR` in `src/site.ts`), an exception to the no-names rule below. "My take" is nihal's own words; an unfinished draft of it is left out.
- They do not need "Checked with the tools", and they are NewsArticles, listed in `/news-sitemap.xml`. Scheduling with `published:` works as for the other kinds.

## Frontmatter
```yaml
---
title: "What a sequence alignment shows, and how to read one"   # as people search it, under 70 characters if you can
summary: "One or two sentences for cards and search results (160 characters or less reads best)."
tools: [sequence-alignment, primer-checker]   # live tool ids, the main one first (a guide: the tool it explains)
updated: 2026-11-10
published: 2026-11-26       # optional: the day it goes live (UTC); see "Scheduled publishing" below
level: "Class 9"            # kids only
country: "Canada"           # life guides only
sources:                    # where any reference values or facts beyond the textbook come from
  - "Needleman and Wunsch (1970), J. Mol. Biol. 48: 443-453 (the original method)."
paper:                      # discoveries only
  title: "..."
  authors: "Surname A, Surname B et al."
  journal: "Scientific Reports"
  year: 2026
  doi: "10.xxxx/xxxxx"
  url: "https://..."
  licence: "CC BY 4.0"
  reviewed: true            # false for a preprint
---
```

## A tool guide (700 to 1,000 words)
Read the tool's own `src/tools/<id>/guide.md` and `Tool.astro` first, so you describe what the tool really does (its real inputs, buttons and outputs). The tool page already has its own short how-to: **do not copy or reword its text**. Your guide is the complete article: the idea behind the tool, how to use it, real uses and a fresh worked example. Sections, in this order:

1. An opening paragraph (no heading): what the tool does, who it is for, and one sentence that sends readers to 2 or 3 related tools, written as `[[tool-id]]`.
2. `## What it is`: the idea behind the tool, in plain words. Formulas where they help, each symbol explained.
3. `## How to use it`: 4 to 7 numbered steps that match the real tool.
4. `## A worked example`: your own numbers (never a published table), worked through to the answer. **Check every number** (run it with `node -e` if needed). Units on every value.
5. `## Where it is used`: real jobs and other fields where the same tool helps (say how).
6. `## Common mistakes`: 3 to 5, each with how to avoid it.
7. `## Questions people ask`: 2 to 4 short questions with answers, different from the tool page's FAQ.

## Search: one page per search (nihal, 2026-11-14)
Our pages must never compete with each other in search. Each page targets a different kind of search:
- **The tool page** (`/<shelf>/<id>/`) takes the *doing* searches: "internet speed test", "test my wifi speed", "loan calculator". Its `title` and `seoTitle` lead with the tool's job; its headings say what you do ("How to test your internet speed").
- **The tool's guide** (`/blog/guides/<id>/`) takes the *understanding* searches: "what is a good internet speed", "what is jitter", "why full bars but slow". Its title is a question or an explanation, never the tool's name plus "calculator" or "test".
- **How-to and together articles** take a task that no single tool page owns ("how to plan a move abroad").
- Before writing, check the tool page's title, `seoTitle` and headings and pick different words. The tool page links to the guide with understanding words; the guide links to the tool with doing words ("test your internet speed").
- Record each page's main search phrases in `/mnt/project-files/fibub/seo/keyword-map.md`, so Search Console data can sharpen them later without two pages chasing the same phrase.

## Links, like an encyclopedia
- `[[tool-id]]` links a tool by its name; `[[tool-id|your words]]` with your words. Another article: `[[blog:guides/planner]]` or `[[blog:guides/planner|your words]]` (only once that article exists).
- Tool names also link themselves the first time they appear. Link where it helps the reader, not as a list.

## Checked with the tools (every article, nihal's rule of 2026-11-12)
Every article has a section `## Checked with the tools` with at least one plot or graph made with the same maths the fibub tools use (`src/lib/sci/`), not drawn by hand.
- Write a small script `scripts/blog-figures/<slug>.mjs` that imports the tool's maths, works out the numbers and writes the charts into the article with `chart()`, `figure()` and `inject()` from `scripts/blog-figures/svg.mjs`. Put `<!-- fig:name -->` and `<!-- /fig:name -->` where each chart goes; run `node scripts/blog-figures/<slug>.mjs` and commit the article with the charts in it. Every plot carries a small "fibub.com" mark at 50 % opacity in a corner, never over data (nihal, 2026-11-16): `chart()` adds it by itself; a hand-drawn SVG adds `watermark(W, H)` from the same file (leave a strip for it). The build fails on a blog `<svg>` without it; only a diagram that is not a plot may opt out with `data-no-mark`.
- Charts are inline SVG that use the page's colours, so they follow dark and red-light modes. Keep each under about 12 KB (the page limit is 120 KB): thin lines, rounded numbers, a few hundred points at most.
- Say plainly what was checked and how: a recomputation from the paper's stated values, a fit to simulated data, or a fit to the real public data. Never present a simulation as the paper's data. Give a short table of "paper says / tool gives" where it helps.
- Older articles get the section when they are next edited.

## Research articles: the tools come first (nihal, 2026-11-16)
A discovery article introduces the paper briefly, but is mainly about what fibub tools can do for a researcher. After `## Checked with the tools` (the results and charts), add:
- `## How we made the graphs`: the script (`scripts/blog-figures/<slug>.mjs`), the `src/lib/sci/` functions it calls and which tool they power, and where every input number came from (paper, catalogue or our assumption).
- `## How we test the maths`: the checks in `tests/sci.mjs` or `tests/sci-tools/<id>.mjs` that pin the tool against published results (name two or three, with their numbers), and that they run on every change.
- `## Check it yourself`: numbered steps on the real tool page, using its actual field and button names, with the values to type and the answer the reader should see.
- `## What researchers can use it for`: 3 to 5 concrete jobs (planning observations, sanity-checking a table, teaching), each with the tool that does it.

## Scheduled publishing, share images and Google News (2026-11-25)
- `published: YYYY-MM-DD` (optional) is the day an article goes out. Builds leave out any article whose day has not come; `.github/workflows/publish.yml` starts a build at 11:00 UTC on days that have one, and sends those pages to IndexNow. So a week of articles can be merged at once and go out a few a day. Without `published`, an article is out from `updated`. Never link (`[[blog:...]]`) to an article that is not out yet.
- Research articles (ArticlePipeline01, 2 a day from 2026-11-25) are queued this way: give each the first day from tomorrow that has fewer than 2 research articles scheduled.
- Every article except tool guides needs its own share image, which Google Discover uses: run `npm run images -- --blog --new` and commit `public/og/blog/<kind>-<slug>.png`. A research article's card shows its title over its first chart, so make the figures first. Tool guides use their tool's card.
- Research articles are NewsArticles, listed in `/news-sitemap.xml` for two days after they go out. Every article shows its byline (fibub Science Desk, `/editorial/`) and the day it was published; titles must say plainly what the paper found (no clickbait: Google Discover drops pages whose titles exaggerate or tease).

## House rules
- Plain, friendly English. Short sentences. Explain every term the first time.
- Science only: nothing religious, astrological or pseudo-scientific.
- Never copy text, tables or figures from papers, textbooks (NCERT included) or other sites. Facts and standard constants are fine. Name where reference values come from in `sources:`.
- Money and health: general education only; say "check the official source" for rules that change by country, and never give personal advice.
- Kids: simple words, short steps, safe practice (no real chemicals, flames or mains electricity at home without an adult), encourage checking answers.
- Discoveries: open-access papers only (CC BY or similar); say "preprint, not yet peer-reviewed" when it is; our own words; examples use our own rounded or made-up numbers, never the paper's data tables.
- Never mention fibub's owner by name (except the Canada by the numbers byline), and never mention any company someone is applying to.

## Figure size

A figure is raw SVG inside the article, so every point is bytes the reader downloads (the page HTML must stay under 120 KB). One dense multi-line fan (the Breit-Rabi levels) came down from 14.5 KB to 10.9 KB with no visible change by doing two things:
- **About 40 points per line for a dense multi-line fan** (the grid was cut from 61 points to 41). A smooth curve needs far fewer points than people expect; check the picture, not the count.
- **Round coordinates to three decimals** (`chart()` already rounds pixels to one decimal; round your data too, for example `+v.toFixed(3)`, before it goes in).
Look at the byte size of the `<svg>` after you generate it. `chart()` also drops points outside the axis ranges and draws a step series (`kind: 'step'`) with only its corner points.
