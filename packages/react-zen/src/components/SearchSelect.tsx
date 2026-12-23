import { ComboboxInput as SearchInput } from '@ui-sdk/react/combobox';
import { XIcon } from 'lucide-react';
import {
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useControllableState } from '@/components/hooks/useControllableState';
import { assignRef, FieldAdapter, FieldWiringReset } from '@/components/lib/field';
import { SearchField } from '@/components/SearchField';
import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export interface SearchSelectItem {
  id: string;
  name: string;
  disabled?: boolean;
}

interface SearchSelectBaseProps {
  items: readonly SearchSelectItem[];
  /** Called with the search text on every keystroke, and with `''` when the search is cleared. */
  onSearch?: (search: string) => void;
  /**
   * Decides which items match the search text. Defaults to a case-insensitive match on `name`.
   * Pass `null` when `items` is already filtered, for example by a server-side search.
   */
  filter?: ((item: SearchSelectItem, search: string) => boolean) | null;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** Trigger content shown when nothing is selected. */
  placeholder?: ReactNode;
  /** Placeholder of the search input. */
  searchPlaceholder?: string;
  /** Content shown when no items match. */
  emptyMessage?: ReactNode;
  /** Replaces the content of each option. */
  renderItem?: (item: SearchSelectItem) => ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  /** Form field name for the hidden input that holds the selected id. */
  name?: string;
  id?: string;
  /** Applied to the field wrapper when `label`, `description`, or `error` is set, otherwise to the trigger. */
  className?: string;
  /** Maximum height of the option list. */
  maxHeight?: CSSProperties['maxHeight'];
  triggerProps?: Omit<ComponentProps<typeof Button>, 'children'>;
  contentProps?: Omit<ComponentProps<typeof ComboboxContent>, 'children'>;
}

export interface SearchSelectSingleProps extends SearchSelectBaseProps {
  multiple?: false;
  /** Id of the selected item. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the id of the chosen item. */
  onValueChange?: (id: string) => void;
  /** Replaces the trigger content. Receives the selected item, if it is known. */
  renderValue?: ReactNode | ((item: SearchSelectItem | undefined) => ReactNode);
}

export interface SearchSelectMultipleProps extends SearchSelectBaseProps {
  /** Lets several items be selected. The trigger shows each one as a removable badge. */
  multiple: true;
  /** Ids of the selected items. */
  value?: string[];
  defaultValue?: string[];
  /** Called with the ids of the selected items, in the order they were selected. */
  onValueChange?: (ids: string[]) => void;
  /** Replaces the trigger content. Receives the selected items. */
  renderValue?: ReactNode | ((items: SearchSelectItem[]) => ReactNode);
  /** Accessible label of a badge's remove button. Defaults to `Remove <name>`. */
  removeLabel?: (item: SearchSelectItem) => string;
}

export type SearchSelectProps = SearchSelectSingleProps | SearchSelectMultipleProps;

const defaultFilter = (item: SearchSelectItem, search: string) =>
  item.name.toLowerCase().includes(search.trim().toLowerCase());

const defaultRemoveLabel = (item: SearchSelectItem) => `Remove ${item.name}`;

// Varied widths so the loading rows read as a list rather than a block.
const LOADING_WIDTHS = ['70%', '55%', '62%', '48%', '66%'];

const EMPTY_IDS: string[] = [];

function sameIds(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

// Keeps a press on a badge's remove button from also toggling the popup.
const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();

/**
 * A select with a search field inside its popup. Filters `items` by name, or leaves filtering to
 * the caller (`filter={null}` with `onSearch`) when the options come from a server-side search.
 * With `multiple`, several items can be selected and the trigger shows them as removable badges.
 */
export function SearchSelect(props: SearchSelectProps) {
  const {
    items,
    onSearch,
    filter = defaultFilter,
    label,
    description,
    error,
    placeholder,
    searchPlaceholder = 'Search',
    emptyMessage = 'No results found.',
    renderItem,
    isLoading,
    disabled,
    open,
    defaultOpen,
    onOpenChange,
    onBlur,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    name,
    id,
    className,
    maxHeight,
    triggerProps,
    contentProps,
  } = props;
  const ids = useMemo(() => items.map(item => item.id), [items]);
  const itemsById = useMemo(() => new Map(items.map(item => [item.id, item])), [items]);
  const [search, setSearch] = useState('');
  const [singleId, setSingleId] = useControllableState<string | null>({
    value: !props.multiple ? props.value : undefined,
    controlled: !props.multiple && 'value' in props,
    defaultValue: !props.multiple ? props.defaultValue : undefined,
    hasDefault: !props.multiple && 'defaultValue' in props,
    fallback: null,
    onChange:
      !props.multiple && props.onValueChange
        ? next => {
            if (typeof next === 'string' && next) {
              props.onValueChange?.(next);
            }
          }
        : undefined,
  });
  const [multiIds, setMultiIds] = useControllableState<string[]>({
    value: props.multiple && Array.isArray(props.value) ? props.value : undefined,
    controlled: Boolean(props.multiple) && 'value' in props,
    defaultValue: props.multiple ? props.defaultValue : undefined,
    hasDefault: Boolean(props.multiple) && 'defaultValue' in props,
    fallback: EMPTY_IDS,
    onChange: props.multiple ? props.onValueChange : undefined,
    isEqual: sameIds,
  });
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    controlled: 'open' in props,
    defaultValue: defaultOpen,
    hasDefault: 'defaultOpen' in props,
    fallback: false,
    onChange: onOpenChange,
  });

  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(isOpen);
  openRef.current = isOpen;

  // Remember every item seen, so the trigger keeps the labels of selected items while a
  // server-side search returns a list that does not contain them.
  const knownRef = useRef(new Map<string, SearchSelectItem>());
  for (const item of items) {
    knownRef.current.set(item.id, item);
  }
  const getItem = (itemId: string) => itemsById.get(itemId) ?? knownRef.current.get(itemId);

  const lastSearch = useRef('');
  const handleSearch = (nextSearch: string) => {
    if (nextSearch === lastSearch.current) return;
    lastSearch.current = nextSearch;
    setSearch(nextSearch);
    onSearch?.(nextSearch);
  };

  const filterIds = useCallback(
    (itemId: string, query: string) => {
      const item = itemsById.get(itemId);
      return !query || !item || !filter || filter(item, query);
    },
    [itemsById, filter],
  );

  const hasOwnShell = Boolean(label || description || error);
  const placeholderContent = <span className="truncate text-muted-foreground">{placeholder}</span>;

  let rootValue: string | string[] | null;
  let handleValueChange: (next: string | string[] | null) => void;
  let triggerContent: ReactNode;

  if (props.multiple) {
    const currentIds = multiIds;
    // An id that was never listed has no known name, so show the id itself.
    const selected = currentIds.map(itemId => getItem(itemId) ?? { id: itemId, name: itemId });
    const removeLabel = props.removeLabel ?? defaultRemoveLabel;

    rootValue = currentIds;
    handleValueChange = next => setMultiIds(Array.isArray(next) ? next : EMPTY_IDS);

    triggerContent =
      typeof props.renderValue === 'function'
        ? props.renderValue(selected)
        : (props.renderValue ??
          (selected.length > 0 ? (
            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
              {selected.map(item => (
                <span
                  key={item.id}
                  data-slot="search-select-badge"
                  className="flex h-5.5 max-w-full min-w-0 items-center gap-0.5 rounded-sm bg-muted pl-1.5 text-xs font-medium text-foreground"
                >
                  <span className="truncate">{item.name}</span>
                  <button
                    type="button"
                    data-slot="search-select-badge-remove"
                    aria-label={removeLabel(item)}
                    disabled={disabled}
                    className="pointer-events-auto flex size-5 shrink-0 items-center justify-center rounded-sm opacity-50 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none"
                    onPointerDown={stopPropagation}
                    onMouseDown={stopPropagation}
                    onClick={event => {
                      event.stopPropagation();
                      setMultiIds(currentIds.filter(itemId => itemId !== item.id));
                    }}
                    onKeyDown={event => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.stopPropagation();
                      }
                    }}
                  >
                    <XIcon className="size-3" />
                  </button>
                </span>
              ))}
            </span>
          ) : (
            <span className="flex-1 truncate text-left text-muted-foreground">{placeholder}</span>
          )));
  } else {
    const currentId = singleId;
    const selected = currentId == null ? undefined : getItem(currentId);

    rootValue = currentId;
    handleValueChange = next => {
      if (typeof next === 'string' && next) {
        setSingleId(next);
      }
    };

    triggerContent =
      typeof props.renderValue === 'function'
        ? props.renderValue(selected)
        : (props.renderValue ??
          (selected ? <span className="truncate">{selected.name}</span> : placeholderContent));
  }

  return (
    <FieldAdapter
      id={id ?? triggerProps?.id}
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      labelMode={props.multiple ? 'labelledby' : 'for'}
      aria-invalid={ariaInvalid ?? triggerProps?.['aria-invalid']}
      aria-describedby={ariaDescribedBy ?? triggerProps?.['aria-describedby']}
      aria-labelledby={ariaLabelledBy ?? triggerProps?.['aria-labelledby']}
      data-slot="search-select"
      className={cn('w-auto', className)}
    >
      {fieldControl => {
        const handleTriggerRef = (element: HTMLButtonElement | null) => {
          triggerRef.current = element;
          assignRef(triggerProps?.ref, element);
          fieldControl.registerControl(element);
        };

        const handleTriggerBlur: ComponentProps<typeof Button>['onBlur'] = event => {
          triggerProps?.onBlur?.(event);
          const nextTarget = event.relatedTarget as Node | null;
          // Do not mark touched when focus moves from the trigger into the popup.
          if (
            !openRef.current &&
            !triggerRef.current?.contains(nextTarget) &&
            !contentRef.current?.contains(nextTarget)
          ) {
            onBlur?.(event);
          }
        };

        const sharedTriggerAttrs = {
          id: fieldControl.id,
          'aria-invalid': fieldControl['aria-invalid'],
          'aria-describedby': fieldControl['aria-describedby'],
          'aria-labelledby': fieldControl['aria-labelledby'],
          onBlur: handleTriggerBlur,
        };

        const trigger = props.multiple ? (
          // Keep the native trigger and badge removal controls as siblings.
          <div
            className={cn('relative grid min-h-9 min-w-0 items-center', !hasOwnShell && className)}
          >
            <ComboboxTrigger
              render={
                <Button
                  variant="outline"
                  data-zen="search-select"
                  {...triggerProps}
                  {...sharedTriggerAttrs}
                  aria-label={
                    triggerProps?.['aria-label'] ??
                    (sharedTriggerAttrs['aria-labelledby']
                      ? undefined
                      : typeof placeholder === 'string'
                        ? placeholder
                        : searchPlaceholder)
                  }
                  ref={handleTriggerRef}
                  className={cn(
                    'col-start-1 row-start-1 h-full w-full justify-end',
                    triggerProps?.className,
                  )}
                />
              }
            />
            <div className="pointer-events-none relative col-start-1 row-start-1 flex min-w-0 items-center py-1 pr-9 pl-2.5 text-sm has-data-[slot=search-select-badge]:pl-1">
              {triggerContent}
            </div>
          </div>
        ) : (
          <ComboboxTrigger
            render={
              <Button
                variant="outline"
                data-zen={hasOwnShell ? undefined : 'search-select'}
                {...triggerProps}
                {...sharedTriggerAttrs}
                ref={handleTriggerRef}
                className={cn(
                  'justify-between',
                  !hasOwnShell && className,
                  triggerProps?.className,
                )}
              />
            }
          >
            {triggerContent}
          </ComboboxTrigger>
        );

        return (
          <Combobox<string, boolean>
            name={name}
            items={ids}
            multiple={Boolean(props.multiple)}
            value={rootValue}
            filter={filter ? filterIds : null}
            disabled={fieldControl.disabled}
            open={isOpen}
            itemToStringLabel={(itemId: string) => getItem(itemId)?.name ?? ''}
            onValueChange={(next: string | string[] | null) => handleValueChange(next)}
            query={search}
            onQueryChange={handleSearch}
            onOpenChange={nextOpen => {
              if (nextOpen && search) handleSearch('');
              const wasOpen = openRef.current;
              openRef.current = nextOpen;
              setIsOpen(nextOpen);
              if (wasOpen && !nextOpen) {
                queueMicrotask(() => {
                  const active = typeof document !== 'undefined' ? document.activeElement : null;
                  if (
                    !triggerRef.current?.contains(active) &&
                    !contentRef.current?.contains(active)
                  ) {
                    onBlur?.({
                      target: triggerRef.current,
                      currentTarget: triggerRef.current,
                    } as unknown as FocusEvent<HTMLElement>);
                  }
                });
              }
            }}
          >
            {trigger}
            <ComboboxContent
              anchor={triggerRef}
              {...contentProps}
              ref={node => {
                contentRef.current = node;
                assignRef(contentProps?.ref, node);
              }}
              className={cn('min-w-(--anchor-width)', contentProps?.className)}
            >
              <FieldWiringReset>
                <SearchInput
                  autoFocus
                  aria-label={searchPlaceholder}
                  render={
                    <SearchField
                      className="rounded-none border-0 border-b border-b-input! bg-transparent shadow-none has-[:is(input,textarea):focus-visible]:ring-0 dark:bg-transparent"
                      placeholder={searchPlaceholder}
                      onValueChange={nextSearch => nextSearch === '' && handleSearch('')}
                    />
                  }
                />
              </FieldWiringReset>
              {isLoading ? (
                <div
                  data-slot="search-select-loading"
                  role="status"
                  aria-label="Loading"
                  className="flex flex-col p-1"
                >
                  {LOADING_WIDTHS.map(width => (
                    <div key={width} className="flex h-8 items-center px-2">
                      <Skeleton className="h-3.5" style={{ width }} />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <ComboboxEmpty data-slot="search-select-empty">{emptyMessage}</ComboboxEmpty>
                  <ComboboxList
                    data-slot="search-select-list"
                    style={maxHeight === undefined ? undefined : { maxHeight }}
                  >
                    {(itemId: string) => {
                      const item = itemsById.get(itemId);

                      return (
                        item && (
                          <ComboboxItem key={item.id} value={item.id} disabled={item.disabled}>
                            {renderItem ? renderItem(item) : item.name}
                          </ComboboxItem>
                        )
                      );
                    }}
                  </ComboboxList>
                </>
              )}
            </ComboboxContent>
          </Combobox>
        );
      }}
    </FieldAdapter>
  );
}
