<?php

declare(strict_types=1);

namespace App\Services\Tree;

use App\Enums\PartnerRank;
use App\Models\User;
use App\Repositories\TreeRepository;
use Brick\Math\BigDecimal;

class StatusService
{
    private const RULES = [
        [
            'rank' => 0,
            'volume' => '0',
            'partners' => 0,
            'partner_rank' => 0,
        ],
        [
            'rank' => 1,
            'volume' => 1500,
            'partners' => 0,
            'partner_rank' => 0,
        ],
        [
            'rank' => 2,
            'volume' => 6000,
            'partners' => 3,
            'partner_rank' => 0,
        ],
        [
            'rank' => 3,
            'volume' => 15000,
            'partners' => 2,
            'partner_rank' => 1,
        ],
        [
            'rank' => 4,
            'volume' => 30000,
            'partners' => 2,
            'partner_rank' => 2,
        ],
        [
            'rank' => 5,
            'volume' => 60000,
            'partners' => 2,
            'partner_rank' => 3,
        ],
        [
            'rank' => 6,
            'volume' => 120000,
            'partners' => 2,
            'partner_rank' => 4,
        ],
        [
            'rank' => 7,
            'volume' => 240000,
            'partners' => 2,
            'partner_rank' => 5,
        ],
        [
            'rank' => 8,
            'volume' => 600000,
            'partners' => 4,
            'partner_rank' => 6,
        ],
        [
            'rank' => 9,
            'volume' => 1000000,
            'partners' => 4,
            'partner_rank' => 7,
        ],
    ];

    public function __construct(
        private readonly TreeRepository $repository,
    ) {}

    public function getOverview(
        int $userId,
    ): array {
        $user = User::query()->findOrFail($userId);
        $currentRank = PartnerRank::tryFrom($user->current_rank ?? PartnerRank::None->value) ?? PartnerRank::None;

        $volumes =
            $this->repository
                ->getUpgradeVolumes(
                    $userId,
                );

        $left =
            BigDecimal::of(
                $volumes['left'],
            );

        $right =
            BigDecimal::of(
                $volumes['right'],
            );

        $matched =
            $left->isLessThan(
                $right,
            )
                ? $left
                : $right;

        $partners =
            $this->repository
                ->getDirectPartners(
                    $userId,
                );

        $statuses = [];

        foreach (
            self::RULES as $rule
        ) {
            $rank =
                PartnerRank::from(
                    $rule['rank'],
                );

            $items = [];

            if (
                $rule['partners']
                > 0
            ) {
                foreach (
                    $partners as $partner
                ) {
                    $partnerRank =
                        PartnerRank::from(
                            (int) $partner->rank,
                        );

                    if (
                        $partnerRank->value
                        < $rule[
                            'partner_rank'
                        ]
                    ) {
                        continue;
                    }

                    $items[] = [
                        'publicId' => $partner->public_id,

                        'firstName' => $partner->first_name,

                        'lastName' => $partner->last_name,

                        'statusCode' => $partnerRank->code(),
                    ];
                }
            }

            $statuses[] = [
                'code' => $rank->code(),

                'name' => $rank->name(),

                'achieved' => $currentRank->value >= $rank->value,

                'purchase' => $rank === PartnerRank::Partner ? [
                    'current' => $currentRank === PartnerRank::None ? 0 : 1,
                    'required' => 1,
                ] : null,

                'volume' => [
                    'current' => (string) $matched,

                    'required' => $rule['volume'],
                ],

                'partners' => [
                    'current' => count($items),

                    'required' => $rule['partners'],

                    'items' => $items,
                ],
            ];
        }

        return [
            'currentStatus' => $currentRank->status(),

            'leftVolume' => (float) $volumes['left'],
            'rightVolume' => (float) $volumes['right'],

            'statuses' => $statuses,
        ];
    }
}
