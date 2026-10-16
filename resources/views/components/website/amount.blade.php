@props(['value', 'currency' => null])
@php
    $parts = explode('.', (string) $value);
    $whole = preg_replace('/\B(?=(\d{3})+(?!\d))/', ' ', ($parts[0] === '' ? '0' : $parts[0]));
    $fraction = str_pad(substr($parts[1] ?? '', 0, 2), 2, '0');
@endphp
{{ $whole }}.{{ $fraction }}{{ $currency ? ' '.$currency : '' }}
