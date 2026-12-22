import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  type ControllableStateOptions,
  createControllableModel,
  useControllableState,
} from '@/components/hooks/useControllableState';

describe('createControllableModel (value ownership)', () => {
  it('clears cleanly when caller starts controlled with undefined (DatePicker pick -> pick -> clear)', () => {
    const may3 = new Date('2026-05-03T00:00:00Z');
    const may9 = new Date('2026-05-09T00:00:00Z');
    let callerValue: Date | undefined;
    const notifications: Array<Date | undefined> = [];

    const makeOpts = (): ControllableStateOptions<Date | undefined> => ({
      value: callerValue,
      controlled: true,
      hasDefault: false,
      fallback: undefined,
      onChange: next => {
        notifications.push(next);
        callerValue = next;
      },
      isEqual: (a, b) => (a?.getTime() ?? null) === (b?.getTime() ?? null),
    });

    const model = createControllableModel(makeOpts());

    // Mount: controlled and empty
    assert.equal(model.getSnapshot().isControlled, true);
    assert.equal(model.getSnapshot().value, undefined);

    // Pick 3 May
    model.commit(may3);
    assert.equal(model.sync(makeOpts()).value, may3);

    // Pick 9 May
    model.commit(may9);
    assert.equal(model.sync(makeOpts()).value, may9);

    // Clear -> must stay undefined, never resurrect 3 May
    model.commit(undefined);
    assert.equal(model.sync(makeOpts()).value, undefined);
    assert.deepEqual(notifications, [may3, may9, undefined]);
  });

  it('stays controlled when starting with a value and later reset to undefined without onChange', () => {
    const model = createControllableModel<string | undefined>({
      value: 'initial',
      controlled: true,
      hasDefault: false,
      fallback: undefined,
    });

    assert.equal(model.getSnapshot().value, 'initial');
    assert.equal(model.getSnapshot().isControlled, true);

    // Caller resets back to undefined
    const next = model.sync({
      value: undefined,
      controlled: true,
      hasDefault: false,
      fallback: undefined,
    });
    assert.equal(next.isControlled, true);
    assert.equal(next.value, undefined);
  });

  it('does not write private state and keeps firing onChange when controlled caller rejects a change', () => {
    const calls: string[] = [];
    const opts: ControllableStateOptions<string | null> = {
      value: undefined,
      controlled: true,
      hasDefault: false,
      fallback: null,
      onChange: next => {
        if (next) calls.push(next);
      },
    };

    const model = createControllableModel(opts);
    const first = model.commit('alpha');
    assert.equal(first.shouldUpdateInternal, false);
    // Caller did NOT rerender with 'alpha' -> clicking 'alpha' again must still fire onChange
    const second = model.commit('alpha');
    assert.equal(second.changed, true);
    assert.deepEqual(calls, ['alpha', 'alpha']);
    assert.equal(model.sync(opts).value, null);
  });

  it('stays uncontrolled when value={undefined} is forwarded without an onChange handler', () => {
    const model = createControllableModel<Date | undefined>({
      value: undefined,
      controlled: true,
      hasDefault: false,
      fallback: undefined,
    });
    assert.equal(model.getSnapshot().isControlled, false);
    const may3 = new Date('2026-05-03T00:00:00Z');
    model.commit(may3);
    assert.equal(model.getSnapshot().value, may3);
  });

  it('owns internal state when uncontrolled and supports pick, update, and clear', () => {
    const calls: Array<string | undefined> = [];
    const opts: ControllableStateOptions<string | undefined> = {
      controlled: false,
      defaultValue: 'start',
      hasDefault: true,
      fallback: undefined,
      onChange: next => calls.push(next),
    };

    const model = createControllableModel(opts);
    assert.equal(model.getSnapshot().isControlled, false);
    assert.equal(model.getSnapshot().value, 'start');

    model.commit('next');
    assert.equal(model.sync(opts).value, 'next');

    model.commit(undefined);
    assert.equal(model.sync(opts).value, undefined);
    assert.deepEqual(calls, ['next', undefined]);
  });

  it('supports functional updaters and suppresses duplicate onChange calls', () => {
    const calls: number[] = [];
    const opts: ControllableStateOptions<number> = {
      controlled: false,
      fallback: 0,
      onChange: next => calls.push(next),
    };

    const model = createControllableModel(opts);
    model.commit(0); // same as fallback -> suppressed
    model.commit(prev => prev + 1);
    model.commit(prev => prev + 1);
    model.commit(2); // already 2 -> suppressed

    assert.equal(model.sync(opts).value, 2);
    assert.deepEqual(calls, [1, 2]);
  });

  it('treats forwarded value={undefined} alongside explicit defaultValue as uncontrolled', () => {
    const model = createControllableModel<string>({
      value: undefined,
      controlled: true,
      defaultValue: 'draft',
      hasDefault: true,
      fallback: '',
      onChange: () => {},
    });

    assert.equal(model.getSnapshot().isControlled, false);
    assert.equal(model.getSnapshot().value, 'draft');
  });
});

describe('useControllableState (React integration)', () => {
  function Probe<T>(opts: ControllableStateOptions<T>) {
    const [current, , isControlled] = useControllableState(opts);
    return (
      <div
        data-controlled={String(isControlled)}
        data-value={current === undefined ? 'undefined' : JSON.stringify(current)}
      />
    );
  }

  it('treats passed value={undefined} with onChange as controlled and empty', () => {
    const html = renderToStaticMarkup(
      <Probe<Date | undefined>
        value={undefined}
        controlled
        hasDefault={false}
        fallback={undefined}
        onChange={() => {}}
      />,
    );
    assert.match(html, /data-controlled="true"/);
    assert.match(html, /data-value="undefined"/);
  });

  it('treats value={null} as controlled even without onChange', () => {
    const html = renderToStaticMarkup(
      <Probe<string | null> value={null} controlled hasDefault={false} fallback={null} />,
    );
    assert.match(html, /data-controlled="true"/);
    assert.match(html, /data-value="null"/);
  });
});
