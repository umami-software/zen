import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { DataCard } from '@/components/DataCard';
import { Grid } from '@/components/Grid';
import { ArrowDown, ArrowUp, ChevronsUpDown } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { DataTableCardContext, DataTableModel, DataTableRowView } from './useDataTableModel';

const SELECTION_COLUMN_WIDTH = '2.5rem';

// Rows are grids. The first and last cells get extra padding so content sits clear of the border.
const ROW_CLASS = 'zen-data-table-row-base';

const alignClasses = {
  start: 'zen-data-table-align--start',
  center: 'zen-data-table-align--center',
  end: 'zen-data-table-align--end',
};

function DataTableEmpty({ emptyState }: { emptyState: ReactNode }) {
  return (
    <div
      data-slot="data-table-empty"
      style={{ gridColumn: '1 / -1' }}
      className="zen-data-table-empty"
    >
      {emptyState}
    </div>
  );
}

function DataTablePagination<TData>({ model }: { model: DataTableModel<TData> }) {
  const { pagination } = model;
  if (!pagination.show) return null;

  return (
    <div
      data-slot="data-table-pagination"
      style={{ gridColumn: '1 / -1' }}
      className="zen-data-table-pagination"
    >
      <span>
        Page {pagination.pageIndex + 1} of {pagination.pageCount}
      </span>
      <div className="zen-data-table-pagination-controls">
        <Button
          variant="outline"
          size="sm"
          onClick={pagination.previousPage}
          disabled={!pagination.canPrevious}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={pagination.nextPage}
          disabled={!pagination.canNext}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function DataTableRowCheckbox<TData>({ row }: { row: DataTableRowView<TData> }) {
  return (
    <Checkbox
      aria-label="Select row"
      checked={row.isSelected}
      onCheckedChange={checked => row.toggleSelected(checked)}
    />
  );
}

export interface DataTableTableLayoutProps<TData> {
  model: DataTableModel<TData>;
  emptyState: ReactNode;
  className?: string;
  tableProps: Omit<HTMLAttributes<HTMLElement>, 'color'>;
}

export function DataTableTableLayout<TData>({
  model,
  emptyState,
  className,
  tableProps,
}: DataTableTableLayoutProps<TData>) {
  const { status, columns, rows, skeletonRows, selection, sorting } = model;
  const isLoading = status === 'loading';

  const gridTemplateColumns = [
    ...(selection.isSelectable ? [SELECTION_COLUMN_WIDTH] : []),
    ...columns.map(({ width }) => width || '1fr'),
  ].join(' ');

  const rowStyle: CSSProperties = { gridTemplateColumns };

  // The table and its parts are laid out with CSS grid (display: contents on the sections), which
  // drops their implicit table semantics in some browsers. The explicit roles restore them.
  const tableElement = (
    <Table
      {...tableProps}
      role="table"
      data-slot="data-table"
      data-selection-mode={selection.isSelectable ? selection.mode : undefined}
      data-loading={isLoading || undefined}
      // Busy while showing placeholders; otherwise keep the caller's aria-busy, e.g. for a table
      // whose rows are shown while some of their values still load.
      aria-busy={isLoading || tableProps['aria-busy']}
      // Preflight sets `table { border-color: inherit }`, so the border color is set explicitly.
      className={cn('zen-data-table', className)}
    >
      <TableHeader role="rowgroup" className="zen-data-table-header">
        <TableRow role="row" className={cn(ROW_CLASS, 'zen-data-table-row')} style={rowStyle}>
          {selection.isSelectable && (
            <TableHead role="columnheader" className="zen-data-table-head">
              {selection.mode === 'multiple' && (
                <Checkbox
                  aria-label="Select all rows"
                  checked={selection.allSelected}
                  indeterminate={selection.someSelected && !selection.allSelected}
                  disabled={isLoading}
                  onCheckedChange={checked => selection.toggleAll(checked)}
                />
              )}
            </TableHead>
          )}
          {columns.map(column => {
            const columnSort = column.sortable ? sorting.getColumnSort(column.id) : null;
            const sorted = columnSort ? columnSort.sorted : false;
            const SortIcon =
              sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ChevronsUpDown;

            return (
              <TableHead
                key={column.id}
                role="columnheader"
                aria-sort={
                  column.sortable
                    ? sorted === 'asc'
                      ? 'ascending'
                      : sorted === 'desc'
                        ? 'descending'
                        : 'none'
                    : undefined
                }
                className={cn('zen-data-table-head', column.align && alignClasses[column.align])}
              >
                {column.sortable ? (
                  <button
                    type="button"
                    data-slot="data-table-sort"
                    onClick={columnSort?.toggle}
                    className="zen-data-table-button"
                  >
                    {column.label}
                    <SortIcon
                      aria-hidden="true"
                      className={cn(
                        'zen-data-table-sort-icon',
                        !sorted && 'zen-data-table-sort-icon--inactive',
                      )}
                    />
                  </button>
                ) : (
                  column.label
                )}
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody role="rowgroup" className="zen-data-table-body">
        {status === 'loading' &&
          skeletonRows.map(skeletonRow => (
            <TableRow
              key={skeletonRow.index}
              role="row"
              aria-hidden="true"
              data-skeleton=""
              className={cn(ROW_CLASS, 'zen-data-table-row--skeleton')}
              style={rowStyle}
            >
              {selection.isSelectable && (
                <TableCell role="cell" className="zen-data-table-cell">
                  <Skeleton className="zen-data-table-skeleton" />
                </TableCell>
              )}
              {skeletonRow.cells.map(({ column, width }) => (
                <TableCell
                  key={column.id}
                  role="cell"
                  className={cn(
                    'zen-data-table-cell--skeleton',
                    column.align && alignClasses[column.align],
                  )}
                >
                  <Skeleton className="zen-data-table-skeleton-value" style={{ width }} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        {status === 'empty' && (
          <TableRow role="row" className="zen-data-table-row--body" style={rowStyle}>
            <TableCell role="cell" style={{ gridColumn: '1 / -1' }}>
              <DataTableEmpty emptyState={emptyState} />
            </TableCell>
          </TableRow>
        )}
        {status === 'ready' &&
          rows.map(row => (
            <TableRow
              key={row.id}
              role="row"
              data-row-id={row.id}
              data-state={selection.isSelectable && row.isSelected ? 'selected' : undefined}
              className={ROW_CLASS}
              style={rowStyle}
            >
              {selection.isSelectable && (
                <TableCell role="cell" className="zen-data-table-cell">
                  <DataTableRowCheckbox row={row} />
                </TableCell>
              )}
              {row.cells.map(({ column, content }) => {
                const {
                  id,
                  label: _label,
                  width: _width,
                  hidden: _hidden,
                  as: _as,
                  value: _value,
                  sortable: _sortable,
                  filterable: _filterable,
                  align,
                  className: cellClassName,
                  children: _children,
                  ...cellProps
                } = column;

                return (
                  <TableCell
                    {...cellProps}
                    key={id}
                    role="cell"
                    className={cn(
                      'zen-data-table-cell--body',
                      align && alignClasses[align],
                      cellClassName,
                    )}
                  >
                    {content}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
      </TableBody>
    </Table>
  );

  if (!model.pagination.show) {
    return tableElement;
  }

  return (
    <div data-slot="data-table-wrapper" className="zen-data-table-table-layout">
      {tableElement}
      <DataTablePagination model={model} />
    </div>
  );
}

export interface DataTableCardLayoutProps<TData> {
  model: DataTableModel<TData>;
  cardMinWidth?: string;
  renderCard?: (row: TData, context: DataTableCardContext) => ReactNode;
  renderCardSkeleton?: (index: number) => ReactNode;
  emptyState: ReactNode;
  className?: string;
  rootProps: Omit<HTMLAttributes<HTMLElement>, 'color'>;
}

export function DataTableCardLayout<TData>({
  model,
  cardMinWidth,
  renderCard,
  renderCardSkeleton,
  emptyState,
  className,
  rootProps,
}: DataTableCardLayoutProps<TData>) {
  const { status, rows, skeletonRows, selection } = model;
  const isLoading = status === 'loading';

  return (
    <Grid
      {...rootProps}
      width="100%"
      gap="6"
      // min() keeps a card from overflowing a container narrower than cardMinWidth.
      columns={
        cardMinWidth ? `repeat(auto-fill, minmax(min(${cardMinWidth}, 100%), 1fr))` : undefined
      }
      alignItems={cardMinWidth ? 'start' : undefined}
      data-slot="data-table"
      data-display-mode="cards"
      data-selection-mode={selection.isSelectable ? selection.mode : undefined}
      data-loading={isLoading || undefined}
      aria-busy={isLoading || rootProps['aria-busy']}
      className={className}
    >
      {status === 'loading' &&
        skeletonRows.map(skeletonRow =>
          renderCardSkeleton ? (
            <div
              key={skeletonRow.index}
              data-slot="data-table-card"
              data-skeleton=""
              aria-hidden="true"
              className="zen-data-table-card-layout"
            >
              {renderCardSkeleton(skeletonRow.index)}
            </div>
          ) : (
            <DataCard
              key={skeletonRow.index}
              data-skeleton=""
              aria-hidden="true"
              data={[
                ...(selection.isSelectable
                  ? [
                      {
                        label: '',
                        value: <Skeleton className="zen-data-table-card-layout-skeleton" />,
                      },
                    ]
                  : []),
                ...skeletonRow.cells.map(({ column, width }) => ({
                  label: column.label,
                  value: (
                    <Skeleton
                      className="zen-data-table-card-layout-skeleton-value"
                      style={{ width }}
                    />
                  ),
                })),
              ]}
            />
          ),
        )}
      {status === 'empty' && <DataTableEmpty emptyState={emptyState} />}
      {status === 'ready' &&
        rows.map(row => {
          if (renderCard) {
            return (
              <div
                key={row.id}
                data-slot="data-table-card"
                data-row-id={row.id}
                data-state={row.isSelected ? 'selected' : undefined}
                className="zen-data-table-card-layout"
              >
                {renderCard(row.original, row.getCardContext())}
              </div>
            );
          }

          const items = row.cells.map(({ column, content }) => ({
            label: column.label,
            value: content,
          }));

          if (selection.isSelectable) {
            items.unshift({
              label: '',
              value: <DataTableRowCheckbox row={row} />,
            });
          }

          return (
            <DataCard
              key={row.id}
              data-row-id={row.id}
              data-state={row.isSelected ? 'selected' : undefined}
              data={items}
            />
          );
        })}
      <DataTablePagination model={model} />
    </Grid>
  );
}
