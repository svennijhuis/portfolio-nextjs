---
title: "Why AI code needs deterministic state-flow verification"
description: "Writing code with AI is fast. Verifying it is the bottleneck. How nstack's check-state-flow pairs AI modeling with a deterministic Java model checker to catch race conditions, lost updates and stuck states before merge."
date: "2026-12-20"
cover: "/blog/check-state-flow/visual-1-not-only-ai.png"
tags: ["nstack", "model-checking", "agents", "testing"]
---

Writing code is no longer the slow part of software engineering. Verification is.

AI coding agents can generate a feature, its migrations and its unit tests in minutes. The bottleneck moved to a harder question: can you actually trust the code that AI generated before you merge it?

Code reviews and unit tests catch syntax errors, broken types and obvious bugs on the happy path. They are bad at catching what happens when two requests hit the same order at the same millisecond, when a client retries a payment after a timeout, or when a background job runs halfway through a status change.

Those bugs do not look wrong when you read a pull request line by line. They only show up under a specific sequence of events. By the time you find them, they are already in production: a double charge, a silently overwritten update, a stuck order, or a stale read.

That is why I built `check-state-flow` in [nstack](https://github.com/svennijhuis/nstack). It helps you trust AI-generated code by pairing AI with deterministic verification instead of another AI guess.

## What check-state-flow actually does

You point `check-state-flow` at one resource in your codebase that stores state, like an order, a payment, a booking, or a subscription.

It does not test one endpoint in isolation. It models the whole resource: its statuses are the states. Every write path (endpoints, background jobs, webhooks, queue consumers, admin actions) becomes a transition between those states.

Then it checks every reachable sequence of actions against a clear set of rules:

- **No lost updates.** Two overlapping writes to the same record cannot silently overwrite each other.
- **Safe retries.** Resending the same request is safe, including creates without an idempotency key.
- **No illegal status changes.** A record can never jump to a state the domain forbids.
- **No half-written data.** A crash or failure halfway through a multi-step write leaves no broken partial state behind.
- **Permission checks on every step.** Every route a user can reach checks authorization.
- **No stale or half-written reads.** A read never returns cached stale data after an update or delete, a soft-deleted row, or data from an in-flight write.

When a rule breaks, `check-state-flow` does three things:

1. It prints the shortest sequence of steps that triggers the bug.
2. It renders a visual flow chart highlighting the exact path that failed.
3. It replays that broken path against your real code and turns confirmed bugs into regression tests right next to your existing test suite.

For engineering teams and product leads, the value is straightforward. You stop relying on "looks good to me" reviews for stateful backend code. You catch expensive concurrency and retry bugs before merge. You also leave behind automated regression tests that prove the fix works.

## Why this is not only AI

If you ask an LLM to review a pull request for race conditions, you get a probabilistic guess. Sometimes it spots a missing lock. Sometimes it misses a three-step interleaving between a webhook and a retry, tells you the diff looks clean and moves on.

Using AI alone to verify AI-generated code repeats the same weakness twice.

`check-state-flow` splits the job into two parts: what AI is good at vs. what a deterministic engine is good at.

![Probabilistic AI-only review compared with check-state-flow's AI modeling plus deterministic BFS model checking](/blog/check-state-flow/visual-1-not-only-ai.png)

The AI reads your codebase to find every write path, status value and failure handler. It then translates that behavior into a small Java model (`Model.java`). That part uses the strength of an LLM: reading unfamiliar code across files fast and structuring it.

Once `Model.java` exists, the AI steps back. A bundled Java program (`ModelCheck.java`) compiles the model and explores every reachable state breadth-first. There is no prompt, no temperature and no guessing during verification.

Given the same model, `ModelCheck.java` explores the exact same state graph and produces the exact same result every single time. Because it searches breadth-first, any counterexample it finds is guaranteed to be the shortest path to the bug.

Then the AI comes back for the last mile: replaying the counterexample against the real application code and writing a real regression test. The model checker proves the bug exists in the design. The regression test proves it exists in the code.

## How check-state-flow works under the hood

The skill lives in `skills/check-state-flow/` inside [svennijhuis/nstack](https://github.com/svennijhuis/nstack) and runs in Claude Code, Codex, Cursor and GitHub Copilot.

Its verification engine is `scripts/ModelCheck.java` (a single-file explicit-state model checker in Java, using the same breadth-first search method as TLA+ and TLC by Leslie Lamport). The checker needs a JDK 17 or newer and uses zero network access while checking. If your machine has no JDK 17+, `scripts/get-jdk.sh` downloads a pinned, sha256-verified JDK 21 into a local cache folder outside your repo without installing anything system-wide.

![End-to-end architecture pipeline of check-state-flow Full Check and Regenerate Mode](/blog/check-state-flow/visual-2-state-flow-pipeline.png)

Here is what happens during a full run on a resource:

1. **Map the resource from real code.** The agent searches the checkout (using parallel read-only subagents when available) for three lists: every code path that writes the resource, every status value in code or database checks and every handled or possible failure (timeouts, conflicts, retries, crashes between writes).
2. **Write an immutable Java model.** The agent copies `references/example-model.java` into a scratch folder outside the repo and implements `ModelCheck.Spec<State>`. Each state is an immutable Java `record`, so two identical states collapse into one node in the search graph. Every multi-step write is split into separate steps (read, check, write) so the checker can interleave two clients at every boundary.
3. **Define rules and reachability goals.** The model declares `rules()` (the six default invariants plus any domain rules from your code or design) and `mustReach()` (including a plain happy path so a broken model cannot pass by doing nothing). Inferred rules are marked `assumed` in `notes.md` for a human to confirm. The skill forbids weakening a rule to make a check pass.
4. **Compile, explore and verify rules can fail.** `scripts/run.sh` (or `scripts/run.ps1` on Windows) compiles `ModelCheck.java` and `Model.java`. It runs the breadth-first search and writes `report.md`, `chart.mmd` and `chart.svg`. The skill also verifies that passing rules can actually fail using deliberate mutation flags (`-Dbreak`), so a rule never passes by accident.
5. **Replay every broken path as a regression test.** The agent replays every printed counterexample against the real codebase. Confirmed bugs become regression tests right next to the resource's existing tests.
6. **Save the audit trail.** The model, chart, report and `notes.md` are saved under `docs/check-state-flow/<resource>/`.

`check-state-flow` also plugs into `nstack`'s `code-audit` skill as the state auditor, so branch reviews automatically run it when a change touches stored state.

## A concrete walkthrough: two people edit one order

To see how the checker and the flow SVG work in practice, look at `references/example-model.java` bundled inside the skill.

It models a classic backend bug: Alice and Bob can both open and save the same order. Each client has three phases (`IDLE`, `READ`, `SAVED`) and remembers the `versionRead` it saw when it opened the order.

```java
record Client(Phase phase, int versionRead) {}

record State(int version, int saves, Client alice, Client bob) {}
```

When a client saves, the buggy code writes `client.versionRead() + 1` without checking whether the order changed in the meantime. The model defines one rule and one happy-path goal:

```java
@Override
public Map<String, Predicate<State>> rules() {
    return Map.of("NoLostUpdate", state -> state.version() == state.saves());
}

@Override
public Map<String, Predicate<State>> mustReach() {
    return Map.of("HappyPath", state -> isFinished(state) && state.version() == 2);
}
```

Notice how `NoLostUpdate` is modeled. It does not check whether a version column exists. It checks whether `version` equals total `saves`. If a writer overwrites an update it never read, `saves` goes up while `version` stays behind. The rule breaks right away.

A happy-path test passes easily: Alice opens and saves (`version=1, saves=1`), then Bob opens and saves (`version=2, saves=2`).

When `scripts/run.sh` runs `ModelCheck.java`, the breadth-first search explores both clients interleaving and finds the shortest counterexample in four steps:

1. Alice opens the order (`versionRead = 0`).
2. Bob opens the order (`versionRead = 0`).
3. Alice saves (`version = 1, saves = 1`).
4. Bob saves using his stale `versionRead = 0` (`version = 1, saves = 2`). `NoLostUpdate` breaks because Alice's save was silently overwritten.

### How check-state-flow generates the flow SVG

Humans do not want to read raw state dumps to understand a race condition. `ModelCheck.java` turns the explored state space into a Mermaid `stateDiagram-v2` file called `chart.mmd`, using plain-English labels from `chartLabel(state)` and visual groups from `chartGroup(state)` (`Editing` and `Saving`).

It also writes `%% bugPath` comments into `chart.mmd` listing the exact arrows on each counterexample path.

Then `scripts/run.sh` invokes `scripts/render-svg.mjs`:

```bash
node render-svg.mjs chart/chart.mmd "$(bash get-pele.sh)"
```

`get-pele.sh` fetches a pinned, sha256-verified copy of [pele](https://pele.run) 1.9.0. `render-svg.mjs` renders `chart.mmd` into `chart.svg`. It then reads the `%% bugPath` comments to add a `bugPath` class to those specific SVG edges and edge labels (something plain Mermaid cannot style) and injects a light and dark stylesheet.

The result is a single `chart.svg` with clear visual rules:

- **Red box:** every state in that box breaks the named rule.
- **Orange box:** some states in that box break the rule.
- **Blue border and blue arrows:** the shortest counterexample path printed in `report.md`.

![Generated flow SVG example for example-model.java showing the 4-step NoLostUpdate counterexample path](/blog/check-state-flow/visual-3-counterexample-trace.png)

Anyone on the team (developer, reviewer, or product owner) can open `chart.svg` and see the exact four steps that lose Alice's update in five seconds.

## Keeping models alive with regeneration

Formal verification has a well-known failure mode: models rot.

A team writes a spec once during a big design sprint. Two months and twenty pull requests later, the code has new endpoints, new retry logic and a new status value. Nobody updated the spec by hand, so it turns into stale documentation that everyone ignores.

`check-state-flow` solves this with a built-in **Regenerate** mode.

Every run saves `Model.java` and `notes.md` in `docs/check-state-flow/<resource>/`. Inside `notes.md`, the skill records:

- `sync: <commit>` (the exact git commit the model matched)
- the coverage table of files, writers, statuses and failure handlers
- `checker: <sha256sum>` of `scripts/ModelCheck.java`
- the sizes and the exact `run.sh` regenerate command

The next time you ask "did my feature break the order flow?", `check-state-flow` sees the existing `Model.java` and sync commit. Instead of rereading the entire codebase from scratch, it runs Regenerate:

1. It re-runs the stored `Model.java` first and checks whether `ModelCheck.java`'s sha256 hash changed since the last run.
2. It runs `git log` and `git diff <sync commit>..HEAD` limited to the covered files and files changed since the sync commit.
3. It classifies every code change into a clear category:
   * **No effect:** formatting or code outside the model's flow.
   * **Code moved:** a covered function was renamed, split, or moved, so the skill follows it.
   * **Model no longer matches:** a single atomic step became two steps, a branch changed, or a new writer or status appeared.
   * **Rule changed on purpose:** only allowed when a test, commit message, or doc matching the code explicitly states the promise changed.
   * **Rule may be broken:** the code changed without any stated rule change, so a failure is treated as a bug.
4. It updates `Model.java`, re-runs `ModelCheck.java` and replays broken paths. Each rule gets a concrete verdict: `in sync`, `updated`, `new`, `fixed`, `bug`, or `regression` (naming the exact commit that broke it).

Because regeneration works from `git diff`, keeping a state model synced with reality takes minutes instead of a manual rewrite.

## Why I built my own instead of using pstack's statechart

The idea of bundling a model checker inside an agent skill and rendering the result as a visual state chart came from the `statechart` skill in `cursor/plugins` (`pstack`). I credit `pstack` and `pele` directly in `docs/skills/check-state-flow/NOTICE.md`.

I still chose to write my own checker (`ModelCheck.java`) and skill in `nstack` instead of just installing `statechart`. There are four reasons:

1. **I want to understand how it works under the hood.** If a verification tool tells me my backend is safe, I do not want it to be a black box. Writing the checker myself forced me to understand breadth-first state exploration, immutable state records, bounds and how lost updates should be modeled.
2. **I can fix or change it immediately.** When something misses an edge case or hits a snag in one of my repos, I do not have to wait for an upstream change. I update `ModelCheck.java`, add a test case to `scripts/test/cases/` and run `java SelfTest.java .` to verify determinism and output.
3. **With AI, building and maintaining a small tailored skill is fast.** Maintaining a focused 1,600-line Java checker with a self-test suite used to be a big side project. With coding agents, it is small, clean and cheap to keep sharp.
4. **I can shape the workflow to fit my own repos.** I wanted specific default rules (especially lost updates, create retries without idempotency keys and stale reads), a diff-based Regenerate loop backed by `notes.md` and clean integration with `nstack`'s `code-audit` skill.

Using great open-source skills as inspiration and then building your own version is often the fastest way to get both understanding and control.

## Try it yourself

`check-state-flow` is open source (MIT) in [github.com/svennijhuis/nstack](https://github.com/svennijhuis/nstack).

Install the plugin in your coding agent:

```bash
# Claude Code
claude plugin marketplace add svennijhuis/nstack
claude plugin install nstack@nstack

# Codex
codex plugin marketplace add svennijhuis/nstack
codex plugin add nstack@nstack

# GitHub Copilot
copilot plugin marketplace add svennijhuis/nstack
copilot plugin install nstack@nstack
```

For Cursor, clone the repo into `~/.cursor/plugins/local/nstack`, reload the window and open Customize. You can also copy `nstack/skills/*` straight into your user skills folder (`~/.claude/skills/`, `~/.codex/skills/`, `~/.cursor/skills/`, or `~/.copilot/skills/`).

Then open a repo with stateful backend code and ask your agent:

- `"check the order state flow"` for a first full check.
- `"did my feature break the order flow?"` to regenerate from commits after a branch or PR.

Let the AI write the model. Let the model checker prove what your code actually does.
