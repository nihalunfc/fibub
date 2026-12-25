---
name: Search trees
num: 4390
shelf: science
code: T2090
section: computer-science
title: "Search trees: BST, AVL, red-black, treap, splay and B-tree visualiser"
summary: "Insert and delete keys and watch six kinds of search tree reshape themselves with rotations, recolouring and splits, check their rules, and compare heights against log2 n and the AVL bound."
seoTitle: "Search tree visualiser: AVL, red-black, B-tree"
status: live
ads: false
order: 4390
icon: sliders
works: offline
updated: 2026-12-08
related: [algorithm-visualiser, hash-tables, spatial-trees, big-o-plotter, sorting-networks]
sources:
  - "A. Adelson-Velsky and E. M. Landis, An algorithm for the organization of information, Doklady Akademii Nauk SSSR 146 (1962): the AVL tree and its rotations."
  - "R. Bayer, Symmetric binary B-trees: data structure and maintenance algorithms, Acta Informatica 1 (1972): red-black trees as binary forms of B-trees. R. Bayer and E. McCreight, Organization and maintenance of large ordered indexes, Acta Informatica 1 (1972): the B-tree."
  - "C. R. Aragon and R. G. Seidel, Randomized search trees, FOCS 1989: treaps. D. D. Sleator and R. E. Tarjan, Self-adjusting binary search trees, Journal of the ACM 32 (1985): splay trees."
  - "T. H. Cormen, C. E. Leiserson, R. L. Rivest and C. Stein, Introduction to Algorithms: the insertion and deletion cases used for the red-black tree. D. E. Knuth, The Art of Computer Programming vol. 3: average cost of a successful search in a random binary search tree, 2(1 + 1/n)H(n) - 3 comparisons."
  - "Heights, counts and checks on this page are measured by running the trees on your keys. The treap priorities come from a fixed hash of each key so a replay is repeatable."
flow:
  - { icon: pencil, label: "Add keys" }
  - { icon: curve, label: "Watch it" }
  - { icon: check, label: "Rules check" }
  - { icon: chart, label: "Compare" }
---

## What it does

A search tree keeps keys in order so that a search can throw away half of what is left at every step. Each node holds a key; smaller keys hang to the left, larger to the right. That only pays off when the tree is short and bushy. If keys arrive in sorted order, a plain tree grows into a path as long as the list and a search takes n steps instead of about log₂ n.

This page lets you type keys, or add random or sorted ones, and watch six trees cope. The **plain tree** never rearranges itself. The **AVL tree** keeps the two sides of every node within one level and rotates to repair it. The **red-black tree** uses colours instead: no red node touches another red, and every path has the same number of black nodes. The **treap** gives each key a random priority and keeps the tree a heap on it. The **splay tree** rotates whatever you touch to the root. The **B-tree** packs several keys in a node and splits full nodes, which is how databases and file systems keep their indexes shallow. A rules check runs after every step, and the table compares all six on the keys you have used so far. For other ways to find a key quickly see [[hash-tables]], for the same idea in two dimensions see [[spatial-trees]], and for running times in general see [[big-o-plotter]].

## How to use it

1. Pick a ready-made example, or choose a tree and type keys (whole numbers 0 to 9999, separated by commas or spaces).
2. Press **Insert**, **Delete** or **Find**. The picture changes and the list under it says what happened: each rotation, recolouring, split, borrow or merge.
3. Tap a node to read its level, colour, balance factor or priority. Orange rings mark the nodes the last step moved.
4. Read the **Rules check**. It says ok, or names the rule that has been broken.
5. Switch tree kind: your whole history of inserts, deletes and finds is replayed into the new tree, so you see the same keys in a different structure.
6. At the bottom, plot height against n for 10 to 2,000 keys.

## What each setting does

- **Tree**: which rule keeps (or does not keep) the tree short.
- **B-tree order**: the most children a node may have, 3 to 6. A node holds one fewer key than that. Order 3 is the 2-3 tree.
- **Add the next 10 in order**: continues 1, 2, 3 and so on: the worst case for a plain tree.
- **Skip the red-black delete fix-up**: runs the delete without its repair step. This is the broken case: the checker then reports that black heights differ.
- **Balance factor** (AVL): left height minus right height, so +1 means the left side is one level taller.

## Worked example

Fifteen keys given middle-first (50, 30, 70, 20, 40, 60, 80, and so on) fill a plain tree to exactly 4 levels, and the average search costs 3.27 comparisons. The same keys 1 to 12 in order give a plain tree of 12 levels. An AVL tree fed 1 to 15 rotates its way to 4 levels. Inserting 30, 10, 20 into an AVL tree makes node 30 left-heavy with a right-heavy child: the page does a left-right double rotation and 20 becomes the root.

At the bottom, the height of AVL trees on 1 to 2,000 stays at 11 levels, close to the minimum log₂(2,001) rounded up (11), while the plain tree reaches 2,000. A red-black tree of 1 to 15 has 6 levels with a black height of 3. For random insertion order a plain tree needs on average 2(1 + 1/n)H(n) - 3 comparisons for a key that is present, about 12 for 1,000 keys against log₂ 1,000 = 10.

## What goes wrong

- **Sorted keys make a plain tree a path.** Height n, search cost n. Splay trees do the same for sorted inserts, though they repay it over many later searches.
- **Deleting from a red-black tree without the fix-up breaks it.** Removing a black node leaves paths with fewer black nodes. The tree is still a valid search tree but loses its height guarantee. Delete 1 from keys 1 to 15 with the fix-up off and the checker flags it.
- **A tree is only as balanced as its rule.** A treap is balanced on average, not always. The page measures one sequence, not every possible one.

This page shows insertion, deletion and search, but not bulk loading, concurrent access or disk layout; B-tree timings are node counts, not real disk reads. Keys are whole numbers without duplicates.

## FAQs

**Which tree is best?** In memory, AVL trees are a little shorter and red-black trees do fewer rotations on insert and delete, so library maps often use red-black. Databases and file systems use B-trees because reading one wide node from disk costs the same as reading one key.

**Why 1.44 log₂ n?** The thinnest AVL tree of a given height is built from two thinner ones, so its size grows like the Fibonacci numbers, and inverting that growth gives a height of at most about 1.44 log₂ n.

**Does anything leave my device?** No. Keys stay in the page and nothing is stored.
