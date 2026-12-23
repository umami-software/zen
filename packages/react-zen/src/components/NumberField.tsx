import * as SDK from '@ui-sdk/react/number-input';
import { MinusIcon, PlusIcon } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { assignRef, FieldAdapter } from '@/components/lib/field';
import type { PartProps } from '@/components/lib/parts';
import { buttonVariants } from '@/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { cn } from '@/lib/utils';

export interface NumberFieldProps extends PartProps<typeof SDK.NumberInput> {
  inputRef?: React.Ref<HTMLInputElement>;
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
          <SDK.NumberInput
            {...props}
            ref={ref}
            disabled={fieldControl.disabled}
            data-zen="number-field"
            className={cn('flex w-full flex-col', className)}
          >
            <SDK.NumberInputGroup
              render={<InputGroup data-disabled={fieldControl.disabled ? 'true' : undefined} />}
            >
              <InputGroupAddon align="inline-start">
                <SDK.NumberInputDecrement
                  render={<button type="button" aria-controls={fieldControl.id} />}
                  aria-label={decrementLabel}
                  data-zen="number-field-decrement"
                  className={stepperClassName}
                >
                  <MinusIcon />
                </SDK.NumberInputDecrement>
              </InputGroupAddon>
              <SDK.NumberInputControl
                id={fieldControl.id}
                ref={handleInputRef}
                placeholder={placeholder}
                aria-invalid={fieldControl['aria-invalid']}
                aria-describedby={fieldControl['aria-describedby']}
                aria-labelledby={fieldControl['aria-labelledby']}
                render={<InputGroupInput className="text-center tabular-nums" />}
              />
              <InputGroupAddon align="inline-end">
                <SDK.NumberInputIncrement
                  render={<button type="button" aria-controls={fieldControl.id} />}
                  aria-label={incrementLabel}
                  data-zen="number-field-increment"
                  className={stepperClassName}
                >
                  <PlusIcon />
                </SDK.NumberInputIncrement>
              </InputGroupAddon>
            </SDK.NumberInputGroup>
          </SDK.NumberInput>
        );
      }}
    </FieldAdapter>
  );
});
