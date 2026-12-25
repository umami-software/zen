import { createAlertDialogController } from '@ui-sdk/react/alert-dialog';
import type { VariantProps } from 'class-variance-authority';
import { type ReactElement, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  type AlertDialogProps,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button, type buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface ConfirmationDialogProps extends Omit<AlertDialogProps, 'children' | 'controller'> {
  /** Text the user must type before the confirm button is enabled. */
  value: string;
  /** Element that opens the dialog, e.g. `<Button variant="destructive">Delete</Button>`. */
  trigger?: ReactElement;
  title?: ReactNode;
  description?: ReactNode;
  /** Prompt shown above the confirmation input. */
  confirmMessage?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  /** Button variant of the confirm button. Defaults to `destructive`. */
  variant?: VariantProps<typeof buttonVariants>['variant'];
  /** Called on confirm. When it returns a promise the dialog stays open until it resolves. */
  onConfirm?: () => unknown;
  onCancel?: () => void;
  /** Extra content rendered between the description and the confirmation input. */
  children?: ReactNode;
  className?: string;
}

export function ConfirmationDialog({
  value,
  trigger,
  title,
  description,
  confirmMessage = 'Type the following value to confirm',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'destructive',
  onConfirm,
  onCancel,
  onOpenChange,
  closeOnOutsidePress = true,
  className,
  children,
  ...props
}: ConfirmationDialogProps) {
  const [controller] = useState(() => createAlertDialogController());
  const request = useRef(0);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const inputId = useId();

  useEffect(() => {
    if (props.open === false) {
      request.current++;
      setInput('');
      setPending(false);
    }
  }, [props.open]);

  const canConfirm = input === value && !pending;

  const handleOpenChange: ConfirmationDialogProps['onOpenChange'] = (open, details) => {
    onOpenChange?.(open, details);
    if (!open && !details.canceled) {
      request.current++;
      setPending(false);
      setInput('');
    }
  };

  const handleConfirm = async () => {
    if (!canConfirm) return;
    const id = ++request.current;
    setPending(true);
    try {
      await onConfirm?.();
      if (id === request.current) controller.close();
    } catch {
      // Leave the input intact so the user can retry.
    } finally {
      if (id === request.current) setPending(false);
    }
  };

  return (
    <AlertDialog
      {...props}
      controller={controller}
      closeOnOutsidePress={closeOnOutsidePress && !pending}
      onOpenChange={handleOpenChange}
    >
      {trigger && <AlertDialogTrigger render={trigger} />}
      <AlertDialogContent data-zen="confirmation-dialog" className={cn(className)}>
        {(title || description) && (
          <AlertDialogHeader>
            {title && <AlertDialogTitle>{title}</AlertDialogTitle>}
            {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
          </AlertDialogHeader>
        )}
        {children}
        <div className="zen-confirmation-dialog">
          <label htmlFor={inputId} className="zen-confirmation-dialog-label">
            {confirmMessage}:
          </label>
          <code className="zen-confirmation-dialog-code">{value}</code>
          <Input
            id={inputId}
            autoFocus
            autoComplete="off"
            value={input}
            onChange={e => setInput(e.target.value)}
          />
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>{cancelLabel}</AlertDialogCancel>
          <Button variant={variant} disabled={!canConfirm} onClick={handleConfirm}>
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
