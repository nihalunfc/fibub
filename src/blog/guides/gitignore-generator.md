---
title: "What belongs in a .gitignore file, and why Git still tracks some ignored files"
seoTitle: "What belongs in a .gitignore, and why ignored files show"
summary: "How .gitignore patterns work, what to leave out of a repository (packages, builds, secrets, editor clutter) and why a file you already committed is not ignored."
tools: [gitignore-generator, robots-txt-generator, slug-maker, sql-playground]
updated: 2026-12-06
sources:
  - "Git documentation, gitignore pattern format (git-scm.com/docs/gitignore): a trailing slash matches folders, ! re-includes a path, * and ** are wildcards."
  - "The lists of patterns are fibub's own short selection of what each tool usually writes into the project folder. Check your tool's own documentation if you use unusual settings."
---

A `.gitignore` file is a short list of patterns that tells Git which files never belong in your repository. Getting it right keeps a project small, stops editor settings clashing, and keeps passwords and keys out of a shared history. This guide explains the ideas behind the Gitignore maker, for students starting their first repository, developers joining a team and anyone tidying an old project. If you also publish a website, the [[robots-txt-generator]] writes the matching file for search engines, [[slug-maker]] turns titles into clean file names, and [[sql-playground]] lets you try a database without committing it.

## What it is

Git watches every file in the project folder. Files fall into three groups: **tracked** (already committed), **untracked** (new, not yet added) and **ignored** (untracked and matching a pattern in `.gitignore`). Ignored files stay on your disk but never appear in `git status` and are skipped by `git add .`.

Each line of the file is one pattern, read from top to bottom:

- `*.log` matches any file ending in .log, in any folder. The `*` stands for any run of characters except a slash.
- `build/` with a **trailing slash** matches only folders named build, not a file called build.
- `/vendor/` with a **leading slash** matches only the vendor folder at the top of the project, not one deeper down.
- `**/*.rs.bk` uses `**` to mean "in any folder at any depth".
- `!.env.example` starts with `!`, which **re-includes** a file that an earlier line excluded. Order matters: the `!` line must come after the line it overrides.
- Lines starting with `#` are comments.

What usually belongs in the file falls into four groups. **Things you can rebuild**: downloaded packages (`node_modules/`, `.venv/`) and build output (`dist/`, `target/`). **Things that are personal**: editor folders (`.idea/`, `.vscode/`) and operating-system clutter (`.DS_Store`, `Thumbs.db`). **Things that are noisy**: logs, caches and temporary files. **Things that are secret**: `.env` files, private keys and credential files.

## How to use it

1. Open the Gitignore maker. Node.js, macOS, Visual Studio Code and Secrets are ticked to start; untick any you do not use.
2. Tick every language, framework, editor and operating system that anyone on the project uses, under **Languages**, **Frameworks and tools**, **Editors** and **Operating systems**.
3. Type any project-specific rules in **Your own rules**, one per line, such as an upload folder or a local database file.
4. Leave **Add a heading comment above each group** ticked if you want `# Python`-style labels, or untick it for a shorter file.
5. Read the rule count under the box, then press **Copy** or **Download .gitignore**.
6. Save it as `.gitignore` in the top folder of the project, next to the hidden `.git` folder, and commit it.

## A worked example

A student builds a Django web app in PyCharm on Windows and keeps a database password in a `.env` file. They tick **Python** (11 rules), **Django** (5), **Secrets and .env files** (6), **JetBrains** (5) and **Windows** (5), and untick the four starting boxes. That is 11 + 5 + 6 + 5 + 5 = 32 rules.

In **Your own rules** they type two lines: `instance/` (a folder their app writes at run time) and `*.sqlite3`. The first is new, so it is added under `# My own rules`. The second is already in the Django list, so it is dropped. The page reports **33 rules**.

The file now keeps `.env` out but keeps `.env.example` in, because the `!.env.example` line comes after `.env.*`. A teammate cloning the project sees which settings exist without seeing the real password.

## Checked with the tools

The numbers above came from running the tool's own code, `buildGitignore()` in `src/lib/web/gitignore.ts`, in Node with the same five boxes and two extra lines: it returned 33 rules and dropped `*.sqlite3` as a repeat. The chart below ticks a typical web project's boxes one at a time and counts the rules twice: once with every list added in full, and once as the tool writes them, with repeated lines kept once.

<!-- fig:rules -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="Ticking 12 boxes adds 60 lines in full, but 5 repeat, so the file has 55 rules." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Rules in the file as boxes are ticked</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Rules in the file as boxes are ticked</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="188.9" y2="188.9" style="stroke:var(--line)"/><text x="52" y="192.9" text-anchor="end" style="fill:var(--muted)">20</text><line x1="58" x2="546" y1="125.8" y2="125.8" style="stroke:var(--line)"/><text x="52" y="129.8" text-anchor="end" style="fill:var(--muted)">40</text><line x1="58" x2="546" y1="62.6" y2="62.6" style="stroke:var(--line)"/><text x="52" y="66.6" text-anchor="end" style="fill:var(--muted)">60</text><line x1="58" x2="58" y1="252" y2="256" style="stroke:var(--muted)"/><text x="58" y="269" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="102.4" x2="102.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="102.4" y="269" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="146.7" x2="146.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="146.7" y="269" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="191.1" x2="191.1" y1="252" y2="256" style="stroke:var(--muted)"/><text x="191.1" y="269" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="235.5" x2="235.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="235.5" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="279.8" x2="279.8" y1="252" y2="256" style="stroke:var(--muted)"/><text x="279.8" y="269" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="324.2" x2="324.2" y1="252" y2="256" style="stroke:var(--muted)"/><text x="324.2" y="269" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="368.5" x2="368.5" y1="252" y2="256" style="stroke:var(--muted)"/><text x="368.5" y="269" text-anchor="middle" style="fill:var(--muted)">8</text><line x1="412.9" x2="412.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="412.9" y="269" text-anchor="middle" style="fill:var(--muted)">9</text><line x1="457.3" x2="457.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="457.3" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="501.6" x2="501.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="501.6" y="269" text-anchor="middle" style="fill:var(--muted)">11</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">12</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">Boxes ticked (Node.js first, Linux last)</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Rules</text><path d="M58 229.9L102.4 214.1L146.7 198.3L191.1 182.6L235.5 176.3L279.8 157.3L324.2 138.4L368.5 125.8L412.9 110L457.3 91L501.6 75.3L546 62.6" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><path d="M58 229.9L102.4 214.1L146.7 201.5L191.1 192L235.5 185.7L279.8 166.8L324.2 147.8L368.5 135.2L412.9 122.6L457.3 103.7L501.6 87.9L546 78.4" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2;stroke-dasharray:5 4"/><text x="74" y="40" style="fill:var(--muted)">Every list added in full</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="272.8" y="40" style="fill:var(--muted)">After repeated lines are dropped</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Figure 1. Node.js, React, Vue, Astro, Docker, Secrets, Logs, VS Code, Vim, macOS, Windows and Linux ticked in turn. Worked out with the Gitignore maker's own code: 60 lines in the lists, 55 after repeats such as dist/, coverage/, .cache/, *.swp and *~ are kept once.</figcaption></figure>
<!-- /fig:rules -->

The twelve lists hold 60 lines, of which 5 are repeats. Git does not mind a pattern twice, but a shorter file is easier to review.

## Where it is used

- **Team projects.** A shared file means nobody commits their own editor settings or a bulky `node_modules` folder by accident.
- **Teaching and coursework.** Markers clone student repositories; a good ignore file keeps them to the source code and the README.
- **Data and research work.** Large raw data and notebook checkpoints can be ignored, while the code that makes them stays in Git.
- **Open-source releases.** Before making a repository public, a clear secrets section is a last guard against leaking keys.

## Common mistakes

- **Ignoring a file that is already tracked.** The ignore list only affects untracked files. Run `git rm --cached <file>` once, commit, and the rule then holds.
- **Committing a secret, then ignoring it.** The key is still in the history. Treat it as leaked: change the password or revoke the key, then add the rule.
- **Putting `!` before the rule it overrides.** Git reads top to bottom, so `!.env.example` must come after `.env.*`.
- **Forgetting the slash.** `logs` matches a file or folder called logs anywhere; `/logs/` matches only the top-level folder. Choose deliberately.
- **Saving with the wrong name.** Some systems add `.txt`. The file must be called exactly `.gitignore`.

## Questions people ask

**Should the .gitignore file itself be committed?** Yes. It is part of the project, so everyone gets the same rules.

**Where do my personal rules go?** Rules only you need, such as your own scratch folder, can go in `.git/info/exclude`, which works like `.gitignore` but is never shared.

**Can a folder have its own .gitignore?** Yes. It applies to that folder and everything below it.

**How do I check why a file is ignored?** Run `git check-ignore -v <file>`; Git prints the file and line of the rule that matched.
