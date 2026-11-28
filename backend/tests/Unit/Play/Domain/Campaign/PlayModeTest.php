<?php

declare(strict_types=1);

namespace App\Tests\Unit\Play\Domain\Campaign;

use App\Play\Domain\Campaign\PlayMode;
use App\Play\Domain\Campaign\UnknownPlayMode;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

#[CoversClass(PlayMode::class)]
#[CoversClass(UnknownPlayMode::class)]
final class PlayModeTest extends TestCase
{
    #[Test]
    public function tableAndPageParse(): void
    {
        self::assertSame(PlayMode::Table, PlayMode::parse('table'));
        self::assertSame(PlayMode::Page, PlayMode::parse('page'));
    }

    #[Test]
    #[DataProvider('unknownModes')]
    public function anythingElseFailsWithAClearMessage(string $value): void
    {
        $this->expectException(UnknownPlayMode::class);
        $this->expectExceptionMessageIsOrContains(\sprintf('Unknown play mode "%s": use "table" or "page".', $value));

        PlayMode::parse($value);
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function unknownModes(): iterable
    {
        yield 'empty' => [''];
        yield 'other word' => ['screen'];
        yield 'other case' => ['Table'];
        yield 'padded' => [' page'];
    }
}
