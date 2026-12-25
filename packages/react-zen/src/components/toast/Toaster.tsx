import { bindPersistentLayer } from '@ui-sdk/core';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useToasts } from '@/components/hooks/useToast';
import { Toast } from '@/components/toast/Toast';
import { type ToastConfig, type ToastPosition, toastManager } from '@/components/toast/toastStore';
import { cn } from '@/lib/utils';

export type { ToastPosition };

export interface ToasterProps extends ToastConfig {}

const positionClasses: Record<ToastPosition, string> = {
  'top-left': 'top-4 left-4 items-start',
  top: 'top-4 left-1/2 -translate-x-1/2 items-center',
  'top-right': 'top-4 right-4 items-end',
  'bottom-left': 'bottom-4 left-4 items-start',
  bottom: 'bottom-4 left-1/2 -translate-x-1/2 items-center',
  'bottom-right': 'bottom-4 right-4 items-end',
  left: 'top-1/2 left-4 -translate-y-1/2 items-start',
  right: 'top-1/2 right-4 -translate-y-1/2 items-end',
};

export function Toaster({ duration = 0, position = 'bottom-right' }: ToasterProps) {
  const region = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = region.current;
    if (!element) return;
    element.showPopover?.();
    const release = bindPersistentLayer(element);
    return () => {
      release();
      element.hidePopover?.();
    };
  }, []);
  const toasts = useToasts();

  useEffect(() => {
    toastManager.setDefaultDuration(duration);
  }, [duration]);

  useEffect(() => {
    return () => {
      toastManager.setDefaultDuration(0);
      toastManager.resume();
    };
  }, []);

  // Keep the original stacking order until each dismissed toast finishes leaving.
  const [previous, setPrevious] = useState(toasts);
  const [visible, setVisible] = useState(toasts);
  if (previous !== toasts) {
    setPrevious(toasts);
    const active = new Map(toasts.map(t => [t.id, t]));
    const retained = visible.map(t => {
      const item = active.get(t.id);
      active.delete(t.id);
      return item ?? t;
    });
    setVisible([...retained, ...active.values()]);
  }

  return (
    <div
      ref={region}
      popover="manual"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
      data-slot="toaster"
      data-position={position}
      className={cn(
        'fixed inset-auto m-0 border-0 bg-transparent p-0 text-inherit z-50 flex flex-col gap-2',
        positionClasses[position],
      )}
      onMouseEnter={() => toastManager.pause()}
      onMouseLeave={() => toastManager.resume()}
    >
      {visible.map(item => {
        const { id, message, title, actions, allowClose, variant } = item;

        return (
          <ToastFrame
            key={id}
            leaving={!toasts.some(t => t.id === id)}
            remove={() => setVisible(list => list.filter(t => t.id !== id))}
          >
            <Toast
              id={id}
              message={message}
              title={title}
              actions={actions}
              allowClose={allowClose}
              variant={variant}
              onClose={action => toastManager.dismiss(id, action)}
            />
          </ToastFrame>
        );
      })}
    </div>
  );
}

function ToastFrame({
  leaving,
  remove,
  children,
}: {
  leaving: boolean;
  remove: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!leaving) return;
    const element = ref.current;
    const exit = element
      ?.getAnimations?.()
      .find(
        animation => 'animationName' in animation && animation.animationName === 'zen-toast-exit',
      );
    if (!exit) {
      remove();
      return;
    }
    let mounted = true;
    const finish = () => {
      if (mounted) remove();
    };
    exit.finished.then(finish, finish);
    const fallback = setTimeout(finish, 200);
    return () => {
      mounted = false;
      clearTimeout(fallback);
    };
  }, [leaving]);

  return (
    <div
      ref={ref}
      inert={leaving}
      aria-hidden={leaving || undefined}
      data-leaving={leaving || undefined}
    >
      {children}
    </div>
  );
}
