<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261128130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Play: a campaign is played on the Table or on the Page, nothing else (CHECK on play_mode).';
    }

    public function up(Schema $schema): void
    {
        $this->addSql("ALTER TABLE play_campaign ADD CONSTRAINT play_campaign_play_mode_check CHECK (play_mode IN ('table', 'page'))");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE play_campaign DROP CONSTRAINT play_campaign_play_mode_check');
    }
}
