# Agent configuration streamlining

Status: done on branch `chore/agent-config-streamline` (2026-12-22). Not pushed.

## Objective

Bring Ogami to the common agent setup of the user's projects, and settle two points where
the written rules and the user's practice disagreed: who pushes, and how reviews run now
that receipt-driven review mode is off.

## Decisions (the user's, 2026-12-22)

- Tier: free with donations.
- `AGENTS.md` is the source of the rules, because the user works with more than one agent.
  `CLAUDE.md` holds `@AGENTS.md` and the notes only Claude Code needs.
- Push and pull request: without asking, after the checks and the review when one was due.
  Merging stays the user's. This was the user's request of 2026-10-09; the rules still said
  "never push without the user".
- Review mode stays off. A slice is assessed, and a code review runs only at the triggers
  listed in `AGENTS.md` → "Workflow" → "Reviews".

## Tasks

- [x] T1 `CLAUDE.md` renamed to `AGENTS.md`; a "Tier" section; the "Review sequencing",
  "Reviews" and "Delivery" rows. New `CLAUDE.md` with the import.
- [x] T2 ADR 0015: an amendment (push and pull request without asking, reviews while review
  mode is off). The original decision text is unchanged.
- [x] T3 The `ogami-slice` skill moved from the user's home to `.claude/skills/ogami-slice/`.
  No home-directory paths, no attribution lines, the review step follows the amendment, and
  `review.py` finds the repository from its own location. The receipt flow stays in the
  skill for when the user turns review mode on.
- [x] T4 `.atl/skill-registry.md` untracked and `.atl/` ignored: it is generated per machine
  and held 16 home-directory paths, in a public repository.

## Checks

- `python3 .claude/skills/ogami-slice/review.py --help` runs; the script parses.
- No application code changed, so `make verify` had nothing to check beyond docs.
- `gentle-ai review assess --base-ref main --committed-only` on this branch: high, for the
  moved `review.py` (`dangerous_sink`, `executable_mode`, `process_boundary`). The script
  moved unchanged except for how it finds the repository. No code review was run on it.

## After the merge (needs the user)

- Delete the old copy of the skill, `~/.claude/skills/ogami-slice/`. While both exist, the
  one in the home folder wins.

## Follow-ups found by the audit (not done here)

1. The repository is public and has no licence file.
2. Before a donation link: check every preset that rests on a fan-content policy or a
   non-commercial licence (ADR 0018, decision 29), and record the result in an ADR. The
   release "credits or licence field" of ADR 0018 is still an open question.
3. No privacy text and no terms, for an app with accounts.
4. Deployment and backups are not documented.
5. `backend/.env`, `.env.dev` and `.env.test` are tracked, as Symfony does by default. Their
   values were not read in the audit; confirm they hold only development defaults.
6. `docs/roadmap.md` is 103 KB and `odd/tasks/` has 74 closed documents (about 1.6 MB).
   They are the only record of state; consider a short status page.
7. `../ogami-worktrees/` holds six saved review outputs from October.
