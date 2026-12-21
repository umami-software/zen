import { EyeIcon, EyeOffIcon } from 'lucide-react';
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef, useState } from 'react';
import { assignRef, FieldAdapter, useFieldWiring } from '@/components/lib/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

export interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'> {
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** Controls whether the value is visible. Leave undefined for uncontrolled behavior. */
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Called with the new string value. `onChange` is the native input event. */
  onValueChange?: (value: string) => void;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField(
    {
      label,
      description,
      error,
      className,
      revealed: revealedProp,
      defaultRevealed = false,
      onRevealedChange,
      onChange,
      onValueChange,
      autoComplete = 'current-password',
      id,
      disabled,
      'aria-invalid': ariaInvalid,
      'aria-describedby': ariaDescribedBy,
      'aria-labelledby': ariaLabelledBy,
      ...props
    },
    ref,
  ) {
    const outerField = useFieldWiring();
    const [uncontrolledRevealed, setUncontrolledRevealed] = useState(defaultRevealed);
    const revealed = revealedProp ?? uncontrolledRevealed;
    const isLabelled = Boolean(
      label || outerField?.hasLabel || props['aria-label'] || ariaLabelledBy,
    );

    const toggleRevealed = () => {
      const next = !revealed;

      if (revealedProp === undefined) {
        setUncontrolledRevealed(next);
      }

      onRevealedChange?.(next);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      onValueChange?.(event.target.value);
    };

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
          const handleRef = (element: HTMLInputElement | null) => {
            assignRef(ref, element);
            fieldControl.registerControl(element);
          };

          return (
            <InputGroup
              data-slot="password-field"
              data-disabled={fieldControl.disabled ? 'true' : undefined}
              className={className}
            >
              <InputGroupInput
                {...props}
                ref={handleRef}
                id={fieldControl.id}
                type={revealed ? 'text' : 'password'}
                disabled={fieldControl.disabled}
                autoComplete={autoComplete}
                aria-invalid={fieldControl['aria-invalid']}
                aria-describedby={fieldControl['aria-describedby']}
                aria-labelledby={fieldControl['aria-labelledby']}
                aria-label={isLabelled ? props['aria-label'] : 'Password'}
                onChange={handleChange}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-xs"
                  disabled={fieldControl.disabled}
                  aria-label={revealed ? 'Hide password' : 'Show password'}
                  aria-pressed={revealed}
                  onClick={toggleRevealed}
                >
                  {revealed ? <EyeOffIcon /> : <EyeIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          );
        }}
      </FieldAdapter>
    );
  },
);
