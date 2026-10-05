import { useState } from 'react';

import { Eye, EyeOff } from 'lucide-react';

import { FieldError, Input, Label, TextField } from '@heroui/react';

import { useFormContext } from 'react-hook-form';

import type { FieldValues, Path } from 'react-hook-form';

type Props<T extends FieldValues> = {
  name: Path<T>;

  label: string;
  placeholder?: string;

  showPasswordLabel: string;
  hidePasswordLabel: string;

  autoComplete: 'new-password' | 'current-password';

  minLength?: number;
  maxLength?: number;
};

export default function PasswordField<T extends FieldValues>({
  name,
  label,
  placeholder,
  showPasswordLabel,
  hidePasswordLabel,
  autoComplete,
  minLength,
  maxLength,
}: Props<T>) {
  const [visible, setVisible] = useState(false);

  const { register, getFieldState, formState } = useFormContext<T>();

  const { error } = getFieldState(name, formState);

  const isInvalid = Boolean(error);

  return (
    <TextField isRequired isInvalid={isInvalid} className="w-full">
      <Label>{label}</Label>

      <div className="relative">
        <Input
          {...register(name)}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          maxLength={maxLength}
          className="
            w-full
            border-default-200
            hover:bg-white
            focus:border-brand-action
            focus:ring-brand-action
          "
        />

        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? hidePasswordLabel : showPasswordLabel}
          className="
            absolute
            right-3
            top-1/2
            -translate-y-1/2
            text-muted
            transition-colors
            hover:text-foreground
          "
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {error?.message && <FieldError>{String(error.message)}</FieldError>}
    </TextField>
  );
}
