# Ogami — conventions for agents and developers

Ogami is a web app for solo tabletop RPG play: **Play** (solo player runs campaigns with a guided narrative flow, sheets, checks and oracles), **Studio** (game managers author game systems) and **Admin** (owner manages the app). Symfony modular monolith + React SPA.

This file is the source of the rules for every coding agent. `CLAUDE.md` imports it and adds what only Claude Code needs.

## Tier: free with donations

Ogami is free, hosted, and has user accounts. A donation link is planned. That changes three things:

- **Donations can count as commercial use.** [ADR 0018](docs/adr/0018-rpg-model-for-guided-campaigns.md) (decision 29) allowed fan material because Ogami was "personal and non-commercial". No donation link, button or mention goes live before each preset that rests on a publisher's fan-content policy or a non-commercial licence has been checked again for donations, and the result is recorded in an ADR.
- **Check the terms before the content.** A new preset, font, image, data set or dependency starts with its licence or fan policy. If it forbids the use, stop and tell the user. Presets keep to the fan-content rule: no verbatim book text, and the publisher's disclaimer.
- **Accounts mean personal data.** A change to what is stored about a person, to authentication or to e-mail needs the user's agreement, and a privacy text and terms come before the donation link.

## Read first

| Topic | Doc |
|---|---|
| Product vision, roles, non-goals | [docs/vision.md](docs/vision.md) |
| Bounded contexts and relationships | [docs/domain/context-map.md](docs/domain/context-map.md) |
| Ubiquitous language | [docs/domain/glossary.md](docs/domain/glossary.md) |
| Architecture decisions | [docs/adr/README.md](docs/adr/README.md) |
| Roadmap, milestones and feature prompts | [docs/roadmap.md](docs/roadmap.md) |
| Current feature work | [odd/tasks/](odd/tasks/) |

## Architecture rules

| Rule | Detail |
|---|---|
| Dependency rule | Domain ← Application ← Infrastructure. Inner layers never import outer ones |
| Framework-free Domain | No Symfony, Doctrine or HTTP types in `Domain/` |
| Context boundaries | Contexts talk only via application services, published contracts or domain events. Never import another context's `Domain/` or `Infrastructure/` |
| Randomness | Pure shared kernel: no framework, no I/O, randomness source injected |
| Studio → Play | Play reads only published GameSystem releases through its anti-corruption layer, never Studio drafts ([ADR 0010](docs/adr/0010-versioned-gamesystem-releases.md)) |
| CQRS | Commands and queries go through Messenger buses; domain events in-process; no event sourcing ([ADR 0002](docs/adr/0002-modular-monolith-hexagonal-ddd.md)) |
| API | REST + OpenAPI; frontend uses only the generated typed client ([ADR 0005](docs/adr/0005-rest-openapi-typed-client.md)) |
| Enforcement | Dependency rule, framework-free Domain and context boundaries are checked by PHPat rules in `backend/tests/Architecture/`, run with PHPStan ([ADR 0012](docs/adr/0012-phpat-boundary-enforcement.md)) |
| Frontend libraries | Add a library only when the feature that needs it starts ([ADR 0004](docs/adr/0004-react-vite-spa-ui-toolkit.md)) |

## Naming

- Use the [glossary](docs/domain/glossary.md) terms in code, Gherkin, docs and UI: `GameSystem`, `GameSystem release`, `Check`, `FlowRun`, `Oracle`…
- It is **Studio**, never "backoffice". Studio is a first-class product surface, not an admin panel.
- Roles: `SOLO_PLAYER`, `GAME_MANAGER`, `OWNER`.
- Technical artifacts (code, comments, docs, commits) are in English.

## Directory layout

```
backend/                     Symfony app (PHP 8.5, Symfony 8.1)
  src/<Context>/             Play, Studio, Randomness, Formula, Identity, Admin, Shared
    Domain/                  framework-free model
    Application/             commands, queries, handlers, ports
    Infrastructure/          Doctrine, HTTP controllers (Http/), adapters
  tests/                     Unit/, Integration/, Architecture/ (PHPat), Behat/
  features/                  Gherkin specs (Behat)
frontend/                    Vite + React + TypeScript SPA
  src/routes/                TanStack Router file routes (thin; generate routeTree.gen.ts)
  src/app/                   router, query client, app shell, landing page
  src/{play,studio,admin,manual}/   product areas
  src/shared/                ui/ (shadcn), api/ (generated client), lib/, health/
  e2e/                       Playwright tests
docker/                      container config (php: FrankenPHP + Caddy, node)
scripts/                     host scripts behind make targets (`verify-changed.sh`, `db-restore.sh`)
compose.yaml                 full dev environment (+ compose.override.yaml locally)
Makefile                     every command, see below
.github/workflows/ci.yml     CI: the same make targets
docs/                        vision, domain, ADRs
odd/tasks/                   ODD feature docs
```

## Workflow

| Practice | Rule |
|---|---|
| Method | ODD (gentle-ai): explore → feature doc in `odd/tasks/<feature>.md` (+ Engram mirror) → slice by slice, task by task ([ADR 0011](docs/adr/0011-gentle-ai-workflow.md), [ADR 0015](docs/adr/0015-sequential-slice-delivery.md)) |
| Tests | Test first (RED → GREEN → refactor) when a runnable deterministic test exists |
| Local checks | `make verify` runs only what the changed files need; CI runs the full suites and is the gate. Run `make qa test` yourself only when a change touches tooling or shared config |
| Delivery strategy | **Sequential slices to `main`** ([ADR 0015](docs/adr/0015-sequential-slice-delivery.md)). Never use feature-branch chains, stacked PRs or tracker branches, and don't ask for a chain strategy |
| Slice plan | In the feature doc before the first write: slices with their tasks and a forecast of ~800–1,500 changed lines **including generated files** (OpenAPI spec, TS types, route tree). Split a slice that grows past that before review |
| Branches | One branch per slice from the latest `main`: `type/<feature>-<n>-<topic>` (`feat/`, `fix/`, `docs/`, `chore/`…). Branch the next slice only after the previous one is merged; nothing lands on `main` directly |
| Issues and PRs | One GitHub issue per feature. One PR per slice, base `main`, title `type(scope): <feature> <n>/<total> <topic>`, one type label; `Part of #N`, the last slice `Closes #N`. **At most one open PR per feature** |
| Shippable slices | Each slice is safe on `main` alone: backend unused until its UI lands, unfinished UI on an unlinked route |
| Review sequencing | Per slice: writer finishes and commits → assessment, and a review when one is due (next row) → push and PR → user merges → next slice. No writer runs during a review |
| Reviews | Receipt-driven review mode is off (the user's global switch, since 2026-12-09). Each slice is assessed with `gentle-ai review assess`. A code review is due when the assessment says high, or when the slice touches Identity and roles, a database migration, the release schema or the Studio → Play contract, a preset's licence or credits, or anything about money or personal data. Otherwise there is none ([ADR 0015](docs/adr/0015-sequential-slice-delivery.md), amendment) |
| Feature doc | The writer updates progress and evidence inside its work-unit commit; review outcomes and PR links go in the next slice's first commit; the last slice records them in one doc-only commit on the same branch after its review and PR, pushed to that PR before the user merges (no separate wrap-up branch or PR). No other doc-only progress commits, no uncommitted doc edits at the end of a turn |
| Late findings | Review findings, CI surprises and Chrome-pass follow-ups of a feature's last slice never live only in its closing feature doc. Under ~300 lines in total: fix them on the last slice's branch as one more task before the merge. Bigger: a GitHub issue labelled `follow-up` plus a `docs/roadmap.md` backlog line linking it, in the closing doc commit. Next step says "None" only when every finding is fixed or has an issue |
| Merging | Merge commit only (no squash, no rebase), so the commit hashes in feature docs stay valid |
| Commits | One work-unit commit per task, Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`…) |
| Delivery | After a slice's checks pass, and its review when one was due, push the branch and open the PR without asking. **Merging is the user's decision.** A size exception, a failing check or a product question goes to the user first ([ADR 0015](docs/adr/0015-sequential-slice-delivery.md), amendment) |

## Commands

Everything runs in Docker through `make` (it exports your UID/GID; a bare `docker compose build` breaks file ownership). `make help` lists every target.

| When | Command | Does |
|---|---|---|
| First run | `make build up` | Build images, start every service, install dependencies |
| Daily | `make up` / `make down` | Start / stop the stack |
| Daily | `make logs ARGS=php`, `make ps` | Follow logs, show status |
| Shells | `make sh`, `make node-sh` | Shell in the php / node container |
| Tools | `make composer ARGS=…`, `make console ARGS=…`, `make pnpm ARGS=…` | Composer, Symfony console, pnpm |
| QA | `make qa` | Backend (PHPStan + PHPat, CS-Fixer, Rector) + frontend (ESLint, Prettier, tsc) + `api-check` |
| Fix style | `make backend-fix`, `make frontend-fix` | Apply Rector/CS-Fixer, ESLint/Prettier (Rector may need two passes) |
| Tests | `make test` | PHPUnit (unit + integration on `ogami_test`), Behat, Vitest |
| Scoped checks | `make verify` | Checks only what changed since `main` (committed, staged, unstaged, untracked): backend QA + PHPUnit narrowed to the touched context (Studio also runs Play) + Behat, `api-check`, frontend QA, Vitest `related` for `frontend/src` changes (full for other frontend files), a manual chapter (`frontend/src/manual/content/*.md`) runs only the Vitest suites that depend on `pages.ts`, other Markdown runs nothing. Root files (`Makefile`, `compose*.yaml`, `docker/`, `scripts/`) run everything. `make verify-test` tests these scope rules. `BASE=` changes the comparison branch, `DRY_RUN=1` prints the plan. Runs every step, prints a summary, exits 1 on any failure. CI still runs the full suites |
| E2E | `make e2e` | Seeds the separate `ogami_e2e` database (the dev DB is untouched), then runs the Playwright tests in the `playwright` container against the `php-e2e` service |
| E2E | `make e2e-seed`, `make e2e-reset` | Migrate, publish presets and create the e2e users in `ogami_e2e` / drop that database and seed it again |
| Presets | `make presets` | Publish the GameSystem presets in `backend/presets/` as releases (skips unchanged ones). Run it after editing a preset file: if Studio owns the key on your database, it refuses a file that differs from Studio's latest release, and CI cannot see this ([ADR 0036](docs/adr/0036-export-releases-as-preset-files.md)) |
| Database | `make db-restore FILE=…` | Replace the dev database with a `pg_dump -Fc` file (checks its `.sha256`, restores into a temp database first, then swaps and migrates). Destroys the current dev data: asks you to type the database name; `DB=other` targets another database, `FORCE=1` skips the prompt |
| API contract | `make api` | After changing an endpoint: export the OpenAPI spec and regenerate `frontend/src/shared/api/schema.d.ts`; commit both |
| Manual PDFs | `make manual-pdf` | Builds the print entry (`frontend/print.html`) and prints the Paper edition and the card sheets of both flows with Chromium into the gitignored `frontend/dist-manual/` |
| Frontend builds | `make frontend-build`, `make storybook`, `make storybook-build` | Production SPA build; Storybook dev server / static build |

| URL | What |
|---|---|
| http://localhost:8080 | SPA (Vite, HMR) and API under `/api` — one origin, served by Caddy |
| http://localhost:8080/api/health | Health check |
| http://localhost:8080/api/doc.json | OpenAPI spec |
| http://localhost:8026 | Mailpit (captured email) |
| http://localhost:6006 | Storybook (while `make storybook` runs) |
| localhost:5433 | PostgreSQL (`ogami` / `ogami`) |

Ports and credentials are overridable; see the README.
