<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('telegram_activations', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id');

            $table->bigInteger('telegram_user_id')->nullable();

            $table->binary('telegram_token_hash');
            $table->binary('exchange_token_hash');

            $table->timestampTz('expires_at');

            $table->timestampTz('verified_at')->nullable();
            $table->timestampTz('consumed_at')->nullable();

            $table->timestampTz('created_at')->useCurrent();

            $table
                ->foreign('user_id', 'telegram_activations_user_fk')
                ->references('id')
                ->on('users')
                ->cascadeOnDelete();

            $table->unique(
                'telegram_token_hash',
                'telegram_activations_telegram_token_unique',
            );

            $table->unique(
                'exchange_token_hash',
                'telegram_activations_exchange_token_unique',
            );

            $table->index(
                'user_id',
                'telegram_activations_user_id_idx',
            );

            $table->index(
                'expires_at',
                'telegram_activations_expires_at_idx',
            );
        });

        /*
         * PostgreSQL partial index.
         *
         * Useful when Telegram bot searches only active,
         * unfinished activation requests.
         */
        DB::statement(<<<'SQL'
            CREATE INDEX telegram_activations_telegram_user_id_idx
            ON telegram_activations (telegram_user_id)
            WHERE verified_at IS NULL
              AND consumed_at IS NULL
        SQL);
    }

    public function down(): void
    {
        Schema::dropIfExists('telegram_activations');
    }
};
