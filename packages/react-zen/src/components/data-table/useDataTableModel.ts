import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  type RowData,
  type RowSelectionState,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import {
  Children,
  createElement,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
  useState,
} from 'react';
import { useControllableState } from '@/components/hooks/useControllableState';

// Only the TanStack Table features DataTable uses; the rest are tree-shaken out.
const features = tableFeatures({
  columnFilteringFeature, // required by globalFilteringFeature
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

// Placeholder bar widths (% of the cell), varied so loading rows don't look like a solid block.
const SKELETON_WIDTHS = [70, 50, 85, 60, 40, 75];
const DEFAULT_LOADING_ROWS = 5;

const EMPTY_SELECTED_ROWS: string[] = [];
const EMPTY_SORTING: DataTableSorting = [];

export type DataTableSelectionMode = 'none' | 'single' | 'multiple';

/** Sorted columns, in priority order. */
export type DataTableSorting = { id: string; desc: boolean }[];

export interface DataColumnProps<TData = any>
  extends Omit<HTMLAttributes<HTMLTableCellElement>, 'children'> {
  id: string;
  label?: ReactNode;
  align?: 'start' | 'center' | 'end';
  width?: string;
  as?: string;
  hidden?: boolean;
  /** The column's value for a row, used for sorting, filtering and the default cell. Defaults to `row[id]`. */
  value?: (row: TData) => unknown;
  /** Lets users sort by this column by clicking its header. */
  sortable?: boolean;
  /** Includes this column when matching `filter` (default: true for text and number values). */
  filterable?: boolean;
  children?: ReactNode | ((row: TData, index: number) => ReactNode);
}

/** What `renderCard` gets about the row besides its data. */
export interface DataTableCardContext {
  /** The row's id (see `getRowId`). */
  id: string;
  /** The row's index in `data`. */
  index: number;
  isSelected: boolean;
  /** Selects or deselects the row; without an argument, flips it. */
  toggleSelected: (selected?: boolean) => void;
  /** Each visible column's rendered cell, by column id. */
  cells: Record<string, ReactNode>;
}

export interface DataTableCellView<TData> {
  column: DataColumnProps<TData>;
  content: ReactNode;
}

export interface DataTableRowView<TData> {
  id: string;
  index: number;
  original: TData;
  isSelected: boolean;
  toggleSelected: (selected?: boolean) => void;
  cells: DataTableCellView<TData>[];
  getCardContext: () => DataTableCardContext;
}

export interface DataTableSkeletonRow<TData> {
  index: number;
  cells: Array<{ column: DataColumnProps<TData>; width: string }>;
}

export interface DataTableColumnSort {
  sorted: false | 'asc' | 'desc';
  toggle: ((event: unknown) => void) | undefined;
}

export interface DataTableModel<TData> {
  status: 'loading' | 'empty' | 'ready';
  columns: DataColumnProps<TData>[];
  rows: DataTableRowView<TData>[];
  skeletonRows: DataTableSkeletonRow<TData>[];
  selection: {
    mode: DataTableSelectionMode;
    isSelectable: boolean;
    allSelected: boolean;
    someSelected: boolean;
    toggleAll: (selected?: boolean) => void;
  };
  sorting: {
    getColumnSort: (columnId: string) => DataTableColumnSort;
  };
  pagination: {
    isPaginated: boolean;
    show: boolean;
    pageIndex: number;
    pageCount: number;
    canPrevious: boolean;
    canNext: boolean;
    previousPage: () => void;
    nextPage: () => void;
  };
}

export interface DataTableModelInput<TData extends RowData = any> {
  data: TData[];
  columns: DataColumnProps<TData>[];
  getRowId?: (row: TData, index: number) => string;
  selectionMode?: DataTableSelectionMode;
  selectedRows?: string[];
  hasSelectedRowsProp?: boolean;
  defaultSelectedRows?: string[];
  hasDefaultSelectedRowsProp?: boolean;
  onSelectedRowsChange?: (selectedRows: string[]) => void;
  sorting?: DataTableSorting;
  hasSortingProp?: boolean;
  defaultSorting?: DataTableSorting;
  hasDefaultSortingProp?: boolean;
  onSortingChange?: (sorting: DataTableSorting) => void;
  filter?: string;
  pageSize?: number;
  pageIndex?: number;
  hasPageIndexProp?: boolean;
  defaultPageIndex?: number;
  hasDefaultPageIndexProp?: boolean;
  onPageIndexChange?: (pageIndex: number) => void;
  loading?: boolean;
  loadingRows?: number;
}

type Updater<T> = T | ((old: T) => T);

function resolve<T>(updater: Updater<T>, old: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(old) : updater;
}

function sameStringArray(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function sameSorting(a: DataTableSorting, b: DataTableSorting): boolean {
  return a.length === b.length && a.every((s, i) => s.id === b[i].id && s.desc === b[i].desc);
}

export function skeletonWidth(rowIndex: number, columnIndex: number): string {
  return `${SKELETON_WIDTHS[(rowIndex * 2 + columnIndex) % SKELETON_WIDTHS.length]}%`;
}

export function defaultGetRowId(row: any, index: number): string {
  return row?.id !== undefined && row?.id !== null ? String(row.id) : String(index);
}

export function getColumnValue<TData>(column: DataColumnProps<TData>, row: TData) {
  return column.value ? column.value(row) : (row as any)?.[column.id];
}

export function renderColumnCell<TData>(
  column: DataColumnProps<TData>,
  row: TData,
  index: number,
): ReactNode {
  const { children, as } = column;
  const content =
    typeof children === 'function'
      ? children(row, index)
      : children !== undefined && children !== null
        ? children
        : (getColumnValue(column, row) as ReactNode);

  return as ? createElement(as, {}, content) : content;
}

export function extractColumns<TData>(children: ReactNode): DataColumnProps<TData>[] {
  return Children.toArray(children)
    .filter(isValidElement)
    .map(child => child.props as DataColumnProps<TData>);
}

export function computeSkeletonRowCount({
  currentRowCount,
  lastShownRows,
  loadingRows,
  pageSize,
  isPaginated,
}: {
  currentRowCount: number;
  lastShownRows?: number;
  loadingRows?: number;
  pageSize?: number;
  isPaginated: boolean;
}): number {
  return Math.max(
    currentRowCount ||
      lastShownRows ||
      (loadingRows ?? (isPaginated ? (pageSize ?? DEFAULT_LOADING_ROWS) : DEFAULT_LOADING_ROWS)),
    0,
  );
}

interface TableEngineParams<TData extends RowData> {
  data: TData[];
  visibleColumns: DataColumnProps<TData>[];
  getRowId: (row: TData, index: number) => string;
  selectionMode: DataTableSelectionMode;
  selectedRows: string[];
  setSelectedRows: (next: string[]) => void;
  sorting: DataTableSorting;
  setSorting: (next: DataTableSorting) => void;
  filter: string;
  pageSize?: number;
  pageIndex: number;
  setPageIndex: (next: number) => void;
}

function createTableOptions<TData extends RowData>({
  data,
  visibleColumns,
  getRowId,
  selectionMode,
  selectedRows,
  setSelectedRows,
  sorting,
  setSorting,
  filter,
  pageSize,
  pageIndex,
  setPageIndex,
}: TableEngineParams<TData>) {
  const isSelectable = selectionMode !== 'none';
  const rowSelection: RowSelectionState = Object.fromEntries(selectedRows.map(id => [id, true]));

  return {
    features,
    data,
    columns: visibleColumns.map(column => ({
      id: column.id,
      accessorFn: (row: TData) => getColumnValue(column, row),
      enableSorting: !!column.sortable,
      enableGlobalFilter: column.filterable !== false,
      sortUndefined: 'last' as const,
      // TanStack sorts numbers and dates descending first; always start ascending instead.
      sortDescFirst: false,
    })),
    getRowId: (row: TData, index: number) => getRowId(row, index),
    enableRowSelection: isSelectable,
    enableMultiRowSelection: selectionMode === 'multiple',
    globalFilterFn: 'includesString' as const,
    state: {
      sorting,
      rowSelection,
      globalFilter: filter,
      pagination: { pageIndex, pageSize: pageSize ?? Math.max(data.length, 1) },
    },
    onSortingChange: (updater: Updater<DataTableSorting>) => setSorting(resolve(updater, sorting)),
    onRowSelectionChange: (updater: Updater<RowSelectionState>) => {
      const next = resolve(updater, rowSelection);
      setSelectedRows(Object.keys(next));
    },
    onPaginationChange: (updater: Updater<{ pageIndex: number; pageSize: number }>) => {
      setPageIndex(resolve(updater, { pageIndex, pageSize: pageSize ?? 0 }).pageIndex);
    },
    onGlobalFilterChange: () => {},
  };
}

function projectTableModel<TData extends RowData>(
  table: any,
  {
    visibleColumns,
    selectionMode,
    isPaginated,
    pageIndex,
    pageSize,
    loading,
    loadingRows,
    lastShownRows,
  }: {
    visibleColumns: DataColumnProps<TData>[];
    selectionMode: DataTableSelectionMode;
    isPaginated: boolean;
    pageIndex: number;
    pageSize?: number;
    loading: boolean;
    loadingRows?: number;
    lastShownRows?: number;
  },
): DataTableModel<TData> {
  const isSelectable = selectionMode !== 'none';
  const rawRows: any[] = (isPaginated ? table.getRowModel() : table.getPrePaginatedRowModel()).rows;
  const pageCount: number = isPaginated ? table.getPageCount() : 1;

  const skeletonRows: DataTableSkeletonRow<TData>[] = loading
    ? Array.from(
        {
          length: computeSkeletonRowCount({
            currentRowCount: rawRows.length,
            lastShownRows,
            loadingRows,
            pageSize,
            isPaginated,
          }),
        },
        (_, rowIndex) => ({
          index: rowIndex,
          cells: visibleColumns.map((column, columnIndex) => ({
            column,
            width: skeletonWidth(rowIndex, columnIndex),
          })),
        }),
      )
    : [];

  const rows: DataTableRowView<TData>[] = loading
    ? []
    : rawRows.map(row => {
        const original = row.original as TData;
        const isSelected = row.getIsSelected();
        const cells: DataTableCellView<TData>[] = visibleColumns.map(column => ({
          column,
          content: renderColumnCell(column, original, row.index),
        }));

        return {
          id: row.id,
          index: row.index,
          original,
          isSelected,
          toggleSelected: (selected?: boolean) => row.toggleSelected(selected),
          cells,
          getCardContext: () => ({
            id: row.id,
            index: row.index,
            isSelected,
            toggleSelected: (selected?: boolean) => row.toggleSelected(selected),
            cells: Object.fromEntries(cells.map(cell => [cell.column.id, cell.content])),
          }),
        };
      });

  const status: DataTableModel<TData>['status'] = loading
    ? 'loading'
    : rows.length === 0
      ? 'empty'
      : 'ready';

  return {
    status,
    columns: visibleColumns,
    rows,
    skeletonRows,
    selection: {
      mode: selectionMode,
      isSelectable,
      allSelected: table.getIsAllRowsSelected(),
      someSelected: table.getIsSomeRowsSelected(),
      toggleAll: (selected?: boolean) => table.toggleAllRowsSelected(selected),
    },
    sorting: {
      getColumnSort: (columnId: string) => {
        const tableColumn = table.getColumn(columnId);
        return {
          sorted: tableColumn?.getIsSorted() ?? false,
          toggle: tableColumn?.getToggleSortingHandler(),
        };
      },
    },
    pagination: {
      isPaginated,
      show: !loading && isPaginated && pageCount > 1,
      pageIndex,
      pageCount,
      canPrevious: table.getCanPreviousPage(),
      canNext: table.getCanNextPage(),
      previousPage: () => table.previousPage(),
      nextPage: () => table.nextPage(),
    },
  };
}

export function useDataTableModel<TData extends RowData = any>({
  data,
  columns,
  getRowId = defaultGetRowId,
  selectionMode = 'none',
  selectedRows: selectedRowsProp,
  hasSelectedRowsProp = false,
  defaultSelectedRows,
  hasDefaultSelectedRowsProp = false,
  onSelectedRowsChange,
  sorting: sortingProp,
  hasSortingProp = false,
  defaultSorting,
  hasDefaultSortingProp = false,
  onSortingChange,
  filter = '',
  pageSize,
  pageIndex: pageIndexProp,
  hasPageIndexProp = false,
  defaultPageIndex,
  hasDefaultPageIndexProp = false,
  onPageIndexChange,
  loading = false,
  loadingRows,
}: DataTableModelInput<TData>): DataTableModel<TData> {
  const [selectedRows, setSelectedRows] = useControllableState<string[]>({
    value: selectedRowsProp,
    controlled: hasSelectedRowsProp,
    defaultValue: defaultSelectedRows,
    hasDefault: hasDefaultSelectedRowsProp,
    fallback: EMPTY_SELECTED_ROWS,
    onChange: onSelectedRowsChange,
    isEqual: sameStringArray,
  });
  const [sorting, setSorting] = useControllableState<DataTableSorting>({
    value: sortingProp,
    controlled: hasSortingProp,
    defaultValue: defaultSorting,
    hasDefault: hasDefaultSortingProp,
    fallback: EMPTY_SORTING,
    onChange: onSortingChange,
    isEqual: sameSorting,
  });
  const [pageIndex, setPageIndex] = useControllableState<number>({
    value: pageIndexProp,
    controlled: hasPageIndexProp,
    defaultValue: defaultPageIndex,
    hasDefault: hasDefaultPageIndexProp,
    fallback: 0,
    onChange: onPageIndexChange,
  });

  const visibleColumns = columns.filter(({ hidden }) => !hidden);
  const isPaginated = pageSize !== undefined && pageSize > 0;

  const table = useTable(
    createTableOptions({
      data,
      visibleColumns,
      getRowId,
      selectionMode,
      selectedRows,
      setSelectedRows,
      sorting,
      setSorting,
      filter,
      pageSize,
      pageIndex,
      setPageIndex,
    }),
  );

  const rawRows = (isPaginated ? table.getRowModel() : table.getPrePaginatedRowModel()).rows;
  // How many rows the table last showed; an empty result counts as one, about its message's height.
  const shownRows = Math.max(rawRows.length, 1);
  const [lastShownRows, setLastShownRows] = useState<number>();

  if (!loading && lastShownRows !== shownRows) {
    setLastShownRows(shownRows);
  }

  return projectTableModel(table, {
    visibleColumns,
    selectionMode,
    isPaginated,
    pageIndex,
    pageSize,
    loading,
    loadingRows,
    lastShownRows,
  });
}
