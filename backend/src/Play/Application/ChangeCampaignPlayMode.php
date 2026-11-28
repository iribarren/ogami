<?php

declare(strict_types=1);

namespace App\Play\Application;

use App\Play\Domain\Campaign\PlayMode;
use App\Shared\Application\Bus\Command;

/**
 * Changes how a campaign is played, on the Table or on the Page (ADR 0055).
 */
final readonly class ChangeCampaignPlayMode implements Command
{
    public function __construct(
        public string $campaignId,
        public string $userId,
        public PlayMode $playMode,
    ) {
    }
}
