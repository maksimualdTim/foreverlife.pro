<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\Migration\LegacyImporter;
use Illuminate\Console\Command;
use Throwable;

class ImportLegacyUz extends Command
{
    protected $signature = 'legacy:import-uz';

    protected $description =
        'Import users, sponsors, ranks, binary tree and volumes from legacy UZ database';

    public function handle(
        LegacyImporter $importer,
    ): int {
        $this->info('Starting legacy UZ import...');
        $this->newLine();

        try {
            $report = $importer->run(
                fn (string $message) => $this->line($message),
            );
        } catch (Throwable $e) {
            $this->newLine();

            $this->error('Legacy import failed:');
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $this->newLine();

        $this->info('Legacy import completed.');

        $this->table(
            [
                'Metric',
                'Value',
            ],
            [
                [
                    'Users',
                    $report['users'],
                ],
                [
                    'Tree nodes',
                    $report['tree_nodes'],
                ],
                [
                    'Roots',
                    $report['roots'],
                ],
                [
                    'Total own upgrade volume',
                    $report['total_own_upgrade_volume'],
                ],
            ],
        );

        return self::SUCCESS;
    }
}
