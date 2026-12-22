---
name: ogami-slice
description: "Trigger: Ogami feature slice, continue feature, next slice, slice N. Deliver one Ogami ODD slice per session: resume, plan, brief a writer, assess and review, push and open the PR."
---

# Ogami slice delivery

One slice per session (two only when both are small). Continuity lives in the feature doc and Engram, not in the conversation. The repo rules in `AGENTS.md` (imported by `CLAUDE.md`) and ADR 0015 with its amendment still apply; this skill is the procedure.

## 1. Resume (keep it cheap)

1. `git switch main && git pull`; `gh pr list --state open` (at most one open PR per feature; if one is open, stop and tell the user).
2. Read the feature doc `odd/tasks/<feature>.md` sections: slice plan, Tasks, last Progress lines, Reviews, Next step. Do not read whole ADRs; the doc already summarises them.
3. Take the previous slice's review findings from its Reviews row ("fixed in slice N").

## 2. Plan the slice

- Budget: **≤ ~1,700 changed lines** (`git diff --stat main...HEAD`), including tests, generated `openapi.json` / `schema.d.ts` (~400 lines per API change) and doc edits. The native reviewer refuses candidates above **~1,850** (`lens_context_budget_exceeded`). If the forecast is over, split the slice now and renumber the plan (`n/total` in PR titles); never after the writer built it. Plan slices near the ceiling rather than many small ones (each slice costs a review). When a slice with API changes lands close to the ceiling, the writer commits the regenerated `openapi.json` / `schema.d.ts` on their own, so they can be reviewed as a separate candidate if the whole slice is refused.
- Branch `feat/<feature>-<n>-<topic>` (or `fix/…`) from the latest `main`.
- Edit the feature doc inline (parent-owned): header branch, previous slice's Reviews row (lineage, commits, findings, PR link) and Commit column, plan changes, Next step. Leave it uncommitted; the writer's first commit carries it.

## 3. Brief one writer

- Model: **`model: "sonnet"`** for well-specified slices (persistence, endpoints, UI, ports, fixes). Opus only for design-heavy slices (new state machines, control flow). Run it in the background.
- The brief has, in this order: branch and "do not push"; Read first (feature doc sections, exact code paths); `## Skills to load before work` (`~/.config/opencode/skills/work-unit-commits/SKILL.md`); commit 1 = previous review fixes, commit 2+ = the task(s), each with exact scope and the decisions already made; `## Size budget (hard)` with target and stop line (stop before committing and report sizes per area); `## Method`; `## Allowed edit surfaces`; `## Edit-surface rules`; `## Verification` (`make verify`; `make qa` + `make test` only when the slice changes tooling, CI or shared test setup); `## Known environmental failures`; `## Return`; the Key Learnings closing instruction.
- Method lines to always include: test first, real RED/GREEN evidence stated honestly; match surrounding code; `make backend-fix` / `make api` as needed; **never delete comments or blank lines to save lines**; optional request DTO fields nullable with no PHP default; one-line Progress entries; tick the task with its Route, leave Commit columns for the parent; Engram mirror of the full feature doc (topic `odd/<feature>/tasks`) after the last commit, "mirror pending" on failure.
- Cost rules for the writer: focused tests while iterating, `make verify` **once** at the end (it picks QA and tests from the files changed since `main`; CI runs every suite on the PR), in the foreground with a Bash `timeout` of 600000 because it takes about four minutes; **never poll with `pgrep -f` or a wait loop** (`pgrep -f` matches the loop's own command line, so the loop never ends); if a run has to go in the background, wait for its completion notice; `rtk proxy` for full test summaries; **final report ≤ 300 words** (commits, verification, size, decisions, anything the parent must decide).
- **Pre-review checklist** (put it in the brief; past reviews flagged these every time): malformed or unknown input fails closed with a clear error, never a silent default or a 500; every domain error an endpoint can raise is mapped (404/409/422) and has an API test, including the 409 on a concurrent save; commands on an aggregate are all-or-nothing; persistence round trips compare the whole aggregate; new invariants hold in the domain and in the reader alike; legacy rows (stored before this slice) read sensibly and are tested.
- Edit surfaces that are easy to forget: `frontend/src/play/**/fixtures.ts` and `frontend/src/play/**/*.test.ts(x)` whenever an API response gains a required field; `backend/tests/Behat/PlayContext.php` when a handler constructor changes.

## 4. Check and review

1. On the writer's return: `git status --short` must be empty; re-run one focused test suite yourself (spot check). Never re-run the full suites locally: CI does.
2. Never start a review while a writer runs or the tree is dirty. Answer stop-hook reminders in one line.
3. Assess the slice: `gentle-ai review assess --cwd . --agent claude-code --base-ref main --committed-only --json`.
4. A code review is due by `AGENTS.md` → "Workflow" → "Reviews": the assessment says high, or the slice touches Identity and roles, a database migration, the release schema or the Studio → Play contract, a preset's licence or credits, or anything about money or personal data.
   - Due: run `/code-review` medium on `main..HEAD` without asking. Never on more than the slice.
   - Not due: no review. Write "not due: <reason>" in the Reviews row.
5. Findings are non-blocking unless the review says otherwise: carry them into the next slice (PR body and the next Reviews row). A real product or contract question goes to the user.

### When receipt-driven review mode is on

Review mode is off since 2026-12-09 and only the user turns it on (`gentle-ai review mode status` shows it). If it is on, load the `gentle-review` skill first and use the receipt flow instead of steps 3 and 4:

3. `python3 .claude/skills/ogami-slice/review.py start [--base-ref <ref>]` prints the consent envelope. Relay it with `AskUserQuestion` (two options, exact labels and effects, risk/evidence/value in the question text). Never answer it for the user.
   - Add a one-line recommendation to the question (the user still decides, and the option labels stay exact). Recommend **Skip this time** for slices that are only tests or fixtures, only fixes of earlier review findings under ~300 lines, or only doc/registry edits. Recommend **Review this change** for anything with new production behaviour, persistence or endpoints.
   - Each review costs roughly 100–200k reviewer tokens per lens, so fewer, fuller slices (near the ~1,700 ceiling) are cheaper than many small ones.
4. Granted → run `python3 .claude/skills/ogami-slice/review.py grant` **in the background**; it captures every lens, prints findings and acknowledges an approved review. Declined → `review.py decline`.
5. `lens_context_budget_exceeded`: review per commit with `--base-ref <previous commit>`; a first commit that is not the tip needs a temporary worktree (`git worktree add --detach ~/projects/<repo>-worktrees/<name> <sha>`, run `review.py start --repo <worktree> --base-ref <base>`), removed afterwards.

## 5. Deliver

- After the checks, and the review when one was due: push and open the PR **without asking** (user preference, ADR 0015 amendment), unless something needs the user's decision. Then watch CI in the background (`gh pr checks <n> --watch`) and tell the user it is ready to review and merge once CI is green; on a red CI, fix it on the same branch first (CI is the only full run).
- PR: title `type(scope): <feature> <n>/<total> <topic>`, one type label, body sections What / Safe on `main` / Size / Verification / Review, `Part of #<issue>` (last slice `Closes #<issue>`). No attribution or session lines.
- Last slice of a feature: right after opening the PR, add one doc-only commit on the same branch (header status done, Commit column, Reviews row with lineage/outcome/PR link, closing Progress line, Next step "None", and the `Done:` line under the feature's prompt in `docs/roadmap.md`) and push it to that PR. No separate wrap-up branch or PR after the merge.
- **Late findings never live only in the closing feature doc** (it is not read again). Every review finding, CI surprise or Chrome-pass follow-up of the last slice, before the user merges:
  - Small (fixes under ~300 lines in total): fix them on the last slice's branch as one more task (writer, review, push to the same PR). Mark the findings "fixed in T<n>".
  - Bigger: open a GitHub issue labelled `follow-up` (what, where with `path:line`, why it matters, origin feature and PR) and add a backlog line in `docs/roadmap.md` that links it, both in the closing doc commit. The Reviews row cites the issue number.
  - The feature doc's Next step may say "None" only when every finding is fixed or has an issue number.
  - Earlier slices are unaffected: their findings are fixed in the next slice as usual.
- The user merges. The next session starts at step 1.

## Gotchas

- Doctrine detects JSONB object changes by identity: copy-on-write aggregates.
- `review.py` stores state in `~/.cache/ogami-review/state.json`; one review at a time.
- Size exceptions are the user's call; ask once with a recommendation, never silently.
