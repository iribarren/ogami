<?php

declare(strict_types=1);

namespace App\Play\Infrastructure\Http;

use App\Play\Application\CampaignView;
use App\Play\Domain\Campaign\FlowRun\FlowRunView;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;

/**
 * One campaign as its owner plays it: the pinned release, sessions with their scenes, the current
 * session and scene, the oracles of the pinned release, its Trackers with the campaign's values,
 * the Flow played, the release's Flows, Scene Types and Tags, and the campaign's NPCs, Threads, Places, Fact slots, facts and Characters.
 */
#[OA\Schema(required: ['id', 'name', 'createdAt', 'pinnedRelease', 'sessions', 'currentSessionNumber', 'currentSceneNumber', 'oracleTables', 'likelihoodOracles', 'trackers', 'flowKey', 'flowRun', 'flows', 'sceneTypes', 'tags', 'checks', 'npcs', 'threads', 'places', 'factSlots', 'facts', 'characters', 'playMode'])]
final readonly class CampaignResponse
{
    /**
     * @param list<SessionResponse>          $sessions
     * @param list<OracleTableResponse>      $oracleTables
     * @param list<LikelihoodOracleResponse> $likelihoodOracles
     * @param list<TrackerResponse>          $trackers
     * @param list<FlowSummaryResponse>      $flows
     * @param list<SceneTypeSummaryResponse> $sceneTypes
     * @param list<TagResponse>              $tags
     * @param list<CheckResponse>            $checks
     * @param list<NpcResponse>              $npcs
     * @param list<ThreadResponse>           $threads
     * @param list<PlaceResponse>            $places
     * @param list<FactSlotResponse>         $factSlots
     * @param list<FactResponse>             $facts
     * @param list<CharacterResponse>        $characters
     */
    private function __construct(
        #[OA\Property(format: 'uuid')]
        public string $id,
        #[OA\Property(example: 'The lost mine')]
        public string $name,
        #[OA\Property(format: 'date-time')]
        public string $createdAt,
        #[OA\Property(ref: new Model(type: PinnedReleaseResponse::class))]
        public PinnedReleaseResponse $pinnedRelease,
        #[OA\Property(
            description: 'In number order.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: SessionResponse::class)),
        )]
        public array $sessions,
        #[OA\Property(description: 'The session under way: the latest one unless it has ended; null before the first one or once it ends.', example: 2, nullable: true)]
        public ?int $currentSessionNumber,
        #[OA\Property(description: 'The latest scene of the current session; null when it has none yet.', example: 1, nullable: true)]
        public ?int $currentSceneNumber,
        #[OA\Property(
            description: 'The oracle tables of the pinned release, in definition order.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: OracleTableResponse::class)),
        )]
        public array $oracleTables,
        #[OA\Property(
            description: 'The likelihood oracles of the pinned release, in definition order.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: LikelihoodOracleResponse::class)),
        )]
        public array $likelihoodOracles,
        #[OA\Property(
            description: 'The Trackers of the pinned release with the campaign\'s values, in definition order; empty for schema version 1.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: TrackerResponse::class)),
        )]
        public array $trackers,
        #[OA\Property(description: 'The key of the Flow the campaign plays; null when played freely.', example: 'heist', nullable: true)]
        public ?string $flowKey,
        #[OA\Property(ref: new Model(type: FlowRunResponse::class), description: 'The FlowRun guiding the campaign; null when played freely.', nullable: true)]
        public ?FlowRunResponse $flowRun,
        #[OA\Property(
            description: 'The Flows of the pinned release, in definition order; empty for schema version 1.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: FlowSummaryResponse::class)),
        )]
        public array $flows,
        #[OA\Property(
            description: 'The Scene Types of the pinned release, in definition order; empty for schema version 1.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: SceneTypeSummaryResponse::class)),
        )]
        public array $sceneTypes,
        #[OA\Property(
            description: 'The Tags of the pinned release, in definition order; empty for releases without any. NPCs and Threads carry them by key.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: TagResponse::class)),
        )]
        public array $tags,
        #[OA\Property(
            description: 'The Checks of the pinned release, in definition order; empty for releases without any. A Character performs one with `POST /api/campaigns/{campaignId}/journal/checks`.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: CheckResponse::class)),
        )]
        public array $checks,
        #[OA\Property(
            description: 'The campaign\'s NPCs: the open ones first, then the closed ones, each in creation order.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: NpcResponse::class)),
        )]
        public array $npcs,
        #[OA\Property(
            description: 'The campaign\'s Threads: the open ones first, then the closed ones, each in creation order.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: ThreadResponse::class)),
        )]
        public array $threads,
        #[OA\Property(
            description: 'The campaign\'s Places: the open ones first, then the closed ones, each in creation order; empty for a campaign without any.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: PlaceResponse::class)),
        )]
        public array $places,
        #[OA\Property(
            description: 'The Fact slots of the pinned release, in definition order; empty for releases without any.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: FactSlotResponse::class)),
        )]
        public array $factSlots,
        #[OA\Property(
            description: 'The campaign\'s facts: the slot facts first, in slot order, then the free facts in creation order; empty for a campaign without any.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: FactResponse::class)),
        )]
        public array $facts,
        #[OA\Property(
            description: 'The campaign\'s Characters in creation order; their values follow the pinned release\'s sheet.',
            type: 'array',
            items: new OA\Items(ref: new Model(type: CharacterResponse::class)),
        )]
        public array $characters,
        #[OA\Property(description: 'How the campaign is played: on the Table or on the Page; campaigns created before play modes are played on the Page.', example: 'page', enum: ['table', 'page'])]
        public string $playMode,
    ) {
    }

    public static function fromView(CampaignView $view): self
    {
        return new self(
            $view->id,
            $view->name,
            $view->createdAt->format(\DATE_ATOM),
            PinnedReleaseResponse::fromView($view->pinnedRelease),
            array_map(SessionResponse::fromView(...), $view->sessions),
            $view->currentSessionNumber,
            $view->currentSceneNumber,
            array_map(OracleTableResponse::fromView(...), $view->oracleTables),
            array_map(LikelihoodOracleResponse::fromView(...), $view->likelihoodOracles),
            array_map(TrackerResponse::fromView(...), $view->trackers),
            $view->flowKey,
            $view->flowRun instanceof FlowRunView ? FlowRunResponse::fromView($view->flowRun) : null,
            array_map(FlowSummaryResponse::fromView(...), $view->flows),
            array_map(SceneTypeSummaryResponse::fromView(...), $view->sceneTypes),
            array_map(TagResponse::fromView(...), $view->tags),
            array_map(CheckResponse::fromView(...), $view->checks),
            array_map(NpcResponse::fromView(...), $view->npcs),
            array_map(ThreadResponse::fromView(...), $view->threads),
            array_map(PlaceResponse::fromView(...), $view->places),
            array_map(FactSlotResponse::fromView(...), $view->factSlots),
            array_map(FactResponse::fromView(...), $view->facts),
            array_map(CharacterResponse::fromView(...), $view->characters),
            $view->playMode->value,
        );
    }
}
