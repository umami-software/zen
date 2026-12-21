import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { MinusIcon, PlusIcon } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { assignRef, FieldAdapter } from '@/components/lib/field';
import { buttonVariants } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { cn } from '@/lib/utils';

export interface NumberFieldProps extends BaseNumberField.Root.Props {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Labels announced for the stepper buttons. */
  decrementLabel?: string;
  incrementLabel?: string;
}

const stepperClassName = cn(
  buttonVariants({ variant: 'ghost', size: 'icon-xs' }),
  'rounded-[calc(var(--radius)-5px)] text-muted-foreground',
);

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(function NumberField(
  {
    label,
    description,
    error,
    placeholder,
    decrementLabel = 'Decrease',
    incrementLabel = 'Increase',
    className,
    id,
    disabled,
    inputRef,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    ...props
  },
  ref,
) {
  return (
    <FieldAdapter
      id={id}
      label={label}
      description={description}
      error={error}
      disabled={disabled}
      aria-invalid={ariaInvalid}
      aria-describedby={ariaDescribedBy}
      aria-labelledby={ariaLabelledBy}
    >
      {fieldControl => {
        const handleInputRef = (element: HTMLInputElement | null) => {
          assignRef(inputRef, element);
          fieldControl.registerControl(element);
        };

        return (
          <BaseNumberField.Root
            {...props}
            ref={ref}
            id={fieldControl.id}
            disabled={fieldControl.disabled}
            inputRef={handleInputRef}
            data-slot="number-field"
            className={cn('flex w-full flex-col', className)}
          >
            <BaseNumberField.Group
              render={<InputGroup data-disabled={fieldControl.disabled ? 'true' : undefined} />}
            >
              <InputGroupAddon align="inline-start">
                <BaseNumberField.Decrement
                  aria-label={decrementLabel}
                  data-slot="number-field-decrement"
                  className={stepperClassName}
                >
                  <MinusIcon />
                </BaseNumberField.Decrement>
              </InputGroupAddon>
              <BaseNumberField.Input
                placeholder={placeholder}
                aria-invalid={fieldControl['aria-invalid']}
                aria-describedby={fieldControl['aria-describedby']}
                aria-labelledby={fieldControl['aria-labelledby']}
                render={<InputGroupInput className="text-center tabular-nums" />}
              />
              <InputGroupAddon align="inline-end">
                <BaseNumberField.Increment
                  aria-label={incrementLabel}
                  data-slot="number-field-increment"
                  className={stepperClassName}
                >
                  <PlusIcon />
                </BaseNumberField.Increment>
              </InputGroupAddon>
            </BaseNumberField.Group>
          </BaseNumberField.Root>
        );
      }}
    </FieldAdapter>
  );
});
