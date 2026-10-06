<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create(
            'telegram_activations',
            function (Blueprint $table): void {
                $table->bigIncrements('id');

                $table->foreignId('user_id')
                    ->constrained('users')
                    ->cascadeOnDelete();

                $table->char(
                    'token_hash',
                    64,
                )->unique();

                $table->bigInteger(
                    'telegram_user_id',
                )->nullable();

                $table->timestampTz(
                    'expires_at',
                );

                $table->timestampTz(
                    'verified_at',
                )->nullable();

                $table->timestampTz(
                    'revoked_at',
                )->nullable();

                $table->timestampTz(
                    'created_at',
                )->useCurrent();

                $table->index([
                    'user_id',
                    'created_at',
                ]);

                $table->index([
                    'telegram_user_id',
                    'verified_at',
                ]);
            },
        );
    }

    public function down(): void
    {
        Schema::dropIfExists(
            'telegram_activations',
        );
    }
};
