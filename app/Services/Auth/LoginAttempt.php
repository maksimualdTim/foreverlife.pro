<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\LoginResult;
use App\Models\User;

final readonly class LoginAttempt
{
    /**
     * @param list<User> $branchUsers
     */
    public function __construct(
        public LoginResult $result,
        public array $branchUsers = [],
    ) {
    }

    public static function result(
        LoginResult $result,
    ): self {
        return new self($result);
    }

    /**
     * @param list<User> $users
     */
    public static function branchSelection(
        array $users,
    ): self {
        return new self(
            LoginResult::BranchSelectionRequired,
            $users,
        );
    }
}