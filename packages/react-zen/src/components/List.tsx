import { CheckIcon } from 'lucide-react';
import {
  type ComponentProps,
  createContext,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
} from 'react';
import { useControllableState } from '@/components/hooks/useControllableState';
import { assignRef, FieldAdapter } from '@/components/lib/field';
import { cn } from '@/lib/utils';

type SelectionMode = 'none' | 'single' | 'multiple';

interface ListContextValue {
  selectionMode: SelectionMode;
  showCheckmark: boolean;
  disabled: boolean;
  selected: ReadonlySet<string>;
  toggle: (value: string) => void;
}

const ListContext = createContext<ListContextValue>({
  selectionMode: 'none',
  showCheckmark: true,
  disabled: false,
  selected: new Set(),
  toggle: () => undefined,
});

export interface ListProps
  extends Omit<ComponentProps<'div'>, 'onChange' | 'defaultValue' | 'value'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  selectionMode?: SelectionMode;
  /** Controlled selected item values. Always an array, also in single selection mode. */
  value?: string[];
  /** Initially selected item values (uncontrolled). */
  defaultValue?: string[];
  /** Called with the selected item values whenever the selection changes. */
  onValueChange?: (value: string[]) => void;
  /** Shows a check mark on selected items. */
  showCheckmark?: boolean;
}

const EMPTY_SELECTION: string[] = [];

function sameStringArray(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export const List = forwardRef<HTMLDivElement, ListProps>(function List(allProps, forwardedRef) {
  const {
    id,
    label,
    description,
    error,
    disabled,
    selectionMode = 'none',
    value,
    defaultValue,
    onValueChange,
    showCheckmark = true,
    className,
    children,
    onKeyDown,
    tabIndex,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    ...props
  } = allProps;
  const [selectedValues, setSelectedValues] = useControllableState<string[]>({
    value: Array.isArray(value) ? value : undefined,
    controlled: 'value' in allProps,
    defaultValue,
    hasDefault: 'defaultValue' in allProps,
    fallback: EMPTY_SELECTION,
    onChange: onValueChange,
    isEqual: sameStringArray,
  });
  const selected = new Set(selectedValues);

  return (
    <FieldAdapter
      id={id}
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      labelMode="labelledby"
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-labelledby={ariaLabelledBy}
    >
      {fieldControl => {
        const isDisabled = Boolean(fieldControl.disabled);

        const toggle = (itemValue: string) => {
          if (selectionMode === 'none' || isDisabled) {
            return;
          }

          let next: string[];

          if (selectionMode === 'multiple') {
            next = selected.has(itemValue)
              ? selectedValues.filter(v => v !== itemValue)
              : [...selectedValues, itemValue];
          } else {
            next = selected.has(itemValue) ? [] : [itemValue];
          }

          setSelectedValues(next);
        };

        // Roving focus: the container is the single tab stop and the arrow keys move
        // focus between the options (which are focusable programmatically only).
        const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDown?.(event);

          if (
            isDisabled ||
            event.defaultPrevented ||
            !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)
          ) {
            return;
          }

          const options = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              '[role="option"]:not([aria-disabled="true"])',
            ),
          );

          if (options.length === 0) {
            return;
          }

          const current = options.indexOf(document.activeElement as HTMLElement);
          let next = 0;

          if (event.key === 'ArrowDown') {
            next = current < 0 ? 0 : Math.min(current + 1, options.length - 1);
          } else if (event.key === 'ArrowUp') {
            next = current < 0 ? options.length - 1 : Math.max(current - 1, 0);
          } else if (event.key === 'End') {
            next = options.length - 1;
          }

          event.preventDefault();
          options[next]?.focus();
        };

        const handleRef = (element: HTMLDivElement | null) => {
          assignRef(forwardedRef, element);
          fieldControl.registerControl(element);
        };

        return (
          <ListContext.Provider
            value={{ selectionMode, showCheckmark, disabled: isDisabled, selected, toggle }}
          >
            <div
              {...props}
              ref={handleRef}
              id={fieldControl.id}
              role="listbox"
              aria-multiselectable={selectionMode === 'multiple' || undefined}
              aria-disabled={isDisabled || undefined}
              aria-invalid={fieldControl['aria-invalid']}
              aria-describedby={fieldControl['aria-describedby']}
              aria-labelledby={fieldControl['aria-labelledby']}
              tabIndex={isDisabled ? -1 : (tabIndex ?? 0)}
              data-slot="list"
              data-disabled={isDisabled || undefined}
              className={cn(
                'flex w-full flex-col overflow-auto rounded-md p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:ring-3 aria-invalid:ring-destructive/20',
                className,
              )}
              onKeyDown={handleKeyDown}
            >
              {children}
            </div>
          </ListContext.Provider>
        );
      }}
    </FieldAdapter>
  );
});

export interface ListItemProps extends Omit<ComponentProps<'div'>, 'value'> {
  /** Identifies the item in the list's `value`. Defaults to the text content when it is a string. */
  value?: string;
  disabled?: boolean;
}

export function ListItem({
  value,
  children,
  className,
  disabled,
  onClick,
  onKeyDown,
  ...props
}: ListItemProps) {
  const {
    selectionMode,
    showCheckmark,
    disabled: listDisabled,
    selected,
    toggle,
  } = useContext(ListContext);
  const isDisabled = Boolean(disabled || listDisabled);
  const itemValue = value ?? (typeof children === 'string' ? children : '');
  const isSelected = selected.has(itemValue);
  const hasIndicator = showCheckmark && selectionMode !== 'none';

  return (
    <div
      role="option"
      tabIndex={isDisabled ? undefined : -1}
      {...props}
      aria-disabled={isDisabled || undefined}
      aria-selected={isSelected}
      data-selected={isSelected || undefined}
      data-disabled={isDisabled || undefined}
      data-slot="list-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pl-2 text-sm outline-hidden select-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        hasIndicator ? 'pr-8' : 'pr-2',
        className,
      )}
      onClick={event => {
        onClick?.(event);
        if (!event.defaultPrevented && !isDisabled) {
          toggle(itemValue);
        }
      }}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (
          !event.defaultPrevented &&
          !isDisabled &&
          (event.key === 'Enter' || event.key === ' ')
        ) {
          event.preventDefault();
          toggle(itemValue);
        }
      }}
    >
      {children}
      {hasIndicator && isSelected && (
        <span
          data-slot="list-item-indicator"
          className="pointer-events-none absolute right-2 flex size-4 items-center justify-center"
        >
          <CheckIcon aria-hidden="true" />
        </span>
      )}
    </div>
  );
}

export interface ListSeparatorProps extends ComponentProps<'div'> {}

export function ListSeparator({ className, ...props }: ListSeparatorProps) {
  return (
    <div
      role="separator"
      {...props}
      data-slot="list-separator"
      className={cn('pointer-events-none -mx-1 my-1 h-px bg-border', className)}
    />
  );
}

export interface ListSectionProps extends Omit<ComponentProps<'div'>, 'title'> {
  title?: ReactNode;
}

export function ListSection({ title, className, children, ...props }: ListSectionProps) {
  const titleId = useId();

  return (
    <div
      role="group"
      aria-labelledby={title ? titleId : undefined}
      {...props}
      data-slot="list-section"
      // Space between consecutive sections so a title reads as the start of a new group,
      // not as part of the items above it.
      className={cn('flex flex-col not-first:mt-4', className)}
    >
      {title && (
        <div
          id={titleId}
          data-slot="list-section-title"
          className="px-2 py-1.5 text-xs text-muted-foreground"
        >
          {title}
        </div>
      )}
      {children}
    </div>
  );
}
