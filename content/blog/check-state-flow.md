---
title: "AI writes code fast. Verification is the real bottleneck."
description: "AI can generate features in minutes. Trusting that code before it hits production is the hard part. How nstack's check-state-flow catches double charges, refunded orders that still ship and stuck states before merge."
date: "2026-12-20"
cover: "/blog/check-state-flow/visual-1-not-only-ai.png"
tags: ["nstack", "model-checking", "agents", "testing"]
---

Writing code is no longer the slow part of building software. Verification is.

AI coding agents can generate a new feature, its database changes and its unit tests in minutes. The real bottleneck moved to a harder question: can you trust the code that AI generated before you ship it to customers?

Code reviews and ordinary unit tests catch syntax errors, broken types and bugs on the normal happy path. They miss timing bugs. What happens when a customer clicks Cancel at the exact second the warehouse marks an order as Shipped? What happens when a slow phone connection retries a checkout payment twice? What happens when a background job crashes halfway through updating a booking?

Those bugs rarely look wrong when you read a pull request line by line. They only show up when two events happen in an unlucky order.

## What these bugs actually cost a business

When a timing bug slips into production, it does not show up as a neat error message. It shows up as real business damage:

- **Double-charged customers** when a payment retry runs twice and the second charge is not blocked.
- **Free products shipped out the door** when an order gets refunded while the warehouse is still packing it.
- **Stuck bookings and orders** that stay in "processing" forever until someone fixes the database by hand.
- **Support tickets and lost trust** because customers see stale statuses or broken account state.

Every team using AI coding agents feels this tension. AI helps you ship faster. Without better verification, shipping faster also means shipping subtle edge-case bugs faster.

That is why I built `check-state-flow` in [nstack](https://github.com/svennijhuis/nstack). It gives teams a repeatable way to verify stateful code before merge, so you can keep AI's speed without taking on silent production risk.

## What check-state-flow does

You point `check-state-flow` at one business object in your codebase that stores state: an order, a payment, a booking, or a subscription.

It does not test one endpoint in isolation. It looks at every place in your code that can change that object: API endpoints, webhooks, background jobs, queue workers and admin actions.

Then it checks every possible order in which those actions can happen against six default rules:

- **No lost updates.** Two people or two requests editing the same record at once cannot silently overwrite each other.
- **Safe retries.** Sending the same request twice is safe, including creates that have no request id.
- **No illegal status changes.** A record can never jump to a status the business rules forbid.
- **No half-written data.** A failure halfway through a multi-step update leaves no broken partial state behind.
- **Permission checks on every step.** Every route a user can reach checks authorization.
- **No stale or half-written reads.** A read never returns old cached data after an update or delete, a soft-deleted row, or data from a write still in flight.

When a rule breaks, `check-state-flow` prints the shortest sequence of steps that triggers the bug, draws a visual flow chart showing where it fails and replays that exact path against your real code to write a regression test.

## Why this is not only AI

If you ask an LLM to review a pull request for race conditions, you get a best-effort guess. Sometimes it catches a missing lock. Sometimes it misses a four-step timing bug, tells you the diff looks fine and moves on.

Using AI alone to check AI-generated code repeats the same weakness twice.

`check-state-flow` splits the work into two parts: what AI is good at vs. what a real checking engine is good at.

![AI-only review compared with check-state-flow's AI modeling plus Java model checking](/blog/check-state-flow/visual-1-not-only-ai.png)

The AI reads your codebase to find every write path, status value and failure handler. It translates that behavior into a small Java model. Reading unfamiliar code across files fast is what LLMs do well.

Once that model exists, the AI steps back. A bundled Java checker explores every reachable state one step at a time. There is no prompt, no temperature and no guessing during the check.

Give it the same model and it checks the exact same state graph and gives the exact same answer every time. It starts from the beginning and walks outward, so any bug path it prints is the shortest way to break the rule.

Then the AI comes back for the final step: replaying the broken path against your real application code and turning confirmed bugs into automated regression tests. The checker proves the bug exists in the flow. The test proves it exists in your code.

If you want to inspect the checker itself, the source is in [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack).

## A 10-second example: customer cancels while the warehouse ships

Here is a real-world bug that both product leads and engineers recognize right away.

A customer has a **Paid** order. Two actions can change it: the customer can click **Cancel**, which refunds the order, or the warehouse can click **Ship**, which dispatches the package.

Both actions do the same simple check: "Is this order still Paid? Good, proceed."

Normal unit tests pass every time. If the customer cancels first, the order ends up Cancelled and refunded. If the warehouse ships first, the order ends up Shipped.

Now run `check-state-flow` on that exact flow. The model describes the order and one plain business rule: an order must never be both shipped and refunded.

In a fraction of a second, the checker explores every reachable state and catches the exact bug:

1. The order starts as **Paid**.
2. The customer clicks **Cancel**. The cancel path reads **Paid**.
3. Before the refund finishes, the warehouse starts **Shipping**. The ship path also reads **Paid**.
4. Both requests proceed. One refunds the customer. The other ships the package.

The customer gets a full refund and a free package.

### The flow chart check-state-flow generates

Raw logs are hard to read in a pull request or a team meeting. That is why the checker also draws a flow chart with plain-English labels.

The chart marks the shortest bug path with blue arrows. A red box means every state in that box breaks the rule. An orange box means some states in that box break the rule.

Below is the actual chart generated by `check-state-flow` for the order example above:

![Real flow chart generated by check-state-flow showing how a customer cancelling while the warehouse ships ends in Shipped and refunded](/blog/check-state-flow/visual-3-counterexample-trace.png)

Anyone on the team (developer, reviewer, or product manager) can look at that chart for five seconds and see the two safe paths on the sides (`Cancelled and refunded` and `Shipped`) plus the blue bug paths meeting in the red box at the bottom: **Shipped and refunded**.

The example model and the chart generator live in [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack) if you want to open the real files.

## How to use it in your own repo

You do not run the checker by hand. You install the skill, then ask your coding agent in plain English.

**1. Grab the skill** from [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack).

Claude Code:

```bash
claude plugin marketplace add svennijhuis/nstack
claude plugin install nstack@nstack
```

Codex:

```bash
codex plugin marketplace add svennijhuis/nstack
codex plugin add nstack@nstack
```

GitHub Copilot:

```bash
copilot plugin marketplace add svennijhuis/nstack
copilot plugin install nstack@nstack
```

Cursor: clone the repo into `~/.cursor/plugins/local/nstack`, reload the window and open Customize. You can also copy `nstack/skills/*` into your user skills folder.

**2. Check one flow.** Open the repo and type one of these:

```text
/check-state-flow
```

```text
check the order state flow
```

Swap in the resource you care about, such as a payment or a booking.

**3. Read what comes back.** You get a plain-English report, the color-coded flow chart and a regression test for every confirmed bug. If you want the Java checker or the example model, those files are in the GitHub repo.

**4. Re-run after a change.** After you add a feature or fix a bug, ask:

```text
did my feature break the order flow?
```

The skill looks at what changed since the last check and verifies the flow again.

## How check-state-flow works under the hood

The skill lives in [svennijhuis/nstack](https://github.com/svennijhuis/nstack). Its checker is a single Java program that explores every reachable state, the same search method used by TLA+ and TLC. It uses zero network access while checking.

![End-to-end pipeline of check-state-flow Full Check and Regenerate Mode](/blog/check-state-flow/visual-2-state-flow-pipeline.png)

During a full check, the skill follows a strict sequence:

1. **Map the resource from real code.** The agent searches the repo for every writer touching the resource, every status value and every handled or possible failure, such as timeouts, conflicts, retries and crashes between writes.
2. **Write a small model of the flow.** Each state is a snapshot of the resource. Equal snapshots collapse into one node. Multi-step writes are split so two clients can overlap at every boundary.
3. **Prove the rules can fail.** The model includes a happy-path check so an empty or broken model cannot pass by doing nothing. The skill also forces each passing rule to fail on purpose, so a rule never passes by accident. Weakening a rule to make a check pass is forbidden.
4. **Replay against real code.** A model bug only counts once it is replayed against your real application code. Every confirmed bug becomes a regression test.

`check-state-flow` also plugs into `nstack`'s `code-audit` skill as the state auditor, so branch reviews automatically run it when a change touches stored state.

## Why state models usually rot (and how regeneration fixes it)

Most teams that try formal specs quit for one reason: models rot.

You write a model during a big sprint. Two months and twenty pull requests later, someone adds a new webhook, a retry queue, or a new status. Nobody updates the model by hand, so it turns into stale documentation that everyone ignores.

`check-state-flow` avoids this with a built-in **Regenerate** mode.

Every run records the commit the model matched, the files it covered and the rules it checked.

When you run the skill again on a later branch, it does not start from zero:

1. It re-runs the stored model first and checks whether the checker itself changed.
2. It runs `git diff` from the last synced commit to the current branch, limited to the covered files and files changed since that commit.
3. It classifies every change into one of five buckets:
   * **No effect:** formatting or code outside the model's flow.
   * **Code moved:** a covered function was renamed, split, or moved, so the skill follows it.
   * **Model no longer matches:** a single step became two steps, a branch changed, or a new writer or status appeared.
   * **Rule changed on purpose:** only allowed when a test, commit message, or doc matching the code states the promise changed.
   * **Rule may be broken:** the code changed with no stated rule change, so a failure counts as a bug.
4. It updates the model, re-runs the checker and replays any broken path. Every rule gets a clear verdict: in sync, updated, new, fixed, bug, or regression, naming the exact commit that broke it.

Because regeneration works straight from `git diff`, keeping your state model accurate takes minutes instead of a manual rewrite.

## Why I built my own instead of using pstack's statechart

The idea of bundling a model checker inside an agent skill and rendering the output as a state chart came from the `statechart` skill in pstack. I credit pstack and pele in the nstack repo.

I still chose to write my own checker and skill in `nstack` instead of just installing `statechart`. Four reasons drove that decision:

1. **I want to understand how it works under the hood.** If a verification tool tells me my backend is safe, I do not want it to be a black box. Writing the checker myself forced me to understand state exploration, bounds and how lost updates should be modeled.
2. **I can fix or adapt it right away.** When something misses an edge case or hits a snag in one of my repos, I do not have to wait for an upstream fix. I update the checker, add a test case and confirm the output stays the same on every run.
3. **With AI, building and maintaining a small tailored skill is fast.** Maintaining a focused Java checker with its own tests used to be a big side project. With coding agents, it is small, clean and cheap to keep sharp.
4. **I can shape the workflow around my own repos.** I wanted specific default rules, a regenerate loop based on `git diff` and clean integration with `nstack`'s `code-audit` skill.

Learning from strong open-source skills and building your own version is often the fastest way to get both understanding and control.

## Try it yourself

`check-state-flow` is open source (MIT) at [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack). Install it in Claude Code, Codex, Cursor or GitHub Copilot, then open a repo with stateful backend code.

First check:

```text
check the order state flow
```

After a change:

```text
did my feature break the order flow?
```

Let the AI build the model. Let the model checker prove what your code actually does.
