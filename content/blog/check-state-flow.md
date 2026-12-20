---
title: "AI writes code fast. Verification is the real bottleneck."
description: "Verifying AI-written code is the real bottleneck today. Nstack's check-state-flow tests every order of events in under a second, generates an SVG map of your app and explains every timing bug in plain English."
date: "2026-12-20"
cover: "/blog/check-state-flow/example-3-last-item-oversell.png"
tags: ["nstack", "agents", "testing", "verification"]
---

AI coding agents can write a feature, its database changes and its tests in minutes.

Trusting that code before real users hit it is the hard part.

Ordinary unit tests and pull request reviews check the happy path (the normal order where everything goes right). They miss timing bugs, where two normal actions happen in an unlucky order.

So I built `check-state-flow` in [Nstack](https://github.com/svennijhuis/nstack), my open-source toolkit of skills for AI coding agents. Point your agent at any flow in your app. In under a second, the skill tests every possible order of events, automatically generates an SVG diagram of every reachable state and explains each bug it finds in plain English.

![SVG flow diagram generated automatically by the check-state-flow skill showing how two customers buying the last item at the same time oversells the stock](/blog/check-state-flow/example-3-last-item-oversell.png)

## The problem: normal tests miss unlucky timing

Look at the diagram above. That is an SVG generated straight by `check-state-flow` for a flow almost every web shop has: the last item in stock.

Your shop has 1 item left. Anna clicks **Buy**. At the exact same moment Ben clicks **Buy**. Both orders check "Is there still stock? Yes!" before the stock count drops to zero.

If Anna buys first, the item goes to Anna. If Ben buys first, the item goes to Ben. Normal tests pass every single time.

When both click at once, both orders go through and your shop sells an item it does not have. The safe paths sit on the left and right. The blue path down the middle shows the exact sequence that lands in the red **Sold twice, only 1 in stock** box, breaking the stock rule (`NeverOversellStock`).

You do not draw this chart yourself. The skill generates the SVG automatically and explains every bug path in plain English.

The same bug class shows up everywhere:

- **Cancelled order still ships.** A customer clicks **Cancel** while the warehouse clicks **Ship**. Both see **Paid**, so the customer gets the refund and the package for free.
- **Double charge on retry.** A customer taps **Pay** on a slow phone connection and retries while the first payment is still running. Both attempts see **Unpaid** and charge the card twice.

## Once you can see the bug, you can fix it

Timing bugs are hard to fix when they are buried across five files and nobody can picture how they happen.

Once `check-state-flow` draws the red box and explains why the rule broke, you stop guessing.

You hand that exact bug path straight back to your coding agent. Have it add the missing lock or atomic check, write a regression test (an automated test that makes sure the bug cannot come back) and run `check-state-flow` again.

When every red box is gone from the generated diagram, you know that failure path is closed.

## Copy this into your agent right now

You do not need to learn math-heavy tools or run scripts by hand. Install the skill once, then paste one line into your coding agent:

```text
Check the checkout and inventory flow for timing bugs
```

Swap in whatever matters most in your app: refunds, subscriptions, bookings or webhooks.

To install in Claude Code:

```bash
claude plugin marketplace add svennijhuis/nstack
claude plugin install nstack@nstack
```

It also works in Codex, GitHub Copilot and Cursor. All install commands are in the [Nstack README](https://github.com/svennijhuis/nstack).

After you fix a bug or ship a new feature, ask your agent:

```text
Did my feature break the order flow?
```

`check-state-flow` tracks which commit and files it checked last time. It reads `git diff`, updates the model for your new code and warns you right away if a new bug slipped in.

## How it works (and why it is not only AI)

If you ask an AI to review a pull request for timing bugs, you get a best-effort guess. Sometimes it spots a missing lock. Sometimes it misses a four-step bug and tells you everything looks fine.

Using AI alone to verify AI-written code repeats the same weakness twice.

`check-state-flow` splits the work into what AI is good at and what a dedicated state explorer is good at:

1. **AI reads your app.** Your coding agent finds every route, webhook, background job and button that can change a record. It turns those rules into a small state model (a compact map of every state and action in that flow).
2. **A bundled state explorer checks every order of events.** Once the model exists, the AI steps back. A small, self-contained state-space explorer bundled in the skill walks every reachable state one step at a time with zero guessing and zero network calls. Give it the same model and it returns the exact same answer every time.
3. **The skill draws the SVG and explains every bug.** When a rule breaks, the skill renders the color-coded SVG automatically, explains the bug path in plain English, checks whether it reproduces in your real code and writes a regression test for every confirmed bug.

Out of the box, it checks six everyday rules:

- **No lost updates.** Two requests editing the same record at once cannot silently overwrite each other.
- **Safe retries.** Clicking a button twice or retrying a slow request is safe.
- **No illegal status changes.** A record can never jump to a status your business rules forbid.
- **No half-written data.** A crash halfway through a multi-step update leaves no broken partial state behind.
- **Permission checks on every step.** Every route a user can reach checks who is allowed to call it.
- **No stale reads.** Users never see outdated cached data after an update.

## What it changed for me

I expected `check-state-flow` to catch mistakes in code that AI wrote for me. What surprised me is how many real bugs it pulled out of existing code that was written long before AI, by people (me included) who were sure it worked.

I can now verify a tricky flow in minutes instead of tracing edge cases in my head. That gives me real confidence in what I ship, which means I ship faster too.

The idea of bundling a state checker inside an agent skill and rendering a state chart came from the `statechart` skill in pstack, which I credit in the Nstack repo. I built my own version so I could understand every line of the checker, bake in my six default rules and add automatic `git diff` re-checks so models do not rot.

## Bottom line

AI writes code fast. That only helps if you can trust what it ships.

How many critical flows in your app has anyone actually checked for timing bugs?

Install `check-state-flow` from [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack), pick the trickiest flow in your repo and run it today.
