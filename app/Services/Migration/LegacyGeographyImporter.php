<?php

declare(strict_types=1);

namespace App\Services\Migration;

use Illuminate\Support\Facades\DB;

final class LegacyGeographyImporter
{
    /** @return array{regions:int, districts:int, skipped:array<string>} */
    public function run(): array
    {
        $report = ['regions' => 0, 'districts' => 0, 'skipped' => []];
        foreach (['legacy_uz', 'legacy_kz'] as $source) {
            $legacy = DB::connection($source);
            foreach ($legacy->table('viloyat')->orderBy('id')->lazyById(500) as $row) {
                $country = strtoupper(trim((string) $row->country));
                if (! in_array($country, ['UZ', 'KZ'], true)) {
                    $report['skipped'][] = "$source:viloyat:$row->id invalid country";

                    continue;
                }
                $report['regions'] += DB::table('regions')->insertOrIgnore(['country' => $country, 'name' => $row->name, 'legacy_source' => $source, 'legacy_id' => $row->id, 'created_at' => now(), 'updated_at' => now()]);
            }
            foreach ($legacy->table('tuman')->orderBy('id')->lazyById(500) as $row) {
                $country = strtoupper(trim((string) $row->country));
                $region = DB::table('regions')->where('legacy_source', $source)->where('legacy_id', $row->viloyat)->where('country', $country)->value('id');
                if ($region === null || ! in_array($country, ['UZ', 'KZ'], true)) {
                    $report['skipped'][] = "$source:tuman:$row->id invalid region or country";

                    continue;
                }
                $report['districts'] += DB::table('districts')->insertOrIgnore(['country' => $country, 'region_id' => $region, 'name' => $row->name, 'legacy_source' => $source, 'legacy_id' => $row->id, 'created_at' => now(), 'updated_at' => now()]);
            }
        }

        return $report;
    }
}
