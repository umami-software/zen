import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { XIcon } from 'lucide-react';
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SearchField } from '@/components/SearchField';
import { Button } from '@/components/ui/button';
import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '@/components/ui/combobox';
import { Field, FieldLabel } from '@/components/ui/field';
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
  /** Form field name for the hidden input that holds the selected id. */
  name?: string;
  id?: string;
  /** Applied to the field wrapper when `label` is set, otherwise to the trigger. */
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
    placeholder,
    searchPlaceholder = 'Search',
    emptyMessage = 'No results found.',
    renderItem,
    isLoading,
    disabled,
    open,
    defaultOpen,
    onOpenChange,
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
  const [selectedId, setSelectedId] = useState(
    props.multiple ? null : (props.defaultValue ?? null),
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(
    props.multiple ? (props.defaultValue ?? []) : [],
  );

  // Remember every item seen, so the trigger keeps the labels of selected items while a
  // server-side search returns a list that does not contain them.
  const knownRef = useRef(new Map<string, SearchSelectItem>());
  for (const item of items) {
    knownRef.current.set(item.id, item);
  }
  const getItem = (itemId: string) => itemsById.get(itemId) ?? knownRef.current.get(itemId);

  const handleSearch = (nextSearch: string) => {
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

  const placeholderContent = <span className="truncate text-muted-foreground">{placeholder}</span>;

  let rootValue: string | string[] | null;
  let handleValueChange: (next: string | string[] | null) => void;
  let triggerContent: ReactNode;

  if (props.multiple) {
    const currentIds = props.value === undefined ? selectedIds : props.value;
    // An id that was never listed has no known name, so show the id itself.
    const selected = currentIds.map(itemId => getItem(itemId) ?? { id: itemId, name: itemId });
    const removeLabel = props.removeLabel ?? defaultRemoveLabel;

    const setIds = (nextIds: string[]) => {
      setSelectedIds(nextIds);
      props.onValueChange?.(nextIds);
    };

    rootValue = currentIds;
    handleValueChange = next => setIds(Array.isArray(next) ? next : []);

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
                    className="flex size-5 shrink-0 items-center justify-center rounded-sm opacity-50 outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none"
                    onPointerDown={stopPropagation}
                    onMouseDown={stopPropagation}
                    onClick={event => {
                      event.stopPropagation();
                      setIds(currentIds.filter(itemId => itemId !== item.id));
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
    const currentId = props.value === undefined ? selectedId : props.value;
    const selected = currentId == null ? undefined : getItem(currentId);

    rootValue = currentId;
    handleValueChange = next => {
      if (typeof next === 'string' && next) {
        setSelectedId(next);
        props.onValueChange?.(next);
      }
    };

    triggerContent =
      typeof props.renderValue === 'function'
        ? props.renderValue(selected)
        : (props.renderValue ??
          (selected ? <span className="truncate">{selected.name}</span> : placeholderContent));
  }

  const trigger = props.multiple ? (
    // The badges hold their own remove buttons, which cannot sit inside a <button>.
    <ComboboxTrigger
      nativeButton={false}
      render={
        <Button
          variant="outline"
          nativeButton={false}
          render={<div />}
          data-slot={label ? undefined : 'search-select'}
          {...triggerProps}
          className={cn(
            'h-auto min-h-9 justify-between py-1 whitespace-normal has-data-[slot=search-select-badge]:pl-1 data-disabled:pointer-events-none data-disabled:opacity-50',
            !label && className,
            triggerProps?.className,
          )}
        />
      }
    >
      {triggerContent}
    </ComboboxTrigger>
  ) : (
    <ComboboxTrigger
      render={
        <Button
          variant="outline"
          data-slot={label ? undefined : 'search-select'}
          {...triggerProps}
          className={cn('justify-between', !label && className, triggerProps?.className)}
        />
      }
    >
      {triggerContent}
    </ComboboxTrigger>
  );

  return (
    <ComboboxPrimitive.Root
      id={id}
      name={name}
      items={ids}
      multiple={Boolean(props.multiple) as any}
      value={rootValue as any}
      filter={filter ? filterIds : null}
      disabled={disabled}
      open={open}
      defaultOpen={defaultOpen}
      itemToStringLabel={(itemId: string) => getItem(itemId)?.name ?? ''}
      onValueChange={(next: string | string[] | null) => handleValueChange(next)}
      inputValue={search}
      onInputValueChange={handleSearch}
      onOpenChange={nextOpen => onOpenChange?.(nextOpen)}
    >
      {label ? (
        <Field data-slot="search-select" className={cn('w-auto', className)}>
          <ComboboxPrimitive.Label render={<FieldLabel />}>{label}</ComboboxPrimitive.Label>
          {trigger}
        </Field>
      ) : (
        trigger
      )}
      <ComboboxContent
        {...contentProps}
        className={cn('min-w-(--anchor-width)', contentProps?.className)}
      >
        <ComboboxPrimitive.Input
          render={
            <SearchField
              className="rounded-none border-0 border-b border-b-input! bg-transparent shadow-none has-[[data-slot=input-group-control]:focus-visible]:ring-0 dark:bg-transparent"
              placeholder={searchPlaceholder}
              onValueChange={nextSearch => nextSearch === '' && handleSearch('')}
            />
          }
        />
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
    </ComboboxPrimitive.Root>
  );
}
