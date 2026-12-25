import * as SDK from '@ui-sdk/react/autocomplete';
import { XIcon } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { assignRef, FieldAdapter } from '@/components/lib/field';
import { popupMotion } from '@/components/lib/overlay';
import type { PartProps } from '@/components/lib/parts';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { cn } from '@/lib/utils';

export interface AutocompleteProps
  extends Omit<SDK.AutocompleteProps, 'children' | 'items' | 'inline'> {
  id?: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  items: readonly string[];
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Shows a clear button while the input has a value. */
  showClear?: boolean;
  className?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  inputProps?: Omit<PartProps<typeof SDK.AutocompleteInput>, 'render'>;
  positionerProps?: Omit<PartProps<typeof SDK.AutocompleteContent>, 'children'>;
  renderItem?: (item: string) => ReactNode;
  emptyMessage?: ReactNode;
}

export const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>(
  (
    {
      id,
      onBlur,
      items,
      label,
      description,
      error,
      placeholder,
      disabled,
      showClear,
      className,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
      'aria-labelledby': ariaLabelledBy,
      inputProps,
      positionerProps,
      renderItem,
      emptyMessage = 'No suggestions found.',
      ...props
    },
    ref,
  ) => {
    const hasOwnShell = Boolean(label || description || error);

    return (
      <FieldAdapter
        id={inputProps?.id ?? id}
        label={label}
        description={description}
        error={error}
        disabled={disabled}
        aria-invalid={ariaInvalid ?? inputProps?.['aria-invalid']}
        aria-describedby={ariaDescribedBy ?? inputProps?.['aria-describedby']}
        aria-labelledby={ariaLabelledBy ?? inputProps?.['aria-labelledby']}
        data-slot="autocomplete"
        className={cn('zen-autocomplete', className)}
      >
        {fieldControl => {
          const handleRef = (element: HTMLInputElement | null) => {
            assignRef(ref, element);
            assignRef(inputProps?.ref, element);
            fieldControl.registerControl(element);
          };

          return (
            <SDK.Autocomplete {...props} disabled={fieldControl.disabled}>
              <InputGroup
                data-slot={hasOwnShell ? undefined : 'autocomplete'}
                data-disabled={fieldControl.disabled ? 'true' : undefined}
                className={cn(!hasOwnShell && className)}
              >
                <SDK.AutocompleteInput
                  placeholder={placeholder}
                  {...inputProps}
                  onBlur={event => {
                    inputProps?.onBlur?.(event);
                    onBlur?.(event);
                  }}
                  id={fieldControl.id}
                  ref={handleRef}
                  aria-invalid={fieldControl['aria-invalid']}
                  aria-describedby={fieldControl['aria-describedby']}
                  aria-labelledby={fieldControl['aria-labelledby']}
                  render={<InputGroupInput />}
                />
                {showClear && (
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Clear"
                      render={<SDK.AutocompleteClear />}
                    >
                      <XIcon />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
              <SDK.AutocompleteStatus
                data-slot="autocomplete-status"
                className="zen-visually-hidden"
              >
                {({ count, loading }) =>
                  loading
                    ? 'Loading suggestions'
                    : `${count} suggestion${count === 1 ? '' : 's'} available`
                }
              </SDK.AutocompleteStatus>
              <SDK.AutocompleteContent
                align="start"
                sideOffset={6}
                {...positionerProps}
                className={cn(
                  'zen-autocomplete-content',
                  positionerProps?.className,
                  popupMotion,
                  'zen-autocomplete-content-popup',
                )}
              >
                <SDK.AutocompleteList
                  data-slot="autocomplete-list"
                  className="zen-autocomplete-list"
                >
                  {items.map(item => (
                    <SDK.AutocompleteItem
                      key={item}
                      value={item}
                      data-slot="autocomplete-item"
                      className="zen-autocomplete-item"
                    >
                      {renderItem ? renderItem(item) : item}
                    </SDK.AutocompleteItem>
                  ))}
                </SDK.AutocompleteList>
                <SDK.AutocompleteEmpty data-slot="autocomplete-empty">
                  <div className="zen-autocomplete-empty">{emptyMessage}</div>
                </SDK.AutocompleteEmpty>
              </SDK.AutocompleteContent>
            </SDK.Autocomplete>
          );
        }}
      </FieldAdapter>
    );
  },
);

Autocomplete.displayName = 'Autocomplete';
