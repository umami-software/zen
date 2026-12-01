import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Loading } from '@/components/Loading';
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
import { cn } from '@/lib/utils';

export interface SearchSelectItem {
  id: string;
  name: string;
  disabled?: boolean;
}

export interface SearchSelectProps {
  items: readonly SearchSelectItem[];
  /** Id of the selected item. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the id of the chosen item. */
  onValueChange?: (id: string) => void;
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
  /** Replaces the trigger content. Receives the selected item, if it is known. */
  renderValue?: ReactNode | ((item: SearchSelectItem | undefined) => ReactNode);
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

const defaultFilter = (item: SearchSelectItem, search: string) =>
  item.name.toLowerCase().includes(search.trim().toLowerCase());

/**
 * A select with a search field inside its popup. Filters `items` by name, or leaves filtering to
 * the caller (`filter={null}` with `onSearch`) when the options come from a server-side search.
 */
export function SearchSelect({
  items,
  value,
  defaultValue,
  onValueChange,
  onSearch,
  filter = defaultFilter,
  label,
  placeholder,
  searchPlaceholder = 'Search',
  emptyMessage = 'No results found.',
  renderValue,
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
}: SearchSelectProps) {
  const ids = useMemo(() => items.map(item => item.id), [items]);
  const itemsById = useMemo(() => new Map(items.map(item => [item.id, item])), [items]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(defaultValue ?? null);
  const currentId = value === undefined ? selectedId : value;

  // Remember the selected item, so the trigger keeps its label while a server-side search
  // returns a list that does not contain it.
  const selectedRef = useRef<SearchSelectItem | undefined>(undefined);
  const listed = currentId == null ? undefined : itemsById.get(currentId);
  if (listed) {
    selectedRef.current = listed;
  }
  const selected =
    listed ?? (selectedRef.current?.id === currentId ? selectedRef.current : undefined);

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

  const triggerContent =
    typeof renderValue === 'function'
      ? renderValue(selected)
      : (renderValue ??
        (selected ? (
          <span className="truncate">{selected.name}</span>
        ) : (
          <span className="truncate text-muted-foreground">{placeholder}</span>
        )));

  const trigger = (
    <ComboboxTrigger
      render={
        <Button
          variant="outline"
          data-slot={label ? undefined : 'search-select'}
          {...triggerProps}
          className={cn(
            'justify-between',
            !label && className,
            triggerProps?.className,
          )}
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
      value={currentId}
      filter={filter ? filterIds : null}
      disabled={disabled}
      open={open}
      defaultOpen={defaultOpen}
      itemToStringLabel={(itemId: string) => itemsById.get(itemId)?.name ?? ''}
      onValueChange={(nextId: string | null) => {
        if (nextId) {
          setSelectedId(nextId);
          onValueChange?.(nextId);
        }
      }}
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
          <Loading icon="dots" placement="center" size="sm" className="py-8" />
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
