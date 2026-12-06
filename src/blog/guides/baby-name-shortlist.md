---
title: "How to choose a baby name together: fair ratings, ties and how a name sounds"
seoTitle: "How to choose a baby name together, fairly"
summary: "A fair way for two parents to narrow a list of names: rate each one, rank by the average, break ties by agreement, and check initials, syllables and flow."
tools: [baby-name-shortlist, due-date-calculator, baby-feeding-log, budget-calculator]
updated: 2026-12-06
sources:
  - "No outside data and no name database: you type the names. The ranking is simple arithmetic on the ratings (the average of the scores given, so a name only one parent has rated is not penalised; ties go to the smaller disagreement, then the order added). The syllable count is a rough rule of vowel groups and can be wrong for names like Noah, so you can type your own. Nothing is stored unless you tick the box (localStorage in this browser only). Checked 2026-12-05."
---

Choosing a name with a partner can turn into a long list and a lot of "maybe". Rating each name separately and then combining the scores is a simple way to see where you already agree, without one person's favourites quietly winning. This article explains how the Baby name shortlist ranks names, why it uses an average with a tie-break for agreement, and what the checks on initials, syllables and flow are looking for. It has no name database: it only sorts the names you bring. While you are planning, the [[due-date-calculator]] counts the weeks, the [[budget-calculator]] helps with the costs of a new baby, and after the birth the [[baby-feeding-log]] keeps track of feeds and nappies.

## What it is

Each parent gives each name a score from **1** (a reluctant maybe) to **5** (a favourite), or leaves it unrated. The shortlist then:

1. **Averages the scores that were given.** A name rated 4 and 5 scores 4.5. A name only one parent has rated so far is ranked by that one score, so it is not punished for being added late. The list also shows the **total points** and marks such names "rated by one parent".
2. **Breaks ties by agreement.** If two names have the same average, the one with the **smaller gap** between the two scores comes first. A 4 and a 4 beats a 5 and a 3: both average 4, but the first is a name you both like, while the second is one parent's favourite and the other's doubt.
3. **Then by the order you added them.** If the average and the gap are both equal, the earlier name comes first.

Under each name it shows the **full name** with the middle name and surname, the **initials**, an estimated **syllable count**, any nickname notes, and three gentle checks:

- the first name **ends with the letter the surname starts with**, so the two may run together when spoken (Ellen Nelson);
- the first name and surname **start with the same letter** (alliteration, which some people love and others avoid);
- a **one-syllable** first name with a one-syllable surname, which can sound abrupt.

The syllable count is a rough rule: count groups of vowels, drop a silent final *e*, and add one for vowel pairs such as *ia* and *eo* that are usually said as two sounds. It is often right and sometimes wrong, so you can type the true count.

## How to use it

1. Type the **Surname** and, if you have one in mind, a **Middle name**. Rename **Parent A** and **Parent B** if you like.
2. Press **Add name** for each name, and type it in.
3. Each parent picks a score from the drop-down under their own name. Try rating apart first, without looking, then compare.
4. Fix the **Syllables** box where the estimate is wrong, and add **Nickname notes**.
5. Read the **Ranking**. Press **Print list** or **Copy ranking** to keep a copy.
6. Tick **Keep on this device** only if you want the list back next visit; **Clear all** deletes it.

## A worked example

Surname Patel, middle name James. Six names, each rated by Parent A then Parent B:

| Name | A | B | Average | Gap |
|---|---|---|---|---|
| Leo | 4 | 4 | 4.0 | 0 |
| Elias | 5 | 3 | 4.0 | 2 |
| Arjun | 3 | 5 | 4.0 | 2 |
| Theo | 5 | - | 5.0 | - |
| Owen | 4 | 5 | 4.5 | 1 |
| Paul | 2 | 3 | 2.5 | 1 |

The ranking comes out **Theo, Owen, Leo, Elias, Arjun, Paul**. Theo is top on a single 5, marked "rated by one parent", which is the reminder to get the second score. Leo, Elias and Arjun all average 4.0, but Leo goes first because you agree on it (gap 0). Elias and Arjun tie on both average and gap, so Elias, added first, comes before Arjun.

Paul James Patel gets the alliteration note (P and P). Owen James Patel has the initials O. J. P., and Elias is counted as 3 syllables.

## Checked with the tools

The shortlist keeps its logic inside its own page file, so `scripts/blog-figures/baby-name-shortlist-guide.mjs` copies the syllable estimate and the ranking line for line and reran the example above. The chart tests the syllable rule against a hand count for 16 common names: it gets 13 right and counts Noah, Zoe and Chloe as one syllable instead of two, which is why the page lets you type your own.

<!-- fig:syllables -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 268" role="img" aria-label="The page's vowel-group rule against a hand count for 16 names: 13 match. It misses Noah, Zoe, Chloe." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>Syllable estimate against a hand count (13 of 16 right)</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Syllable estimate against a hand count (13 of 16 right)</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--line)"/><text x="52" y="226" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="187.6" y2="187.6" style="stroke:var(--line)"/><text x="52" y="191.6" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="153.2" y2="153.2" style="stroke:var(--line)"/><text x="52" y="157.2" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="118.8" y2="118.8" style="stroke:var(--line)"/><text x="52" y="122.8" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="84.4" y2="84.4" style="stroke:var(--line)"/><text x="52" y="88.4" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="50" y2="50" style="stroke:var(--line)"/><text x="52" y="54" text-anchor="end" style="fill:var(--muted)">5</text><line x1="73.3" x2="73.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="73.3" y="239" text-anchor="middle" style="fill:var(--muted)">Leo</text><line x1="103.8" x2="103.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="103.8" y="239" text-anchor="middle" style="fill:var(--muted)">Noa</text><line x1="134.3" x2="134.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="134.3" y="239" text-anchor="middle" style="fill:var(--muted)">Ari</text><line x1="164.8" x2="164.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="164.8" y="239" text-anchor="middle" style="fill:var(--muted)">Oli</text><line x1="195.3" x2="195.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="195.3" y="239" text-anchor="middle" style="fill:var(--muted)">Isl</text><line x1="225.8" x2="225.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="225.8" y="239" text-anchor="middle" style="fill:var(--muted)">The</text><line x1="256.3" x2="256.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="256.3" y="239" text-anchor="middle" style="fill:var(--muted)">Zoe</text><line x1="286.8" x2="286.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="286.8" y="239" text-anchor="middle" style="fill:var(--muted)">Chl</text><line x1="317.3" x2="317.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="317.3" y="239" text-anchor="middle" style="fill:var(--muted)">Gra</text><line x1="347.8" x2="347.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="347.8" y="239" text-anchor="middle" style="fill:var(--muted)">Ame</text><line x1="378.3" x2="378.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="378.3" y="239" text-anchor="middle" style="fill:var(--muted)">Arj</text><line x1="408.8" x2="408.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="408.8" y="239" text-anchor="middle" style="fill:var(--muted)">Eli</text><line x1="439.3" x2="439.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="439.3" y="239" text-anchor="middle" style="fill:var(--muted)">Owe</text><line x1="469.8" x2="469.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="469.8" y="239" text-anchor="middle" style="fill:var(--muted)">Sop</text><line x1="500.3" x2="500.3" y1="222" y2="226" style="stroke:var(--muted)"/><text x="500.3" y="239" text-anchor="middle" style="fill:var(--muted)">Mat</text><line x1="530.8" x2="530.8" y1="222" y2="226" style="stroke:var(--muted)"/><text x="530.8" y="239" text-anchor="middle" style="fill:var(--muted)">May</text><line x1="58" x2="546" y1="222" y2="222" style="stroke:var(--muted)"/><text x="302" y="260" text-anchor="middle" style="fill:var(--ink)">Name</text><text transform="translate(14 136) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Syllables</text><circle cx="73.3" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="103.8" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="134.3" cy="118.8" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="164.8" cy="84.4" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="195.3" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="225.8" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="256.3" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="286.8" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="317.3" cy="187.6" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="347.8" cy="84.4" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="378.3" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="408.8" cy="118.8" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="439.3" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="469.8" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="500.3" cy="118.8" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="530.8" cy="153.2" r="6" style="fill:var(--c-tools);opacity:0.5"/><circle cx="73.3" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="103.8" cy="187.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="134.3" cy="118.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="164.8" cy="84.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="195.3" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="225.8" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="256.3" cy="187.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="286.8" cy="187.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="317.3" cy="187.6" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="347.8" cy="84.4" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="378.3" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="408.8" cy="118.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="439.3" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="469.8" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="500.3" cy="118.8" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="530.8" cy="153.2" r="3" style="fill:var(--c-blog);opacity:1"/><circle cx="63" cy="36" r="4" style="fill:var(--c-tools)"/><text x="74" y="40" style="fill:var(--muted)">Counted by hand</text><circle cx="197" cy="36" r="4" style="fill:var(--c-blog)"/><text x="208" y="40" style="fill:var(--muted)">Page estimate</text><text class="fibub-mark" x="546" y="260" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>The syllable estimate copied from the Baby name shortlist page (count groups of vowels, drop a silent final e, add one for pairs like ia and eo) against a hand count. Where a small dot sits away from its big ring, type the right number in the Syllables box.</figcaption></figure>
<!-- /fig:syllables -->

## Where it is used

- **Two parents deciding together**, each rating on their own before comparing.
- **Wider family input.** Use the two rating columns for "us" and "grandparents", or rate twice a few weeks apart and compare.
- **Pets, boats and projects.** Any short list of names that needs a fair, simple ranking.

## Common mistakes

- **Rating together out loud.** The first score said tends to pull the second. Rate apart, then reveal.
- **Leaving names half-rated.** A single 5 tops the list until the other parent scores it.
- **Trusting the syllable count blindly.** Say the full name aloud; the estimate is only a guide.
- **Forgetting the initials.** Check what the first, middle and last initials spell together.
- **Expecting the page to share the list.** Nothing is sent anywhere. Use one device, or print or copy the ranking.

## Questions people ask

**Why an average and not a total?** A total punishes a name only one parent has rated yet. The average treats every name fairly while the ratings come in, and the total is still shown.

**What should we do with a big disagreement?** The list marks a gap of 3 or more as a big disagreement. Talk about why; sometimes the reason (a nickname, a person it reminds you of) settles it quickly.
