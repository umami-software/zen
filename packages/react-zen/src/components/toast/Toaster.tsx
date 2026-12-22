import { animated, useTransition } from '@react-spring/web';
import { useEffect } from 'react';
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
  const toasts = toastManager.useStore(state => state.toasts);

  useEffect(() => {
    toastManager.setDefaultDuration(duration);
  }, [duration]);

  useEffect(() => {
    return () => {
      toastManager.setDefaultDuration(0);
      toastManager.resume();
    };
  }, []);

  const transitions = useTransition(toasts, {
    from: {
      opacity: 0,
      transform: position?.includes('left') ? 'translateX(-100%)' : 'translateX(100%)',
    },
    enter: { opacity: 1, transform: 'translateY(0px)' },
    leave: {
      opacity: 0,
      transform: position?.includes('top') ? 'translateY(-80%)' : 'translateY(80%)',
    },
    config: { duration: 100 },
  });

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Notifications"
      data-slot="toaster"
      className={cn('fixed z-50 flex flex-col gap-2', positionClasses[position])}
      onMouseEnter={() => toastManager.pause()}
      onMouseLeave={() => toastManager.resume()}
    >
      {transitions((style, item) => {
        const { id, message, title, actions, allowClose, variant } = item;

        return (
          // @ts-expect-error react-spring's animated types lag behind React 19
          <animated.div key={id} style={style}>
            <Toast
              id={id}
              message={message}
              title={title}
              actions={actions}
              allowClose={allowClose}
              variant={variant}
              onClose={action => toastManager.dismiss(id, action)}
            />
          </animated.div>
        );
      })}
    </div>
  );
}
