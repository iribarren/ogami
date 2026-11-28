<?php

declare(strict_types=1);

namespace App\Play\Domain\Campaign;

/**
 * A play mode other than "table" or "page" was asked for.
 */
final class UnknownPlayMode extends \DomainException
{
    public static function withValue(string $value): self
    {
        return new self(\sprintf('Unknown play mode "%s": use "table" or "page".', $value));
    }
}
