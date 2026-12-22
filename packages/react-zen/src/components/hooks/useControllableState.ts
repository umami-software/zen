import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface ControllableStateOptions<T> {
  /** Controlled value when the caller owns state (may be `undefined` when controlled and empty). */
  value?: T;
  /**
   * Whether the caller explicitly passed the controlled prop (e.g. `'value' in props`).
   * Lets `value={undefined}` mean "controlled and empty" instead of falling back to uncontrolled state.
   */
  controlled?: boolean;
  /** Initial value when uncontrolled. */
  defaultValue?: T;
  /** Whether the caller explicitly passed the default-value prop (e.g. `'defaultValue' in props`). */
  hasDefault?: boolean;
  /** Fallback value used when controlled with `undefined` or uncontrolled without a default. */
  fallback: T;
  /** Called when the value changes. */
  onChange?: (value: T) => void;
  /** Equality comparator used to suppress redundant updates and notifications. Defaults to `Object.is`. */
  isEqual?: (a: T, b: T) => boolean;
}

export type ControllableUpdater<T> = T | ((prev: T) => T);

export function resolveControllable<T>(
  options: ControllableStateOptions<T>,
  wasControlled: boolean,
  internalValue: T,
): { value: T; isControlled: boolean } {
  const hasDefault = options.hasDefault ?? options.defaultValue !== undefined;
  const isControlled =
    options.value !== undefined ||
    wasControlled ||
    (Boolean(options.controlled) && !hasDefault && options.onChange !== undefined);

  const value = isControlled
    ? options.value !== undefined
      ? options.value
      : options.fallback
    : internalValue;

  return { value, isControlled };
}

/**
 * Pure ownership state machine behind `useControllableState`:
 * - A control is controlled if `value !== undefined`, OR if it was ever controlled on a previous
 *   committed render, OR if the caller passed the controlled prop (`controlled: 'value' in props`)
 *   with no explicit `defaultValue` and an `onChange` handler (so `useState()` starting at
 *   `undefined` stays controlled and empty).
 * - Controlled controls never overwrite internal state or advance the stored value locally, so
 *   rejected updates remain repeatable and clearing back to `undefined` never resurrects an old
 *   private copy.
 * - `onChange` only fires when the next value differs from the current value (by `isEqual`).
 */
export function createControllableModel<T>(initialOptions: ControllableStateOptions<T>) {
  let wasControlled = false;
  let internalValue: T =
    initialOptions.defaultValue !== undefined
      ? initialOptions.defaultValue
      : initialOptions.fallback;
  let currentOptions = initialOptions;
  let currentValue: T = internalValue;
  let isControlled = false;

  const sync = (options: ControllableStateOptions<T>) => {
    currentOptions = options;
    const resolved = resolveControllable(options, wasControlled, internalValue);
    isControlled = resolved.isControlled;
    if (isControlled) {
      wasControlled = true;
    }
    currentValue = resolved.value;
    return resolved;
  };

  const commit = (next: ControllableUpdater<T>) => {
    const prev = currentValue;
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;
    const isEqual = currentOptions.isEqual ?? Object.is;

    if (isEqual(prev, resolved)) {
      return { changed: false, value: prev, shouldUpdateInternal: false };
    }

    const shouldUpdateInternal = !isControlled;
    if (shouldUpdateInternal) {
      internalValue = resolved;
      currentValue = resolved;
    }

    currentOptions.onChange?.(resolved);
    return { changed: true, value: resolved, shouldUpdateInternal };
  };

  sync(initialOptions);

  return {
    sync,
    commit,
    getSnapshot: () => ({ value: currentValue, isControlled }),
  };
}

export function useControllableState<T>(
  options: ControllableStateOptions<T>,
): [T, (next: ControllableUpdater<T>) => void, boolean] {
  const [uncontrolled, setUncontrolled] = useState<T>(() =>
    options.defaultValue !== undefined ? options.defaultValue : options.fallback,
  );
  const wasControlledRef = useRef(false);

  // Derive render values purely without mutating refs during uncommitted concurrent renders.
  const { value: current, isControlled } = resolveControllable(
    options,
    wasControlledRef.current,
    uncontrolled,
  );

  const committedRef = useRef({
    value: current,
    isControlled,
    onChange: options.onChange,
    isEqual: options.isEqual ?? Object.is,
  });

  useIsomorphicLayoutEffect(() => {
    if (isControlled) {
      wasControlledRef.current = true;
    }
    committedRef.current = {
      value: current,
      isControlled,
      onChange: options.onChange,
      isEqual: options.isEqual ?? Object.is,
    };
  });

  const setValue = useCallback((next: ControllableUpdater<T>) => {
    const committed = committedRef.current;
    const prev = committed.value;
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;

    if (committed.isEqual(prev, resolved)) {
      return;
    }

    if (!committed.isControlled) {
      committed.value = resolved;
      setUncontrolled(resolved);
    }

    committed.onChange?.(resolved);
  }, []);

  return [current, setValue, isControlled];
}
