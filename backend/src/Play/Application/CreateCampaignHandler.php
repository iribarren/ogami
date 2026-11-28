<?php

declare(strict_types=1);

namespace App\Play\Application;

use App\Play\Domain\Campaign\Campaign;
use App\Play\Domain\Campaign\CampaignAlreadyExists;
use App\Play\Domain\Campaign\CampaignId;
use App\Play\Domain\Campaign\CampaignRepository;
use App\Play\Domain\Campaign\InvalidCampaignId;
use App\Play\Domain\Campaign\InvalidCampaignName;
use App\Play\Domain\Campaign\InvalidCampaignOwner;
use App\Play\Domain\Campaign\PinnedRelease;
use App\Play\Domain\Campaign\PlayMode;
use App\Play\Domain\Campaign\UnknownPlayMode;
use App\Play\Domain\GameSystem\GameSystemReleaseNotFound;
use App\Play\Domain\GameSystem\UnknownFlow;
use App\Shared\Application\Bus\CommandHandler;

final readonly class CreateCampaignHandler implements CommandHandler
{
    public function __construct(
        private CampaignRepository $campaigns,
        private PublishedGameSystemReleases $releases,
        private Clock $clock,
    ) {
    }

    /**
     * @throws InvalidCampaignId
     * @throws CampaignAlreadyExists     when the id is already taken (checked first, whatever the repository does)
     * @throws GameSystemReleaseNotFound when the GameSystem has no published release
     * @throws UnknownFlow               when the latest release has no Flow with the given key
     * @throws InvalidCampaignOwner
     * @throws InvalidCampaignName
     * @throws UnknownPlayMode           when the play mode is neither "table" nor "page"
     */
    public function __invoke(CreateCampaign $command): void
    {
        $id = CampaignId::fromString($command->campaignId);
        $playMode = null === $command->playMode ? PlayMode::Page : PlayMode::parse($command->playMode);
        if ($this->campaigns->ofId($id) instanceof Campaign) {
            throw CampaignAlreadyExists::withId($id);
        }

        $latest = $this->releases->get($command->gameSystemKey);
        $flow = null === $command->flowKey ? null : ($latest->flow($command->flowKey) ?? throw UnknownFlow::withKey($command->flowKey));

        $this->campaigns->add(Campaign::create(
            $id,
            $command->ownerId,
            $command->name,
            PinnedRelease::of($latest->gameSystemKey(), $latest->releaseVersion(), $latest->name()),
            $this->clock->now(),
            $latest->trackers(),
            $flow,
            $playMode,
        ));
    }
}
