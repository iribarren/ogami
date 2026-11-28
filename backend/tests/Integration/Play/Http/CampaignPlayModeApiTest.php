<?php

declare(strict_types=1);

namespace App\Tests\Integration\Play\Http;

use App\Identity\Application\CreateUser;
use App\Identity\Application\UserIdGenerator;
use App\Play\Application\Clock;
use App\Play\Application\CreateCampaign;
use App\Play\Application\StartSession;
use App\Play\Infrastructure\Http\CampaignController;
use App\Shared\Application\Bus\Command;
use App\Shared\Application\Bus\CommandBus;
use App\Studio\Application\PublishGameSystemRelease;
use App\Tests\Support\Play\FixedClock;
use App\Tests\Support\Play\PeopleReleases;
use Doctrine\DBAL\Connection;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Events;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/**
 * The play mode of a campaign (ADR 0055): chosen with the optional `playMode` of
 * `POST /api/campaigns` and changed with `PUT /api/campaigns/{campaignId}/play-mode`. Every
 * refusal leaves the campaign as it was.
 */
#[CoversClass(CampaignController::class)]
final class CampaignPlayModeApiTest extends WebTestCase
{
    private const string PASSWORD = 'secret123';
    private const string CAMPAIGN = '0199a1b2-c3d4-7e5f-8a9b-0c1d2e3f9821';
    private const string URL = '/api/campaigns/%s/play-mode';

    private KernelBrowser $client;
    private CommandBus $commands;
    private string $userId;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->client->disableReboot();
        $container = self::getContainer();
        $container->set(Clock::class, new FixedClock('2026-10-10T09:00:00+00:00'));
        $this->commands = $container->get(CommandBus::class);
        $this->commands->dispatch(new PublishGameSystemRelease('0199a1b2-c3d4-7e5f-8a9b-0c1d2e3f9323', PeopleReleases::content() + ['sheet' => []], false));
        $this->userId = $container->get(UserIdGenerator::class)->generate()->toString();
        $this->commands->dispatch(new CreateUser($this->userId, 'ada@example.com', self::PASSWORD, ['SOLO_PLAYER']));
        $this->client->jsonRequest('POST', '/api/auth/login', ['email' => 'ada@example.com', 'password' => self::PASSWORD]);
        self::assertResponseIsSuccessful();
    }

    /**
     * @return iterable<string, array{array<string, mixed>, string}> a create body and the play mode it gets
     */
    public static function createdModes(): iterable
    {
        yield 'omitted' => [[], 'page'];
        yield 'null' => [['playMode' => null], 'page'];
        yield 'page' => [['playMode' => 'page'], 'page'];
        yield 'table' => [['playMode' => 'table'], 'table'];
    }

    /**
     * @param array<string, mixed> $extra
     */
    #[Test]
    #[DataProvider('createdModes')]
    public function aCampaignIsCreatedWithTheAskedPlayModeOrThePage(array $extra, string $expected): void
    {
        $this->client->jsonRequest('POST', '/api/campaigns', ['name' => 'The people', 'gameSystemKey' => 'people'] + $extra);

        self::assertResponseStatusCodeSame(201);
        self::assertSame($expected, $this->json()['playMode']);
        $id = $this->json()['id'];
        self::assertIsString($id);
        $this->client->request('GET', '/api/campaigns/'.$id);
        self::assertSame($expected, $this->json()['playMode']);
    }

    #[Test]
    public function anUnknownPlayModeOnCreateIsUnprocessableAndCreatesNothing(): void
    {
        $this->client->jsonRequest('POST', '/api/campaigns', ['name' => 'The people', 'gameSystemKey' => 'people', 'playMode' => 'screen']);

        self::assertResponseStatusCodeSame(422);
        self::assertSame('Unknown play mode "screen": use "table" or "page".', $this->error());
        $this->client->request('GET', '/api/campaigns');
        self::assertSame([], $this->json());
    }

    #[Test]
    public function aPlayModeThatIsNotAStringOnCreateIsABadRequestNamingTheFieldAndCreatesNothing(): void
    {
        $this->client->jsonRequest('POST', '/api/campaigns', ['name' => 'The people', 'gameSystemKey' => 'people', 'playMode' => 1]);

        self::assertResponseStatusCodeSame(400);
        self::assertSame('The "playMode" must be a string: "table" or "page".', $this->error());
        $this->client->request('GET', '/api/campaigns');
        self::assertSame([], $this->json());
    }

    #[Test]
    public function thePlayModeChangesBothWaysAndIsAnsweredWithTheWholeCampaign(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null));
        $this->dispatch(new StartSession(self::CAMPAIGN, $this->userId));
        $before = $this->campaign();
        self::assertSame('page', $before['playMode']);

        $this->put(['playMode' => 'table']);

        self::assertResponseStatusCodeSame(200);
        self::assertSame(array_replace($before, ['playMode' => 'table']), $this->json());
        self::assertSame($this->json(), $this->campaign());

        $this->put(['playMode' => 'page']);

        self::assertResponseStatusCodeSame(200);
        self::assertSame($before, $this->json());
        self::assertSame($before, $this->campaign());
    }

    #[Test]
    public function theSamePlayModeAgainChangesNothing(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null, 'table'));
        $before = $this->campaign();

        $this->put(['playMode' => 'table']);

        self::assertResponseStatusCodeSame(200);
        self::assertSame($before, $this->json());
    }

    #[Test]
    public function anUnknownPlayModeIsUnprocessableAndChangesNothing(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null, 'table'));
        $before = $this->campaign();

        foreach (['screen', 'Table', ''] as $value) {
            $this->put(['playMode' => $value]);

            self::assertResponseStatusCodeSame(422);
            self::assertSame(\sprintf('Unknown play mode "%s": use "table" or "page".', $value), $this->error());
            self::assertSame($before, $this->campaign());
        }
    }

    /**
     * @return iterable<string, array{array<string, mixed>|string}> a body refused as malformed
     */
    public static function malformedBodies(): iterable
    {
        yield 'not JSON' => ['{oops'];
        yield 'not an object' => ['"table"'];
        yield 'no play mode' => [[]];
        yield 'a number' => [['playMode' => 1]];
        yield 'a list' => [['playMode' => ['table']]];
        yield 'a null' => [['playMode' => null]];
    }

    /**
     * @param array<string, mixed>|string $body
     */
    #[Test]
    #[DataProvider('malformedBodies')]
    public function aMalformedBodyIsABadRequestAndChangesNothing(array|string $body): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null));
        $before = $this->campaign();

        \is_string($body)
            ? $this->client->request('PUT', \sprintf(self::URL, self::CAMPAIGN), server: ['CONTENT_TYPE' => 'application/json'], content: $body)
            : $this->put($body);

        self::assertResponseStatusCodeSame(400);
        self::assertStringStartsWith('Send a JSON object with a string "playMode"', $this->error());
        self::assertSame($before, $this->campaign());
    }

    #[Test]
    public function aBodyThatIsNotJsonIsUnsupported(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null));

        $this->client->request('PUT', \sprintf(self::URL, self::CAMPAIGN), server: ['CONTENT_TYPE' => 'text/plain'], content: 'playMode=table');

        self::assertResponseStatusCodeSame(415);
    }

    #[Test]
    public function withoutASessionItIsUnauthorized(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null));
        $this->client->request('POST', '/api/auth/logout');

        $this->put(['playMode' => 'table']);

        self::assertResponseStatusCodeSame(401);
    }

    #[Test]
    public function aCampaignThatDoesNotExistIsNotFound(): void
    {
        foreach (['0199a1b2-c3d4-7e5f-8a9b-0c1d2e3f9899', 'not-an-id'] as $id) {
            $this->client->jsonRequest('PUT', \sprintf(self::URL, $id), ['playMode' => 'table']);

            self::assertResponseStatusCodeSame(404);
            self::assertStringContainsString($id, $this->error());
        }
    }

    #[Test]
    public function aCampaignOfAnotherPlayerIsNotFoundAndKeepsItsPlayMode(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null));
        $before = $this->campaign();
        $this->client->request('POST', '/api/auth/logout');
        $other = self::getContainer()->get(UserIdGenerator::class)->generate()->toString();
        $this->commands->dispatch(new CreateUser($other, 'grace@example.com', self::PASSWORD, ['SOLO_PLAYER']));
        $this->client->jsonRequest('POST', '/api/auth/login', ['email' => 'grace@example.com', 'password' => self::PASSWORD]);

        $this->put(['playMode' => 'table']);

        self::assertResponseStatusCodeSame(404);
        $this->client->jsonRequest('POST', '/api/auth/login', ['email' => 'ada@example.com', 'password' => self::PASSWORD]);
        self::assertSame($before, $this->campaign());
    }

    #[Test]
    public function aCampaignSavedByAnotherRequestMeanwhileIsAConflictAndKeepsItsPlayMode(): void
    {
        $this->dispatch(new CreateCampaign(self::CAMPAIGN, $this->userId, 'The people', 'people', null));
        $before = $this->campaign();

        $entityManager = self::getContainer()->get(EntityManagerInterface::class);
        $concurrentSave = new readonly class($entityManager->getConnection(), self::CAMPAIGN) {
            public function __construct(private Connection $connection, private string $campaignId)
            {
            }

            public function preFlush(): void
            {
                $this->connection->executeStatement('UPDATE play_campaign SET version = version + 1 WHERE id = ?', [$this->campaignId]);
            }
        };
        $entityManager->getEventManager()->addEventListener([Events::preFlush], $concurrentSave);

        try {
            $this->put(['playMode' => 'table']);
        } finally {
            $entityManager->getEventManager()->removeEventListener([Events::preFlush], $concurrentSave);
        }

        self::assertResponseStatusCodeSame(409);
        self::assertSame(\sprintf('Campaign "%s" was changed by another request. Reload it and try again.', self::CAMPAIGN), $this->error());
        self::assertSame($before, $this->campaign());
    }

    /**
     * @param array<string, mixed> $body
     */
    private function put(array $body): void
    {
        $this->client->jsonRequest('PUT', \sprintf(self::URL, self::CAMPAIGN), $body);
    }

    private function dispatch(Command $command): void
    {
        $this->commands->dispatch($command);
        self::getContainer()->get(EntityManagerInterface::class)->clear();
    }

    /**
     * @return array<mixed>
     */
    private function campaign(): array
    {
        $this->client->request('GET', '/api/campaigns/'.self::CAMPAIGN);
        self::assertResponseIsSuccessful();

        return $this->json();
    }

    private function error(): string
    {
        $error = $this->json()['error'] ?? null;
        self::assertIsString($error);

        return $error;
    }

    /**
     * @return array<mixed>
     */
    private function json(): array
    {
        $decoded = json_decode((string) $this->client->getResponse()->getContent(), true, flags: \JSON_THROW_ON_ERROR);
        self::assertIsArray($decoded);

        return $decoded;
    }
}
