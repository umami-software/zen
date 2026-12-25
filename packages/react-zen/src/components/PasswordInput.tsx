import * as SDK from '@ui-sdk/react/password-input';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';
import { assignRef, FieldAdapter, useFieldWiring } from '@/components/lib/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

export interface PasswordInputProps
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

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(allProps, ref) {
    const {
      label,
      description,
      error,
      className,
      revealed,
      value,
      defaultValue,
      name,
      form,
      required,
      readOnly,
      defaultRevealed,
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
    } = allProps;
    const outerField = useFieldWiring();
    const isLabelled = Boolean(
      label || outerField?.hasLabel || props['aria-label'] || ariaLabelledBy,
    );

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
            <SDK.PasswordInput
              render={<InputGroup />}
              className={className}
              name={name}
              form={form}
              value={value == null ? undefined : String(value)}
              defaultValue={defaultValue == null ? undefined : String(defaultValue)}
              disabled={fieldControl.disabled}
              required={required}
              readOnly={readOnly}
              autoComplete={autoComplete}
              visible={revealed}
              defaultVisible={defaultRevealed}
              onVisibleChange={next => onRevealedChange?.(next)}
            >
              <SDK.PasswordInputControl
                render={<InputGroupInput />}
                {...props}
                ref={handleRef}
                id={fieldControl.id}
                aria-invalid={fieldControl['aria-invalid']}
                aria-describedby={fieldControl['aria-describedby']}
                aria-labelledby={fieldControl['aria-labelledby']}
                aria-label={isLabelled ? props['aria-label'] : 'Password'}
                onChange={handleChange}
              />
              <InputGroupAddon align="inline-end">
                <SDK.PasswordInputToggle render={<InputGroupButton size="icon-xs" />}>
                  {({ visible }) =>
                    visible ? (
                      <>
                        <EyeOffIcon />
                        <span className="zen-visually-hidden">Hide password</span>
                      </>
                    ) : (
                      <>
                        <EyeIcon />
                        <span className="zen-visually-hidden">Show password</span>
                      </>
                    )
                  }
                </SDK.PasswordInputToggle>
              </InputGroupAddon>
            </SDK.PasswordInput>
          );
        }}
      </FieldAdapter>
    );
  },
);
