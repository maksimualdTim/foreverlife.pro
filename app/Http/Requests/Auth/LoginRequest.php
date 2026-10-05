<?php

declare(strict_types=1);

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'phone' => $this->normalizePhone(
                $this->input('phone'),
            ),

            'remember' => $this->boolean(
                'remember',
            ),
        ]);
    }

    public function rules(): array
    {
        return [
            'phone' => [
                'required',
                'string',
                'regex:/^\+998\d{9}$/',
            ],

            'password' => [
                'required',
                'string',
            ],

            'remember' => [
                'boolean',
            ],
        ];
    }

    private function normalizePhone(
        mixed $phone,
    ): string {
        if (! is_string($phone)) {
            return '';
        }

        $digits = preg_replace(
            '/\D+/',
            '',
            trim($phone),
        );

        if (! is_string($digits)) {
            return '';
        }

        if (
            strlen($digits) === 9
        ) {
            return '+998'.$digits;
        }

        if (
            strlen($digits) === 12
            && str_starts_with(
                $digits,
                '998',
            )
        ) {
            return '+'.$digits;
        }

        return trim($phone);
    }
}
