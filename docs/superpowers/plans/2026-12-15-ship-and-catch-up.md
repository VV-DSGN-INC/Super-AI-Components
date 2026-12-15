# Ship and catch up: implementation plan

**Spec:** `docs/superpowers/specs/2026-12-15-ship-and-catch-up-design.md`
**Global constraints:** pnpm only; each PR runs the `gates` job's list in
`ci.yml`'s order; `pnpm build:registry` after any registry source change; the
a11y exclusion list and `story-coverage.baseline.json` only shrink.

## Task 1 · Deploy (W1)

Waits on: Nick adding the `VERCEL_TOKEN` Actions secret.

1. Re-run the 2026-12-09 Deploy run (or `workflow_dispatch`).
2. `cd apps/docs && pnpm build:registry && pnpm prod:diff`; expect exit 0.
3. Rewrite `CONTINUE.md` §7's table as date, commit, command summary line.

## Task 2 · `ag-ui-chat` data-slot and a ladder ratchet (W2)

1. Add `data-slot` on the root of `registry/super-ai/ag-ui-chat.tsx`, or a
   `runtime.slotExempt` entry with a reason if it renders no DOM of its own.
2. `pnpm check:ladder`: `10.1` leaves the unmet list.
3. Commit `tools/ds-architecture/unmet.baseline.json` holding today's unmet ids.
4. Add a script and test that fails when `check:ladder`'s unmet set has an id
   the baseline lacks, and a CI step in the `gates` job after `check:contract`.
   Watch it fail first by reverting step 1 locally.

## Task 3 · Cheap ladder claims (W3)

1. `09.5`: add both blocker classes to `docs/design-system/review-rounds.md`.
2. `01.6`: grep O-family shells for `sidebar-primary`; if none, delete both
   tokens and their `@theme inline` lines; `pnpm test:stories` both themes.
3. `01.3`: record why it stays open in `tools/ds-architecture/VENDOR.md`.
4. Shrink `unmet.baseline.json` from Task 2.

## Task 4 · Backlog (W4)

1. Merge #102 and #103 once their CI is green.
2. Merge #140 once its CI is green.
3. After Nick's review of `docs/decisions-2026-11-21.md`: land #133, then #135.
4. Rebase #134 on `main`, run the gates, land.
5. One PR moving `apps/storybook` to Storybook 10; close #132 in its favour.
6. Close #131 with the reason; Dependabot reopens it on the next major.
7. #85: finish or close, with an §8 note either way.
8. One decision line per unlanded plan branch in `decisions.md`.

## Task 5 · True status prose (W5)

1. `CONTINUE.md` §1: replace HEAD, Pushed, Deployed rows with commands; the
   catalog paragraph quotes `check:contract`.
2. `CLAUDE.md` Conventions: correct the deploy sentence.
3. If a hand number remains, add a test pinning it to the manifest.

## Task 6 · Agent-readable contracts (W6)

1. Add `strength`, `invalidCombinations` and `keyboard` to the guidance schema,
   field names matching Minimal Design System's contract schema.
2. Fill them for one family, `pnpm contract:emit`, and check the emitted
   `.meta.json` and `llms*` carry them.
3. Make `contract-emit.test.ts` require them; roll out family by family.

## Task 7 · Storybook manifest (W6, with Task 4 step 5)

When moving to Storybook 10, target 10.3 or later; add `@storybook/addon-mcp`;
confirm `/manifests/components.json` lists the registry stories.

## Task 8 · Scripted chats (W6)

Rewrite one chat-family case story with `@shadcn/helpers/ai-sdk` `createChat`;
keep it only if the story and its interaction test get shorter and still pass
`pnpm test:stories`.

## Task 9 · A2UI spike (W6, after D5)

One family as an A2UI 1.0 catalog (`"protocolVersion": "1.0"`), rendered with
the React renderer in a workbench page. Write up what maps cleanly and what does not.
