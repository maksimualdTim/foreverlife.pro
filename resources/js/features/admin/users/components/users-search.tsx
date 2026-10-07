import { Input, Label, TextField } from '@heroui/react';

import { Search, X } from 'lucide-react';

import { useEffect, useRef, useState } from 'react';

type Props = {
  initialValue: string;

  onSearch: (value: string | null) => void;
};

const SEARCH_DELAY = 400;

export default function UsersSearch({ initialValue, onSearch }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const timerRef = useRef<number | null>(null);

  const [value, setValue] = useState(initialValue);

  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleSearch = (nextValue: string) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    const normalized = nextValue.trim();

    timerRef.current = window.setTimeout(() => {
      onSearchRef.current(normalized || null);

      timerRef.current = null;
    }, SEARCH_DELAY);
  };

  const handleChange = (nextValue: string) => {
    setValue(nextValue);

    scheduleSearch(nextValue);
  };

  const clear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);

      timerRef.current = null;
    }

    setValue('');

    onSearchRef.current(null);

    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  return (
    <TextField
      value={value}
      onChange={handleChange}
      className="
        w-full
        lg:max-w-md
      "
    >
      <Label>Поиск</Label>

      <div className="relative w-full">
        <Search
          size={17}
          className="
            pointer-events-none
            absolute
            left-3
            top-1/2
            z-10
            -translate-y-1/2
            text-default-400
          "
        />

        <Input
          ref={inputRef}
          placeholder="ФИО, ID или телефон"
          className="
            w-full
            pl-9
            pr-9
          "
        />

        {value.length > 0 && (
          <button
            type="button"
            aria-label="Очистить поиск"
            className="
              absolute
              right-3
              top-1/2
              z-10
              flex
              -translate-y-1/2
              items-center
              justify-center
              text-default-400
              transition-colors
              hover:text-default-700
            "
            onClick={clear}
          >
            <X size={16} />
          </button>
        )}
      </div>
    </TextField>
  );
}
