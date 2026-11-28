<?php

declare(strict_types=1);

namespace App\Play\Infrastructure\Http;

use OpenApi\Attributes as OA;

/**
 * JSON body of `PUT /api/campaigns/{campaignId}/play-mode`. Documents the contract only: the
 * controller reads the play mode from the request.
 */
#[OA\Schema(required: ['playMode'])]
final readonly class ChangeCampaignPlayModeRequest
{
    public function __construct(
        #[OA\Property(description: 'How the campaign is played from now on: on the Table or on the Page.', example: 'table', enum: ['table', 'page'])]
        public string $playMode,
    ) {
    }
}
