---
name: Lambda calculus
num: 4393
shelf: science
code: T2093
section: computer-science
title: "Lambda calculus: reduce lambda terms step by step (free)"
summary: "Type a lambda term, watch each beta step with the redex highlighted, compare normal and applicative order, and see Church numerals, Y, de Bruijn indices and SKI."
seoTitle: "Lambda calculus reducer: step by step, free online"
status: live
ads: false
order: 4393
icon: sliders
works: offline
updated: 2026-12-08
related: [algorithm-visualiser, regex-fsm-visualiser, logic-gates, computing-functions]
sources:
  - "A. Church, An unsolvable problem of elementary number theory, American Journal of Mathematics 58 (1936), 345-363: the lambda calculus and the first undecidable problem."
  - "H. P. Barendregt, The Lambda Calculus: Its Syntax and Semantics (North-Holland, 1984): beta reduction, normal and applicative order, the Church-Rosser theorem, Church numerals, fixed-point combinators and SKI."
  - "N. G. de Bruijn, Lambda calculus notation with nameless dummies, Indagationes Mathematicae 34 (1972), 381-392: the indices shown in the de Bruijn line."
  - "M. Schönfinkel (1924) and H. B. Curry: the S, K and I combinators and bracket abstraction. Drawings are fibub's own."
flow:
  - { icon: sliders, label: "Type term" }
  - { icon: play, label: "Step" }
  - { icon: curve, label: "Compare" }
  - { icon: check, label: "Result" }
---

## What it does

The lambda calculus is the smallest programming language there is: just variables, functions written λx.body, and applying one thing to another. Yet Church showed in 1936 that it can compute anything a computer can. There is only one rule, beta reduction: to apply (λx.body) to an argument, put the argument in place of x inside the body. This tool lets you type a term, see its syntax tree, and reduce it one beta step at a time with the piece being rewritten (the redex) highlighted.

Numbers, true and false, pairs and even recursion are built from nothing but functions. Type `PLUS 2 3` and watch two Church numerals become 5. Type `FACT 3` and watch the Y combinator unroll a factorial. It also shows why the order of reduction matters, why careless substitution goes wrong, and how the whole language squeezes down to three combinators S, K and I. For machines that read strings see [[regex-fsm-visualiser]], for the circuits underneath see [[logic-gates]], and for the question of what can be computed see [[computing-functions]].

## How to use it

1. Pick a ready-made example or type your own term. Write λ or a backslash, the variables, a dot, then the body: `λx.x` or `\x y.x`. Application is just writing things side by side and groups to the left, so `a b c` means `(a b) c`.
2. Use **Next step**, **Back** or the slider to move through the reduction. The result card at the top already shows the final answer.
3. Switch between **Normal order** and **Applicative order**, and between **Safe renaming** and **Naive** substitution.
4. Read the comparison table, the de Bruijn form and the SKI translation underneath. Download the tree as a PNG or the steps as text.

## What each setting does

- **Capital names**: PLUS, TIMES, POW, SUCC, PRED, SUB, ISZERO, TRUE, FALSE, AND, OR, NOT, IF, PAIR, FST, SND, I, K, S, Y, Z, OMEGA and FACT are ready-made terms written out in the lambda calculus. Numbers such as 3 are Church numerals (up to 200). Single lower-case letters are variables, so `xy` means x applied to y.
- **Normal order** contracts the leftmost, outermost redex. It finds a normal form whenever one exists.
- **Applicative order** contracts the innermost redex first, like a language that evaluates arguments before calling a function. It can loop where normal order finishes.
- **Safe renaming** renames a bound variable when needed so a free variable is not captured; the page tells you when it does (y becomes y1). **Naive** skips that and shows the bug.
- **Step limit** stops terms that never end. The run also stops if a term grows too large.

## Worked example

`PLUS 2 3` is `(λm n f x.m f (n f x)) (λf x.f (f x)) (λf x.f (f (f x)))`. Normal order takes 6 beta steps and ends at `λf x.f (f (f (f (f x))))`, the Church numeral 5. `PRED 3` takes 11 steps to reach 2. `FACT 3` takes 694 steps, passing through the fixed-point combinator, to reach the numeral 6. The term `(λx.y) Ω` takes 1 step in normal order (the function throws its argument away) and never finishes in applicative order, because Ω = (λx.x x)(λx.x x) reduces to itself for ever.

## When it breaks

- **Ω has no normal form.** Each step gives back the same term; only the step limit stops it.
- **Applicative order loops where normal order finishes**, as on `(λx.y) Ω`. The same happens for `FACT 3`, since Y unfolds before its argument is used.
- **Naive substitution captures variables.** `(λx.λy.x) y` should give a function that always returns the free y, written `λy1.y`. Without renaming it gives `λy.y`, the identity: a different function.
- **Size limits.** Terms that grow beyond a few thousand nodes stop the run, and trees are drawn only up to 70 nodes.

## FAQs

**Why does POW 5 0 give λx.x and not the numeral 1?** The exponent 0 returns its second argument unchanged, so the result is the identity. It behaves like 1 but is only equal to the numeral 1 after an extra rule (eta conversion).

**Is the result the same whichever order I use?** When both orders finish they agree up to renaming bound variables (the Church-Rosser theorem), but the number of steps can differ a lot.

**What are de Bruijn indices?** Each variable is replaced by the number of λs between it and its binder, so two terms that differ only by variable names get identical text.

**Does it run my term on a server?** No. Everything runs in your browser and nothing is sent anywhere.
