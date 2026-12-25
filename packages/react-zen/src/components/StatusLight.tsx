import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type StatusLightVariant = 'success' | 'warning' | 'destructive' | 'info' | 'muted';

export interface StatusLightProps extends HTMLAttributes<HTMLSpanElement> {
  /** Status color of the dot. Defaults to `muted`. */
  variant?: StatusLightVariant;
  /** Any CSS color for the dot. Overrides `variant`. */
  color?: string;
}

const variantClasses: Record<StatusLightVariant, string> = {
  success: 'zen-status-light-variant--success',
  warning: 'zen-status-light-variant--warning',
  destructive: 'zen-status-light-variant--destructive',
  info: 'zen-status-light-variant--info',
  muted: 'zen-status-light-variant--muted',
};

export function StatusLight({
  variant = 'muted',
  color,
  className,
  children,
  ...props
}: StatusLightProps) {
  return (
    <span
      {...props}
      data-slot="status-light"
      data-variant={variant}
      className={cn('zen-status-light', className)}
    >
      <span
        data-slot="status-light-dot"
        aria-hidden="true"
        className={cn('zen-status-light-dot', variantClasses[variant])}
        style={color ? { backgroundColor: color } : undefined}
      />
      {children}
    </span>
  );
}
