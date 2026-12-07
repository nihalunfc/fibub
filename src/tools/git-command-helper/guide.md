---
name: Git helper
num: 3567
shelf: everyday
code: T1467
section: dev-text
title: "Git helper: find the right git command for what you want to do"
summary: "Search about 40 common Git jobs, such as undoing a commit, renaming a branch or squashing commits, and get the exact commands with your names filled in, each explained, with a warning where history is rewritten."
status: live
ads: false
order: 3567
icon: search
works: offline
updated: 2026-12-07
related: [gitignore-generator, code-beautifier, json-formatter]
sources:
  - "Commands and options: the official Git documentation and Pro Git book, git-scm.com/docs and git-scm.com/book (checked 2026-12-07). Check the official documentation for your Git version."
flow:
  - { icon: search, label: "Find job" }
  - { icon: pencil, label: "Add names" }
  - { icon: copy, label: "Copy" }
---

## What it does

Git can do almost anything, but the right command is hard to remember, and a wrong one can lose work. This helper lists about 40 everyday jobs, from "undo the last commit but keep my changes" to "delete a remote branch" and "fix detached HEAD". Search for the job in your own words, fill in your branch, file or number, and copy the exact commands.

Every command has a one-line reason. Jobs that rewrite history or delete work carry a red warning, and most have a note about the safer option. The tool never runs anything: it only writes text. Before you commit new files, [[gitignore-generator]] helps keep junk out, [[json-formatter]] tidies config files, and [[code-beautifier]] formats code.

## How to use it

1. Type what you want in the search box, such as "undo last commit" or "rename branch".
2. Press the matching job.
3. Fill in the boxes (branch, file, N, message). The commands update as you type.
4. Read the warning and note, then press **Copy all commands** and paste them in your terminal.

## What each setting does

- **Branch, file, remote**: names that go into the commands. Names with spaces or odd characters are quoted for you.
- **How many commits (N)**: a whole number from 1 to 9999. Anything else leaves a visible placeholder like `<how many commits (n)>`.
- **Commit message**: put inside quotes automatically.
- **Warnings**: "rewrites history" means commits change, so only do it for work you have not pushed. "can delete work" means the change cannot be undone with a simple command.

## Worked example

You made three small commits and want one. Search "squash", choose the job, and set N to 3 and the message to Fix login bug. You get `git reset --soft HEAD~3` and then `git commit -m 'Fix login bug'`. The first command steps back three commits but keeps all changes staged, and the second records them as one commit. Because this rewrites history, the tool warns you: if the commits were already pushed, you will need a force push, which can disturb teammates.

## FAQs

**Can this damage my project?** The tool only shows text. The commands can, if you run them, so read the warning first. Making a backup branch with `git branch backup` costs nothing.

**What if I already pushed?** Use "undo a pushed commit safely", which adds a new commit that cancels the old one instead of rewriting history.

**I lost a commit. Is it gone?** Often not. Search "reflog": Git remembers where HEAD has been for about 90 days.

**Does it work for any Git host?** Yes. These are plain Git commands and work with GitHub, GitLab, Bitbucket or your own server.
