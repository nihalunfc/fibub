---
title: "What chmod numbers mean: reading 755, 644, rwx and the umask"
seoTitle: "What chmod numbers mean: 755, 644, rwx and umask"
summary: "How Unix permission numbers are built from read 4, write 2 and execute 1, what rwx means, what the special bits do, and how a umask removes bits."
tools: [chmod-calculator, cron-explainer, subnet-calculator, robots-txt-generator]
updated: 2026-12-06
sources:
  - "Mode bits and chmod syntax: POSIX chmod and the GNU coreutils/Linux man page chmod(1) (man7.org and pubs.opengroup.org, checked 2026-12-05). Read = 4, write = 2, execute = 1; setuid = 4000, setgid = 2000, sticky = 1000. Check the official source for your system."
  - "umask: new files start at 666 and new folders at 777, then the umask's bits are removed (umask(2) and bash(1) manuals). Behaviour of the special bits on folders and files differs a little between Linux, BSD and macOS."
---

Every file on Linux, macOS and other Unix-like systems carries a small number that says who may read it, change it and run it. This article explains how the number is built, how it maps to the letters you see in `ls -l`, what the three special bits do and why a umask is not plain subtraction. If the same server runs scheduled jobs, the [[cron-explainer]] reads their timing lines; for network ranges, use the [[subnet-calculator]]; and to tell search crawlers what to skip, try the [[robots-txt-generator]].

## What it is

A file's **mode** answers three questions for three kinds of people: the **owner** (u), the **group** (g, a named set of users who share access) and **others** (o, everyone else).

For each of them there are three switches: **read** (r), **write** (w) and **execute** (x, run it as a program). Each switch has a value: read = 4, write = 2, execute = 1. Add the ones that are on and you get one digit from 0 to 7 per person:

- 7 = 4 + 2 + 1, read, write and run (rwx);
- 6 = 4 + 2, read and write (rw-);
- 5 = 4 + 1, read and run (r-x);
- 4 = read only (r--); 0 = nothing (---).

Three digits, owner then group then others, make the familiar mode. 644 is rw-r--r--; 755 is rwxr-xr-x. The digits are **octal** (base 8) because each one holds exactly three on-off bits.

On a **folder**, r lets you list the names inside, w lets you add or delete files, and x lets you enter the folder and reach what is inside.

An optional fourth digit goes in front for the **special bits**: setuid = 4 (a program runs with its owner's rights), setgid = 2 (a program runs with its group's rights, or new files in a folder join the folder's group) and sticky = 1 (in a shared folder, only a file's owner can delete it). In the letters they replace the x of the owner, group or others with s, s or t; a capital S or T means the special bit is on but the x under it is off.

The **umask** sets the starting mode of new files. New files start from 666 and new folders from 777, then every bit that is on in the umask is switched off. Removing bits is not the same as subtracting digits, and the chart below shows where the two part ways.

## How to use it

1. Tick the boxes for the owner, the group and everyone else, or press a common mode such as 644 or 750.
2. Or type an octal number such as 2770, or nine letters such as rwxr-x---, and the boxes follow.
3. Tick **Setuid**, **Setgid** or **Sticky** if you need them.
4. Choose **File** or **Folder**, type the name, and tick **Apply inside folders too (-R)** if the change should reach everything inside.
5. Read the plain-words summary and press **Copy command**.
6. In the **Umask helper**, type a umask to see the default modes, or type the folder mode you want new folders to get to find the umask.

## A worked example

A small team shares a project folder on a server.

- **The shared folder:** the owner and the team group should read, add and delete files; nobody else should get in; new files should belong to the team group. That is rwx for owner and group (7 and 7), nothing for others (0), plus setgid (2): **2770**, shown as rwxrws---. The command is `chmod 2770 project`, or in letters `chmod u=rwx,g=rwx,o=,g+s project`.
- **A deploy script** the team runs but only the owner edits: owner rwx (7), group r-x (5), others nothing (0): **750**, rwxr-x---.
- **The team's umask:** with umask **027**, new files start at 666 and lose the group's write bit and all of the others' bits, giving **640** (rw-r-----). New folders start at 777 and end at **750**.

## Checked with the tools

Every value above came from the calculator's own functions in `src/lib/everyday/chmod.ts`, run in Node: `toSymbolic()` gave rwxrws--- for 2770 and rwxr-x--- for 750, `symbolicCmd()` gave `u=rwx,g=rwx,o=,g+s`, and `umaskFile(0o027)` and `umaskDir(0o027)` gave 640 and 750.

The chart takes the last digit of a umask from 0 to 7 and shows what a new file's "others" digit becomes with the real rule (`umaskFile()`, which switches bits off) and with plain subtraction from 6. They agree only when the umask digit has no execute bit (0, 2, 4, 6). A umask of 033 gives new files 644, not 633, because files never had execute to lose.

<!-- fig:umask -->
<figure class="blog-figure"><svg class="blog-fig" viewBox="0 0 560 288" role="img" aria-label="For umask digits 0, 2, 4 and 6 the two agree; for 1, 3, 5 and 7 subtraction gives 5, 3, 1 and -1 while the real rule gives 6, 4, 2 and 0." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif"><title>New file's "others" digit for each umask digit</title><text x="58" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">New file's "others" digit for each umask digit</text><line x1="58" x2="546" y1="234.6" y2="234.6" style="stroke:var(--line)"/><text x="52" y="238.6" text-anchor="end" style="fill:var(--muted)">-1</text><line x1="58" x2="546" y1="210" y2="210" style="stroke:var(--line)"/><text x="52" y="214" text-anchor="end" style="fill:var(--muted)">0</text><line x1="58" x2="546" y1="185.4" y2="185.4" style="stroke:var(--line)"/><text x="52" y="189.4" text-anchor="end" style="fill:var(--muted)">1</text><line x1="58" x2="546" y1="160.8" y2="160.8" style="stroke:var(--line)"/><text x="52" y="164.8" text-anchor="end" style="fill:var(--muted)">2</text><line x1="58" x2="546" y1="136.2" y2="136.2" style="stroke:var(--line)"/><text x="52" y="140.2" text-anchor="end" style="fill:var(--muted)">3</text><line x1="58" x2="546" y1="111.5" y2="111.5" style="stroke:var(--line)"/><text x="52" y="115.5" text-anchor="end" style="fill:var(--muted)">4</text><line x1="58" x2="546" y1="86.9" y2="86.9" style="stroke:var(--line)"/><text x="52" y="90.9" text-anchor="end" style="fill:var(--muted)">5</text><line x1="58" x2="546" y1="62.3" y2="62.3" style="stroke:var(--line)"/><text x="52" y="66.3" text-anchor="end" style="fill:var(--muted)">6</text><line x1="77.3" x2="77.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="77.3" y="259" text-anchor="middle" style="fill:var(--muted)">0</text><line x1="141.5" x2="141.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="141.5" y="259" text-anchor="middle" style="fill:var(--muted)">1</text><line x1="205.7" x2="205.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="205.7" y="259" text-anchor="middle" style="fill:var(--muted)">2</text><line x1="269.9" x2="269.9" y1="242" y2="246" style="stroke:var(--muted)"/><text x="269.9" y="259" text-anchor="middle" style="fill:var(--muted)">3</text><line x1="334.1" x2="334.1" y1="242" y2="246" style="stroke:var(--muted)"/><text x="334.1" y="259" text-anchor="middle" style="fill:var(--muted)">4</text><line x1="398.3" x2="398.3" y1="242" y2="246" style="stroke:var(--muted)"/><text x="398.3" y="259" text-anchor="middle" style="fill:var(--muted)">5</text><line x1="462.5" x2="462.5" y1="242" y2="246" style="stroke:var(--muted)"/><text x="462.5" y="259" text-anchor="middle" style="fill:var(--muted)">6</text><line x1="526.7" x2="526.7" y1="242" y2="246" style="stroke:var(--muted)"/><text x="526.7" y="259" text-anchor="middle" style="fill:var(--muted)">7</text><line x1="58" x2="546" y1="242" y2="242" style="stroke:var(--muted)"/><text x="302" y="280" text-anchor="middle" style="fill:var(--ink)">Last digit of the umask</text><text transform="translate(14 146) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">Others digit of new files</text><line x1="58" x2="546" y1="210" y2="210" style="stroke:var(--muted);stroke-dasharray:4 4"/><circle cx="77.3" cy="62.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="141.5" cy="62.3" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="205.7" cy="111.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="269.9" cy="111.5" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="334.1" cy="160.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="398.3" cy="160.8" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="462.5" cy="210" r="4.5" style="fill:var(--c-blog);opacity:1"/><circle cx="526.7" cy="210" r="4.5" style="fill:var(--c-blog);opacity:1"/><path d="M77.3 62.3L141.5 86.9L205.7 111.5L269.9 136.2L334.1 160.8L398.3 185.4L462.5 210L526.7 234.6" style="fill:none;stroke:var(--c-tools);stroke-width:2;stroke-linejoin:round;stroke-dasharray:5 4"/><circle cx="63" cy="36" r="4" style="fill:var(--c-blog)"/><text x="74" y="40" style="fill:var(--muted)">Real rule (bits removed)</text><line x1="256.8" x2="268.8" y1="36" y2="36" style="stroke:var(--c-tools);stroke-width:2;stroke-dasharray:5 4"/><text x="272.8" y="40" style="fill:var(--muted)">Plain subtraction (wrong)</text><text class="fibub-mark" x="546" y="280" text-anchor="end" style="fill:var(--ink);opacity:.5;font:600 11px system-ui,sans-serif">fibub.com</text></svg><figcaption>Files start at 6 (rw-) for others. umaskFile() from the tool switches off the umask's bits; subtraction is shown only to compare. They differ whenever the umask digit is odd.</figcaption></figure>
<!-- /fig:umask -->

We also fixed a display slip: asking for new folders of 070 showed the file mode as "60", not "060".

## Where it is used

- **Web hosting.** Pages and images are usually 644 and folders 755, so the web server can read them but not change them.
- **SSH keys.** The SSH program refuses a private key that others can read; 600 fixes it.
- **Shared drives.** Setgid on a team folder keeps every new file in the team's group.

## Common mistakes

- **Reaching for 777.** It lets anyone on the machine replace your file. Give access to the user or group that needs it instead.
- **Forgetting x on folders.** A folder set to 644 cannot be entered, even by its owner. Folders almost always need x where they need r.
- **Using -R with a file mode.** `chmod -R 644` on a folder removes x from every subfolder too. Set folders and files separately.
- **Treating the umask as subtraction.** Work bit by bit, or let the helper do it.

## Questions people ask

**What is the difference between chmod and chown?** chmod changes what each kind of person may do; chown changes who the owner and group are.

**Does Windows use these numbers?** Not natively; it uses access control lists.
