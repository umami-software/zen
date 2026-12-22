import type { RowData } from '@tanstack/react-table';
import type { HTMLAttributes, ReactNode } from 'react';
import {
  DataTableCardLayout,
  DataTableTableLayout,
} from '@/components/data-table/DataTableLayouts';
import {
  type DataColumnProps,
  type DataTableCardContext,
  type DataTableSelectionMode,
  type DataTableSorting,
  extractColumns,
  useDataTableModel,
} from '@/components/data-table/useDataTableModel';

export type { DataColumnProps, DataTableCardContext, DataTableSelectionMode, DataTableSorting };

export interface DataTableProps<TData extends RowData = any>
  extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  data?: TData[];
  displayMode?: 'table' | 'cards';
  /**
   * In card mode, lays the cards out in as many columns as fit, each at least this wide
   * (e.g. `'360px'`). Without it, cards stack in a single column.
   */
  cardMinWidth?: string;
  /**
   * In card mode, renders each row's card in place of the default label/value card. Sorting,
   * filtering, pagination and selection still apply; no checkbox is added, so use `isSelected` and
   * `toggleSelected` from the context.
   */
  renderCard?: (row: TData, context: DataTableCardContext) => ReactNode;
  /** In card mode, renders a placeholder card while `loading` (default: a placeholder label/value card). */
  renderCardSkeleton?: (index: number) => ReactNode;
  /** Returns a row's unique id. Defaults to the row's `id` property, or its index without one. */
  getRowId?: (row: TData, index: number) => string;
  /** Adds a checkbox column for selecting rows. */
  selectionMode?: DataTableSelectionMode;
  /** Selected row ids (controlled). */
  selectedRows?: string[];
  /** Initially selected row ids (uncontrolled). */
  defaultSelectedRows?: string[];
  /** Called with the new list of selected row ids. */
  onSelectedRowsChange?: (selectedRows: string[]) => void;
  /** Sorted columns (controlled). Columns are sortable by clicking headers when `sortable`. */
  sorting?: DataTableSorting;
  /** Initially sorted columns (uncontrolled). */
  defaultSorting?: DataTableSorting;
  /** Called when the user changes the sorting. */
  onSortingChange?: (sorting: DataTableSorting) => void;
  /** Shows only rows where a filterable column contains this text (case-insensitive). */
  filter?: string;
  /** Splits rows into pages of this size and shows Previous and Next controls. */
  pageSize?: number;
  /** Current page, starting at 0 (controlled). */
  pageIndex?: number;
  /** Initial page, starting at 0 (uncontrolled). */
  defaultPageIndex?: number;
  /** Called when the page changes. */
  onPageIndexChange?: (pageIndex: number) => void;
  /** Shown when there are no rows to display (default: "No results."). */
  emptyState?: ReactNode;
  /** Shows placeholder rows in place of the data, keeping the headers and column layout. */
  loading?: boolean;
  /**
   * Number of placeholder rows while `loading`, before the table has shown any rows (default:
   * `pageSize`, or 5). After that, it shows as many as it last showed, so its height holds.
   */
  loadingRows?: number;
}

/** Declares a column of a DataTable. Renders nothing on its own. */
export function DataColumn<TData = any>(_props: DataColumnProps<TData>) {
  return null;
}

export function DataTable<TData extends RowData = any>(allProps: DataTableProps<TData>) {
  const {
    data = [],
    displayMode = 'table',
    cardMinWidth,
    renderCard,
    renderCardSkeleton,
    getRowId,
    selectionMode = 'none',
    selectedRows,
    defaultSelectedRows,
    onSelectedRowsChange,
    sorting,
    defaultSorting,
    onSortingChange,
    filter = '',
    pageSize,
    pageIndex,
    defaultPageIndex,
    onPageIndexChange,
    emptyState = 'No results.',
    loading = false,
    loadingRows,
    className,
    children,
    ...props
  } = allProps;

  const model = useDataTableModel({
    data,
    columns: extractColumns<TData>(children),
    getRowId,
    selectionMode,
    selectedRows,
    hasSelectedRowsProp: 'selectedRows' in allProps,
    defaultSelectedRows,
    hasDefaultSelectedRowsProp: 'defaultSelectedRows' in allProps,
    onSelectedRowsChange,
    sorting,
    hasSortingProp: 'sorting' in allProps,
    defaultSorting,
    hasDefaultSortingProp: 'defaultSorting' in allProps,
    onSortingChange,
    filter,
    pageSize,
    pageIndex,
    hasPageIndexProp: 'pageIndex' in allProps,
    defaultPageIndex,
    hasDefaultPageIndexProp: 'defaultPageIndex' in allProps,
    onPageIndexChange,
    loading,
    loadingRows,
  });

  if (displayMode === 'cards') {
    return (
      <DataTableCardLayout
        model={model}
        cardMinWidth={cardMinWidth}
        renderCard={renderCard}
        renderCardSkeleton={renderCardSkeleton}
        emptyState={emptyState}
        className={className}
        rootProps={props}
      />
    );
  }

  return (
    <DataTableTableLayout
      model={model}
      emptyState={emptyState}
      className={className}
      tableProps={props}
    />
  );
}
