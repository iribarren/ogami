# Roadmap

Ogami ships Play first. Game content comes from hand-authored JSON preset releases, published through the same release format Studio will use later. The MVP is a full solo session in a real game system: campaign, character, guided flow, oracles, checks and journal.

Terms are defined in the [glossary](domain/glossary.md). Contexts are described in the [context map](domain/context-map.md).

## Strategy

| Decision | Why |
|---|---|
| Play before Studio | Play needs a GameSystem release to run anything. Building Studio editors first would delay the first playable session by months |
| Release format first | Feature 4 defines the versioned release schema (the Published Language). Presets are JSON files imported by a Studio console command; Play reads them through its anti-corruption layer ([ADR 0010](adr/0010-versioned-gamesystem-releases.md)) |
| Studio arrives as a second producer | When Studio editors ship, they publish the same release format, so Play does not change |
| Sign-in first | Every Play feature needs an owning user |
| Flow model before flows ship | The NarrativeFlow model ([ADR 0017](adr/0017-narrativeflow-model.md)) is settled before any flow with steps is published, because campaigns pin their release for good. Guided flows are proven with hand-authored presets before Studio's flow editor |
| Open questions at the last responsible moment | Each open question from the [vision](vision.md#open-questions) and [context map](domain/context-map.md#open-questions) is settled by the feature listed below, recorded as an ADR |
| Rules before content, after M4 | Since Studio shipped, a contract gap reaches the contract, the anti-corruption layer, Play, the Studio editors and the release upgrade planner. A rules feature closes it once; presets then add content only and are authored in Studio where they can |

## Milestones

| Milestone | Goal | Exit signal | In MVP |
|---|---|---|---|
| M0 Foundation | Docs, monorepo, CI | Done | — |
| M1 Oracle journal | Free-form solo play: dice, oracles, journal in a campaign | A free-journal session played with only oracles and dice | Yes |
| M2 Guided flow | A narrative flow drives play step by step | A full Mythic-style session end to end (played 2026-10-13, feature 9), and a guided sample session played as a novice (Session Zero, scenes, world turns); the player always knows the next step. Done: the guided sample session was played 2026-10-13 (feature 9b) | Yes |
| M3 System rules | Characters, derived values, checks | A real game system played with sheet and checks. Done: `percentile-horror` (feature 13). **MVP complete** | Yes |
| M4 Studio | Author game systems without code | A game system built in Studio, published and played | No |
| M5 Admin and lifecycle | Users, roles, campaign upgrades | The owner manages users; a campaign upgrades to a newer release safely | No |
| Later | Narrative assist (AI), player-created content, export | Out of scope, per the [vision](vision.md#non-goals-for-now) | No |

## Features

Build in this order (M4 builds the flow editor third: 14, 15, 18, 16, 17, 18b). Each feature follows ODD: feature doc in `odd/tasks/<feature>.md`, delivered as sequential slices to `main` (one branch and one PR per slice, at most one open PR per feature; [ADR 0015](adr/0015-sequential-slice-delivery.md)), work-unit commits.

| # | Feature | Milestone | Depends on | Settles |
|---|---|---|---|---|
| 1 | `identity-auth` | M1 | — | — |
| 2 | `randomness-dice` | M1 | 1 | — |
| 3 | `randomness-oracles` | M1 | 2 | — |
| 4 | `gamesystem-release-contract` | M1 | 3 | Is Studio core or supporting? |
| 5 | `play-campaign-journal` | M1 | 4 | Campaign upgrade path: pinned to its release ([ADR 0014](adr/0014-campaigns-pinned-to-their-release.md)) |
| 6 | `flow-presentation-spike` | M2 | 5 | How the flow is presented in Play |
| 6b | `flow-model-brainstorm` | M2 | 6 | How a guided flow is modeled; generic vs game-specific content ([ADR 0017](adr/0017-narrativeflow-model.md)) |
| 6c | `flow-model-examples` | M2 | 6b | World-turn consequences for the next scene; how a loop phase ends; interrupting into another Scene Type; sandbox goals; acts; several player characters per campaign |
| 7 | `play-flow-run` | M2 | 6c | — |
| 8 | `play-threads-npcs` | M2 | 7 | — |
| 8b | `play-campaign-facts` | M2 | 8 | — |
| 8c | `design-foundation` | M2 | 8b | The curated theme set |
| 9 | `preset-mythic-flow` | M2 | 8c | Random events from fate-question doubles |
| 9b | `preset-guided-sample` | M2 | 9 | Release credits / license field for fan presets |
| 10 | `play-characters` | M3 | 5 | — |
| 11 | `rules-derived-values` | M3 | 10 | Where formula evaluation lives |
| 12 | `play-checks` | M3 | 11 | How far checks go before scripting |
| 13 | `preset-real-system` | M3 | 12 | Items, inventory and a `shop` step kind: moved post-M3 to `play-items-economy` ([ADR 0025](adr/0025-items-and-shops-after-the-mvp.md)). MVP complete |
| 14 | `studio-gamesystem-drafts` | M4 | 4 | — |
| 15 | `studio-oracle-editor` | M4 | 14 | — |
| 18 | `studio-flow-editor` | M4 | 15, 9b | — |
| 16 | `studio-sheet-builder` | M4 | 14, 11 | — |
| 17 | `studio-check-editor` | M4 | 16, 12 | — |
| 18b | `studio-library` | M4 | 18, 15 | Generic flows |
| 19 | `admin-users` | M5 | 1 | — |
| 20 | `play-release-upgrade` | M5 | 14, 10 | — |

## Backlog

Items here come after every feature defined above. Build them in this order: fixes and tooling first, then guided-play and theme polish before the next playtests, then each rules feature right before the presets that need it. Studio polish follows the first preset authored in Studio (B7), so its findings shape the design. Only `preset-cpr-campaign` needs `play-items-economy`; `preset-west-marches` uses it for shops only.

B34–B38 are the visual features planned on 2026-11-27. Build them next, in their order, before the open items above them; B30 is low priority.

| # | Item | Area | Depends on | Idea |
|---|---|---|---|---|
| B1 | `studio-atomic-write-read` | Studio | — | Run each Studio editor write and its read-back in one transaction, as `LibraryImportController` does, so an interleaved save's version never leaks into a response and a failing read rolls the write back ([#195](https://github.com/iribarren/ogami/issues/195)). One `fix/` slice, no API change |
| B2 | `identity-account-error-codes` | Identity | — | Account-link errors (`InvalidAccountLink`, `WeakPassword`) answer a machine-readable code next to the message, so the public account pages stop matching the English text (`frontend/src/app/account/accountApi.ts`). Follow-up of `admin-users` (slice 8 review). One slice, API change |
| B3 | `e2e-shared-sign-in` | Tooling | — | One shared Playwright sign-in helper next to `frontend/e2e/mailpit.ts` instead of a copy per spec. Follow-up of `admin-users` (slice 8 review). One `chore/` slice, no behaviour change |
| B4 | `play-guided-polish` | Play | — | Fix the open playtest findings of features 9 and 9b ([P7–P13](../odd/tasks/preset-mythic-flow.md#playtest-findings), [N8–N13](../odd/tasks/preset-guided-sample.md#playtest-findings)): roll outcomes not interpreted, silent tracker effects, "Next:" previews of branch-only steps, scene numbering across sessions and world turns, stale guide tips, steps that should show only on a condition. Before the next preset playtests, so they find new gaps instead of the same ones |
| B5 | `ui-theme-polish` | UI | — | Give the UI depth and a game feel, following the [design canvas](https://claude.ai/artifact/6MWYwPaXvQVUJYb7cXGiSo) (private): a `--well` token so inputs sit sunken instead of matching their card, layered card shadows and a background texture per theme, lucide icons on panel headers, dice buttons and actions, and per-theme embellishments (title mark, label style, divider ornament, panel frame, drop cap, tracker pip shape) so every campaign theme feels as distinct as Neon. Before the preset playtests, so they judge the finished look |
| B6 | `play-journal-attachments` | Play | — | Write a note and attach hand-picked roll and oracle results from the current scene. `play-campaign-journal` records each result as its own entry |
| B7 | `preset-pbta` | Preset | B4 | A Powered by the Apocalypse preset: Thirsty Sword Lesbians or Bluebeard's Bride in original wording. 2d6 + stat moves with three outcome bands fit the contract today: no contract change. Authored in Studio, as the first end-to-end proof of M4 on a new system |
| B7b | `studio-ui-polish` | Studio | B7 | Design first: a [design canvas](https://claude.ai/artifact/XhD3C9eDzeQpWF7wk59z1t) (private) of the Studio screens in the default light and dark themes, reviewed before any code. Then fix the Studio findings of B7 and apply the canvas: the B5 depth, type and icon tokens where they fit, icon tiles on tabs and editor sections, test results in wells, lucide icons on add, delete and reorder buttons, editor list density |
| B7c | `studio-ui-followups` | Studio | B7b | Fix the follow-ups `studio-ui-polish` logged ([slice 9 review and Chrome pass](../odd/tasks/studio-ui-polish.md#reviews)): the two review warnings first (a pathless warning with `: `, the Publish dialog focus without the notes field), then readable "Used by" and Publish error paths, the check editor title, a Close for the New GameSystem dialog and Sheet preview defaults. One slice |
| B7d | `followups-sweep` | Fixes | — | Fix the small findings earlier features logged and never picked up, and add their missing tests ([#252](https://github.com/iribarren/ogami/issues/252)): login throttle normalization, `/me` retry, the journal append race, `LinksForm` matching, Studio errors leaking through Play's release port, `OraclePanel` chaos input, dice tokenizer edges, the check sandbox track max, `RandomEventOffer` refetch, `forEntry` scene rule, the "Scene: Scene" guide, the attachment cap, `markInitial` locale. One or two slices |
| B7e | `play-pbta-findings` | Play | B7 | Fix the `preset-pbta` Play findings no feature owns ([#253](https://github.com/iribarren/ogami/issues/253), [P6–P19](../odd/tasks/preset-pbta.md)): the Complication table by scene type, Strings in the summary, a modifier breakdown with Conditions, tags scoped per entity, the move hint on the result card, the climax roll placement, toggles for 0..1 Conditions and a shorter character form |
| B7f | `tooling-followups` | Tooling | — | Tooling and test-suite follow-ups ([#254](https://github.com/iribarren/ogami/issues/254)): one e2e password default, `--if-missing` seeding that repairs drifted credentials, faster Studio Vitest typing, an overlap audit of unit, Behat and API tests, CI image layer caching if CI time hurts |
| B7g | `release-api-followups` | Studio | — | Design first ([#255](https://github.com/iribarren/ogami/issues/255)): distinct publish 409 codes, what a release view shows, structured character creation (dice defaults, point budgets) and an NPC agenda from a later answer; record the decisions, then build or split into features |
| B7h | `studio-editor-render-cost` | Studio | — | Profile the Studio editors and memoise the step and band cards so one input stops re-rendering the whole editor ([#259](https://github.com/iribarren/ogami/issues/259)). Faster Studio Vitest and possibly a snappier UI. Follow-up of `tooling-followups` (T3): worth it once the Frontend CI job is the slowest again or the editors feel slow |
| B7i | `play-derived-formula` | Play | — | Done in PR #292: Play hides the formula, the Studio sheet preview still shows it. Stop showing a derived field's raw formula (`{angry} + {frightened} + …`) on the Play sheet: hide it in Play, spell it with field labels as the check card does, or show it on demand ([#265](https://github.com/iribarren/ogami/issues/265), `SheetFields.tsx:187-189`). Follow-up of `play-pbta-findings` (P20) |
| B7j | `release-diff` | Studio | — | The release detail shows the keys added, removed and changed per section against the previous release ([#255](https://github.com/iribarren/ogami/issues/255), [ADR 0038](adr/0038-studio-release-view.md)). Follow-up of `release-api-followups` |
| B7k | `structured-character-creation` | Rules | — | Structured creation methods: a number field with a dice default rolled on the server when the Character is created, a sheet-level point budget over a set of number fields, and formula maxima for per-Character tracks ([#270](https://github.com/iribarren/ogami/issues/270), [ADR 0040](adr/0040-structured-character-creation.md)). Size L, with its own ADR; `percentile-horror` is the first user |
| B7l | `play-end-phase-open-scene` | Play | — | Done in PR #293: ending the phase also ends the open scene. Ending a phase while a scene is open leaves the scene open until End scene, with no hint: end it with the phase, or say it must be ended first ([#291](https://github.com/iribarren/ogami/issues/291)). Follow-up of `rules-flow-choices` (slice 5 Chrome pass) |
| B7m | `vaesen-ux-followups` | Play, Studio | — | UX follow-ups from authoring and playing Lanterns of the Mire ([#300](https://github.com/iribarren/ogami/issues/300)): a `condition` step's outcome in the guided step area, the pool size before rolling, oracle and table step prompts, Prologue NPCs in the next scene's cast; Studio polish (bulk sheet fields, band label caps and live counters, select order, oracle level order, the Setup `sheet` effect hint). Follow-up of `preset-vaesen` |
| B7n | `night-court-followups` | Play, Studio | — | UX and content follow-ups from authoring and playing Night Court ([#309](https://github.com/iribarren/ogami/issues/309)): Scene Type authoring cost (selects, Add outcome per special), select typeahead, sheet group order, Next targets that must exist first, likelihood order, table entry keys, pick hint; Play's push on a success, a shifting step card, Session Zero's closing question; the hunters strike only after hunter activity. Follow-up of `preset-vtm-chronicle` |
| B7o | `studio-scene-type-lost-steps` | Studio | — | Reproduce and fix three Scene Types reported saved without their steps while authoring Night Court (S21, [#310](https://github.com/iribarren/ogami/issues/310)): a missed save or a lost one. Follow-up of `preset-vtm-chronicle` |
| B7p | `studio-step-card-height` | Studio | — | Scene Type step cards in Studio are tall, which adds scrolling to every edit ([#356](https://github.com/iribarren/ogami/issues/356)). Design first: a one-line summary per step, a two-column layout, or something else. Follow-up of `vaesen-ux-followups` (S15) |
| B7q | `studio-unsaved-work` | Studio | — | Give the Flow editor and the other Studio editors the protection the Scene Type editor gained ([#360](https://github.com/iribarren/ogami/issues/360)): ask before leaving with unsaved changes, don't fill a form from a stale cache, don't let a read in flight overwrite a save in the cache. Follow-up of `studio-scene-type-lost-steps` |
| B7r | `studio-draft-on-conflict` | Studio | — | A 409 on a check save and a refetch of a changed currency still drop a draft with no choice; move both forms to the Scene Type model ([#363](https://github.com/iribarren/ogami/issues/363)). Follow-up of `studio-unsaved-work` |
| B8 | `rules-dice-pools` ([#276](https://github.com/iribarren/ogami/issues/276), [ADR 0041](adr/0041-dice-pools-pushes-and-conditions.md)) | Rules | B4 | Close the pool gaps of [ADR 0024](adr/0024-structured-checks-without-scripting.md) once, across the contract, Play, the Studio check editor and the release upgrade planner: a dice count read from the sheet, counting successes per die, pushed rolls (re-roll the dice that did not succeed) and conditions as sheet effects |
| B8b | `rules-flow-choices` | Rules | B7 | Close the flow gaps `preset-pbta` found ([S11, S12](../odd/tasks/preset-pbta.md#studio-findings), [P6](../odd/tasks/preset-pbta.md#playtest-findings)) across the contract, Play, the Studio flow editor and the release upgrade planner: sheet effects on `choice` options and `prompt` answers (end-of-session XP questions), and a `check` step that offers a set of checks for the player to pick (a PbtA move rolled with any stat). Then rework `hearts-and-rapiers` in Studio to use them ([ADR 0042](adr/0042-flow-choices-check-sets-and-scene-tables.md), [#285](https://github.com/iribarren/ogami/issues/285)) |
| B9 | `preset-vaesen` ([#294](https://github.com/iribarren/ogami/issues/294)) | Preset | B8 | A Vaesen-style original, Lanterns of the Mire, on the Year Zero SRD under Free League's Free Tabletop License (the SRD only, no Vaesen material): d6 pools, sixes as successes, pushed rolls and conditions from B8. See [odd/tasks/preset-vaesen.md](../odd/tasks/preset-vaesen.md) |
| B10 | `preset-vtm-chronicle` ([#301](https://github.com/iribarren/ogami/issues/301)) | Preset | B8 | A Vampire: the Masquerade night-court sandbox fan preset ([example 1](domain/flow-examples.md#1-vtm-chronicle-sandbox)) under the Dark Pack Agreement (free apps allowed; logo and notices required): d10 pools from B8, plus critical pairs, Hunger dice, special results and a capped push. See [odd/tasks/preset-vtm-chronicle.md](../odd/tasks/preset-vtm-chronicle.md) |
| B11 | `play-items-economy` ([#311](https://github.com/iribarren/ogami/issues/311)) | Play | — | Structured items with quantity, cost and slots, a currency and a `shop` step kind. Until then gear is a flat sheet `list` and money a tracker or a `number` field ([ADR 0025](adr/0025-items-and-shops-after-the-mvp.md)). Built right before the first preset that needs it, B12. See [odd/tasks/play-items-economy.md](../odd/tasks/play-items-economy.md) |
| B12 | `preset-cpr-campaign` ([#322](https://github.com/iribarren/ogami/issues/322)) | Preset | B11 | A Cyberpunk RED campaign in acts fan preset ([example 4](domain/flow-examples.md#4-cyberpunk-red-campaign-in-acts)), preferably a second Flow in the `night-job` GameSystem, so the heist one-shot can grow into a campaign through B13 |
| B12a | `preset-cpr-downtime-guard` ([#325](https://github.com/iribarren/ogami/issues/325)) | Preset | B12 | Done. Act 1's world turn could replace the Night Market or Month's end that Downtime forces. The `gig` tracker became a broader `busy` tracker that Downtime sets with the forced scene, so the world turn and "Go big?" wait until the Night Market (rent not due) or Month's end frees it; content only, no change to Play. Follow-up of `preset-cpr-campaign` (slice 2 Chrome pass) |
| B13 | `play-campaign-transfer` ([#326](https://github.com/iribarren/ogami/issues/326)) | Play | B12 | Start a new campaign with another flow of the same GameSystem, carrying over Campaign facts, NPCs and Threads (e.g. a one-shot that grows into a campaign). Until then a campaign's flow is fixed, with only guidance pause and resume ([ADR 0017](adr/0017-narrativeflow-model.md)). After B12, the first GameSystem with a one-shot and a campaign Flow |
| B14 | `play-places` | Play | — | Settle the vision question "How are places modeled?" and add a `select` sheet field type: the two West Marches gaps no other item closes |
| B15 | `preset-west-marches` | Preset | B8, B11, B14 | A West Marches preset on D&D 5e under SRD 5.2 (CC BY 4.0) ([example 5](domain/flow-examples.md#5-west-marches)): conditions from B8, shops from B11, places and a class `select` field from B14; HP and spell slots as sheet effects ([ADR 0027](adr/0027-sheet-effects.md)) |
| B16 | `preset-ironsworn` | Preset | B7 | Optional. Ironsworn under CC BY 4.0: challenge dice (an action score against two d10), momentum below zero and vow progress tracks |
| B17 | `e2e-studio-flow-editor-timeout` ([#321](https://github.com/iribarren/ogami/issues/321)) | Tooling | — | Done in PR #364. `studio-flow-editor.spec.ts` timed out in the local full e2e suite because the default time limits are too tight on the dev server: the suite now allows 60 s per test and 10 s per assertion. Two specs also no longer expect a roll's result inside a dialog that can close itself. Found while closing `play-items-economy` |
| B18 | `play-sheet-display-polish` ([#340](https://github.com/iribarren/ogami/issues/340)) | Play | — | Done in PR #371. Journal shows raw sheet field keys and no-op changes, the Character form shows raw `startMax` formulas, plain checks offer a situational modifier, and the header says "No session yet" between sessions. Found in the `preset-west-marches` Chrome pass |
| B19 | `play-tracker-display-polish` ([#353](https://github.com/iribarren/ogami/issues/353)) | Play | — | Done in PR #375. Tracker level names outside the panel, a Threads badge that counts closed ones, a cancelled action die that reads as rolled, "None" beside "Skip" on a suggested choice, a Character select with one Character, the sandbox's burn offer without its dice |
| B20 | `play-game-systems-list-latency` ([#365](https://github.com/iribarren/ogami/issues/365)) | Play | — | Done in PR #367. `GET /api/play/game-systems` made one extra query per GameSystem and validated each release twice: it now uses one query and one parse per release, which took about 0.6 s down to 0.32 s with 124 GameSystems on an idle stack. Found while fixing #321 |
| B21 | `frontend-vitest-timeouts` ([#366](https://github.com/iribarren/ogami/issues/366)) | Tooling | — | Done in PR #369. Seven Studio Vitest tests hit the 20 s limit in one full run, then passed alone and on the next full run. The likely cause was the machine running out of memory, so Vitest now uses at most four workers. Found while fixing #321 |
| B22 | `play-game-systems-list-unreadable` ([#368](https://github.com/iribarren/ogami/issues/368)) | Play | — | Done in PR #378. One published release that fails Studio's validation made the GameSystem list handler throw, which stopped the whole catalog. That release is now listed by its key, with no description and no Flows. Found while fixing #365 |
| B23 | `play-character-form-unrolled-derived` ([#372](https://github.com/iribarren/ogami/issues/372)) | Play | — | Done in PR #379. Under Roll, the Character form showed derived values computed from fields the server had not rolled yet. A derived value that reads such a field now shows `— (set at creation)`. Found while closing `play-sheet-display-polish` |
| B24 | `play-upgrade-slot-type-change` ([#380](https://github.com/iribarren/ogami/issues/380)) | Play | — | Done in PR #385. The release upgrade planner did not detect a fact slot whose type changes but keeps its key; it now treats it as a removed slot and reports it. Known gap of [ADR 0047](adr/0047-places.md), found in the pre-milestone audit |
| B25 | `e2e-database` ([#381](https://github.com/iribarren/ogami/issues/381)) | Tooling | — | Run `make e2e` and `make e2e-seed` against their own local database, so test runs stop filling the dev database with `e2e-*` GameSystems, users and campaigns. Before the first milestone tag, so the dev database can be cleaned and backed up |
| B26 | `studio-manual` ([#387](https://github.com/iribarren/ogami/issues/387), [ADR 0050](adr/0050-manual-one-source-two-editions.md)) | Studio, Docs | — | A manual that teaches how to build a narrative flow and gives guidance to play solo, in two editions from one source: Full in the app and Paper as PDFs with printable cards. Two complete worked flows on Hard Country and Dogwatch presets, two original GameSystems. Slice 1 puts the Studio rail in top-down order and adds "New table" to the step editor. Feature doc: [studio-manual](../odd/tasks/studio-manual.md). Done: #387 in eleven slices (PRs #388–#398), Full edition in the app, PDFs on the [`manual-1.0` release](https://github.com/iribarren/ogami/releases/tag/manual-1.0) |
| B27 | `manual-voice` ([#399](https://github.com/iribarren/ogami/issues/399)) | Docs | B26 | Done in PR #400. A house voice for the manuals (designer essay as "we", English and Spain Spanish, a game dial), voice packs, and the `doc-writer` and `doc-editor` agents, calibrated on The Promise. Follow-ups in [#401](https://github.com/iribarren/ogami/issues/401) |
| B28 | `manual-voice-followups` ([#401](https://github.com/iribarren/ogami/issues/401)) | Docs | B27 | Done in PR #403. Confirm the Hard Country Spanish lexicon (done: every term confirmed, Load is *Hatillo*), add a draft Dogwatch voice pack, and keep the Spanish Tracker article rule in each pack. The manual rewrite moved to B29. Feature doc: [manual-voice-followups](../odd/tasks/manual-voice-followups.md) |
| B29 | `manual-voice-rewrite` ([#402](https://github.com/iribarren/ogami/issues/402)) | Docs | B28 | Done in PRs #405, #406, #408, #409 and #410. Rewrite every manual chapter except The Promise in the house voice with `doc-writer` and `doc-editor`, keeping the `:::in-ogami` blocks, headings and facts. English only, dial 0 except the four game appendices at dial 1, five slices by part. Feature doc: [manual-voice-rewrite](../odd/tasks/manual-voice-rewrite.md) |
| B30 | `manual-spanish-edition` ([#404](https://github.com/iribarren/ogami/issues/404)) | Docs, Play | B29 | Low priority. A Spanish edition of the manual, written natively in Spain Spanish. Needs the Dogwatch Spanish lexicon and the ES title of The Arc confirmed, and app work for a second manual language (content layout, route, Paper PDFs). Found while planning `manual-voice-rewrite` |
| B31 | `hard-country-burden-light` ([#407](https://github.com/iribarren/ogami/issues/407)) | Presets | — | Done in PR #412. The Hard Country Burden Tracker calls only 0 "Light", while The Long Carry's Epilogue conditions treat 2 or less as "Light". Decide the intended threshold, fix the preset, republish it and check the manual chapters that quote it. Found in `manual-voice-rewrite` slice 2 |
| B32 | `preset-gear-item-hints` ([#411](https://github.com/iribarren/ogami/issues/411)) | Presets | — | Done. The Hard Country and Dogwatch inventory hints call Gear an "item" ("A heavy item takes two.", "A bulky item takes two."), while the manual says "heavy things" and "a bulky piece of kit". Reword both, republish with `make presets`. Found in `manual-voice-rewrite` slice 5 |
| B33 | `studio-copy-release-picker` ([#414](https://github.com/iribarren/ogami/issues/414)) | Studio | — | Done in PR #415. Copy a release picks the source GameSystem and version from a list of every published release, presets included, instead of a typed key. See [odd/tasks/studio-copy-release-picker.md](../odd/tasks/studio-copy-release-picker.md) |
| B34 | `flow-diagram` | Manual, Studio | — | A read-only diagram of a narrative flow, laid out automatically: phases in order with their loop arrows, the Scene Types each phase selects, and the arrows that `nextScene`, `switchSceneType` and `endPhase` effects draw. Used first for flow diagrams in the manual (web and Paper PDF), drawn from the real preset data; B35 and B38 reuse it |
| B35 | `studio-flow-map` ([#421](https://github.com/iribarren/ogami/issues/421)) | Studio | B34 | Done in PRs #422–#426. A Map tab in the flow editor, beside the outline: edit the flow on the B34 diagram by dragging, within the existing rules (reorder phases, toggle loop, drag Scene Types into a phase's selection, draw an arrow to add a `nextScene`, `switchSceneType` or `endPhase` effect to a chosen step). No new flow rules and no saved positions |
| B36 | `studio-print-cards` ([#427](https://github.com/iribarren/ogami/issues/427)) | Studio | B34 | Done in PRs #428–#434. Print a published release's flow as a PDF: poker-size scene and deck cards, and A4 or A5 sheets for the flow description, its diagram and its oracle tables. A card back and a front frame image uploaded to the GameSystem and pinned by each release: the first image storage in the app |
| B37 | `manual-flavor-images` | Manual | — | Flavor illustrations in the manual: an art style guide per game (Dogwatch, Hard Country) and a neutral house style for the Studio and Play chapters; placements with their prompt and alt text shown until the image lands; images in the web and Paper editions; AI images credited |
| B38 | `play-tabletop` ([#438](https://github.com/iribarren/ogami/issues/438)) | Play | B34–B37 | A virtual tabletop view of a campaign: a mat where drawn scene cards are laid, the flow's decks, a dice tray and the journal as a notebook to open. Presentation only, beside the current Play page, which stays untouched. Starts with its own brainstorming session |
| B39 | `manual-image-credit` ([#437](https://github.com/iribarren/ogami/issues/437)) | Manual | B37 | Name the image generator in the illustration credit once it is chosen: replace `‹image tool›` in both credits chapters and in the content pin. Follow-up of `manual-flavor-images` |
| B40 | `play-table-rework` ([#443](https://github.com/iribarren/ogami/issues/443)) | Play | B38 | Done in PRs #444–#447. Make the table an independent way to play a campaign: a per-campaign play mode (Table or Page), the whole campaign played from the table, every game element on it, and a layout that follows a new game from top to bottom. Follow-up of the first `play-tabletop` playtest |

## Starter prompts

Paste one prompt into a fresh session to start a feature. The project `CLAUDE.md` loads the ODD workflow, so the prompts only state scope. Adjust scope during the ODD exploration step if the code or earlier features suggest it.

### M1 Oracle journal

**1. identity-auth**

```text
Start feature `identity-auth` (ODD). Identity & Access context: User aggregate, roles SOLO_PLAYER/GAME_MANAGER/OWNER, session-cookie login/logout/me endpoints (ADR 0006), console command to create users, SPA login page and role-guarded routes for /play, /studio, /admin. Out of scope: registration, user management UI, password reset.
```

**2. randomness-dice**

```text
Start feature `randomness-dice` (ODD). Randomness shared kernel: DiceExpression parser and evaluator (NdM, modifiers, keep/drop highest/lowest, arithmetic), injected randomness source, Roll result with per-die breakdown. Expose POST /api/rolls and a reusable dice-roller component in Play. Pure domain, heavily unit-tested. Out of scope: formulas referencing sheet fields.
```

**3. randomness-oracles**

```text
Start feature `randomness-oracles` (ODD). Randomness kernel: OracleTable (weighted/ranged entries, nested tables) and Likelihood oracle (yes/no with likelihood levels, optional chaos-factor input, exceptional results). Endpoints to resolve both; oracle panel component in Play. Oracle definitions are passed in as data; no persistence of definitions yet.
```

**4. gamesystem-release-contract**

```text
Start feature `gamesystem-release-contract` (ODD). Define the Published Language: a versioned JSON schema for an immutable GameSystem release (metadata, oracles, narrative flow, empty-for-now sheet and check sections). Studio side: import-and-publish console command with validation (ADR 0010). Play side: anti-corruption layer that snapshots a release into Play's model. Ship presets "Free journal" and "Mythic-style" (oracles only for now). Settle the context-map question "Is Studio core or supporting?" as an ADR.
```

**5. play-campaign-journal**

```text
Start feature `play-campaign-journal` (ODD). Play: create/list/open campaigns pinned to a GameSystem release; sessions and scenes; journal entries that can embed roll and oracle results. Play screen: journal + dice roller + oracles from the campaign's release. Record "campaigns stay pinned to their release" as the default upgrade policy (ADR).
```

### M2 Guided flow

**6. flow-presentation-spike**

```text
Start feature `flow-presentation-spike` (ODD). Settle the vision open question "How is the flow presented in Play?". Build two Storybook prototypes with static data (step-by-step wizard vs journal with inline prompts), play a mock session in each, and record the choice and rationale as an ADR. No backend work.
```

**6b. flow-model-brainstorm**

Done: the brainstorm settled the model in [ADR 0017](adr/0017-narrativeflow-model.md). The prompt is kept for reference.

```text
Start feature `flow-model-brainstorm` (ODD). Brainstorming session, read-only until I approve outcomes, to settle the NarrativeFlow model before feature 7 `play-flow-run`. Timebox: one session. Every topic below must be addressed.

Read first: docs/vision.md (open questions), docs/domain/glossary.md, docs/domain/context-map.md, docs/roadmap.md (M2–M4), ADR 0010, 0013, 0014, 0016 (flow presentation: journal with an optional focus mode), backend/presets/*.json, backend/src/Studio/Domain/Release/ReleaseContent.php (the current `flow` is a flat `{steps: []}`), frontend/src/play/flow-prototypes/ (spike prototypes).

Problem: the current plan suits solo players with TTRPG and solo-play experience. Novice players need guided flows that a GAME_MANAGER authors in Studio for a specific game: a Session Zero (character creation and worldbuilding), sequences of scene types (e.g. Social → Exploration), suggested or mandatory oracle rolls per scene, and world changes between player scenes (NPCs acting, encounters). The SOLO_PLAYER may choose such a guided flow or play freely. Some content is generic and some is specific to a game system: a netrunning scene makes sense in Cyberpunk RED but not in Call of Cthulhu, and a name table differs between a fantasy setting and a samurai setting. The GAME_MANAGER chooses which oracles and tables are available to a flow.

Goal: decide the shape of the flow model now, because published releases are pinned by campaigns for good. Do not design the Studio editor UX.

Explore one topic at a time; ask me one focused question when a product decision is needed:
1. Flow structure: phases (Session Zero, adventure loop, epilogue) → scene types → steps; a sequence, a graph or a loop; who picks the next scene type (the flow, the player, an oracle such as a random scene-type table)
2. Scene Type: purpose, setup / play / closing steps, its own oracles; where Mythic's scene check (expected / altered / interrupted) fits
3. Mandatory vs suggested steps in solo play: a gate or a strong default; can the player skip, and is the skip recorded in the journal
4. Between-scene world turns: NPC agendas, faction clocks, random encounters, threads advancing; impact on feature 8 `play-threads-npcs` (NPC agenda or disposition fields); encounters as oracle tables
5. Flow state and variables (Mythic's chaos factor, clocks, counters) and how they relate to M3 checks and derived values
6. Session Zero: character creation depends on M3 sheets; where worldbuilding output lives (journal entries or a new campaign-facts concept)
7. Several flows per GameSystem (quick one-shot, campaign with Session Zero); choosing one when creating a campaign; switching or turning guidance off mid-campaign; tutorial and tip text written by the GAME_MANAGER
8. Presentation: how ADR 0016 adapts to guided flows (focus mode by default, scene-type cards); "next step always visible" across scene boundaries
9. Studio's role and priority: is M4 / `studio-flow-editor` order still right; list vs visual-graph editor; a library of scene types
10. Glossary: Scene Type, Phase, World turn / Interlude, Encounter, Suggested / Mandatory step, and any other new term
11. Later, the Narrative-assist port: scene types as structured AI input (note only)
12. Generic vs game-specific content: which entities (oracles, oracle tables, scene types, maybe flows) can be generic (usable by any game system) or specific to one GameSystem; who authors generic content and where it lives (a shared library published like a release, or copied into each release at publish time, keeping releases self-contained and immutable per ADR 0010); how a GameSystem picks or overrides generic content (e.g. a samurai name table instead of the fantasy one); how a GAME_MANAGER chooses which oracles and tables a flow makes available, and what Play shows outside that selection; the effect on pinning (ADR 0014) when a generic library changes
13. Visual design: when a `design-foundation` feature fits (proposal: after `play-threads-npcs`, before M4 Studio), and whether each GameSystem may carry its own theme

Deliverables, proposed for my approval before any write:
- An ADR for the NarrativeFlow model: structure, generic vs game-specific content, the release schema change, what M2 implements and what is deferred
- Glossary and context-map updates
- A revised M2–M4 roadmap: adjusted feature prompts (7, 8, 9, 18 at least), a guided sample preset in M2 that proves the model without Studio UI, and a `design-foundation` feature
- Remaining questions added to the vision's open questions, each with "decide when"
```

**6c. flow-model-examples**

Done: the five examples settled control flow, hooks, tags and the Scene cast in [ADR 0018](adr/0018-narrativeflow-control-flow-and-cast.md); the worked examples are in [Flow examples](domain/flow-examples.md). The prompt is kept for reference.

```text
Start feature `flow-model-examples` (ODD). Brainstorming session, read-only until I approve outcomes. Map real play examples to the NarrativeFlow model of ADR 0017 and find its limits before feature 7 `play-flow-run` implements release schema version 2. Timebox: one session.

Read first: ADR 0017, ADR 0016, docs/domain/glossary.md, docs/vision.md (open questions marked "6c"), docs/roadmap.md (M2), backend/presets/*.json.

Examples to map, step by step, as a GAME_MANAGER would author them and a SOLO_PLAYER would play them:
1. A Vampire: the Masquerade chronicle (sandbox). Session Zero worldbuilding decides the city, setting, tone and the city's factions as Campaign facts (e.g. "The Camarilla rules London", "The Prince is a Ventrue", "The Prince is Mithras" through an `npc` fact slot). With no set plot, the player turns their character's ambitions into goals that start each session; explore how the flow helps set those goals.
2. A Cyberpunk RED one-shot heist. A short flow that mixes generic Scene Types (Social, Exploration) with game-specific ones (netrun, the heist itself), with their own oracle tables and a clock.
3. A Mythic-style session: chaos tracker, scene check in the scene opening, altered and interrupted scenes, end-of-scene list updates.
4. A Cyberpunk RED long campaign. The player starts small, surviving and making a living from small gigs, and rises from there in acts: Act 1 "Making a name / getting a crew", Act 2 "The big job", Act 3 "The twist and conclusion". Explore whether acts are phases, a new level above phases, or a later extension the model must leave room for.
5. A West Marches-style fantasy campaign (D&D, or a simpler fantasy system if D&D is too complex for now). Session Zero creates a roster of characters, an adventuring group. Each session the player picks some of them to go on a specific quest or follow earlier clues.

Questions to settle:
1. How a world turn affects the player's next scene: must the player react, and does ignoring it have a consequence? Defined by the GAME_MANAGER how?
2. How a loop phase ends: only by the player's choice, or also on a tracker condition (a full clock)?
3. Can an interruption switch the current scene to another Scene Type (e.g. Mythic's interrupted scene, an ambush)?
4. Do NPC disposition, factions or thread progress need fields now, or do trackers and facts cover them?
5. How the player sets goals from their character's ambitions in a sandbox (example 1): Threads, Campaign facts, or a new concept?
6. Acts (example 4): a phase, a new level of the flow, or deferred with room left in the schema?
7. Several player characters per campaign (examples 4 and 5: a crew, a roster, picking who goes on each session): add it to the model from the start or defer it to the backlog?
8. Any gap in step kinds, effects or placeholders the examples reveal.

Deliverables, proposed for my approval before any write: amendments to ADR 0017 (or a new ADR), glossary and vision updates with what the examples reveal (new terms, answered and new open questions), and an adjusted feature 7 prompt.
```

**7. play-flow-run**

```text
Start feature `play-flow-run` (ODD). Implement the NarrativeFlow model of ADR 0017 as amended by ADR 0018. Release contract schema version 2 with ADR 0018 decisions 1–14, tracker `hint` (17), counter `levels` (18) and the phase `act` label (19): trackers, fact slots (declared only; Campaign facts arrive in 8b), Scene Types, flows with phases (once/loop, optional act label, scene selection sequence/player/oracle, hooks sessionOpening/sessionClosing, phaseOpening/phaseClosing, sceneOpening/sceneClosing, worldTurn), steps with mandatory/suggested, branches and effects. Effects are a tagged union: tracker (add/set), nextScene, switchSceneType, endPhase, sceneTitle. Outcome bands are ordered upper bounds (a literal or a tracker; the last catches the rest). Step kinds prompt, oracle (branches on its answer), table (branches per rolled entry), roll with bands, choice, condition (a tracker against bands; no dice, no journal entry). Oracle table entries may point to a Scene Type and carry effects. Placeholders {tracker:key}, {step:key}, {answer}. Contract fixtures: the five examples of docs/domain/flow-examples.md as schema version 2 JSON that must validate and pass the ACL (decision 26); parts that need features 8, 8b or 10 (tags, `pick`, facts, Characters) join the fixtures when those features land. Studio validation (warn when a threshold consequence does not lower its tracker) and the anti-corruption layer; schema version 1 releases stay readable (no flows). Play: choose a flow or "Play freely" when creating a campaign; FlowRun across phases, scenes and parts with history (skips, tracker edits, Scene Type switches), `completed` after its last phase; tracker values on the Campaign, bound to the likelihood oracle's chaos; Scenes with a Scene Type and Scene kind `scene` | `hook` (with the hook name, each hook rendered its own way); a Session is one sitting, with an "End session" action offered between scenes while guided; a loop phase ends by the player's choice or condition + endPhase; in-place switch to another Scene Type (at most one per scene through effects, by hand in free play); a phase with one Scene Type picks it automatically; scene titles (the Scene Type name, numbered, unless sceneTitle sets one); guidance pause/resume. Presentation per ADR 0016 as amended by ADR 0017: journal as the base, focus mode, each flow's defaultView, scene-type cards, the next step always named across boundaries, progress `Act › Phase › Scene type › part · step n/m`; oracle panel with scene shortcuts, the flow's selection and "More oracles". Deliver as sequential slices (contract and ACL first, then FlowRun, then control flow: conditions, effects, hooks and switches, then UI, then focus mode). Delete the flow prototypes. Works with the Free journal preset (no flows).
```

**8. play-threads-npcs**

```text
Start feature `play-threads-npcs` (ODD). Play: per-campaign Threads and NPCs lists (add, edit, close, weight), shown beside the journal. NPCs have an optional `agenda` (ADR 0017). Tags (ADR 0018): the release declares `tags[] {key, label, hint?}` for NPCs and Threads, and the player may add free tags. Flow step kind `pick`: filter by tags (all must match), mode random or choose, a count (min/max, one by default), branches found/none, the result usable as `{picked}` in later step prompts. Effects `createNpc`, `createThread` and `closeThread`; `condition` steps count NPCs with a tag or open Threads. The NPC part of the Scene cast: the NPCs present in a Scene, added by picks and edited by the player. Extend release schema version 2 accordingly. Factions are Campaign facts (8b) plus a tagged leader NPC with an agenda; disposition is a fact linked to an NPC. Out of scope: relationship graphs, player-added trackers for thread progress or faction power (a vision open question).
```

**8b. play-campaign-facts**

```text
Start feature `play-campaign-facts` (ODD). Play: Campaign facts (ADR 0017). A fact has a label and text, optionally fills a fact slot declared by the release (typed `text`, `npc` or `thread`; an `npc` slot picks or creates an NPC), or is free. Any fact links to NPCs, Threads or other facts by reference. Facts panel beside the journal (add, edit, link); NPC and Thread details show their linked facts. Flow steps fill fact slots through the `fillFact` effect; a slot has an optional `hint`, shown where it is filled; prompts render `{fact:key}` placeholders (ADR 0018). Out of scope: mentions and backlinks from journal entries.
```

**8c. design-foundation**

Done: the design tokens, the Play layout and Storybook catalogue, and the curated theme set (`parchment`, `neon`, `noir`, `eldritch`, `starship`, via the optional release `theme` in schema version 2); see [odd/tasks/design-foundation.md](../odd/tasks/design-foundation.md). The prompt is kept for reference.

```text
Start feature `design-foundation` (ODD). Visual design foundation before the M2 playtest presets, now that every Play region exists (journal, step card, focus mode, oracle, tracker, facts, NPC and Thread panels). Design tokens (color, type, spacing, light and dark), the Play layout, shadcn component styling, Storybook as the catalogue. Curated per-GameSystem themes (ADR 0017): a few app-defined, contrast-checked themes (e.g. `parchment`, `neon`, `noir`), an optional release `theme` field naming one (release schema bump), applied inside that campaign. Settle the theme set. Out of scope: Studio screens beyond the shared tokens.
```

**9. preset-mythic-flow**

Done: the `mythic-style` preset on example 3, random events from fate-question doubles ([ADR 0019](adr/0019-random-events-from-fate-question-doubles.md)), and the scene pick that waits after a scene ([ADR 0020](adr/0020-scene-pick-waits-after-a-scene.md)). M2 exit, first half: a full Mythic-style session was played end to end on 2026-10-13. Its blocking findings were fixed; findings P7–P13 (roll outcomes not interpreted, list updates not linked to the panels, random events detached from their question, free-play scene controls during guided play (P11, partly done by `preset-real-system`: the New scene form is hidden while a Flow guides, and the player can rename the current scene), scene titles counted across sessions, an early "Next:" after the scene check, shouting scene headings) are backlog, see [odd/tasks/preset-mythic-flow.md](../odd/tasks/preset-mythic-flow.md#playtest-findings). The prompt is kept for reference.

```text
Start feature `preset-mythic-flow` (ODD). Complete the Mythic-style preset release on the model of ADR 0017 as amended by ADR 0018, following example 3 of docs/domain/flow-examples.md: a chaos-factor tracker bound to the fate question; a premise phase; one looping adventure phase with a single Scene Type (picked automatically); the scene check in the scene opening (the expected scene, a roll against chaos, altered or interrupted scenes, a random-event focus table branching per entry); action/subject meaning tables; end-of-scene chaos adjustment and Thread/NPC list updates in the scene closing. Settle whether fate-question doubles trigger random events (vision open question). Validate by playing a real session; log UX findings as follow-up tasks.
```

**9b. preset-guided-sample**

Done: the `night-job` fan preset on example 2, release credits for fan presets ([ADR 0021](adr/0021-release-credits-for-fan-presets.md)), and the novice support in Play (Flow introduction, Scene Type tips). M2 exit, second half: a guided sample session was played as a novice on 2026-10-13, which completes M2. Findings N1–N6 were fixed; N7 is accepted (rising pressure is the design) and N8–N13 (silent tracker effects, stale guide tips after a scene, previews of branch-only steps, world turns taking a scene number, ungated Black ICE step, the form below the campaign list) are backlog, see [odd/tasks/preset-guided-sample.md](../odd/tasks/preset-guided-sample.md#playtest-findings). The prompt is kept for reference.

```text
Start feature `preset-guided-sample` (ODD). Hand-author a Cyberpunk RED heist one-shot fan preset for novice players, following example 2 of docs/domain/flow-examples.md, that proves the model of ADR 0017 and ADR 0018 without Studio: a crew and briefing phase that fills fact slots, legwork, heist, escape and epilogue phases; generic Scene Types (Social, Exploration) beside game-specific ones (Netrun, Infiltration, Firefight, Getaway, Chase…); mandatory and suggested steps; an alarm clock with condition steps, an in-place switch into a firefight, world turns that add pressure; tips and an introduction, `defaultView: focus`, and a flow-specific oracle selection. Fan-content rule (ADR 0018): no verbatim book text (own words or short summaries, page references to the books) and the publisher's fan-content disclaimer. Settle the release credits / license field (vision open question). Play a session as a novice; fix the gaps it reveals and log UX findings as follow-up tasks. This completes M2.
```

### M3 System rules

**10. play-characters**

Done: release sheets (number, text, list and resource track fields) added to schema version 2 additively ([ADR 0022](adr/0022-character-sheets-in-schema-version-2.md)), Characters in the Campaign with an editor and NPC promotion, the Session party, Characters in the Scene cast, `pick` and `condition` over Characters, and the `character` step. The `night-job` preset has an original sheet and creates the player's Character in Session Zero.

```text
Start feature `play-characters` (ODD). Extend the release schema with SheetTemplate and Field types (number, text, list, resource track). Play: create and edit characters from the campaign's release template; list fields cover e.g. inventory and cyberware. A Campaign has zero or more Characters, and an NPC can be promoted to a Character (ADR 0018). Characters carry tags; the Character part of the Scene cast; the Session party (the Characters picked in a session opening; a Scene's cast starts as the party). Add the `character` flow step kind (ADR 0017): it completes when a Character exists, so Session Zero can create one. Effects on sheet fields arrive in an M3 schema version. Out of scope: derived values, checks.
```

**11. rules-derived-values**

Done: the `Formula` shared kernel (parser, evaluator and dependency order over `{field}`, `{field.max}` and `{tracker:key}` references, with a conformance file) and [ADR 0023](adr/0023-formula-kernel-and-derived-values.md); the `derived` field type and `{formula}` in band `upTo` and effect `value`, additive in schema version 2; derived values on Characters computed by the server and live in the Character form through a TypeScript evaluator that runs the same conformance file. The `night-job` preset gains `cool` and `wounded`. See [odd/tasks/rules-derived-values.md](../odd/tasks/rules-derived-values.md). The prompt is kept for reference.

```text
Start feature `rules-derived-values` (ODD). Formula language for DerivedValue over sheet fields (arithmetic, min/max, field references), evaluated live on the sheet. Formulas can read campaign trackers (ADR 0017), and a tracker reference in a band bound or effect becomes a trivial formula. First decide where formula evaluation lives (Randomness kernel vs a new shared kernel) and record it as an ADR. Extend the release schema.
```

**12. play-checks**

Done: Check definitions in the release (dice expression, formula modifier, optional roll-time difficulty and outcome bands, with `{check:difficulty}` in band formulas), additive in schema version 2, and the `check` step kind with outcomes by band ([ADR 0024](adr/0024-structured-checks-without-scripting.md): no scripting, known gaps listed); checks rolled from the Characters panel and from flow steps for a Character in the Scene cast, logged to the journal. The `night-job` preset gains six stat checks and uses them in `slip-past` and `lose-them`. See [odd/tasks/play-checks.md](../odd/tasks/play-checks.md). The prompt is kept for reference.

```text
Start feature `play-checks` (ODD). Check definitions in the release (dice expression + formula modifiers + outcome bands). Run checks from the sheet and from flow steps (a `check` step kind, ADR 0017), for a Character in the Scene cast (ADR 0018); log results to the journal. Settle the vision question "How far do structured checks go?" as an ADR (dice + formulas + outcome bands; scripting only on a real gap).
```

**13. preset-real-system**

Done: the `percentile-horror` preset (Basic Roleplaying under the ORC License, Kingsport mystery flow) in original wording, with a sheet, derived values, checks and oracles; guidance, scene and inspiration improvements from two playtests; and sheet effects ([ADR 0027](adr/0027-sheet-effects.md)), so the Flow sets Sanity to Power and takes Sanity and Hit points off on the checks. Items, inventory and `shop` moved post-M3 ([ADR 0025](adr/0025-items-and-shops-after-the-mvp.md)). This completes M3 and the MVP. The prompt is kept for reference.

```text
Start feature `preset-real-system` (ODD). Hand-author a release for a small, license-safe real game system (sheet, derived values, checks, flow). Play a full session with it and fix the schema gaps it reveals. Settle the open question on items, inventory and a `shop` step kind, or move it to a post-M3 feature (ADR 0018). This completes the MVP.
```

### M4 Studio

**14. studio-gamesystem-drafts**

Done: GameSystem drafts for a GAME_MANAGER (blank or copied from a published release; only the creator sees one, [ADR 0028](adr/0028-studio-gamesystem-drafts.md)), metadata editing, validation, publishing a draft as a new release with optional release notes through the existing release publisher, a version history with a read-only release view and restore into the draft, and the Studio shell (home, GameSystem page, publish dialog, Releases tab). The section editors are features 15 to 18b. The prompt is kept for reference.

```text
Start feature `studio-gamesystem-drafts` (ODD). Studio: GameSystem drafts (create, edit metadata, validate), publish as a new immutable release reusing the release-contract publisher, version history. Studio shell UX at Play quality.
```

**15. studio-oracle-editor**

Done: an Oracles tab on the GameSystem page and an editor for the oracle tables and likelihood oracles of a draft ([ADR 0029](adr/0029-studio-oracle-editor.md)): create and delete (refused while the draft uses the oracle, with the places listed), rename, ranged tables with live coverage, weighted tables, nested tables and entry keys, likelihood levels, chaos, exceptional percent and random event table, per-item saves with an expected version, and live test rolls and test answers of the saved draft through Randomness. Entry scene types, effects and the chaos tracker were kept and shown read-only until feature 18 edited them. The prompt is kept for reference.

```text
Start feature `studio-oracle-editor` (ODD). Studio: rich editor for oracle tables and likelihood oracles in a draft, with live test rolls through Randomness.
```

**18. studio-flow-editor**

Done: Trackers & tags, Scene Types and Flows tabs on the GameSystem page and list/outline editors for the NarrativeFlow model of a schema 2 draft ([ADR 0030](adr/0030-studio-flow-editor.md)): trackers, tags and fact slots; Scene Types with their setup, play and closing steps; flows with phases, selection, hooks and world turn; step kinds `prompt`, `character`, `roll`, `condition`, `oracle`, `table`, `choice`, `pick` and `check` with branches, bands and effects; oracle table entries gain a Scene Type and effects and likelihood oracles a chaos tracker (counters only). Per-item saves with an expected version, create and delete (refused while the draft uses the item, with the places listed), and server messages placed on the field they name. The publisher's rules are the editor's rules; unknown fields and shapes round-trip. The prompt is kept for reference.

```text
Start feature `studio-flow-editor` (ODD). Studio: a list/outline editor for the NarrativeFlow model of ADR 0017 as amended by ADR 0018 in a draft: Scene Types (purpose, tips, setup/play/closing steps, oracle shortcuts), trackers (hints, counter levels), tags, fact slots, and flows with phases (act label, mode, scene selection, scene, session and phase hooks, world turn), the oracles and trackers each flow selects, steps with mandatory/suggested, branches and effects. Validation matches the publisher. Existing presets (Mythic-style, guided sample) serve as starting points. No node-graph library (ADR 0004).
```

**16. studio-sheet-builder**

Done: a sheet builder for a schema 2 draft ([ADR 0031](adr/0031-sheet-layout-and-studio-sheet-builder.md)): fields of every type, a layout of declared groups in a grid, derived-value formulas with live validation, and a live preview filled with sample values that renders the sheet as Play does. The release contract gains an additive layout model, and Play renders it. See [odd/tasks/studio-sheet-builder.md](../odd/tasks/studio-sheet-builder.md). The prompt is kept for reference.

```text
Start feature `studio-sheet-builder` (ODD). Studio: visual sheet-template builder (fields, layout) and derived-value formula editor with live preview and validation.
```

**17. studio-check-editor**

Done: a Checks tab on the GameSystem page and an editor for the checks of a schema 2 draft ([ADR 0032](adr/0032-studio-check-editor.md)): create, rename, reorder and delete (refused while a check step uses the check or one of its bands, with the places listed), dice, modifier formula, optional difficulty and outcome bands with literal, tracker and formula bounds, and check-scope formula diagnostics. A test-roll sandbox beside a saved check rolls it on the server against the sample sheet the Sheet tab's preview also uses, with live band bounds and the last 5 results; nothing is recorded. The check contract is unchanged. The prompt is kept for reference.

```text
Start feature `studio-check-editor` (ODD). Studio: check editor (dice and formula editor, outcome bands) with a test-roll sandbox against a sample sheet.
```

**18b. studio-library**

Done: library packs of generic content (oracle tables, likelihood oracles, trackers, tags, fact slots and Scene Types) authored by any GAME_MANAGER ([ADR 0033](adr/0033-studio-library-packs.md)). A schema 2 draft imports pack items with the items they reference, a key the draft already has wins, and Studio flags imports whose pack item changed or was removed, to update or detach. Releases stay self-contained. Flows stay per GameSystem: no generic flows. See [odd/tasks/studio-library.md](../odd/tasks/studio-library.md). The prompt is kept for reference.

```text
Start feature `studio-library` (ODD). Studio: a library of generic content (oracle tables, likelihood oracles, Scene Types, trackers, fact slots) authored by any GAME_MANAGER. A GameSystem draft imports library items; publishing copies them into the release, so releases stay self-contained (ADR 0010, ADR 0017). A GameSystem overrides an item by key (e.g. a samurai `npc-name` table); every referenced key must resolve at publish. Flag drafts whose imported items changed in the library. Settle whether flows can be generic. Optional provenance in the release.
```

### M5 Admin and lifecycle

**19. admin-users**

Done: the owner lists users, invites by email, assigns roles and disables accounts, with password reset ([ADR 0034](adr/0034-admin-user-management.md)). See [odd/tasks/admin-users.md](../odd/tasks/admin-users.md). The prompt is kept for reference.

```text
Start feature `admin-users` (ODD). Admin: the owner lists users, invites by email (Mailpit in dev), assigns roles and disables accounts, through Identity & Access application services. Include password reset.
```

**20. play-release-upgrade**

```text
Start feature `play-release-upgrade` (ODD). Play: let a player upgrade a campaign to a newer GameSystem release, with a preview of the character data migration; nothing changes without confirmation.
```

Done: a player upgrades a campaign to the latest release of its GameSystem from the campaign header. A preview lists what changes (Character values fitted to the new sheet, dropped Tags, Tracker values, Campaign facts that lose their slot, guidance restarting at the first phase of the Flow); nothing changes until the player confirms, and the confirmed change is exactly the previewed one, checked by a fingerprint ([ADR 0035](adr/0035-campaign-release-upgrade.md)). See [odd/tasks/play-release-upgrade.md](../odd/tasks/play-release-upgrade.md). The prompt is kept for reference.

### Backlog

In build order; see the [Backlog](#backlog) table.

**B1. studio-atomic-write-read**

```text
Start feature `studio-atomic-write-read` (ODD), issue #195. Studio: run every editor write (narrative, oracle, sheet, check controllers and any other write-then-read endpoint) and its read-back query in one DBAL transaction, as `LibraryImportController` does, with an API test per controller where a failing read leaves the draft unchanged. Add the API test that a GameSystem row stored before the `kind` column reads as `game-system`. Out of scope: the 500 on a malformed library pack row. One slice, branch `fix/`.
```

Done: every Studio write-then-read endpoint runs its write and read-back in one transaction, with a rollback API test per controller, and the legacy `kind` row test (PR #214, closes #195); see [odd/tasks/studio-atomic-write-read.md](../odd/tasks/studio-atomic-write-read.md). The prompt is kept for reference.

**B2. identity-account-error-codes**

```text
Start feature `identity-account-error-codes` (ODD). Identity: the public account endpoints answer account-link errors with a machine-readable code next to the message (at least `invalid_account_link` and `weak_password`), documented in OpenAPI; the SPA account pages (`accountApi.ts`) branch on the code instead of matching "invalid or has expired". Decide whether the code joins the shared error shape for every endpoint or only these. API tests per code; `make api`. Out of scope: localizing messages. One slice.
```

Done: the public account endpoints answer every error with `{error, code}` (`AccountErrorResponse`, six codes in an OpenAPI enum; the shared `ErrorResponse` is unchanged) and the account pages branch on `invalid_account_link` (PR #217, closes #216); see [odd/tasks/identity-account-error-codes.md](../odd/tasks/identity-account-error-codes.md). The prompt is kept for reference.

**B3. e2e-shared-sign-in**

```text
Start feature `e2e-shared-sign-in` (ODD). Tooling: replace the per-spec Playwright sign-in helpers with one shared helper in `frontend/e2e/` (exact label lookups, as the specs use now), next to `mailpit.ts`. No behaviour change; `make e2e` stays green. One `chore/` slice.
```

Done: one shared Playwright sign-in helper next to `mailpit.ts` (PRs #220 and #221, closes #219); see [odd/tasks/e2e-shared-sign-in.md](../odd/tasks/e2e-shared-sign-in.md). The prompt is kept for reference.

**B4. play-guided-polish**

```text
Start feature `play-guided-polish` (ODD). Play: fix the open playtest findings of `preset-mythic-flow` (P7–P13) and `preset-guided-sample` (N8–N13), listed under "Playtest findings" in their feature docs. First check each one against the current code (later features fixed some in part, e.g. the New scene form hidden while a Flow guides) and drop the ones already fixed. Expected themes: interpret a roll step's outcome in the journal; journal lines for tracker effects and Scene Type switches; no "Next:" preview of a branch-only step or before the dice decide; scene numbers per session and none for world turns; guide tips and "So far" reset after a scene; links from list-update prompts to the Threads and NPCs panels; random events tied to their fate question; steps shown only when a condition holds. Decide per finding whether it is a Play fix or a contract change, and keep contract changes additive in schema version 2. Replay a short guided session in Chrome to confirm. Out of scope: new step kinds beyond what a finding needs.
```

Done: the open playtest findings P7–P13 and N8–N13 in four slices (PRs #223–#226, closes #222); see [odd/tasks/play-guided-polish.md](../odd/tasks/play-guided-polish.md). The prompt is kept for reference.

**B5. ui-theme-polish**

```text
Start feature `ui-theme-polish` (ODD). Frontend only: give the app depth and a game feel, following the design canvas https://claude.ai/artifact/6MWYwPaXvQVUJYb7cXGiSo (the campaign Play screen in the default theme and the five campaign themes, plus an inputs now-vs-proposed board). 1) Depth: a `--well` token per palette in `index.css` (sunken background plus inset shadow) used by Input, Textarea, NativeSelect and read-out surfaces (last roll, oracle answer, empty tracker pips); layered card shadows; a subtle background texture per theme. 2) Icons: lucide-react icons in tiles on PlayPanel headers, the step card, the journal and icon-only buttons; dice buttons drawn as their die shapes. 3) Per-theme embellishments as theme tokens and CSS, not per-component branches: label style, title treatment and mark, a divider ornament, panel frame, a drop cap on journal prose, tracker pip and icon tile shapes. Storybook stories per theme for the touched components. Out of scope: new themes, layout changes.
```

Done: depth, per-theme type, icon tiles and dice shapes, then title marks, divider ornaments, panel frames, drop caps and tracker pips (PRs #228 and #229, closes #227); see [odd/tasks/ui-theme-polish.md](../odd/tasks/ui-theme-polish.md). The prompt is kept for reference.

**B6. play-journal-attachments**

```text
Start feature `play-journal-attachments` (ODD). Play: write a journal note and attach hand-picked roll and oracle results from the current scene, shown together in the journal. Builds on the journal entries of `play-campaign-journal`, where each result is its own entry. Out of scope: attaching results from other scenes, editing entries.
```

Done: notes attach hand-picked roll and oracle results from the current scene, shown folded under the note in the journal (PRs #232 and #233, closes #231); see [odd/tasks/play-journal-attachments.md](../odd/tasks/play-journal-attachments.md).

**B7. preset-pbta**

```text
Start feature `preset-pbta` (ODD). Author a Powered by the Apocalypse preset in Studio, not as hand-written JSON: Thirsty Sword Lesbians or Bluebeard's Bride in original wording. 2d6 + stat moves with three outcome bands (miss, partial, full) fit the contract today, so no contract change is planned; log every Studio friction as a finding. Export the published release into `backend/presets/` so `make presets` keeps it. Fan-content rule (ADR 0018) and credits with the publisher's notice (ADR 0021). Play a session and log findings. This is the first end-to-end proof of M4 on a new system.
```

Done: `hearts-and-rapiers`, a Thirsty Sword Lesbians-compatible one-shot authored in Studio, played, and exported as a preset, with the `app:gamesystem:export` command (PRs #235 and #236, closes #234); see [odd/tasks/preset-pbta.md](../odd/tasks/preset-pbta.md). The prompt is kept for reference.

**B7b. studio-ui-polish**

```text
Start feature `studio-ui-polish` (ODD). Two parts, in order. 1) Design, before any code: a design canvas (an artifact, as for `ui-theme-polish`) of the Studio screens in the default light and dark themes: home, the GameSystem page and its tabs, the oracle, Trackers & tags, Scene Types, Flows, sheet and check editors, the test-roll sandboxes, the publish dialog and the Releases tab. Start from the B5 tokens (wells, card shadows, label type, icon tiles) and the Studio findings logged by `preset-pbta`. The user reviews the canvas; distil its decisions and values into the feature doc, so writers work from the doc. 2) Build: slices that apply the canvas and fix those findings. Frontend only unless a finding needs an API change; accessible names unchanged; `contrast.test.ts` rules. Out of scope: campaign themes in Studio, new editors.
```

Done: `studio-ui-polish`, the Studio screens rebuilt on the design canvas with the `preset-pbta` Studio findings fixed, the validation API collecting every error and a Validation tab with readable locations, in nine slices (PRs #240–#248, closes #239); see [odd/tasks/studio-ui-polish.md](../odd/tasks/studio-ui-polish.md). The prompt is kept for reference.

**B7c. studio-ui-followups**

```text
Start feature `studio-ui-followups` (ODD). Fix the follow-ups `studio-ui-polish` logged (its feature doc: Reviews row 9 and the T14 Progress line), in one slice. First the two review warnings: `splitWarning` in `validationLocation.ts` treats any first `': '` as a path delimiter, so a pathless warning containing one loses its first words and gets a misleading Go to field (split only when the prefix parses as a release path); `PublishDialog`'s `onOpenAutoFocus` prevents the default even when the notes field is absent, leaving focus outside the modal (fall back to the default focus). Then: a component test for the check Modifier and band previews at the sandbox defaults, including a pending or failed sheet read; readable locations through `locateError` for the "Used by" lines (Oracles, Trackers & tags, Scene Types) and the Publish dialog errors list; the check editor title with the label; Close and Cancel in the New GameSystem dialog; the Sheet tab's derived previews reading untyped number fields at the sandbox defaults. Frontend only; accessible names unchanged except new controls.
```

Done: `studio-ui-followups`, the `studio-ui-polish` follow-ups fixed in one slice: warnings split only on a release path, the Publish dialog focus, readable "Used by" lines and Publish errors, the check editor title, Close and Cancel in New GameSystem, Sheet previews at the sandbox defaults, and every section write carrying the shared draft version into the other section reads (PR #250, closes #249); see [odd/tasks/studio-ui-followups.md](../odd/tasks/studio-ui-followups.md).

**B7d. followups-sweep**

```text
Start feature `followups-sweep` (ODD). Fix every item of GitHub issue #252: small findings earlier features logged and never picked up, each with its `path:line` and origin feature in the issue, plus the missing tests it lists (check the two marked "check first" before writing them). Test first for each fix. Group the items by area into one or two slices; tick them in the issue as they land. Out of scope: anything that needs a contract or API design decision (B7g).
```
Done: `followups-sweep`, every item of #252 fixed in one slice: login throttle normalization, `/me` retry, journal append races, links by kind and id, unreadable releases through Play's port, the chaos input, dice literal and tokenizer messages, the sandbox track max, the 409 journal refetch, the current-scene `forEntry` rule, "Open scene" in mythic-style, the attachment cap and Scene Type offer, locale-free seal letters, and the missing tests (PR #257, closes #252); see [odd/tasks/followups-sweep.md](../odd/tasks/followups-sweep.md).

**B7e. play-pbta-findings**

```text
Start feature `play-pbta-findings` (ODD). Fix the `preset-pbta` Play findings in GitHub issue #253 (P6, P8–P12, P14/P19; see odd/tasks/preset-pbta.md:113-125), replaying `hearts-and-rapiers` in Chrome to confirm each one first. Ask before anything that changes the release contract (tags scoped per entity may; P18 belongs to B7g). Frontend first; backend only where a finding needs it.
```
Done: `play-pbta-findings`, in four slices: list items in the character summary (P8), 0..1 Conditions as toggles (P14/P19), the check's modifier breakdown and hint recorded at roll time and shown on the result card (P9, P11), tags scoped per entity with an optional `appliesTo` (P10, ADR 0018 §15 addendum), and `hearts-and-rapiers` v5 with the Climax check in the Climax scene, a two-column sheet and NPC-only tags (P12) (PRs #261–#264, closes #253). P6 moved to B8b, P18 to B7g, P20 is follow-up [#265](https://github.com/iribarren/ogami/issues/265) (B7i); see [odd/tasks/play-pbta-findings.md](../odd/tasks/play-pbta-findings.md).

**B7f. tooling-followups**

```text
Start feature `tooling-followups` (ODD). Do the tooling and test-suite items of GitHub issue #254: one e2e password default instead of three, `--if-missing` seeding that repairs drifted e2e credentials, faster Studio editor Vitest tests (fewer key-by-key `user.type` calls where the test does not need them), an audit of the overlap between handler unit, Behat and API tests with a short proposal before deleting any, and CI Docker layer caching only if it measurably shortens CI. `chore/` branches.
```
Done: `tooling-followups`, every item of #254 in two slices: one e2e password default and `app:user:create --reset-existing` seeding, Studio Vitest pasting instead of typing key by key (CI Vitest 204s to 149s; the rest of the speed-up is follow-up #259, B7h), an overlap audit with 32 duplicate tests removed, and CI Docker layer caching (CI wall time 322s to 270s with a warm cache).

**B7g. release-api-followups**

```text
Start feature `release-api-followups` (ODD). Design first, for the items in GitHub issue #255: distinct publish 409 codes (no changes, version race, library pack), what the Studio release view API should show, structured character creation (dice defaults, point budgets) and an NPC agenda that comes from a later answer. Propose the decisions (ADRs where they change the contract), get them approved, then build the small ones and turn the large ones into their own roadmap items.
```
Done: `release-api-followups`, every item of #255 in one slice (PR #266). ADR 0037: `{error, code}` on errors the SPA branches on, with publish and restore 409 codes. ADR 0038: the release detail gains library sources and a contents outline. Studio refuses `{step:x}` placeholders that can only render "—", and the contract doc shows how to give an NPC an agenda from a later answer. The release diff and structured character creation became B7j and B7k.

**B7h. studio-editor-render-cost**

```text
Start feature `studio-editor-render-cost` (ODD). GitHub issue #259: the Studio editors re-render the whole editor on every input event, which dominates Vitest time and may slow the UI on large GameSystems. Profile one slow editor first, memoise the hot step and band cards, and measure the slowest Studio test files before and after with `--no-file-parallelism`. `fix/` branches.
```
Done: `studio-editor-render-cost`, #259 in one slice (PR #267). Step cards, check band rows and sheet group cards are memoised, so an edit re-renders only its own card. The test setup stops React's dev owner-stack capture. The five slowest Studio test files run about 19% faster serially (100.7s to about 81.7s); the rest is React dev rendering plus jsdom.

**B7j. release-diff**

```text
Start feature `release-diff` (ODD). In Studio, the release detail shows what changed against the previous release: the keys added, removed and changed per section (the outline of ADR 0038 gives the keys and names; compare the stored content for "changed"). Read-only, no new persistence. Studio never reads Play, so no campaign counts. Decide with the user how a changed item is shown before building.
```

Done: `release-diff`, #268 in one slice (PR #269). ADR 0039: the release detail gains `changes` against version N-1 (null for the first release, no item comparison across a schema change); each section lists added, removed and changed items, a changed one with the top-level properties that differ and a rename as old → new, plus an "Order changed" note. Studio's release view shows them in a Changes panel above the outline.

**B7k. structured-character-creation**

```text
Start feature `structured-character-creation` (ODD). Design first, with its own ADR that amends ADR 0027:32. Direction: a number field can have a dice default, rolled on the server through Randomness when the Character is created; a sheet-level point budget covers a set of number fields and is checked at creation; formula maxima for per-Character tracks join it. `percentile-horror` is the first user (3d6x5 characteristics and a point budget, today explained in a tip). Every layer: contract and publisher, anti-corruption layer, Play character creation, the Studio sheet builder and the release upgrade planner (ADR 0035). Size L: slice it.
```

Done: `structured-character-creation`, #270 in five slices (PRs #271–#275). ADR 0040: a number field can roll a dice default on the server at creation, a track can start full at a `startMax` formula, and a sheet can declare a point budget with creation bounds; the creation request gains `roll` or `points` with ADR 0037 codes. Play's creation form offers the method and counts points; Studio authors dice defaults, start formulas and the budget panel. `percentile-horror` creates investigators by rolling or by spending 460 points.

**B7m. vaesen-ux-followups**

Done: `vaesen-ux-followups`, #300 in two slices (PRs #354–#355). Play: a pool check step shows its size per Character before the roll, a Flow outcome shows in the guided area, two misleading prompts are gone, and the cast editor offers the previous Scene's NPCs. Studio: Duplicate and Paste fields on the sheet, the condition band label cap raised to 100 with live counters, reorderable likelihood levels, Expand all on a check step's Outcomes, a new phase's key that follows its name, sheet-order push costs, and hints and better defaults in the step editor. Follow-up [#356](https://github.com/iribarren/ogami/issues/356) (B7p); see [odd/tasks/vaesen-ux-followups.md](../odd/tasks/vaesen-ux-followups.md).

**B7n. night-court-followups**

Done: `night-court-followups`, #309 in two slices (PRs #357–#358). Studio: `[key]` in Paste entries with an escape for a leading `[`, Move to top and bottom for sheet groups, every special result of a check step added at once from its bands, New step… in every Next select, and a step clicked in the flow outline scrolls into view. Play: a session closing is skipped when that session's opening ran in another phase, the push offer says what a push can change and risks, and the step card holds its place. Night Court v3: a full Hunters clock strikes however it was filled, a raid overrides a strike in the same turn, and the theme is `eldritch`.

**B7o. studio-scene-type-lost-steps**

Done: `studio-scene-type-lost-steps`, #310 in one slice (PR #359). The exact cause of S21 stays unproved, because the worker's network log is gone; no way to lose steps was found on the server. Scene Type editor: create opens the editor, leaving with unsaved changes asks first, a reload after a conflict warns and clears "Saved at", a rename keeps its "Saved at", a read in flight no longer overwrites a save in the cache, and the form no longer fills from a stale cache. The other Studio editors follow in [#360](https://github.com/iribarren/ogami/issues/360) (B7q).

**B7p. studio-step-card-height**

Done: `studio-step-card-height`, #356 in one slice (PR #376). Scene Type and Flow hook step cards start collapsed, with a one-line summary (next, effects, outcomes, options, branches or bands), a "Needs a fix" badge and Expand all steps / Collapse all steps; added steps and steps with problems start open; see [odd/tasks/studio-step-card-height.md](../odd/tasks/studio-step-card-height.md).

**B7q. studio-unsaved-work**

Done: `studio-unsaved-work`, #360 in two slices (PRs #361, #362). Both oracle editors keep the version they read, so a stale draft answers 409 instead of overwriting newer entries. The Flow and oracle editors, `MetadataForm`, `CheckEditor` and `SheetCurrencyPanel` ask before losing a draft, and in every section a read in flight cannot replace a save in the cache. Follow-up: [#363](https://github.com/iribarren/ogami/issues/363).

**B7r. studio-draft-on-conflict**

Done: `studio-draft-on-conflict`, #363 in one slice (PR #377). `CheckEditor` keeps its draft on a 409 and replaces it only when the person reloads; a failed reload, a deleted or unreadable check keeps the draft with a note, and a move 409 reopens the editor only when it holds no unsaved edits. `SheetCurrencyPanel` keeps the version and the stored currency its inputs started from, keeps an edit when another change sets the currency, and replaces it only on reload.

**B8. rules-dice-pools**

```text
Start feature `rules-dice-pools` (ODD). Close the dice pool gaps of ADR 0024 once, before the presets that need them (Vaesen, VtM, West Marches): a dice count read from the sheet (pools sized by a stat or a formula), counting successes per die against a face threshold, pushed rolls (re-roll the dice that did not succeed, once, with a cost the release declares), and conditions as sheet effects (ADR 0027). Additive in schema version 2 unless the design needs a new version; record the design as an ADR. Every layer: contract and publisher, anti-corruption layer, Play checks (panel and `check` step), the Studio check editor and its test-roll sandbox, and the release upgrade planner (ADR 0035). Leave room for VtM's critical pairs and Hunger dice (a second die colour in the pool) without building them. Out of scope: exploding dice, opposed rolls, scripting.
```

Done: `rules-dice-pools`, #276 in eight slices (PRs #277–#284). [ADR 0041](adr/0041-dice-pools-pushes-and-conditions.md): a check rolls a `pool` sized from the sheet and counts successes per die; a pool check can be pushed once, re-rolling its failed dice, with a cost the release declares (sheet and tracker effects, a condition the player picks); a `conditions` sheet field that formulas count and sheet effects `mark` and `clear`. Every layer: contract and publisher, Play checks from the sheet and in a `check` step (a pushable roll pends until Keep or Push), the journal, the release upgrade planner, the Studio check editor and test-roll sandbox, the sheet builder and the flow editor. See [odd/tasks/rules-dice-pools.md](../odd/tasks/rules-dice-pools.md). The prompt is kept for reference.

**B8b. rules-flow-choices**

```text
Start feature `rules-flow-choices` (ODD). Close three flow gaps found by `preset-pbta` (S11, S12, P6): sheet effects on `choice` options and on `prompt` answers, a `check` step that offers a set of checks the player picks from (e.g. Defy Disaster with any of five stats), and a `table` step whose table depends on the scene type (the `hearts-and-rapiers` Complication table is always Romantic; moved here from B7e). Additive in schema version 2 unless the design needs a new version; record the design as an ADR. Every layer: contract and publisher, anti-corruption layer, Play (`choice`, `prompt` and `check` steps), the Studio flow editor, and the release upgrade planner (ADR 0035). Then rework `hearts-and-rapiers` in Studio to use them, re-export it into `backend/presets/` and play one scene. Out of scope: multi-select choices, per-NPC values.
```

Done: `rules-flow-choices`, in five slices: sheet effects on `choice` options and `prompt` steps, check sets the player picks from, and tables by scene type, across the contract, Play, the Studio flow editor and the upgrade planner ([ADR 0042](adr/0042-flow-choices-check-sets-and-scene-tables.md)); `hearts-and-rapiers` rolls Defy Disaster with any stat, complications by Scene Type and awards its XP question (PRs #286–#290, closes #285). Follow-up [#291](https://github.com/iribarren/ogami/issues/291) (B7l); see [odd/tasks/rules-flow-choices.md](../odd/tasks/rules-flow-choices.md). The prompt is kept for reference.

**B9. preset-vaesen**

```text
Start feature `preset-vaesen` (ODD). Author a Vaesen preset on the Year Zero SRD under Free League's free license, in original wording, in Studio where it can: attributes and skills, d6 pools with sixes as successes, pushed rolls and conditions from `rules-dice-pools`, a mystery investigation flow. Credits carry the license notice (ADR 0021). Play a session; fix the gaps it reveals and log UX findings.
```

Done: `preset-vaesen`, #294 in five slices (PRs #295–#299). Lanterns of the Mire, an original Vaesen-style mystery game on the Year Zero Engine SRD (Free Tabletop License 1.1, generative-AI notice in its credits), authored in Studio and exported unedited (`backend/presets/lanterns-of-the-mire.json`, v4): d6 pools with sixes, pushes that mark a Condition, Clues and Nightfall in an investigation flow. Built on the way: several point budgets per sheet ([ADR 0043](adr/0043-several-point-budgets.md)) in the contract, Studio and Play, so Lanterns budgets attributes (12) and skills (8, at most 3). Follow-up [#300](https://github.com/iribarren/ogami/issues/300) (B7m); see [odd/tasks/preset-vaesen.md](../odd/tasks/preset-vaesen.md). The prompt is kept for reference.

**B10. preset-vtm-chronicle**

```text
Start feature `preset-vtm-chronicle` (ODD). First check that the Dark Pack license (non-commercial) fits; stop if it does not. Author a Vampire: the Masquerade night-court sandbox fan preset, following example 1 of docs/domain/flow-examples.md: a Session Zero that fills city, era, tone, ruling sect, prince and faction facts with tagged leader NPCs; ambition and desire Threads in fact slots, driven by session hooks; a chronicle loop with a night counter, a masquerade tracker and a hunters clock; world turns with night events. d10 pools come from `rules-dice-pools`; this feature adds critical pairs and Hunger dice to the check contract (every layer, as `rules-dice-pools` did). Fan-content rule (ADR 0018): no verbatim book text or page references; show the publisher's disclaimer.
```

Done: `preset-vtm-chronicle`, #301 in seven slices (PRs #302–#308). Night Court (`vtm-night-court`), a Vampire: the Masquerade night-court sandbox fan preset on example 1 under the Dark Pack Agreement (Dark Pack badge, generative-AI notice), authored in Studio: d10 pools with critical pairs, Hunger dice, special results that branch a `check` step, and a push capped at N dice ([ADR 0044](adr/0044-hunger-dice-criticals-and-special-results.md)), in Play, the Studio check and flow editors and the sandbox. Follow-ups: B7n ([#309](https://github.com/iribarren/ogami/issues/309)), B7o ([#310](https://github.com/iribarren/ogami/issues/310)). The prompt is kept for reference.

**B11. play-items-economy**

```text
Start feature `play-items-economy` (ODD). Play and Studio contract: structured items with quantity, cost and slots on a Character, a currency, and a `shop` step kind that buys and sells against it, replacing the flat sheet `list` for gear (ADR 0025). Design it for its first user, `preset-cpr-campaign` (rent, lifestyle, Night Market), and record the design as an ADR. Every layer: contract, anti-corruption layer, Play, a Studio editor, and the release upgrade planner (how a `list` gear field maps to items on upgrade). Out of scope: crafting, encumbrance rules beyond slots.
```

Done: `play-items-economy`, #311 in nine slices (PRs #312–#320). [ADR 0045](adr/0045-gear-inventories-currency-and-shops.md): a release gear catalog, `inventory` sheet fields holding stacks within capacity, a per-Character `sheet.currency`, and a `shop` step that rolls its stock once and buys and sells all or nothing; voluntary spends refuse `insufficient_funds`, check outcomes clamp; the release upgrade converts `list` gear into inventories. Play shows inventories, the shop step and its journal entry; Studio authors the catalog, inventory fields, the currency and shop steps, and releases show their gear.

**B12. preset-cpr-campaign**

```text
Start feature `preset-cpr-campaign` (ODD). Author a Cyberpunk RED campaign-in-acts fan preset, following example 4 of docs/domain/flow-examples.md: Act 1 making a name (gigs as nextScene chains, rep and heat, recruiting a crew), Act 2 the big job, Act 3 the twist and conclusion; acts as phases with an `act` label; a survival economy from `play-items-economy` (lifestyle and housing levels, Downtime, Night Market, Month's end). Prefer a second Flow in the `night-job` GameSystem (a new release), so `play-campaign-transfer` can carry a heist one-shot into it; decide during exploration. Fan-content rule (ADR 0018).
```

Done: `preset-cpr-campaign`, #322 in two slices (PRs #323–#324). Night Job release with a second flow, "Making a Name": a Cyberpunk RED campaign in three acts on example 4, with gigs as `nextScene` chains guarded by an "On a gig" tracker, rep and heat, a crew, and the survival economy (eddies, gear and chrome inventories, Night Market shop, Month's end rent). The heist flow is unchanged

**B13. play-campaign-transfer**

```text
Start feature `play-campaign-transfer` (ODD). Play: start a new campaign from an existing one with another flow of the same GameSystem (e.g. the `night-job` heist one-shot that grows into the Cyberpunk RED campaign), carrying over Campaign facts, NPCs and Threads, and optionally Characters; the source campaign stays unchanged. Out of scope: moving between GameSystems.
```

Done: `play-campaign-transfer`, #326 in two slices (PRs #327–#328). [ADR 0046](adr/0046-campaign-transfer.md): `POST /api/campaigns/{id}/transfer` and a "Continue in a new campaign" dialog start a new campaign on the same, latest release with another Flow or free play, carrying Campaign facts, NPCs and Threads with their ids and the chosen Characters; trackers reset, the source is unchanged.

**B14. play-places**

```text
Start feature `play-places` (ODD). Settle the vision question "How are places modeled (a map, regions, sites)?" for `preset-west-marches` and record it as an ADR: Campaign facts with a `place` slot, a places list beside NPCs and Threads, or regions with distance for encounter tables. Add a `select` sheet field type (options declared by the release) for a class or background. Every layer for both: contract, anti-corruption layer, Play, Studio and the release upgrade planner. Out of scope: a drawn map.
```

Done: `play-places`, #330 in six slices (PRs #331–#336). [ADR 0047](adr/0047-places.md): a Places list beside NPCs and Threads (name, Tags, notes, open or closed), `place` fact slots and links, `createPlace`, pick and count `of: place`, `appliesTo: place`, and `closeThread` by Thread fact slot, in the contract, Play (Places panel), Studio, transfer and the upgrade planner. [ADR 0048](adr/0048-select-sheet-fields.md): a `select` sheet field (1–50 options, optional default) that holds one option key or none, not readable by formulas or effects; an upgrade that drops the chosen option resets it.

**B15. preset-west-marches**

```text
Start feature `preset-west-marches` (ODD). Author a West Marches preset on D&D 5e under SRD 5.2 (CC BY 4.0), following example 5 of docs/domain/flow-examples.md: a founding phase with a town and a roster of adventurers; an expeditions loop where each session picks a rumor and a party, travels, explores and returns to town before the session ends; encounter tables by distance. Uses places and a class `select` field (`play-places`), conditions (`rules-dice-pools`), shops (`play-items-economy`), and HP and spell slots as sheet effects (ADR 0027). Credits carry the CC BY 4.0 attribution (ADR 0021).
```

Done: `preset-west-marches`, #337 in two slices (PRs #338–#339). A West Marches preset, 5E compatible, on SRD 5.2.1 (CC BY 4.0), capped at level 10: a founding phase with a town and a roster of Characters; an expeditions loop with rumors, a party, travel, sites, delves, abstract combat, rests and shops; encounter tables by distance. Rules the contract cannot express stay as hints. Follow-up: [#340](https://github.com/iribarren/ogami/issues/340) (B18).

**B16. preset-ironsworn**

```text
Start feature `preset-ironsworn` (ODD). Optional. Author an Ironsworn preset under CC BY 4.0: challenge dice (an action score against two d10, each compared on its own), momentum that goes below zero and burns, and vow progress tracks. Name which are contract gaps (ADR 0024) and close them in every layer. Credits carry the license notice (ADR 0021).
```

Done: `preset-ironsworn`, #341 in eleven slices (PRs #342–#352). An Ironsworn preset on the SRD (CC BY 4.0), key `ironsworn`, unofficial: challenge dice as a new contract shape (ADR 0049) in the contract, Play and Studio, momentum that goes below zero and burns, five fixed vow slots, twenty moves as Scene Types, and the SRD's oracle tables. Follow-up: [#353](https://github.com/iribarren/ogami/issues/353) (B19).

**B34. flow-diagram**

```text
Start feature `flow-diagram` (ODD). A read-only diagram of one narrative flow, laid out automatically (no saved positions), and flow diagrams in the manual. Planned on 2026-11-27 as the base of B35 `studio-flow-map`, B36 `studio-print-cards` and B38 `play-tabletop`, so keep the component independent of where the flow comes from: one neutral flow shape, with adapters from a preset or release and, in B35, from a Studio draft.

What it draws, exactly as the model is today (ADR 0017, ADR 0018): phases in their fixed order with one arrow to the next phase; a self-arrow on a `loop` phase (none on `once`); the Scene Types of each phase's selection (`sequence` in order, `player` as a choice, `oracle` as one table node); arrows from a Scene Type to another for each `nextScene` (forced next scene) or `switchSceneType` (interruption) effect in its steps, and to the next phase for `endPhase`; the hooks shown compactly on their phase. Arrows that the model cannot express never appear.

Manual: a Markdown directive places the diagram of a preset flow (or one phase of it) in a chapter, rendered from the real preset data so it cannot drift, themed like the manual, legible in light and dark, and printed as vector in the Paper edition (ADR 0050, `make manual-pdf`). Propose the placements first (the flow chapters `flow-cold-berth`, `flow-the-long-carry`, plus `the-arc`, `scene-types` or wherever phases and scenes are explained) and get them approved before writing. Mermaid is out: it cannot read preset data and does not match the theme.

Decide and record as an ADR: the layout and rendering library (e.g. an SVG renderer with elkjs or dagre for layout, or React Flow if B35's editing needs it; weigh the bundle size, print output and B35 now), added only by this feature (ADR 0004). Accessible: a text alternative listing phases, scenes and transitions. Out of scope: editing (B35).
```

Done: `flow-diagram`, #417 in three slices (PRs #418–#420). A read-only flow diagram in `shared/flowDiagram`: one neutral shape with a release-content adapter, dagre inside each phase and an own SVG renderer on theme tokens (ADR 0051), a text alternative, one-phase cuts; `::flow-diagram{…}` places diagrams in the web manual and the Paper edition (seven placements).

**B35. studio-flow-map**

```text
Start feature `studio-flow-map` (ODD). Studio: a Map tab in the flow editor, beside the outline and the existing panels, which stay. It shows the flow on the B34 `flow-diagram` component, laid out automatically, and edits it by dragging. It adds no flow rules: every edit maps to an edit the editor already makes, goes through the same draft and save, and the publisher's coherence checks still apply.

Edits, as agreed on 2026-11-27:
| Gesture | Model change |
|---|---|
| Drag a phase | Reorder phases (the arrow to the next phase follows the order) |
| Toggle a phase's self-arrow | `mode` `loop` / `once` |
| Drag a Scene Type into or out of a phase | Its `sequence` or `player` selection list (an `oracle` selection stays one read-only table node) |
| Draw an arrow from a Scene Type to another | A `nextScene` or `switchSceneType` effect: the map asks which step, and which band or option, carries it, then opens that step's existing editor |
| Draw an arrow from a Scene Type to the next phase | An `endPhase` effect, chosen the same way |
| Draw an arrow to a phase that is not the next one, or back | Refused with a short reason: phases always run in order |

Clicking a node opens its existing panel. Keyboard and screen-reader paths for every gesture (the outline remains the accessible editor). Validation errors from the save show on the node they belong to. Out of scope: phase jumps or branches between phases (a rules feature, only if needed), saved node positions.
```

Done: `studio-flow-map`, #421 in five slices (PRs #422–#426). A Map tab in the Studio flow editor (`view=map`) on the B34 diagram, drawn from the draft by a lenient adapter with issues on their nodes (ADR 0052). Pointer drags on the SVG, with no new library: reorder phases, toggle Once / Loop, Scene Types from a palette into, out of and within a selection. Arrows from hook chips and Scene Types add `nextScene` / `switchSceneType` / `endPhase` effects on a chosen step and part. A Scene Type's arrow opens its page with the effect as an unsaved edit. Each gesture has an action-bar button. Refusals say why. Covered by a Playwright spec and a manual passage in "The Arc". See [odd/tasks/studio-flow-map.md](../odd/tasks/studio-flow-map.md)

**B36. studio-print-cards**

```text
Start feature `studio-print-cards` (ODD). Studio: print a flow of a published release (not a draft) as a PDF to play on a real table, generalising the manual's card sheets (`frontend/src/manual/print/`, `flowCards.ts`, `CardSheets.tsx`, `print.css`), which today read preset files and a hand-written `*.paper.ts` per flow. Players cannot print yet.

What it prints, from the release only, with no new authored fields:
- Poker-size cards (63 × 88 mm) for each Scene Type of the flow and anything that works as a deck (e.g. an oracle table drawn as cards); fronts and backs mirrored for double-sided printing, as the manual's sheets do.
- A4 or A5 sheets (the author picks) for the flow description (with the B34 diagram of the flow) and the flow's oracle tables.
Examine which other printables the release can produce without new fields (trackers and clocks, a blank character sheet) and propose them before building.

Images: a card back image and a front frame image uploaded to the GameSystem and saved; the front's text sits in a fixed safe area inside the frame. A published release pins the exact images it was published with, so later uploads never change it. This is the first image storage in the app: decide and record as an ADR the storage (volume, database or object store), formats, size and pixel limits (recommended 63 × 88 mm at 300 dpi plus bleed), how a release references an image, and access rules. Without images the cards print plain.

Out of scope: a user-defined visual style (fonts, colours, a Studio-made theme), planned later on top of these images; printing from Play.
```

Done: `studio-print-cards`, #427 in seven slices (PRs #428–#434). Studio prints one flow of a published release from the Releases tab: poker-size Scene Type and deck cards on a frame and back image the release pins (PostgreSQL `bytea`, content-addressed, owner-only, ADR 0053), mirrored for long-edge duplex, with an optional bleed and crop marks, on A4 or A5; the flow sheet with its diagram, the oracle tables, a checks reference, trackers and clocks, and a campaign log. Print options live in the address; the manual's card sheets moved onto the same builder unchanged; a Playwright print pass and a Studio manual chapter, Printing a Release.

**B37. manual-flavor-images**

```text
Start feature `manual-flavor-images` (ODD). Flavor illustrations in the manual, web and Paper edition (ADR 0050).

1. Style guides: write one art style guide per game (Dogwatch for Cold Berth, Hard Country for The Long Carry), matching each game's voice pack, and a neutral house style for the Studio and Play chapters. Proposed neutral style: pen-and-ink line art with a flat, muted wash on warm paper; tabletop objects (cards, dice, an open notebook, a hand writing); no lettering in the image, no faces. Each guide ends in a reusable prompt preamble. Keep the format open to more styles: any game can be built in Studio, and flow-specific manuals may follow.
2. Placements: examine every chapter and propose where an image earns its place (chapter openers, a game's mood, a concept that a picture explains), with its size and position. Get the list approved before writing.
3. Placeholders: a Markdown directive per image with its file name, alt text and generation prompt (style preamble plus subject). Until the file exists, the manual shows the placeholder with its prompt and alt text, so the user sees the placement; the user generates each image and drops it in. Placeholders also render in the Paper PDF, so the layout can be checked there.
4. Credits: credit the AI-generated images in the credits chapter.

Out of scope: generating the images (the user does), the Spanish edition (B30).
```

Done: `manual-flavor-images`, #435 in one slice (PR #436). Art style guides in `docs/art/` (house, Hard Country, Dogwatch) with prompt preambles; a `::image` directive whose placeholder shows the file name, alt text and full prompt until the image lands, in the web and Paper editions; 24 placements; the illustrations credited (generator name pending, B39).

**B38. play-tabletop**

```text
Start feature `play-tabletop` (ODD). Brainstorming session first, read-only until I approve the plan. A virtual tabletop view of a campaign: a mat in the middle where the scene cards drawn by the player are laid, the decks the flow needs, a tray to throw dice, and the journal as a notebook on the table that the player zooms into to write notes. Presentation only: the current Play page stays untouched and the backend changes as little as possible.

Provisional answers from 2026-11-27, to re-examine in the session: a separate view if keeping it in sync with the current Play page would be a hassle; drawing a scene follows the flow's rules (a shuffled deck for `oracle`, a pick for `player`, the next card for `sequence`, forced by `nextScene`); 2D dice, no physics library; desktop first, but look for a tool or framework that makes tablet and phone easy. Simpler is better.

Reuse B34's diagram, B36's card rendering and images, and the existing flow run, dice, oracle and journal APIs. Questions to settle: what the mat shows (this scene, this session, the whole campaign), where the mat state lives (derived from the flow run or stored), how steps, checks and oracles of a scene are played from the table, theming per campaign theme, and the slice plan.
```

Done: `play-tabletop`, #438 in four slices (PRs #439–#442). A table view of a Play campaign at `/play/campaigns/$campaignId/table`, linked by a "Table" button in the Play page header: a mat derived from the campaign's scenes (this session in a row, earlier sessions as piles), a deck that pictures the phase's selection rule, a scene panel that plays the flow through `FocusPanel` and `GuidedControls`, a dice tray, a notebook, an oracle book and a flow map, with table tokens per Theme. Two Play read endpoints serve the pinned release content and card images (ADR 0054). See [odd/tasks/play-tabletop.md](../odd/tasks/play-tabletop.md)

## Related

- [Vision](vision.md)
- [Context map](domain/context-map.md)
- [Architecture decisions](adr/README.md)
