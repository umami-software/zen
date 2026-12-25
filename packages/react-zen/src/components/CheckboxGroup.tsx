import * as SDK from '@ui-sdk/react/checkbox';
import type { ReactNode } from 'react';
import { FieldAdapter } from '@/components/lib/field';
import type { PartProps } from '@/components/lib/parts';
import { cn } from '@/lib/utils';

export interface CheckboxGroupProps extends Omit<PartProps<typeof SDK.CheckboxGroup>, 'className'> {
  className?: string;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
}

export function CheckboxGroup({
  id,
  label,
  description,
  error,
  disabled,
  orientation = 'vertical',
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
  children,
  ...props
}: CheckboxGroupProps) {
  const hasOwnShell = Boolean(label || description || error);

  return (
    <FieldAdapter
      id={id}
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      labelMode="labelledby"
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-labelledby={ariaLabelledBy}
      data-slot="checkbox-group-fieldset"
      className={className}
    >
      {fieldControl => (
        <SDK.CheckboxGroup
          {...props}
          id={fieldControl.id}
          role="group"
          data-slot="checkbox-group"
          data-orientation={orientation}
          disabled={fieldControl.disabled}
          aria-invalid={fieldControl['aria-invalid']}
          aria-describedby={fieldControl['aria-describedby']}
          aria-labelledby={fieldControl['aria-labelledby']}
          className={cn(
            'zen-checkbox-group',
            orientation === 'vertical'
              ? 'zen-checkbox-group--vertical'
              : 'zen-checkbox-group--horizontal',
            !hasOwnShell && className,
          )}
        >
          {children}
        </SDK.CheckboxGroup>
      )}
    </FieldAdapter>
  );
}
