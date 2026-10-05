import IntlTelInput from '@intl-tel-input/react';

import 'intl-tel-input/styles';

import { FieldError, Label, TextField } from '@heroui/react';

type PhoneFieldProps = {
  value: string;

  onChange: (value: string) => void;

  onBlur?: () => void;

  onValidityChange?: (isValid: boolean) => void;

  label?: string;
  error?: string;

  isRequired?: boolean;
  isDisabled?: boolean;
};

export default function PhoneField({
  value,
  onChange,
  onBlur,
  onValidityChange,

  label = 'Телефон',
  error,

  isRequired = false,
  isDisabled = false,
}: PhoneFieldProps) {
  return (
    <TextField
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      isDisabled={isDisabled}
      className="w-full"
    >
      <Label>{label}</Label>

      <IntlTelInput
        value={value}
        onChangeNumber={onChange}
        onChangeValidity={onValidityChange}
        initialCountry="uz"
        countryOrder={['uz', 'kz', 'ru']}
        separateDialCode
        loadUtils={() => import('intl-tel-input/utils')}
        disabled={isDisabled}
        classNames={{
          container: 'w-full',

          input: [
            'w-full',
            'h-10',
            'rounded-xl',
            'border',
            'border-default-200',
            'bg-default-100',
            'px-3',
            'text-sm',
            'text-foreground',
            'outline-none',
            'transition-colors',
            'hover:bg-default-200/70',
            'focus:border-brand-action',
            'focus:ring-brand-action',
          ].join(' '),
        }}
        numberDisplayFormat="INTERNATIONAL"
        inputProps={{
          autoComplete: 'tel',

          onBlur,
        }}
      />

      {error && <FieldError>{error}</FieldError>}
    </TextField>
  );
}
