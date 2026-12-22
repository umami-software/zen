import { type ReactNode, useMemo } from 'react';
import { Toaster, type ToasterProps } from '@/components/toast/Toaster';
import { ToastContext } from '@/components/toast/toastStore';

export { ToastContext };

export interface ToastProviderProps extends ToasterProps {
  children: ReactNode;
}

export function ToastProvider({ children, duration = 0, position }: ToastProviderProps) {
  const config = useMemo(() => ({ duration, position }), [duration, position]);

  return (
    <ToastContext.Provider value={config}>
      {children}
      <Toaster duration={duration} position={position} />
    </ToastContext.Provider>
  );
}
