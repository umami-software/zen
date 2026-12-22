import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createToastManager } from '@/components/toast/toastStore';

function createFakeClock() {
  let currentTime = 1000;
  let nextHandle = 1;
  const timers = new Map<number, { runAt: number; callback: () => void }>();

  const setTimeout = (callback: () => void, ms: number) => {
    const handle = nextHandle++;
    timers.set(handle, { runAt: currentTime + ms, callback });
    return handle as unknown as ReturnType<typeof globalThis.setTimeout>;
  };

  const clearTimeout = (handle: ReturnType<typeof globalThis.setTimeout>) => {
    timers.delete(handle as unknown as number);
  };

  const advance = (ms: number) => {
    const target = currentTime + ms;
    while (true) {
      let nextEntry: [number, { runAt: number; callback: () => void }] | undefined;
      for (const entry of timers.entries()) {
        if (entry[1].runAt <= target && (!nextEntry || entry[1].runAt < nextEntry[1].runAt)) {
          nextEntry = entry;
        }
      }
      if (!nextEntry) break;
      const [handle, timer] = nextEntry;
      timers.delete(handle);
      currentTime = timer.runAt;
      timer.callback();
    }
    currentTime = target;
  };

  return { now: () => currentTime, setTimeout, clearTimeout, advance, timers };
}

describe('toast lifecycle manager', () => {
  it('respects per-toast duration overrides over provider default duration', () => {
    const clock = createFakeClock();
    const manager = createToastManager(clock);
    manager.setDefaultDuration(3000);

    const shortId = manager.add('Default 3s');
    const longId = manager.add('Custom 5s', { duration: 5000 });
    const stickyId = manager.add('Sticky', { duration: 0 });

    assert.equal(manager.getToasts().length, 3);

    clock.advance(2999);
    assert.equal(manager.getToasts().length, 3);

    clock.advance(1);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [longId, stickyId],
    );
    assert.notEqual(shortId, longId);

    clock.advance(1999);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [longId, stickyId],
    );

    clock.advance(1);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [stickyId],
    );

    clock.advance(60_000);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [stickyId],
    );
  });

  it('invokes caller onClose with the clicked action and never fires twice', () => {
    const clock = createFakeClock();
    const manager = createToastManager(clock);
    manager.setDefaultDuration(3000);

    const closedActions: Array<string | undefined> = [];
    const id = manager.add('File deleted', {
      actions: ['Undo'],
      onClose: action => closedActions.push(action),
    });

    manager.dismiss(id, 'Undo');
    assert.deepEqual(closedActions, ['Undo']);
    assert.equal(manager.getToasts().length, 0);

    // Repeating dismiss or letting time pass must not invoke onClose again
    manager.dismiss(id, 'Undo');
    clock.advance(10_000);
    assert.deepEqual(closedActions, ['Undo']);
  });

  it('pauses remaining lifetime on hover and resumes with exact time left', () => {
    const clock = createFakeClock();
    const manager = createToastManager(clock);
    manager.setDefaultDuration(3000);

    const id = manager.add('Hover me');

    // Run 1000ms -> 2000ms remaining
    clock.advance(1000);
    manager.pause();

    // Hover for 10 seconds -> toast must NOT expire while paused
    clock.advance(10_000);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [id],
    );

    // Resume -> must stay alive for the remaining 2000ms
    manager.resume();
    clock.advance(1999);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [id],
    );

    clock.advance(1);
    assert.equal(manager.getToasts().length, 0);
  });

  it('holds newly added toasts paused while hovered and starts their timer on resume', () => {
    const clock = createFakeClock();
    const manager = createToastManager(clock);
    manager.setDefaultDuration(2000);

    manager.pause();
    const id = manager.add('Added while hovered');

    clock.advance(5000);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [id],
    );

    manager.resume();
    clock.advance(1999);
    assert.equal(manager.getToasts().length, 1);

    clock.advance(1);
    assert.equal(manager.getToasts().length, 0);
  });

  it('applies Toaster default duration to implicit toasts queued before mount while preserving explicit duration: 0', () => {
    const clock = createFakeClock();
    const manager = createToastManager(clock);

    // Queued in a sibling mount effect before Toaster configures defaultDuration
    const implicitId = manager.add('Queued early');
    const explicitStickyId = manager.add('Explicit sticky', { duration: 0 });

    clock.advance(500);
    manager.setDefaultDuration(3000);

    // 2500ms remaining for implicit toast (3000 - 500 elapsed); explicit sticky stays sticky
    clock.advance(2499);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [implicitId, explicitStickyId],
    );

    clock.advance(1);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [explicitStickyId],
    );

    clock.advance(60_000);
    assert.deepEqual(
      manager.getToasts().map(t => t.id),
      [explicitStickyId],
    );
  });
});
