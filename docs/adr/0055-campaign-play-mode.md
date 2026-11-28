# 0055. A campaign has a play mode: Table or Page

- **Status:** Accepted
- **Date:** 2026-11-28
- **Amends:** [ADR 0054](0054-play-tabletop.md) (decision 1)

## Context

[ADR 0054](0054-play-tabletop.md) added the table as a third presentation beside the Play page, reached by a header button and a second route. The first playtest of feature `play-tabletop` (B38) found that the table cannot be played on its own: it has no session controls, ending a scene or phase lives only inside the scene dialog, and trackers, facts, threads, places, NPCs and characters are missing. The player starts a session on the Play page, switches to the table and moves between the two. Feature `play-table-rework` (B40) makes the table a complete way to play. That needs the app to know which of the two a campaign is played on.

## Decision

- **A campaign has a play mode, `table` or `page`.** A value object in the Play domain, stored in the column `play_mode` of `play_campaign`. Rows stored before play modes read as `page`.
- **It is chosen at creation and changeable later.** `POST /api/campaigns` takes an optional `playMode`. When it is omitted, the campaign is played on the Page, so existing API clients and tests keep their behaviour; the new-campaign form asks and defaults to the Table. `PUT /api/campaigns/{campaignId}/play-mode` changes it and returns the whole campaign; the same mode again changes nothing; an unknown value is 422. `CampaignResponse` carries `playMode`.
- **A transfer and a release upgrade keep it.** The new campaign of a transfer ([ADR 0046](0046-campaign-transfer.md)) is played as its source was, and an upgrade does not touch it.
- **One URL.** `/play/campaigns/$campaignId` renders the Table or the Page by the campaign's play mode. The `/table` route redirects to it, and the header button and the link back to the Play page go away. The player changes the mode from a Campaign menu in both modes, not with a switch button.

## Alternatives

| Option | Why not |
|---|---|
| A per-user preference | The same player plays one campaign on the table and another on the page; the mode belongs to the campaign |
| Keep two routes and the cross links | The player decides again on every visit and the two views drift apart; ADR 0054's linked view was the finding of the playtest |
| Store the mode in the browser | It would not follow the player to another device and the server could not return it with the campaign |

## Consequences

- The backend stores and serves the play mode first; no screen reads or sets it until the table is complete, so each slice is safe on `main` alone.
- The table must cover everything the Page does, because a campaign played on the table never visits the Page.
- Campaigns stored before this decision open on the Page, as they always did.
- ADR 0054's decision 1 stands for the table's FlowRun and commands (same campaign query, same commands, nothing stored); only the route and the header button change.
