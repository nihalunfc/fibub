# Where a check lives

Run any file with node (22+ strips the types): `node tests/<dir>/<id>.mjs`. Do not run `npm run build` or `npm test` to check one tool.

| Kind of check | Home | How it runs |
|---|---|---|
| Maths of one `src/lib/sci/<name>.ts` tool, published or computed reference values | `tests/sci-tools/<id>.mjs` | Imported by `tests/sci.mjs`: `export default async (check, h) => {}`; `node tests/sci.mjs --only '<glob>'` runs just matching files |
| Standalone maths script that needs its own helpers, scipy reference numbers, or heavy simulation | `tests/research2/<id>.mjs` (plain script, own `ok()`) or `tests/eqviz2/<id>.mjs` (equation visualisers, `assert`) | `node tests/research2.mjs` / `node tests/eqviz2.mjs` spawn each file |
| Competitor-gap tools (`src/lib/gaps/`) | `tests/gaps/<id>.mjs` | `node tests/gaps.mjs [id ...]` |
| Other libraries (stats course, audio, music, ml, curricula...) | the matching `tests/<area>.mjs` | listed in `package.json` `test` |
| The page itself: buttons, inputs, tables, no sideways scroll | `tests/tools/<id>.mjs` | Playwright, needs a build (`tests/run.mjs`) |
| Blog chart helper `scripts/blog-figures/svg.mjs` | `tests/research2/plot.mjs` | with research2 |

## Before you add a file

1. Find the lib's existing home: `grep -rl "src/lib/sci/<name>" tests/` (and `ls tests/*/<id>.mjs`). If a file already tests that lib, **add to it**; do not start a second one. Tools tested in `tests/eqviz2/` or `tests/research2/` stay there; nothing is moved.
2. Only if nothing exists: new maths checks go in `tests/sci-tools/<id>.mjs` (the default home for a new `src/lib/sci/` lib), page checks in `tests/tools/<id>.mjs`.
3. Pin real numbers and say where each came from (a paper, a table, scipy and its version) in a comment at the top.

## Two traps in `tests/sci-tools/`

- `h.near(...)` and `h.rel(...)` **register their own pass/fail**. Never wrap them in `check()`. They also return true/false now, so a wrapped call is redundant, not a false failure, but call them bare.
- A local `h` (step size, height) in a lib or test shadows the helper. Name the helper argument `hh` in that file: `export default async (check, hh) => {}`.
