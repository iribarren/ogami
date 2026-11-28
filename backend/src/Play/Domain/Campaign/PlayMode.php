<?php

declare(strict_types=1);

namespace App\Play\Domain\Campaign;

/**
 * How a campaign is played (ADR 0055): on the Table, a mat with every game element on it, or on
 * the Page, the Play page. It is chosen when the campaign is created and can change later; both
 * modes play the whole campaign.
 */
enum PlayMode: string
{
    case Table = 'table';
    case Page = 'page';

    /**
     * @throws UnknownPlayMode when the value is neither "table" nor "page"
     */
    public static function parse(string $value): self
    {
        return self::tryFrom($value) ?? throw UnknownPlayMode::withValue($value);
    }
}
