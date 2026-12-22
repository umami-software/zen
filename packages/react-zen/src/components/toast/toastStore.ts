import { createContext } from 'react';
import { create } from 'zustand';

export type ToastVariant = 'default' | 'success' | 'destructive';

export type ToastPosition =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right'
  | 'left'
  | 'right';

export interface ToastConfig {
  duration?: number;
  position?: ToastPosition;
}

export interface ToastOptions {
  duration?: number;
  title?: string;
  actions?: string[];
  allowClose?: boolean;
  variant?: ToastVariant;
  onClose?: (action?: string) => void;
}

export interface ToastState extends ToastOptions {
  id: string;
  message: string;
  timestamp: number;
  duration: number;
}

export interface ToastTimerEnv {
  now?: () => number;
  setTimeout?: (callback: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimeout?: (handle: ReturnType<typeof setTimeout>) => void;
}

interface ToastTimingEntry {
  usesDefaultDuration: boolean;
  remaining: number;
  startedAt: number | null;
  timer: ReturnType<typeof setTimeout> | null;
}

export const ToastContext = createContext<ToastConfig>({});

export function createToastManager(env: ToastTimerEnv = {}) {
  const now = env.now ?? (() => Date.now());
  const schedule = env.setTimeout ?? ((cb, ms) => globalThis.setTimeout(cb, ms));
  const cancel = env.clearTimeout ?? (handle => globalThis.clearTimeout(handle));

  let nextId = 1;
  let defaultDuration = 0;
  let paused = false;
  const timings = new Map<string, ToastTimingEntry>();

  const store = create<{ toasts: ToastState[] }>(() => ({ toasts: [] }));

  const clearEntryTimer = (entry: ToastTimingEntry) => {
    if (entry.timer !== null) {
      cancel(entry.timer);
      entry.timer = null;
    }
  };

  const startEntryTimer = (id: string, entry: ToastTimingEntry) => {
    clearEntryTimer(entry);
    if (paused || entry.remaining <= 0) {
      return;
    }
    entry.startedAt = now();
    entry.timer = schedule(() => {
      dismiss(id);
    }, entry.remaining);
  };

  const dismiss = (id: string, action?: string) => {
    const existing = store.getState().toasts.find(t => t.id === id);
    if (!existing) {
      return;
    }

    const entry = timings.get(id);
    if (entry) {
      clearEntryTimer(entry);
      timings.delete(id);
    }

    store.setState(state => ({
      toasts: state.toasts.filter(t => t.id !== id),
    }));

    existing.onClose?.(action);
  };

  const add = (message: string, options: ToastOptions = {}): string => {
    const id = `toast-${nextId++}`;
    const usesDefaultDuration = options.duration === undefined;
    const duration = Math.max(0, usesDefaultDuration ? defaultDuration : (options.duration ?? 0));
    const toast: ToastState = {
      ...options,
      id,
      message,
      duration,
      timestamp: now(),
    };

    store.setState(state => ({
      toasts: [...state.toasts, toast],
    }));

    const entry: ToastTimingEntry = {
      usesDefaultDuration,
      remaining: duration,
      startedAt: null,
      timer: null,
    };
    timings.set(id, entry);

    if (duration > 0 && !paused) {
      startEntryTimer(id, entry);
    }

    return id;
  };

  const pause = () => {
    if (paused) return;
    paused = true;
    const currentNow = now();
    for (const entry of timings.values()) {
      clearEntryTimer(entry);
      if (entry.startedAt !== null) {
        entry.remaining = Math.max(0, entry.remaining - Math.max(0, currentNow - entry.startedAt));
        entry.startedAt = null;
      }
    }
  };

  const resume = () => {
    if (!paused) return;
    paused = false;
    for (const [id, entry] of [...timings.entries()]) {
      const toast = store.getState().toasts.find(t => t.id === id);
      if (!toast || toast.duration <= 0) continue;
      if (entry.remaining <= 0) {
        dismiss(id);
      } else {
        startEntryTimer(id, entry);
      }
    }
  };

  const setDefaultDuration = (duration: number) => {
    const nextDefault = Math.max(0, duration);
    if (nextDefault === defaultDuration) return;
    defaultDuration = nextDefault;

    const currentNow = now();
    let updatedAny = false;
    const expiredIds: string[] = [];

    const nextToasts = store.getState().toasts.map(toast => {
      const entry = timings.get(toast.id);
      if (!entry || !entry.usesDefaultDuration) {
        return toast;
      }

      clearEntryTimer(entry);
      entry.startedAt = null;
      updatedAny = true;

      if (nextDefault <= 0) {
        entry.remaining = 0;
        return { ...toast, duration: 0 };
      }

      const elapsed = Math.max(0, currentNow - toast.timestamp);
      const remaining = Math.max(0, nextDefault - elapsed);
      entry.remaining = remaining;

      if (remaining <= 0 && !paused) {
        expiredIds.push(toast.id);
      } else if (!paused) {
        startEntryTimer(toast.id, entry);
      }

      return { ...toast, duration: nextDefault };
    });

    if (updatedAny) {
      store.setState({ toasts: nextToasts });
    }
    for (const id of expiredIds) {
      dismiss(id);
    }
  };

  const clear = () => {
    for (const entry of timings.values()) {
      clearEntryTimer(entry);
    }
    timings.clear();
    paused = false;
    defaultDuration = 0;
    store.setState({ toasts: [] });
  };

  return {
    useStore: store,
    getToasts: () => store.getState().toasts,
    add,
    dismiss,
    pause,
    resume,
    setDefaultDuration,
    clear,
  };
}

export const toastManager = createToastManager();
