---
title: "How to read an organisation chart: reporting lines, levels and span of control"
seoTitle: "Reporting lines, levels and span of control explained"
summary: "What the boxes and lines on an org chart mean, what span of control is, why flat and tall structures look so different, and how to keep a chart readable as a team grows."
tools: [org-chart-maker, gantt-chart, resume-builder, planner]
updated: 2026-12-06
sources:
  - "Layout and drawing are fibub's own. Nothing here depends on an official source."
---

An organisation chart answers two questions at a glance: who reports to whom, and how the work is split into teams. This guide explains the parts of a chart, the words people use about structure (levels, span of control, flat and tall), and why some charts are easy to read while others sprawl off the page. It is for managers drawing their team, new starters trying to understand a company, and students learning how organisations work. Once the structure is clear, a [[gantt-chart]] shows who does what and when; a [[resume-builder]] helps someone write up the role they hold; and the [[planner]] keeps the team's tasks in order.

## What it is

Each **box** is one person (or one role), usually with a name and a job title. Each **line** is a **reporting line**: it runs from a manager down to someone who reports to them. A chart is a tree, so every person except the person at the top has exactly one manager in the chart.

A few words come up again and again:

- **Level** (or layer): how many steps a person is below the top. The director is level 1, their direct reports level 2, and so on.
- **Direct reports**: the people one step below a manager.
- **Span of control**: how many direct reports a manager has. A span of 3 to 8 is common; very wide spans leave little time for each person, very narrow ones add layers.
- **Flat** and **tall** structures: with the same number of people, wide spans give few levels (flat), and narrow spans give many levels (tall).
- **Team** or **branch**: everyone under one manager. Colouring by team makes departments stand out.

The drawing itself follows a simple rule. Each person with nobody under them gets a slot along the bottom of their branch, left to right, and each manager is centred above the first and last of their own reports. So the chart's width depends on the number of people at the ends of branches, and its height on the number of levels.

## How to use it

1. Type one person per line as **Name, Title, Manager**, adding **Team** as a fourth column if you want your own team names. A paste from a spreadsheet with tabs works too.
2. Leave the manager blank for the person at the top.
3. Or write an **indented list**, where each deeper indent means "reports to the line above".
4. Read the line under the chart: how many people, how many at the top, how many levels and teams.
5. Fix any warnings, such as a manager whose name does not match anyone.
6. Untick **Colour by team** for plain boxes, then download SVG, PNG or PDF.

## A worked example

A small charity of 10 people, all names made up:

- **Rosa Patel**, Director, at the top.
- Three managers report to her: **Tom Okafor** (Programmes), **Lena Novak** (Fundraising) and **Sam Reid** (Operations).
- Tom has three reports (two Project Officers and a Volunteer Coordinator), Lena has one (a Grants Officer), and Sam has two (a Finance Officer and an Office Assistant).

The tool reports **10 people, 1 at the top, 3 levels, 3 teams**. With no Team column, the teams are the three branches under the director, named after their managers. Spans of control are 3 for Rosa, 3 for Tom, 1 for Lena and 2 for Sam. Six people sit at the ends of branches, so the drawing is 6 boxes wide: **1,196 by 296 pixels**.

Now mistype one manager as "Sam Reed". The tool warns that Sam Reed is not in the list, draws Raj Iyer as a second person at the top, and reports 2 at the top instead of 1. That warning is the quickest way to catch spelling slips.

## Checked with the tools

The counts and sizes above came from the tool's own parser and layout (`build` in `src/lib/everyday/org-chart-maker.ts`), run in Node by the script `scripts/blog-figures/org-chart-maker-guide.mjs`. The chart below builds three made-up organisations of 2 to 30 people and records how wide each drawing gets.

<!-- fig:width -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 298" role="img" aria-label="For 30 people a flat chart is 5704 px wide, teams of five 4528 px, and a single chain 216 px." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>How wide the chart gets as people are added</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">How wide the chart gets as people are added</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--line)"/><text x="52" y="256" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="184.7" y2="184.7" style="stroke:var(--line)"/><text x="52" y="188.7" text-anchor="end" style="fill:var(--muted)">2e+3</text><line x1="58" x2="546" y1="117.3" y2="117.3" style="stroke:var(--line)"/><text x="52" y="121.3" text-anchor="end" style="fill:var(--muted)">4e+3</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">6e+3</text><line x1="110.3" x2="110.3" y1="252" y2="256" style="stroke:var(--muted)"/><text x="110.3" y="269" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="197.4" x2="197.4" y1="252" y2="256" style="stroke:var(--muted)"/><text x="197.4" y="269" text-anchor="middle" style="fill:var(--muted)">10</text><line x1="284.6" x2="284.6" y1="252" y2="256" style="stroke:var(--muted)"/><text x="284.6" y="269" text-anchor="middle" style="fill:var(--muted)">15</text><line x1="371.7" x2="371.7" y1="252" y2="256" style="stroke:var(--muted)"/><text x="371.7" y="269" text-anchor="middle" style="fill:var(--muted)">20</text><line x1="458.9" x2="458.9" y1="252" y2="256" style="stroke:var(--muted)"/><text x="458.9" y="269" text-anchor="middle" style="fill:var(--muted)">25</text><line x1="546" x2="546" y1="252" y2="256" style="stroke:var(--muted)"/><text x="546" y="269" text-anchor="middle" style="fill:var(--muted)">30</text><line x1="58" x2="546" y1="252" y2="252" style="stroke:var(--muted)"/><text x="302" y="290" text-anchor="middle" style="fill:var(--ink)">People in the chart</text><text transform="translate(14 151) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Width (px)</text><path d="M58 244.7L75.4 238.1L92.9 231.5L110.3 224.9L127.7 218.3L145.1 211.7L162.6 205.1L180 198.5L197.4 191.9L214.9 185.3L232.3 178.7L249.7 172.1L267.1 165.5L284.6 158.9L302 152.3L319.4 145.7L336.9 139.1L354.3 132.6L371.7 126L389.1 119.4L406.6 112.8L424 106.2L441.4 99.6L458.9 93L476.3 86.4L493.7 79.8L511.1 73.2L528.6 66.6L546 60" style="fill:none;stroke:var(--c-blog);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.7L75.4 244.7L92.9 238.1L110.3 231.5L127.7 224.9L145.1 218.3L162.6 218.3L180 211.7L197.4 205.1L214.9 198.5L232.3 191.9L249.7 191.9L267.1 185.3L284.6 178.7L302 172.1L319.4 165.5L336.9 165.5L354.3 158.9L371.7 152.3L389.1 145.7L406.6 139.1L424 139.1L441.4 132.6L458.9 126L476.3 119.4L493.7 112.8L511.1 112.8L528.6 106.2L546 99.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round"/><path d="M58 244.7L75.4 244.7L92.9 244.7L110.3 244.7L127.7 244.7L145.1 244.7L162.6 244.7L180 244.7L197.4 244.7L214.9 244.7L232.3 244.7L249.7 244.7L267.1 244.7L284.6 244.7L302 244.7L319.4 244.7L336.9 244.7L354.3 244.7L371.7 244.7L389.1 244.7L406.6 244.7L424 244.7L441.4 244.7L458.9 244.7L476.3 244.7L493.7 244.7L511.1 244.7L528.6 244.7L546 244.7" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/><line x1="58" x2="70" y1="36" y2="36" style="stroke:var(--c-blog);stroke-width:2"/><text x="74" y="40" style="fill:var(--muted)">Everyone reports to one</text><line x1="249.6" x2="261.6" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2"/><text x="265.6" y="40" style="fill:var(--muted)">Managers with 4 each</text><line x1="419.6" x2="431.6" y1="36" y2="36" style="stroke:var(--ink);stroke-width:2"/><text x="435.6" y="40" style="fill:var(--muted)">One long chain</text><text class="fibub-mark" x="546" y="290" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Width of the drawing from the tool's own layout: every person with nobody under them gets a 176 px box and a 20 px gap, and managers sit centred above. A flat team spreads sideways fastest.</figcaption></figure>
<!-- /fig:width -->

At 30 people, a flat team where everyone reports to one person is 5,704 pixels wide. With managers who each have four reports it is 4,528 pixels wide but one level taller. A single chain of 30 is only 216 pixels wide but nearly 3,000 pixels tall. Real organisations sit between these shapes.

## Where it is used

- **Onboarding.** New starters see who their manager's manager is and which team handles what.
- **Restructures.** Drawing the before and after side by side shows where spans of control get too wide.
- **Grant and tender applications.** Funders often ask for a governance or staffing chart.
- **Schools, clubs and volunteer groups.** Committees, officers and helpers drawn as a tree.

## Common mistakes

- **Spelling a manager two ways.** "Sam Reid" and "Sam Reed" are different people to the tool. Copy names from one list.
- **Drawing dotted-line reporting as solid.** A chart shows one manager per person. Note a second reporting line in the title instead.
- **One giant chart for a big company.** Above about 50 people, the result gets too wide to read. Draw each department separately and a top-level chart of heads.
- **Mixing roles and people.** Decide whether boxes are people or positions, and leave vacant roles clearly marked as such.

## Questions people ask

**What is a good span of control?** It depends on the work. Routine, similar jobs can have wider spans; complex or new work needs narrower ones.

**How do I show an assistant who reports to the director?** Add them as a direct report. They appear on the level below like any other report.

**What is a matrix structure?** One where people report to two managers, often a department head and a project lead. A tree chart shows one line; describe the second in the title.
