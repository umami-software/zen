import * as SDK from '@ui-sdk/react/autocomplete';
import { XIcon } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { assignRef, FieldAdapter } from '@/components/lib/field';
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
        className={cn('relative', className)}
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
              <SDK.AutocompleteStatus data-slot="autocomplete-status" className="sr-only">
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
                  'isolate z-50',
                  positionerProps?.className,
                  'relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95',
                )}
              >
                <SDK.AutocompleteList
                  data-slot="autocomplete-list"
                  className="no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0"
                >
                  {items.map(item => (
                    <SDK.AutocompleteItem
                      key={item}
                      value={item}
                      data-slot="autocomplete-item"
                      className="relative flex w-full cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)"
                    >
                      {renderItem ? renderItem(item) : item}
                    </SDK.AutocompleteItem>
                  ))}
                </SDK.AutocompleteList>
                <SDK.AutocompleteEmpty data-slot="autocomplete-empty">
                  <div className="flex w-full justify-center py-2 text-center text-sm text-muted-foreground">
                    {emptyMessage}
                  </div>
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
