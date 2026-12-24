import {
  Children,
  type ComponentProps,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldValues,
  type RegisterOptions,
  type UseFormReturn,
  useController,
  useFormContext,
} from 'react-hook-form';
import { Autocomplete } from '@/components/Autocomplete';
import { CheckboxGroup } from '@/components/CheckboxGroup';
import { DatePicker } from '@/components/DatePicker';
import {
  assignRef,
  type FieldControlProps,
  type FieldLabelMode,
  FieldShell,
  mergeIds,
} from '@/components/lib/field';
import { NumberInput } from '@/components/NumberInput';
import { PasswordInput } from '@/components/PasswordInput';
import { SearchInput } from '@/components/SearchInput';
import { SearchSelect } from '@/components/SearchSelect';
import { TextInput } from '@/components/TextInput';
import { Checkbox } from '@/components/ui/checkbox';
import { ColorPicker } from '@/components/ui/color-picker';
import {
  DateInput,
  Listbox,
  SegmentedControl,
  TimeInput,
  TokenInput,
  TokenInputEditor,
  Tree,
} from '@/components/ui/controls';
import type { Field } from '@/components/ui/field';
import { FileInput } from '@/components/ui/file-input';
import { Input } from '@/components/ui/input';
import { InputGroupInput, InputGroupTextarea } from '@/components/ui/input-group';
import { RadioGroup } from '@/components/ui/radio-group';
import { Rating } from '@/components/ui/rating';
import { Select, SelectTrigger } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';

export interface FormFieldRenderProps {
  field: ControllerRenderProps<FieldValues, string>;
  fieldState: ControllerFieldState;
  context: UseFormReturn;
  /** Props that connect the control to the label, description and error. */
  controlProps: {
    id: string;
    'aria-invalid': true | undefined;
    'aria-describedby': string | undefined;
  };
}

export interface FormFieldProps extends Omit<ComponentProps<typeof Field>, 'children'> {
  name: string;
  label?: ReactNode;
  description?: ReactNode;
  rules?: RegisterOptions<FieldValues, string>;
  /**
   * A single control element, which is bound to the field automatically, or a render
   * function for full control over the binding.
   */
  children: ReactElement | ((props: FormFieldRenderProps) => ReactNode);
}

/**
 * How a child control receives the field's value and reports changes:
 * - `checked`: boolean `checked` + `onCheckedChange` (Checkbox, Switch)
 * - `pressed`: boolean `pressed` + `onPressedChange` (Toggle)
 * - `event`: string `value` + native `onChange` event (input, textarea, Input, Textarea)
 * - `text`: string `value` + `onValueChange(value)` (TextInput, PasswordInput, SearchInput)
 * - `value`: `value` + `onValueChange(value)` (everything else: Select, RadioGroup,
 *   Slider, SegmentedControl, Combobox, NumberInput, DatePicker, Listbox, CheckboxGroup, ...)
 */
type Binding = 'checked' | 'pressed' | 'event' | 'text' | 'value';

const bindings = new Map<unknown, Binding>([
  [Checkbox, 'checked'],
  [Switch, 'checked'],
  [Toggle, 'pressed'],
  [Input, 'event'],
  [Textarea, 'event'],
  [InputGroupInput, 'event'],
  [InputGroupTextarea, 'event'],
  [TextInput, 'text'],
  [PasswordInput, 'text'],
  [SearchInput, 'text'],
]);

/** Controls that wire themselves to `FieldWiringContext` (no ref/aria injection needed on wrapper). */
const contextWiredControls = new Set<unknown>([
  TextInput,
  PasswordInput,
  SearchInput,
  NumberInput,
  DatePicker,
  SearchSelect,
  Autocomplete,
  CheckboxGroup,
]);

/** Group controls whose root is not a labelable HTML element (`aria-labelledby` instead of `for`). */
const labelledByControls = new Set<unknown>([
  CheckboxGroup,
  RadioGroup,
  ColorPicker,
  DateInput,
  FileInput,
  Listbox,
  Rating,
  SegmentedControl,
  TimeInput,
  TokenInput,
  Tree,
]);

function getBinding(type: unknown): Binding {
  if (typeof type === 'string') {
    return 'event';
  }
  return bindings.get(type) ?? 'value';
}

function getLabelMode(children: FormFieldProps['children']): FieldLabelMode {
  if (isValidElement(children)) {
    if (labelledByControls.has(children.type)) {
      return 'labelledby';
    }
    if (
      children.type === SearchSelect &&
      Boolean((children.props as Record<string, unknown>).multiple)
    ) {
      return 'labelledby';
    }
  }
  return 'for';
}

function bindField(
  binding: Binding,
  { value, onChange, onBlur, name, disabled }: ControllerRenderProps<FieldValues, string>,
) {
  const common: Record<string, unknown> = { name, onBlur };

  if (disabled !== undefined) {
    common.disabled = disabled;
  }

  switch (binding) {
    case 'checked':
      return { ...common, checked: !!value, onCheckedChange: onChange };
    case 'pressed':
      return { ...common, pressed: !!value, onPressedChange: onChange };
    case 'event':
      return { ...common, value: value ?? '', onChange };
    case 'text':
      return { ...common, value: value ?? '', onValueChange: onChange };
    default:
      return { ...common, value, onValueChange: onChange };
  }
}

function getElementRef(element: ReactElement): Ref<HTMLElement> | undefined {
  return (element.props as { ref?: Ref<HTMLElement> }).ref;
}

function wireSelectChildren(
  selectChildren: ReactNode,
  controlProps: FieldControlProps,
  onBlur: () => void,
): ReactNode {
  return Children.map(selectChildren, child => {
    if (!isValidElement<Record<string, unknown>>(child)) {
      return child;
    }
    if (child.type === SelectTrigger) {
      const ownRef = getElementRef(child);
      return cloneElement(child, {
        onBlur: (event: React.FocusEvent<HTMLButtonElement>) => {
          (child.props.onBlur as React.FocusEventHandler<HTMLButtonElement> | undefined)?.(event);
          const trigger = event.currentTarget;
          queueMicrotask(() => {
            if (
              trigger.getAttribute('aria-expanded') !== 'true' &&
              trigger !== document.activeElement
            )
              onBlur();
          });
        },
        id: (child.props.id as string | undefined) ?? controlProps.id,
        'aria-invalid': child.props['aria-invalid'] ?? controlProps['aria-invalid'],
        'aria-describedby': mergeIds(
          child.props['aria-describedby'] as string | undefined,
          controlProps['aria-describedby'],
        ),
        ref: (el: HTMLElement | null) => {
          assignRef(ownRef, el);
          controlProps.registerControl(el);
        },
      });
    }
    return child;
  });
}

export function FormField({
  id,
  name,
  label,
  description,
  rules,
  orientation = 'vertical',
  children,
  ...props
}: FormFieldProps) {
  const context = useFormContext();
  const { field, fieldState } = useController({ name, control: context.control, rules });
  const { invalid, error, isTouched } = fieldState;
  const labelMode = getLabelMode(children);
  // If the child explicitly provides its own id, align the shell's label htmlFor with it.
  const childExplicitId = isValidElement<Record<string, unknown>>(children)
    ? (children.props.id as string | undefined)
    : undefined;

  return (
    <FieldShell
      {...props}
      id={id ?? childExplicitId}
      label={label}
      description={description}
      error={invalid ? error?.message : undefined}
      invalid={invalid}
      disabled={field.disabled}
      touched={isTouched}
      orientation={orientation ?? 'vertical'}
      labelMode={labelMode}
      focusRef={field.ref}
    >
      {shellControlProps => {
        const publicControlProps = {
          id: shellControlProps.id,
          'aria-invalid': shellControlProps['aria-invalid'],
          'aria-describedby': shellControlProps['aria-describedby'],
        };

        if (typeof children === 'function') {
          return children({ field, fieldState, context, controlProps: publicControlProps });
        }

        if (!isValidElement<Record<string, unknown>>(children)) {
          return children;
        }

        const bound = bindField(getBinding(children.type), field);

        if (children.type === TokenInput) {
          // TokenInput is a provider. Only the contenteditable editor can take focus.
          return cloneElement(children, {
            name: field.name,
            disabled: field.disabled ?? children.props.disabled,
            value: field.value ?? [],
            onValueChange: field.onChange,
            children: Children.map(children.props.children as ReactNode, child => {
              if (
                !isValidElement<Record<string, unknown>>(child) ||
                child.type !== TokenInputEditor
              )
                return child;
              return wireControl(child, { onBlur: field.onBlur }, shellControlProps);
            }),
          });
        }

        if (children.type === Listbox) {
          return wireControl(
            children,
            {
              ...bound,
              value: field.value ?? (children.props.multiple ? [] : null),
            },
            shellControlProps,
          );
        }

        if (children.type === Select) {
          return cloneElement(children, {
            name: field.name,
            disabled: field.disabled ?? children.props.disabled,
            onValueChange: field.onChange,
            value: field.value ?? (children.props.multiple ? [] : null),
            children: wireSelectChildren(
              children.props.children as ReactNode,
              shellControlProps,
              field.onBlur,
            ),
          });
        }

        if (contextWiredControls.has(children.type)) {
          return cloneElement(children, bound);
        }

        return wireControl(children, bound, shellControlProps);
      }}
    </FieldShell>
  );
}

function wireControl(
  children: ReactElement<Record<string, unknown>>,
  bound: Record<string, unknown>,
  shellControlProps: FieldControlProps,
) {
  const ownDescribedBy = children.props['aria-describedby'] as string | undefined;
  const ownLabelledBy = children.props['aria-labelledby'] as string | undefined;
  const ownRef = getElementRef(children);

  return cloneElement(children, {
    ...bound,
    id: (children.props.id as string | undefined) ?? shellControlProps.id,
    'aria-invalid': children.props['aria-invalid'] ?? shellControlProps['aria-invalid'],
    'aria-describedby': mergeIds(ownDescribedBy, shellControlProps['aria-describedby']),
    ...(shellControlProps['aria-labelledby'] && {
      'aria-labelledby': mergeIds(ownLabelledBy, shellControlProps['aria-labelledby']),
    }),
    ref: (el: HTMLElement | null) => {
      assignRef(ownRef, el);
      // Use the shell's focus fallback for groups with a roving tab stop.
      shellControlProps.registerControl(
        el && el.tabIndex < 0 && labelledByControls.has(children.type) ? null : el,
      );
    },
  });
}
