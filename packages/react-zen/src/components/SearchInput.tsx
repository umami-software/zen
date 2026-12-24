import { SearchIcon, XIcon } from 'lucide-react';
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { assignRef, FieldAdapter, useFieldWiring } from '@/components/lib/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onSearch' | 'children'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** Debounce delay in milliseconds for `onSearch`. */
  delay?: number;
  /** Called with the new string value on every change (and on clear). */
  onValueChange?: (value: string) => void;
  /** Called with the search term, debounced by `delay`. Fires immediately on Enter and clear. */
  onSearch?: (value: string) => void;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    label,
    description,
    error,
    value,
    defaultValue,
    delay = 0,
    onChange,
    onValueChange,
    onSearch,
    onKeyDown,
    className,
    id,
    disabled,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    ...props
  },
  forwardedRef,
) {
  const outerField = useFieldWiring();
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Tracks whether the clear button should be visible. The value itself is owned
  // by the caller (controlled) or the DOM (uncontrolled).
  const [hasValue, setHasValue] = useState(() => Boolean(value ?? defaultValue));

  // Keep the latest handler in a ref so an inline `onSearch` does not restart the timer.
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastDispatched = useRef<string | undefined>(undefined);

  const dispatchSearch = useCallback((nextValue: string) => {
    clearTimeout(timerRef.current);
    if (lastDispatched.current === nextValue) {
      return;
    }
    lastDispatched.current = nextValue;
    onSearchRef.current?.(nextValue);
  }, []);

  // Clear any pending timer on unmount.
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleValue = (nextValue: string, immediate = false) => {
    setHasValue(nextValue !== '');
    onValueChange?.(nextValue);

    clearTimeout(timerRef.current);

    if (immediate || delay === 0 || nextValue === '') {
      dispatchSearch(nextValue);
      return;
    }

    timerRef.current = setTimeout(() => dispatchSearch(nextValue), delay);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    handleValue(event.target.value);
  };

  const handleClear = () => {
    const input = inputRef.current;

    if (input && value === undefined) {
      input.value = '';
    }

    input?.focus();
    handleValue('', true);
  };

  const isLabelled = Boolean(
    label || outerField?.hasLabel || props['aria-label'] || ariaLabelledBy,
  );
  const showClear = value !== undefined ? value !== '' : hasValue;

  return (
    <FieldAdapter
      id={id}
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-labelledby={ariaLabelledBy}
    >
      {fieldControl => {
        const handleRef = (element: HTMLInputElement | null) => {
          inputRef.current = element;
          assignRef(forwardedRef, element);
          fieldControl.registerControl(element);
        };

        return (
          <InputGroup
            role="search"
            data-slot="search-input"
            data-disabled={fieldControl.disabled ? 'true' : undefined}
            className={className}
          >
            <InputGroupInput
              {...props}
              ref={handleRef}
              id={fieldControl.id}
              type="search"
              value={value}
              defaultValue={defaultValue}
              disabled={fieldControl.disabled}
              aria-invalid={fieldControl['aria-invalid']}
              aria-describedby={fieldControl['aria-describedby']}
              aria-labelledby={fieldControl['aria-labelledby']}
              aria-label={isLabelled ? props['aria-label'] : 'Search'}
              className="[&::-webkit-search-cancel-button]:hidden"
              onChange={handleChange}
              onKeyDown={event => {
                onKeyDown?.(event);
                if (event.key === 'Enter') {
                  handleValue(event.currentTarget.value, true);
                }
              }}
            />
            <InputGroupAddon align="inline-start">
              <SearchIcon />
            </InputGroupAddon>
            {showClear && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  disabled={fieldControl.disabled}
                  aria-label="Clear search"
                  onClick={handleClear}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        );
      }}
    </FieldAdapter>
  );
});
