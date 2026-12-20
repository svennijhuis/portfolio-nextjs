---
title: "AI writes code fast. Verification is the real bottleneck."
description: "Verifying AI-written code is the real problem today. Here is one concrete tool I built for it: Nstack's check-state-flow, which generates an SVG state map of your app, explains every timing bug in plain English and helps you fix it before launch."
date: "2026-12-20"
cover: "/blog/check-state-flow/example-3-last-item-oversell.png"
tags: ["nstack", "model-checking", "agents", "testing"]
---

AI coding agents can write a new feature, its database changes and its unit tests in minutes. Trusting that code before real users hit it is the hard part.

Ordinary unit tests and pull request reviews check the happy path. They miss timing bugs, where two normal actions happen in an unlucky order.

This is one concrete solution I built for that problem: `check-state-flow` in [Nstack](https://github.com/svennijhuis/nstack). Point your coding agent at a flow in your app, such as an order, a payment or a booking. In milliseconds, the skill tests every possible order of events, automatically generates an SVG diagram of every reachable state and explains each bug it finds in plain English.

## Example 1: Last item in stock, two customers click Buy at the same time

Your shop has 1 item left. Anna clicks **Buy**. At the same moment Ben clicks **Buy**. Both orders check "Is there still stock? Yes!" before the stock count goes down.

Normal tests pass every time. If Anna buys first, the item goes to Anna. If Ben buys first, it goes to Ben. When both click at once, both orders go through and your shop sells an item it does not have. `check-state-flow` explored all 9 reachable states in under 50 milliseconds, generated this exact SVG diagram and explained how the stock rule (`NeverOversellStock`) breaks:

![SVG flow diagram generated automatically by the check-state-flow skill showing how two customers buying the last item at the same time oversells the stock](/blog/check-state-flow/example-3-last-item-oversell.png)

The safe paths end in **Sold to Anna** or **Sold to Ben**. The blue path down the middle shows how both see 1 in stock and end in the red **Sold twice, only 1 in stock** box, leaving you with a cancelled order and an unhappy customer. You do not draw this chart yourself: the skill generates the SVG straight from the check and walks you through what broke.

## Example 2: Customer cancels while the warehouse ships

The same pattern breaks everyday order flows. A customer has a **Paid** order. Two actions can happen next: the customer clicks **Cancel** for a refund, or the warehouse clicks **Ship**. Both check "Is this order still Paid? Great, go ahead."

When both happen at the same moment, both sides see **Paid** and break the rule that an order can never be both shipped and refunded (`NeverShipAndRefund`). Here is the SVG that `check-state-flow` generates for that flow:

![SVG flow diagram generated automatically by the check-state-flow skill showing how a customer cancelling while the warehouse ships ends in Shipped and refunded](/blog/check-state-flow/example-1-cancel-vs-ship.png)

The two safe paths sit on the sides. The blue path runs straight into the red **Shipped and refunded** box, where the customer gets the refund and the package for free. The exact same bug class shows up on payment retries too: a customer taps **Pay** twice on a slow phone connection and gets charged twice.

## Once you can see the bug, you can fix it

That generated SVG and plain-English explanation are the whole point. Timing bugs are hard to fix when they are buried inside five files of code and nobody can picture how they happen. Once `check-state-flow` shows you the exact sequence that turns a box red and explains why the rule broke, you do not have to guess what went wrong.

You hand that bug path straight back to your coding agent, have it add the missing lock or atomic check, write a regression test for that exact sequence and run `check-state-flow` again. When every red box is gone from the generated diagram, you know that specific failure path is closed.

## What it changed for me

I expected `check-state-flow` to catch mistakes in code that AI wrote for me. What surprised me is how many real bugs it pulled out of existing code that was written long before AI, by people (me included) who were sure it worked.

It also changed how fast I work. I can verify a tricky flow in minutes instead of trying to trace every edge case in my head. That gives me real confidence in what I ship, which means I ship faster too.

## How check-state-flow works (and why it is not only AI)

If you ask an AI to review a pull request for timing bugs, you get a best-effort guess. Sometimes it spots a missing lock. Sometimes it misses a four-step bug and tells you everything looks fine. Relying on AI alone to verify AI-written code repeats the same weakness twice.

`check-state-flow` splits the job into what AI is good at and what a dedicated state-space explorer is good at:

1. **AI reads your app.** Your coding agent finds every place that can change an order, payment or booking: endpoints, webhooks, background jobs and admin buttons. It turns those rules into a small state model.
2. **A bundled state explorer tests every order of events.** Once the model exists, the AI steps back. A small, self-contained state-space explorer bundled in the skill walks every reachable state one step at a time with zero guessing and zero network calls. Give it the same model and it returns the exact same answer every time, always printing the shortest path to a bug.
3. **The skill generates the SVG and explains every bug.** When a rule breaks, the skill renders the color-coded SVG diagram automatically, explains the bug path in plain English, checks whether that exact sequence reproduces in your real app and writes a regression test for every bug it confirms.

Out of the box, it checks six everyday rules:

- **No lost updates.** Two requests editing the same record at once cannot silently overwrite each other.
- **Safe retries.** Clicking a button twice or retrying a slow request is safe.
- **No illegal status changes.** A record can never jump to a status your business rules forbid.
- **No half-written data.** A crash halfway through a multi-step update leaves no broken partial state behind.
- **Permission checks on every step.** Every route a user can reach checks who is allowed to call it.
- **No stale reads.** Users never see outdated cached data after an update.

## How to use it in your own repo

You do not need to learn math-heavy verification tools or run scripts by hand. Install the skill, then talk to your coding agent in plain English.

**1. Install the skill.** In Claude Code:

```bash
claude plugin marketplace add svennijhuis/nstack
claude plugin install nstack@nstack
```

It also works in Codex, GitHub Copilot and Cursor. All install commands are in the [Nstack README](https://github.com/svennijhuis/nstack).

**2. Check one flow.** Open your project and run `/check-state-flow`, or just tell your agent which flow to verify:

```text
check the order state flow
```

Swap in whatever matters in your app, such as a payment, a subscription or a booking.

**3. Fix what turns red, then re-run after changes.** Most state models rot because nobody updates them after the first sprint. `check-state-flow` tracks which commit and files it checked last time. After you fix a bug or add a feature, just ask:

```text
did my feature break the order flow?
```

It checks what changed in `git diff`, updates the model for the new code and tells you right away if a new bug slipped in.

## Why I built my own version

The idea of bundling a state checker inside an agent skill and rendering the result as a state chart came from the `statechart` skill in pstack, which I credit in the Nstack repo. I built my own version in Nstack so I could understand every line of the checker, bake in my six default rules and add automatic `git diff` re-checks so models stay up to date as a repo evolves.

## Try it yourself

`check-state-flow` is open source (MIT) at [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack). Install it in your coding agent and point it at the trickiest flow in your app.

Let AI write the code fast. Let a real state explorer catch the edge cases before your users do.
