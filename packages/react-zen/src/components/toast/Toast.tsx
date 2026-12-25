import { cva } from 'class-variance-authority';
import type { HTMLAttributes, ReactNode } from 'react';
import { X } from '@/components/icons';
import type { ToastVariant } from '@/components/toast/toastStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const TOAST_CLOSE_ACTION = 'close';

const toastVariants = cva('zen-toast', {
  variants: {
    variant: {
      default: '',
      success: 'zen-toast--variant-success',
      destructive: 'zen-toast--variant-destructive',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  id: string;
  message: string;
  title?: string;
  actions?: string[];
  allowClose?: boolean;
  variant?: ToastVariant;
  onClose?: (action?: string) => void;
}

export function Toast({
  id,
  message,
  title,
  actions = [],
  allowClose = true,
  variant = 'default',
  className,
  children,
  onClose,
  ...props
}: ToastProps) {
  const hasActions = actions?.length > 0;

  return (
    <div
      {...props}
      data-slot="toast"
      data-variant={variant}
      className={cn(toastVariants({ variant }), className)}
    >
      <div data-slot="toast-content" className="zen-toast-content">
        {title && (
          <div data-slot="toast-title" className="zen-toast-title">
            {title}
          </div>
        )}
        {message && (
          <div
            data-slot="toast-description"
            className={cn(title && variant === 'default' && 'zen-toast-description')}
          >
            {message}
          </div>
        )}
        {children}
      </div>
      {hasActions &&
        actions.map(action => {
          return (
            <Button key={action} variant="outline" size="sm" onClick={() => onClose?.(action)}>
              {action}
            </Button>
          );
        })}
      {!hasActions && allowClose && (
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Close"
          data-slot="toast-close"
          className="zen-toast-close"
          onClick={() => onClose?.(TOAST_CLOSE_ACTION)}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
