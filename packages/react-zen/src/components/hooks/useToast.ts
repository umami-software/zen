import { useCallback, useContext, useRef, useSyncExternalStore } from 'react';
import {
  ToastContext,
  type ToastOptions,
  type ToastState,
  type ToastVariant,
  toastManager,
} from '@/components/toast/toastStore';

export type { ToastOptions, ToastState, ToastVariant };

const UNSUBSCRIBED_SNAPSHOT: ToastState[] = [];

export function removeToast(id: string, action?: string) {
  toastManager.dismiss(id, action);
}

/** Subscribes to the active toast queue (used by `Toaster`). */
export function useToasts(): ToastState[] {
  return toastManager.useStore(state => state.toasts);
}

/**
 * Returns `toast` and `dismiss` helpers (plus a lazy `toasts` getter for compatibility).
 * Callers that only destructure `{ toast }` or `{ toast, dismiss }` do not re-render when
 * toasts are added or dismissed; callers that read `.toasts` subscribe automatically.
 */
export function useToast() {
  const config = useContext(ToastContext);
  const defaultDuration = config.duration;
  const readsToastsRef = useRef(false);

  const subscribe = useCallback(
    (onStoreChange: () => void) =>
      toastManager.useStore.subscribe(() => {
        if (readsToastsRef.current) {
          onStoreChange();
        }
      }),
    [],
  );

  const getSnapshot = useCallback(
    () => (readsToastsRef.current ? toastManager.getToasts() : UNSUBSCRIBED_SNAPSHOT),
    [],
  );

  const subscribedToasts = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const toast = useCallback(
    (message: string, options?: ToastOptions) => {
      const duration = options?.duration !== undefined ? options.duration : defaultDuration;
      return toastManager.add(message, { ...options, duration });
    },
    [defaultDuration],
  );

  const dismiss = useCallback((id: string, action?: string) => {
    toastManager.dismiss(id, action);
  }, []);

  return {
    toast,
    dismiss,
    get toasts(): ToastState[] {
      readsToastsRef.current = true;
      return subscribedToasts === UNSUBSCRIBED_SNAPSHOT
        ? toastManager.getToasts()
        : subscribedToasts;
    },
  };
}
