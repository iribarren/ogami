@AGENTS.md

## Claude Code only

- `AGENTS.md` above is the source of the rules. Change a rule there, not here.
- **Slices run through the `ogami-slice` skill** (`.claude/skills/ogami-slice/`): resume, plan, brief one writer, assess and review, push and open the PR.
- Writers run on Sonnet. Opus only for a design-heavy slice.
- A code review, when one is due by `AGENTS.md` → "Workflow" → "Reviews", is `/code-review` medium on the slice's range, never on more than the slice.
- Manual chapters are drafted by the `doc-writer` agent and checked by the `doc-editor` agent (`.claude/agents/`).
- The global guard blocks force pushes, tag pushes and publish commands. An ordinary push of a slice branch is not blocked.
