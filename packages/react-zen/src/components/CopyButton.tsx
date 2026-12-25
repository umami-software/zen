import type { ComponentProps } from 'react';
import { useClipboard } from '@/components/hooks/useClipboard';
import { Check, Copy } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface CopyButtonProps
  extends Omit<ComponentProps<typeof Button>, 'children' | 'value' | 'type'> {
  /** Text to copy, or a function that returns it at click time. */
  value?: string | (() => string);
  /** How long the copied state is shown, in milliseconds. */
  timeout?: number;
}

export function CopyButton({
  value,
  timeout,
  variant = 'ghost',
  size = 'icon-xs',
  className,
  onClick,
  ...props
}: CopyButtonProps) {
  const { copied, copy } = useClipboard(timeout);
  const handleClick: CopyButtonProps['onClick'] = event => {
    onClick?.(event);
    const text = typeof value === 'function' ? value() : value;
    if (text) return copy(text);
  };

  return (
    <Button
      {...props}
      type="button"
      variant={variant}
      size={size}
      data-slot="copy-button"
      data-copied={copied || undefined}
      aria-label={props['aria-label'] ?? 'Copy'}
      className={cn('zen-copy-button', className)}
      onClick={handleClick}
    >
      {copied ? <Check className="zen-copy-button-check" /> : <Copy />}
    </Button>
  );
}
