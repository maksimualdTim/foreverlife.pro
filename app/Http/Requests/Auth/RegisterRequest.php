<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use App\Services\Auth\PhoneNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;
use Throwable;

final class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $phone =
            trim(
                (string)
                $this->input(
                    'phone',
                ),
            );

        try {
            $phone =
                app(
                    PhoneNormalizer::class,
                )->normalize(
                    $phone,
                );
        } catch (Throwable) {
            /*
             * Оставляем исходное значение.
             * Regex ниже отдаст обычную
             * validation error.
             */
        }

        $this->merge([
            'first_name' => trim(
                (string)
                $this->input(
                    'first_name',
                ),
            ),

            'last_name' => trim(
                (string)
                $this->input(
                    'last_name',
                ),
            ),

            'phone' => $phone,
        ]);
    }

    public function rules(): array
    {
        return [
            'first_name' => [
                'required',
                'string',
                'max:100',
            ],

            'last_name' => [
                'required',
                'string',
                'max:100',
            ],

            'phone' => [
                'required',
                'string',
                'regex:/^\+[1-9]\d{7,14}$/',
            ],

            'sponsor_id' => [
                'required',
                'integer',
                'min:1',
            ],

            'password' => [
                'required',
                'confirmed',
                Password::min(8),
            ],

            'agreement_accepted' => [
                'accepted',
            ],
        ];
    }
}
