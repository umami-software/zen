import { useCallback, useContext } from 'react';
import {
  ToastContext,
  type ToastOptions,
  type ToastState,
  type ToastVariant,
  toastManager,
} from '@/components/toast/toastStore';

export type { ToastOptions, ToastState, ToastVariant };

export function removeToast(id: string, action?: string) {
  toastManager.dismiss(id, action);
}

/** Subscribes to the active toast queue (used by `Toaster`). */
export function useToasts(): ToastState[] {
  return toastManager.useStore(state => state.toasts);
}

/** Returns stable actions without subscribing to the queue. */
export function useToast() {
  const { duration: defaultDuration } = useContext(ToastContext);

  const toast = useCallback(
    (message: string, options?: ToastOptions) => {
      const duration = options?.duration !== undefined ? options.duration : defaultDuration;
      return toastManager.add(message, { ...options, duration });
    },
    [defaultDuration],
  );

  return { toast, dismiss: removeToast };
}
