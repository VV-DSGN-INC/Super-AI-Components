# Ship what is merged, clear the PR backlog, make the status page true

**Date:** 2026-12-15 · **Status:** draft, awaiting Nick's review
**Plan:** `docs/superpowers/plans/2026-12-15-ship-and-catch-up.md`
**Source:** the cross-repo design-system review of 2026-12-15, measured on `main` at `1608c6a`.

## TL;DR

Every gate passes on `main`, and production is probably weeks behind it: the
Deploy workflow fails at its first step because `VERCEL_TOKEN` is not set. Nine
PRs are open, four of them drafts waiting on decisions recorded in
`docs/decisions-2026-11-21.md` that nobody has reviewed. `docs/CONTINUE.md` §1
and §7 still describe September. This spec ships `main`, drains the backlog in
a safe order, and closes the cheap ladder claims.

## What was measured (2026-12-15)

| Area                   | Measured                                                                                                                                                                                                  | Source                                                  |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| Gates                  | install, lint, format:check, typecheck, check:tokens, check:contract, test (2,674) all pass                                                                                                               | local run of the `gates` job order                      |
| Catalog                | 137 items `shipped` in the manifest                                                                                                                                                                       | `apps/docs/lib/catalog.manifest.ts`                     |
| Deploy                 | runs of 2026-11-07, 11-28, 12-09 fail: `VERCEL_TOKEN is not set`                                                                                                                                          | Actions log, Deploy workflow                            |
| Production             | not measured: the review sandbox cannot reach the site                                                                                                                                                    | `pnpm prod:diff` to run after W1                        |
| Ladder                 | `highestContiguous=00`; unmet `01.3` (six radius aliases carry literals), `01.6`, `09.5`, `10.1`                                                                                                          | `pnpm check:ladder`                                     |
| `10.1`                 | `registry/super-ai/ag-ui-chat.tsx` writes no `data-slot` (newest item, #129)                                                                                                                              | same                                                    |
| `01.6`                 | `--sidebar-primary`, `--sidebar-primary-foreground` reach no consumer                                                                                                                                     | same                                                    |
| Open PRs               | Dependabot #140 (31 minor/patch), #132 (`@storybook/addon-a11y` 9 to 10), #131 (TypeScript 7), #102, #103 (checkout, setup-node 4 to 7); drafts #133, #134, #135, #85                                     | GitHub                                                  |
| Unlanded plan branches | preset-harness, patterns-layer, agent-facing-registry-pr1, l2-promotion-pass, shell-fidelity-u1-u2, studio-layout-ia-slice                                                                                | `decisions-2026-11-21.md`, Postponed (on #135's branch) |
| Status prose           | `CONTINUE.md` §1 says 130 shipped, `main` at `530ebba`; §7's table is dated 2026-09-20. `CLAUDE.md` Conventions says "nothing deploys on merge", but `deploy.yml` deploys on every green CI run on `main` | `docs/CONTINUE.md`, `CLAUDE.md`                         |

## Goals

1. Production equals `main`, measured by `pnpm prod:diff` exiting 0, and
   deploys happen on merge again.
2. The PR list holds only work in progress: every Dependabot PR is merged or
   closed with a reason, every draft is landed or closed.
3. `CONTINUE.md` states nothing a command could tell you instead.
4. Ladder: `10.1`, `09.5`, `01.6` met. `01.3` stays open on purpose (stock
   shadcn radius aliases), with a written reason.
5. Contracts carry rule strength, invalid combinations and keys, in the same
   shape as Minimal Design System's.

## Non-goals

- New catalog items. Family G and O5 stay cut (D9).
- The `01.3` token divergence from stock shadcn. Needs its own spec.
- Converging `packages/ds-rules` with Minimal Design System's `rules/`. Named
  in the cross-repo roadmap as its own spec, because it touches both repos.

## Workstreams

### W1 · Deploy (blocker)

- **Nick:** add `VERCEL_TOKEN` under Settings, Secrets and variables, Actions.
- Re-run the latest Deploy run. Then from `apps/docs`:
  `pnpm build:registry && pnpm prod:diff`. Expect 0 differences.
- Replace the §7 table with the date, the commit and the command's summary
  line, nothing hand-counted.

### W2 · `data-slot` on `ag-ui-chat` (ladder 10.1)

Add `data-slot="ag-ui-chat"` on the root, or, if it renders no DOM of its own,
an entry in `runtime.slotExempt` with a reason. Then guard the regression:
`check:ladder` is not in CI, which is how the newest item shipped without it.
Add a CI step that fails when the set of unmet ladder claims grows against a
committed list (a ratchet like `story-coverage.baseline.json`, which only shrinks).

### W3 · The cheap ladder claims

- `09.5`: name the two blocker classes the probe wants (a weakened test or gate,
  contract prose the change made false) in `docs/design-system/review-rounds.md`.
  Minimal Design System's `docs/agent-rules/review-rounds-and-blockers.md`
  already carries the wording.
- `01.6`: delete `--sidebar-primary` and `--sidebar-primary-foreground` with
  their `@theme` lines, unless a shell is meant to read them (check O-family
  sidebars first). Consumers who installed the stock shadcn theme keep their own.
- `01.3`: write the reason it stays open (stock shadcn radius scale) in
  `tools/ds-architecture/VENDOR.md`, so the unmet line is a decision, not debt.

### W4 · PR backlog, in this order

1. #102, #103 (actions 4 to 7): #135 already assumes v7. Merge first.
2. #140 (minor and patch group): merge after its CI is green.
3. #133 then #135 (stacked): Nick reviews `docs/decisions-2026-11-21.md`
   items 1 to 19. Rejections are encoded back into a rule or plan, per the
   human gate. Then land them in order.
4. #134: it sits on `feat/ag-ui-chat`, merged as #129. Rebase on `main`, re-run
   gates, land.
5. #132 (Storybook a11y addon 9 to 10): not a standalone bump. Move the whole
   Storybook workspace to 10 in one PR, matching Minimal Design System, and
   close #132 in its favour.
6. #131 (TypeScript 7): hold. Close with a note until Next, typescript-eslint
   and Storybook declare support; reopen through Dependabot then.
7. #85 (preview-scene, partial): finish the 13 demo and story files it left,
   or close it and record the gap in `CONTINUE.md` §8.
8. The six unlanded plan branches: one merge decision each, recorded in
   `docs/design-system/decisions.md`.

### W4b · Take the smoke test off placehold.co

`reference-strip`, `generation-panel`, `feature-card-row` and `frame-strip` load
their demo images from `https://placehold.co`. `e2e/smoke.spec.ts` calls
`page.goto`, which waits for `load`, so a slow third-party host times the smoke
out on whichever of those pages it hits; this PR's own CI failed that way twice,
on different pages. Serve the demo images from `public/` (or inline SVG) so
every PR is not hostage to that host. Land this before W4, because every PR in
the backlog runs the same smoke.

### W5 · Make CONTINUE.md true

- §1's table: replace HEAD, Pushed and Deployed rows with the commands that
  answer them (`git log -1 origin/main`, `pnpm prod:diff --report-only`). The
  file itself says the Pushed row was wrong for five days because prose is
  unchecked.
- §1's catalog paragraph: quote `check:contract`'s count line, not a number.
- `CLAUDE.md` Conventions: "Deploys are manual ... nothing deploys on merge" is
  false since `deploy.yml` deploys on green CI. Correct it, and §7's manual
  deploy recipe becomes the fallback, not the path.
- Optional gate: a test that fails when `CONTINUE.md` names a shipped count
  different from the manifest's. Only if W5's rewrite still leaves a number.

### W6 · Outside developments worth taking (checked 2026-12-15)

- **Storybook manifest and MCP.** Storybook serves `/manifests/components.json`
  (components, props, stories, snippets) and an MCP server that reads it
  ([docs](https://storybook.js.org/docs/ai/manifests)), documented from 10.3.
  This repo is on Storybook 9, so W4.5's move to 10 should land on 10.3 or later
  and add `@storybook/addon-mcp`. The registry's own `llms*.txt` corpus stays the
  consumer surface; the manifest is for agents building inside this repo.
- **Rule strength, invalid combinations, named keys.** Smashing Magazine
  ([2026-12-08](https://www.smashingmagazine.com/2026/12/how-make-design-system-documentation-ai-ready/))
  asks docs to label each rule must, must-not, should or should-not, to list
  invalid variant combinations, and to name keys and focus return. The
  guidance module that `pnpm contract:emit` derives `.meta.json` from has none
  of the three. Add them to the guidance schema, in the same shape Minimal
  Design System adds to its contracts (its spec of the same date, W8), so the
  two schemas converge instead of forking again.
- **Scripted chats for stories and tests.** `@shadcn/helpers/ai-sdk`'s
  `createChat` mocks AI SDK chats, including human-in-the-loop approval steps,
  with no model ([shadcn changelog](https://ui.shadcn.com/docs/changelog),
  August 2026). Try it for the chat-family case stories in place of hand-built
  message fixtures. Whether it replays AG-UI events was not confirmed in the
  changelog; check before relying on it for `ag-ui-chat`.
- **A2UI 1.0.** Google's protocol for agents replying with UI from a declared
  component catalog reached 1.0, with React and SwiftUI renderers
  ([InfoQ, 2026-12-07](https://infoq.com/news/2026/12/google-a2ui-1/)). This
  registry already covers generative UI through OpenUI (`generated-body`,
  `generated-chat`) and AG-UI (`ag-ui-chat`). Whether to also publish an A2UI
  catalog is decision D5.

## Decisions for Nick

| #   | Question                                                     | Recommendation                                                                                                                                                               |
| :-- | :----------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Review `decisions-2026-11-21.md` (19 calls made without you) | Accept 1 to 19 except where you object; the list is short and each has a reason.                                                                                             |
| D2  | The six questions gating `agent-surfaces-slice-1`            | Answer them in one sitting after W4.3; nothing else waits on them.                                                                                                           |
| D3  | TypeScript 7 now or later                                    | Later (W4.6).                                                                                                                                                                |
| D4  | Delete or use `--sidebar-primary*`                           | Delete, unless a shell needs a primary-coloured sidebar item.                                                                                                                |
| D5  | Publish the registry as an A2UI 1.0 catalog too?             | A spike after W4: derive a catalog for one family from the guidance module and render it with the A2UI React renderer beside `generated-body`. Decide from that, not before. |

## Test changes

W2 adds a ratchet and weakens nothing. W3 deletes two tokens: if any test pins
the stock token roster it changes, and the PR lists it under `## Test changes`.
