import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group';
import type { ReactNode } from 'react';
import { FieldAdapter } from '@/components/lib/field';
import { cn } from '@/lib/utils';

export interface CheckboxGroupProps extends Omit<BaseCheckboxGroup.Props, 'className'> {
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
        <BaseCheckboxGroup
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
            'flex gap-3',
            orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-6',
            !hasOwnShell && className,
          )}
        >
          {children}
        </BaseCheckboxGroup>
      )}
    </FieldAdapter>
  );
}
