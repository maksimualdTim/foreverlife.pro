import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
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

  label = i18n.t('ui.phone'),
  error,

  isRequired = false,
  isDisabled = false,
}: PhoneFieldProps) {
  useTranslation();
  return (
    <TextField
      aria-label={label}
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      isDisabled={isDisabled}
      className="w-full"
    >
      <Label>{label}</Label>

      <IntlTelInput
        key={i18n.language}
        value={value}
        onChangeNumber={onChange}
        onChangeValidity={onValidityChange}
        initialCountry="uz"
        countryOrder={['uz', 'kz', 'ru']}
        countryNameLocale={i18n.language}
        countryNameOverrides={{
          uz: i18n.t('ui.uzbekistan'),
          kz: i18n.t('ui.kazakhstan'),
        }}
        uiTranslations={{
          selectedCountryAriaLabel: i18n.t('phone.selected'),
          noCountrySelected: i18n.t('phone.country'),
          countryListAriaLabel: i18n.t('phone.countryList'),
          searchPlaceholder: i18n.t('ui.search'),
          clearSearchAriaLabel: i18n.t('ui.clearSearch'),
          closeCountrySelectorAriaLabel: i18n.t('office.tree.close'),
          searchEmptyState: i18n.t('phone.noResults'),
          searchSummaryAria: (count) => i18n.t('phone.results', { count }),
        }}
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
            'bg-white',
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
          'aria-label': label,
          autoComplete: 'tel',

          onBlur,
        }}
      />

      {error && <FieldError>{error}</FieldError>}
    </TextField>
  );
}
