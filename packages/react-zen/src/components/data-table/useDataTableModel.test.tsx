import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { DataColumn, DataTable } from '@/components/DataTable';
import {
  computeSkeletonRowCount,
  type DataColumnProps,
  type DataTableModel,
  type DataTableModelInput,
  useDataTableModel,
} from '@/components/data-table/useDataTableModel';

function captureModel<TData extends Record<string, any>>(
  input: DataTableModelInput<TData>,
): DataTableModel<TData> {
  let captured!: DataTableModel<TData>;
  function Probe() {
    captured = useDataTableModel(input);
    return null;
  }
  renderToStaticMarkup(<Probe />);
  return captured;
}

interface User {
  id: string;
  name: string;
  visits: number;
}

const users: User[] = [
  { id: 'u1', name: 'Charlie', visits: 30 },
  { id: 'u2', name: 'Alice', visits: 10 },
  { id: 'u3', name: 'Bob', visits: 20 },
  { id: 'u4', name: 'Dana', visits: 40 },
];

const columns: DataColumnProps<User>[] = [
  { id: 'name', label: 'Name', sortable: true },
  { id: 'visits', label: 'Visits', sortable: true },
  { id: 'secret', label: 'Secret', hidden: true },
];

describe('DataTable headless row model', () => {
  it('sorts, filters, and hides columns without markup', () => {
    const sorted = captureModel({
      data: users,
      columns,
      sorting: [{ id: 'visits', desc: false }],
    });

    assert.deepEqual(
      sorted.columns.map(c => c.id),
      ['name', 'visits'],
    );
    assert.deepEqual(
      sorted.rows.map(r => r.original.name),
      ['Alice', 'Bob', 'Charlie', 'Dana'],
    );

    const filtered = captureModel({
      data: users,
      columns,
      filter: 'li',
    });
    assert.deepEqual(
      filtered.rows.map(r => r.original.name),
      ['Charlie', 'Alice'],
    );
  });

  it('paginates rows and triggers page change callbacks', () => {
    const pageChanges: number[] = [];
    const model = captureModel({
      data: users,
      columns,
      pageSize: 2,
      pageIndex: 0,
      hasPageIndexProp: true,
      onPageIndexChange: next => pageChanges.push(next),
    });

    assert.equal(model.pagination.show, true);
    assert.equal(model.pagination.pageCount, 2);
    assert.equal(model.pagination.canPrevious, false);
    assert.equal(model.pagination.canNext, true);
    assert.deepEqual(
      model.rows.map(r => r.id),
      ['u1', 'u2'],
    );

    model.pagination.nextPage();
    assert.deepEqual(pageChanges, [1]);
  });

  it('tracks selection state and notifies on row and select-all toggles', () => {
    const changes: string[][] = [];
    const model = captureModel({
      data: users,
      columns,
      selectionMode: 'multiple',
      selectedRows: ['u1'],
      hasSelectedRowsProp: true,
      onSelectedRowsChange: next => changes.push(next),
    });

    assert.equal(model.selection.isSelectable, true);
    assert.equal(model.selection.allSelected, false);
    assert.equal(model.selection.someSelected, true);
    assert.equal(model.rows[0].isSelected, true);
    assert.equal(model.rows[1].isSelected, false);

    model.rows[1].toggleSelected(true);
    model.selection.toggleAll(true);

    assert.deepEqual(changes[0], ['u1', 'u2']);
    assert.deepEqual(changes[1], ['u1', 'u2', 'u3', 'u4']);
  });

  it('computes loading skeleton counts using last shown rows for stable height', () => {
    assert.equal(computeSkeletonRowCount({ currentRowCount: 0, isPaginated: false }), 5);
    assert.equal(
      computeSkeletonRowCount({ currentRowCount: 0, pageSize: 10, isPaginated: true }),
      10,
    );
    assert.equal(
      computeSkeletonRowCount({ currentRowCount: 0, loadingRows: 3, isPaginated: false }),
      3,
    );
    assert.equal(
      computeSkeletonRowCount({
        currentRowCount: 0,
        lastShownRows: 2,
        loadingRows: 8,
        isPaginated: false,
      }),
      2,
    );
  });
});

describe('DataTable layout adapters', () => {
  it('forwards className and element props in card mode as well as table mode', () => {
    const cardsHtml = renderToStaticMarkup(
      <DataTable
        data={users.slice(0, 2)}
        displayMode="cards"
        id="users-cards"
        aria-label="Users"
        className="custom-cards-class"
      >
        <DataColumn id="name" label="Name" />
        <DataColumn id="visits" label="Visits" />
      </DataTable>,
    );

    assert.match(cardsHtml, /id="users-cards"/);
    assert.match(cardsHtml, /aria-label="Users"/);
    assert.match(cardsHtml, /custom-cards-class/);
    assert.match(cardsHtml, /data-display-mode="cards"/);
    assert.match(cardsHtml, /Charlie/);
    assert.match(cardsHtml, /Alice/);

    const tableHtml = renderToStaticMarkup(
      <DataTable
        data={users.slice(0, 2)}
        displayMode="table"
        id="users-table"
        className="custom-table-class"
      >
        <DataColumn id="name" label="Name" />
        <DataColumn id="visits" label="Visits" />
      </DataTable>,
    );

    assert.match(tableHtml, /id="users-table"/);
    assert.match(tableHtml, /custom-table-class/);
    assert.match(tableHtml, /role="table"/);
  });

  it('renders shared loading and empty states across both table and card adapters', () => {
    const emptyCards = renderToStaticMarkup(
      <DataTable data={[]} displayMode="cards" emptyState="Nothing here">
        <DataColumn id="name" label="Name" />
      </DataTable>,
    );
    const emptyTable = renderToStaticMarkup(
      <DataTable data={[]} displayMode="table" emptyState="Nothing here">
        <DataColumn id="name" label="Name" />
      </DataTable>,
    );
    assert.match(emptyCards, /data-slot="data-table-empty"[^>]*>Nothing here/);
    assert.match(emptyTable, /data-slot="data-table-empty"[^>]*>Nothing here/);

    const loadingCards = renderToStaticMarkup(
      <DataTable data={[]} displayMode="cards" loading loadingRows={3}>
        <DataColumn id="name" label="Name" />
      </DataTable>,
    );
    assert.equal((loadingCards.match(/data-skeleton=""/g) ?? []).length, 3);
  });

  it('skips cell renderers while loading and avoids allocating skeletons when ready', () => {
    let rendererCalls = 0;
    const loadingModel = captureModel({
      data: users,
      columns: [
        {
          id: 'name',
          label: 'Name',
          children: row => {
            rendererCalls++;
            return row.name;
          },
        },
      ],
      loading: true,
    });

    assert.equal(loadingModel.status, 'loading');
    assert.equal(rendererCalls, 0);
    assert.equal(loadingModel.skeletonRows.length, users.length);

    const readyModel = captureModel({ data: users, columns, loading: false });
    assert.equal(readyModel.status, 'ready');
    assert.equal(readyModel.skeletonRows.length, 0);
  });

  it('preserves controlled card selection even when selectionMode is none', () => {
    const html = renderToStaticMarkup(
      <DataTable data={users.slice(0, 2)} displayMode="cards" selectedRows={['u1']}>
        <DataColumn id="name" label="Name" />
      </DataTable>,
    );
    assert.match(html, /data-row-id="u1"[^>]*data-state="selected"/);
  });
});
