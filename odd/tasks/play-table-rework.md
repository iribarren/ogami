# Feature: play-table-rework

- **Locator:** `odd/tasks/play-table-rework.md` · Engram topic `odd/play-table-rework/tasks`
- **Issue:** [#443](https://github.com/iribarren/ogami/issues/443) · **Branch:** `feat/play-table-rework-4-wiring` · **Status:** done
- **Delivery strategy:** sequential slices to `main` ([ADR 0015](../../docs/adr/0015-sequential-slice-delivery.md)) · merge commit · at most one open PR
- **RDD:** on (global); assess each work-unit commit against the last reviewed boundary
- **Roadmap:** B40 in [`docs/roadmap.md`](../../docs/roadmap.md); follow-up of B38 `play-tabletop` ([odd/tasks/play-tabletop.md](play-tabletop.md), [ADR 0054](../../docs/adr/0054-play-tabletop.md))
- **Design:** approved canvas https://claude.ai/artifact/PKNCLtn33oy5GmwrqCUcPz (desktop before the first session, during a session, scene open; phone during a session and scene open; the left and right columns)

## Objective

Make the table an independent way to play a campaign, with every game element on it and a layout that follows a new game from top to bottom:

- A per-campaign **play mode**, Table or Page, chosen at creation (default Table) and changeable later from a campaign menu.
- The table plays the whole campaign: sessions, scenes and phases, with no trip to the Play page.
- Trackers, characters, threads, NPCs, places and facts on the table, beside the deck, dice, oracles and notebook.
- A reference band, a status bar, the mat, the open scene as a bigger card on the mat, and the notebook always visible.

## Problem and why

The first playtest of B38 found:

- The table depends on the Play page. It has no session controls (start or end a session, rename a scene, switch its Scene Type, new scene), and ending a scene or phase or pausing lives only inside the scene dialog. So the player starts a session on the Play page and switches to the table, and moving between scenes and phases feels broken (the user confirmed the cause is the missing controls).
- Trackers, facts, threads, places, NPCs and characters are not on the table.
- The flow map is squeezed into an `11rem` column at `max-h-48` (`play/table/TableLayout.tsx:45`, `FlowMap.tsx`) and is unreadable; the flow introduction is missing.
- The scene panel and the notebook are dialogs whose only Close is at the bottom.

## Evidence

- **Create:** `POST /api/campaigns` in `backend/src/Play/Infrastructure/Http/CampaignController.php:104-149` reads `name`, `gameSystemKey`, `flowKey` from the body (127-132; `CreateCampaignRequest.php` is the OpenAPI contract, optional fields nullable with no PHP default) and dispatches `CreateCampaign` → `CreateCampaignHandler.php:35-55` → `Campaign::create()` (`Domain/Campaign/Campaign.php:193-215`, private constructor 167-184, `reconstitute()` ~299). `transfer()` (235-268) calls `self::create` (259).
- **Persistence:** XML mapping `Play/Infrastructure/Persistence/Doctrine/Mapping/Campaign.Campaign.orm.xml` (columns 23-30); hand-written SQL migrations, template `backend/migrations/Version20261031120000.php` (`ALTER TABLE play_campaign ADD …`).
- **Read side:** `CampaignView.php:33-44` built in `GetCampaignHandler.php:56`; `CampaignResponse::fromView` used by `CampaignController.php:455`, `CampaignTransferController.php:98`, `FlowRunController.php:370`, `CampaignReleaseUpgradeController.php:115`. Full JSON shape asserted only in `CampaignApiTest.php` (~300-330, ~708).
- **Command to mirror:** `PauseGuidance` (handler `OwnedCampaigns::get` → domain method → `CampaignRepository::save`; clone/`adopt` draft pattern, `Campaign::pauseGuidance()` ~1703); a PUT with a body: `renameScene` (`CampaignController.php:294-330`, `RenameCurrentSceneHandler.php`).
- **Tests constructing campaigns:** `Campaign::create(` in 49 test files and `Campaign::reconstitute(` in 10, positionally, so the new field is a trailing optional parameter. Behat creates campaigns through one private `createCampaign()` in `backend/tests/Behat/PlayContext.php` (~1254; steps 381-401). The e2e seed creates no campaigns: about 20 Playwright specs create theirs through the "New campaign" form.
- **Frontend:** `NewCampaignForm.tsx:31-51`; `useCreateCampaign` (`useCampaigns.ts:126-145`) navigates to `/play/campaigns/$campaignId`; `CampaignList.tsx:22-28` links there; the table route is `routes/play.campaigns.$campaignId_.table.tsx`; cross links `CampaignPage.tsx:136-140` and `play/table/TablePage.tsx:30-36`; `Campaign` literals in `play/campaigns/fixtures.ts:86, 201, 292` and `play/flow/fixtures.ts`.
- **Reusable as-is:** `FocusPanel`, `GuidedPanel`, `GuidedControls` (`play/flow/`), `FlowIntroduction`, `SessionControls`, `PlayPanel`, the five panels under `play/{trackers,facts,lists,characters,oracles}/`, `OpenListProvider` (`play/lists/ListLinks.tsx:13`), `useRecordRoll` (`play/journal/useJournal.ts:113`), `ReleaseUpgradeAction`, `CampaignTransferAction`. Local to `CampaignPage.tsx`: the header markup, `ViewToggle`, `Section`, `CampaignJournal`, `CampaignDice`, the `openList` closure, `noSceneHint`. `shared/ui/dropdown-menu.tsx` exists, unused in Play.

## Decisions

Approved by the user on 2026-11-28 (proposal in chat, then the design canvas).

- **D1 Play mode.** A campaign has a play mode, `table` or `page` (glossary: *Play mode*). Domain value object `PlayMode`; column `play_mode`, legacy rows `page`. `POST /api/campaigns` takes an optional `playMode` (omitted: `page`, so existing API clients and tests keep their behaviour); the new-campaign form sends `table` by default. `CampaignResponse` gains `playMode`. A transfer keeps the play mode; a release upgrade keeps it.
- **D2 Change it later.** `PUT /api/campaigns/{campaignId}/play-mode` with `{playMode}` → `ChangeCampaignPlayMode` → `Campaign::changePlayMode()`; returns the whole campaign like every campaign command; the same mode again is a no-op; an unknown value is 422; not the owner or unknown campaign 404. In the UI: a "Campaign" menu in the header of both modes holds "Play on: Table / Page", the release upgrade and the transfer. No switch button between the modes.
- **D3 One URL.** `/play/campaigns/$campaignId` renders the Table or the Page by `campaign.playMode`. The `/table` route redirects to it. The "Table" header button and "Back to the Play page" go away. The campaign list and `useCreateCampaign` keep their link.
- **D4 Reference band.** Full width under the header: "How this flow works" (the flow's introduction) and the flow map (B34 `FlowDiagramView`, current phase marked) side by side. Collapsible; open before the first session, collapsed after; the player's choice is remembered per campaign in `localStorage` (try/catch, renders without it). Collapsed it is one line with the phases as steps, the current one marked.
- **D5 Status bar.** Centre column, top, sticky: where play stands (session, phase, scene, Scene Type, step) and every control: `SessionControls` (start or end session, rename scene, Scene Type switch, new scene in free play) and `GuidedControls` (end scene, end phase, pause), plus "Continue the scene" when a scene is current. Before the first session its main action is "Start session 1", with a hint to create characters first when there are none. Secondary actions may sit in a "More" menu.
- **D6 The open scene is a bigger card on the mat.** It replaces the mat's cards inline (no dialog): the mat colour shows around it (~20px), a 2px primary border, a card shadow, taller than the mat. A sticky top bar: "Back to the table", title, Scene Type badge, "Now playing" ribbon, a close button; Escape closes it; focus returns to the card that opened it. It renders `FocusPanel` unchanged; `GuidedControls` live in the status bar, not duplicated in the scene.
- **D7 Notebook always visible.** Below the mat or the open scene: this scene's entries and `NoteComposer`. "Open the whole notebook" opens the full journal full screen with its close at the top.
- **D8 Columns.** Side columns `20rem`, the centre takes the rest. Left, the player's side: Deck, Characters, Trackers. Right, what decides the fate and the world: Dice tray, Oracles (inline `OraclePanel`, no sheet), Threads, NPCs, Places, Facts. Panels are Play's `PlayPanel`s (collapsible, counts, help, remembered state); `OpenListProvider` wraps the table.
- **D9 Card look (user requirement).** Mat cards as on the canvas: a small uppercase scene number, a bold title, the Scene Type at the bottom, a cream face with the table card shadow; the current card larger with a "Now playing" ribbon and a primary border; hook cards smaller; earlier sessions as stacked piles; the next empty slot dashed ("Next scene comes from the deck"). The deck is a stack of card backs (pinned back image or themed fallback). Themed through the table tokens.
- **D10 Phone.** Reference one line; status bar compact (main action + More); mat as a horizontal strip; notebook below; a bottom dock Deck · Party (characters, trackers) · Dice · Oracles · Story (threads, NPCs, places, facts) opening bottom sheets. The open scene takes the screen with a "← Table" bar at the top; the dock stays.
- **D11 Close at the top.** Every overlay on the table (whole notebook, dock sheets, piles, character sheets, flow map) has its close control at the top, visible while its content scrolls.
- **D12 ADR 0055** records the play mode (one URL, chosen at creation, changeable, legacy `page`) and amends ADR 0054 D1 (the table is no longer a view beside the Play page linked by a header button).

## Slice plan

Sequential slices to `main`; forecasts include generated files (OpenAPI spec, TS types, route tree).

| Slice | Branch | Tasks | Forecast | Safe on `main` alone |
|---|---|---|---|---|
| 1 | `feat/play-table-rework-1-play-mode` | T1 | ~1,100–1,400 | `playMode` stored and served, no UI reads or sets it |
| 2 | `feat/play-table-rework-2-layout` | T2, T3 | ~1,300–1,600 | the reworked table stays on `/table`, still reached by the Play page's "Table" button |
| 3 | `feat/play-table-rework-3-scene-cards` | T4, T5 | ~1,200–1,500 | same route, same link |
| 4 | `feat/play-table-rework-4-wiring` | T6, T7 | ~1,100–1,400 | the play mode lands with a complete table |

## Tasks

| ID | Slice | Task | Route | Done | Commit |
|---|---|---|---|---|---|
| T1 | 1 | `PlayMode` (D1) on `Campaign` with create, transfer, upgrade and reconstitute; migration and mapping; `playMode` in `CampaignView`/`CampaignResponse` and the create request; `ChangeCampaignPlayMode` command, handler and `PUT /api/campaigns/{id}/play-mode` (D2); unit, persistence, API and Behat tests; `make api`; frontend fixtures gain `playMode`; ADR 0055 (D12) and index; glossary *Play mode*; roadmap B40 line | delegated writer (Sonnet): 2+ non-trivial files | [x] | `62529b53` |
| T2 | 2 | Table header with the "Campaign" menu (upgrade, transfer); reference band (D4); status bar (D5); three-column layout (D8) with every panel; extract what the table shares with `CampaignPage` (dice panel, `openList`, `noSceneHint`) without changing the Page | delegated writer (Sonnet) | [x] | `651d72e5` |
| T3 | 2 | Notebook always visible below the mat (D7), the whole notebook full screen with its close at the top | delegated writer (Sonnet) | [x] | `f9786d4f` |
| T4 | 3 | Open scene inline as a bigger card on the mat (D6), replacing the scene dialog; card look of the mat and the deck (D9) | delegated writer (Sonnet) | [x] | `4c65187a` |
| T5 | 3 | Phone (D10): dock with Party and Story sheets, compact status bar and reference, scene full screen; close at the top on every overlay (D11) | delegated writer (Sonnet) | [x] | `39c70c58` |
| T6 | 4 | Play mode in the UI: new-campaign form choice (default Table), "Play on" in the Campaign menu of both modes through the play-mode endpoint, one URL by `playMode` (D3), `/table` redirect, cross links removed; Playwright specs pick "Page" where they test the Page; `play-tabletop.spec.ts` updated | delegated writer (Sonnet) | [x] | `f823ea58` (slice 3 fixes), `31c40a31` |
| T7 | 4 | Manual: the Play chapter on creating a campaign (play mode) and "The table" passage rewritten for the new layout; roadmap Done line | delegated doc-writer + doc-editor (manual prose); parent applied the editor's notes inline | [x] | `806a39c5`, `1d1b8ae9` |
| T8 | 4 | Slice 4 review finding: "Play on" ignores picks while a change is pending, pending state tested (R3-play-mode-pending-guard) | delegated writer (Sonnet) | [x] | `a6969414` |

## Acceptance criteria

- A new campaign asks Table or Page, defaults to Table, and opens in the chosen mode; existing campaigns open on the Page.
- The play mode can be changed from the Campaign menu in either mode, and the campaign then opens in the new mode.
- From a new Table campaign the player creates characters, starts the first session, draws, plays, ends scenes and phases, pauses and ends sessions without leaving the table.
- Every element of the Play page's sidebar is on the table: dice, trackers, facts, threads, places, NPCs, characters, oracles.
- The reference band is readable at full width, collapses and remembers the choice per campaign.
- The open scene lies on the mat as a bigger card with a back and close bar at its top; every overlay closes from its top.
- The Page mode is unchanged apart from the Campaign menu and the removed "Table" button.
- No new frontend library.

## Checks

- PHPUnit: `PlayMode` parsing, `Campaign` create/transfer/upgrade/change, persistence round trip with legacy rows read as `page`, API 200 / 401 / 404 / 422 for the create field and the PUT; PHPat via PHPStan; Behat step for a Table campaign.
- Vitest: reference band (open, collapse, remembered), status bar controls, columns and panels, scene card inline (Escape, focus back), notebook, dock sheets, play-mode routing and menu.
- Playwright: `play-tabletop.spec.ts` plays a Table campaign from creation; the Page specs pick "Page".
- A Chrome pass on desktop and phone width in slices 2–4.

## Progress

- 2026-11-28: Proposal and design canvas approved by the user (D1–D12; dice above the oracles in the right column; the open scene as a bigger card on the mat; the canvas's card look). Issue #443. Feature doc created: 4 slices, 7 tasks.
- 2026-11-28: T1 done (slice 1). `PlayMode` (`table`|`page`, `UnknownPlayMode` on anything else), `Campaign` create/reconstitute/transfer/upgrade keep it, `changePlayMode`, column `play_mode` (legacy rows `page`), `ChangeCampaignPlayMode`, `PUT /api/campaigns/{id}/play-mode`, optional `playMode` on create (omitted: `page`), `playMode` in `CampaignResponse`; `make api`, frontend fixtures gain `playMode: 'page'`; ADR 0055, glossary, roadmap B40. Tests were written after the code (no RED observed); GREEN: PHPUnit unit, persistence and API suites, Behat scenarios and PHPStan pass, then `make verify` passed (backend-qa, backend-test, api-check, frontend-qa, frontend-test-related).
- 2026-11-28: T2 done (slice 2). Table header with the "Campaign" menu (upgrade and transfer dialogs take an optional external open control), reference band (open before the first session, one line of phases after, choice per campaign in `localStorage`), sticky status bar (standing, "Start session N" with the characters hint, "Continue the scene", `GuidedControls`, `SessionControls` under "More"), 20rem side columns with every panel as a `PlayPanel`; `FlowMap` and `OracleBook` retired; `CampaignDice`, `PlayPanels`, `openList`, `noSceneHint`, `playPosition` shared with the Page, whose Vitest suites pass unchanged. Tests written after the code (no RED observed); GREEN: Vitest `src/play` (new `TableReference`, `TableStatus`, `TableHeader`; `Deck`, `DiceTray`, `ScenePanel`, `TablePage`, `TableTools` updated), tsc, ESLint.
- 2026-11-28: T3 done (slice 2). The notebook is always on the table below the mat: this scene's entries and `NoteComposer`, no dialog; "Open the whole notebook" opens the full journal full screen with its Close in a sticky header at the top (D7, D11). Tests written after the code (no RED observed); GREEN: Vitest `src/play/table` (three new notebook tests, the dialog ones updated), tsc, ESLint.
- 2026-11-28: Slice 2 review findings fixed in slice 3 (commit 1): integration tests that the DB CHECK on `play_campaign.play_mode` refuses an insert and an update with another value (the constraint already existed, so no RED); a table test that the Threads, NPCs and Places links open their panel, folded or not; `ReferenceBand` keyed by campaign so its remembered choice is read again when the campaign changes (RED observed without the key, GREEN with it).
- 2026-11-28: T4 done (slice 3). The open scene lies inline in the centre column in place of the mat's cards (mat colour around it, 2px primary border, card shadow, `min-h-[32rem]`, own scroll): sticky bar with "Back to the table", scene number and title, Scene Type badge, "Now playing" and "Close the scene"; Escape closes it unless a dialog or menu is open (capture-phase listener that sees the overlay first); focus goes to Back on open and returns to the opener (or `[data-scene-opener]`) on close; the open state stays in `TablePage`. Card look (D9): scene number, bold title, Scene Type, ribbon and primary border on the current card, two-layer piles, dashed "Next scene comes from the deck" slot, deck as a `CardStack` of backs. `ScenePanel.test` rewritten (9 tests), `Mat`, `Deck`, `TableStatus` tests updated. Tests written after the code (no RED observed); GREEN: Vitest `src/play/table`.
- 2026-11-28: T5 done (slice 3). Below `lg`: side columns hidden, the same panel elements render in `TableDock`'s five bottom sheets (Deck, Party, Dice, Oracles, Story; Radix `Dialog` anchored to the bottom, max 85dvh); reference always the one line without its button, status bar compact (main action and "More", which holds the guided controls), the open scene full width with a "Table" back button, the dock still below. `useIsPhone` (guarded `matchMedia`) is used only for what CSS cannot say; a Threads, NPCs or Places link opens the Story sheet on a phone. D11: new `DialogTopBar` (sticky title and Close) in `shared/ui/dialog.tsx`, used by the dock sheets, the Deck's Scene Type dialog and the pile dialog; `CharacterSheetDialog` takes it only through the opt-in `CloseSheetsAtTop` context that the table provides, so the Page is unchanged. Not reachable from the allowed surfaces: the Play-shared `EndPhaseDialog`, `RollCheckDialog` and the header's upgrade and transfer dialogs keep their Close at the bottom. Tests written after the code (no RED observed); GREEN: Vitest `src/play` (new `TablePhone`, plus Deck, Mat and CharacterSheetDialog cases), tsc, ESLint.
- 2026-11-28: Slice 3 review findings fixed in slice 4 (commit 1): each table panel renders once (columns on a desktop, only the dock's sheets on a phone; `TableDock` and the side columns unmount by `useIsPhone`), so an open sheet is gone when the screen grows; the scene's Escape listener ignores editable fields and is held only by an overlay the key goes down in; `localStorage.clear()` in `afterEach`. New `useIsPhone` test and resize tests (the Escape tests RED without the fix; the dock tests written after the code, no RED observed); GREEN: Vitest `src/play/table`.
- 2026-11-28: T6 done (slice 4). New-campaign form: "Play on" radio group (Table default, Page) sent as `playMode`; `CampaignByPlayMode` renders `TablePage` when `playMode` is `table`, else `CampaignPage` (loading, error and 404 stay the Page's own states); the `/table` route redirects (`beforeLoad`, replace) to the one URL; the Page's "Table" button and the table's "Back to the Play page" are gone (the table links back to the campaign list); `CampaignMenu` moved to `play/campaigns/` and used in both headers with a "Play on" radio group (`useChangePlayMode`, `PUT .../play-mode`, the cache takes the answer only on success, same mode sends nothing, a refusal shows as an alert); `DropdownMenuRadioGroup`/`RadioItem`/`Label`/`Separator` added; the Page's upgrade and transfer buttons are now menu items (Vitest and stories updated). Playwright: every Page spec picks "Page"; `play-tabletop.spec.ts` plays a Table campaign from creation and switches it to the Page once (not run here, CI runs it). Tests written after the code (no RED observed); GREEN: Vitest `src/play`, `make frontend-qa`.
- 2026-11-28: T7 done (slice 4). Manual: `cards-and-dice.md` "The Table" passage rewritten in three paragraphs (play mode chosen in New campaign under **Play on**, Table by default, changeable from the **Campaign** menu, legacy campaigns on the Page; reference band, status bar, the open scene on the mat, the notebook and **Open the whole notebook**; columns and the phone dock); **Play on** in the New campaign sentence of `playtest-and-share.md`; glossary row *Play mode*. doc-editor verdict ship/ship/revise, its notes applied. The empty mat's hint no longer sends the player to the Play page (`Mat.tsx`). Passive documentation, no RED; GREEN: Vitest `src/manual` and `Mat.test`, Prettier. The roadmap B40 Done line goes in the closing doc commit with the slice 4 PR number.
- 2026-11-28: T8 done (slice 4, review finding R3-play-mode-pending-guard). While `useChangePlayMode` is pending, the "Play on" items of `CampaignMenu` are disabled and a pick is ignored, so one PUT is in flight at a time and the view stays in the current mode until the server answers. Three Vitest tests in `CampaignByPlayMode.test.tsx` with a hanging PUT: view stays and items are `aria-disabled`, a second pick sends no second request, the view switches after the answer. RED: the disabled and second-request tests failed (two PUTs sent, items enabled), the switch test already passed; GREEN: 13/13 in the file.
- 2026-11-28: CI surprise on PR #447 fixed on the same branch: `play-campaign-transfer.spec.ts` still clicked the old "Continue in a new campaign" button, now an item of the Campaign menu; the spec opens the menu first. GREEN: `make e2e ARGS=e2e/play-campaign-transfer.spec.ts` passed.
- 2026-11-28: Feature done. Slice 4 review approved; its one finding fixed in T8 on the same branch; PR #447 closes #443; roadmap B40 marked done. No open findings.

## Reviews

| Slice | Lineage | Commits | Outcome | PR |
|---|---|---|---|---|
| 1 | `review-11166bc85ff03c78` | `62529b53` | approved, acknowledged. R3 suggestions, fixed in slice 2: a non-string `playMode` on create gives 400 with the `MALFORMED_CAMPAIGN` message that does not name `playMode`, and its test checks only the status, not that no campaign was created (`CampaignController.php:134-135`, `CampaignPlayModeApiTest.php:97-102`); no CHECK constraint on `play_mode` (`Campaign.Campaign.orm.xml:75-80`) | [#444](https://github.com/iribarren/ogami/pull/444) |
| 2 | `review-20b1a77daaa40168` | `7e316b45` (slice 1 fixes), `651d72e5`, `f9786d4f` | approved, acknowledged (1,757 lines, over the stop line with the user's consent). R3 suggestions, fixed in slice 3: no test that the CHECK constraint refuses another `play_mode` (`Version20261128130000.php:19`); no table test that a Thread, NPC or Place link opens its panel (`TablePage.tsx:101`); `ReferenceBand` reads `localStorage` only in its `useState` initializer, so it goes stale when `campaignId` changes without a remount (`ReferenceBand.tsx:102`) | [#445](https://github.com/iribarren/ogami/pull/445) |
| 3 | `review-9526575da8b62167` | `3523b685` (slice 2 fixes), `4c65187a`, `39c70c58` (+ `ab1f62b5` e2e spec, after the review) | approved, acknowledged (1,123 lines). Suggestions, fixed in slice 4: the dock sheets mount a second copy of the side panels whose local state can diverge (`TablePage.tsx:176-196`); the scene's document-level Escape listener also fires while typing in the notebook and is suppressed while any dialog, menu or listbox is in the DOM (`ScenePanel.tsx:20-33`); an open dock sheet stays open when the viewport grows past `lg`, and `useIsPhone`'s change path is untested (`TableDock.tsx:52-66`); `localStorage.clear()` at the end of a test body instead of `afterEach` (`TablePage.test.tsx:108`) | [#446](https://github.com/iribarren/ogami/pull/446) |
| 4 | `review-5c422057cee5b08d` (T8 `a6969414`: review declined by the user, a fix of this review's finding) | `f823ea58` (slice 3 fixes), `31c40a31`, `806a39c5`, `1d1b8ae9`, `a6969414` | approved, acknowledged (982 lines). One R3 suggestion, fixed in T8: "Play on" sent another PUT on each pick while a change was pending, and the pending state was untested (`CampaignMenu.tsx:59-67`) | [#447](https://github.com/iribarren/ogami/pull/447) |

## Next step

None. Every review finding is fixed.
