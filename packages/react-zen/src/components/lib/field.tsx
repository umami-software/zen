import {
  type ComponentProps,
  createContext,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { useFieldId } from '@/components/hooks/useFieldId';
import {
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from '@/components/ui/field';
import { cn } from '@/lib/utils';

export type FieldLabelMode = 'for' | 'labelledby';
export type FieldOrientation = 'vertical' | 'horizontal' | 'responsive';

export interface FieldControlProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
  'aria-labelledby': string | undefined;
  disabled: boolean | undefined;
  registerControl: (element: HTMLElement | null) => void;
}

export interface FieldWiringContextValue {
  id: string;
  labelId: string;
  descriptionId: string;
  errorId: string;
  invalid: boolean;
  disabled: boolean;
  touched: boolean;
  hasLabel: boolean;
  describedBy: string | undefined;
  labelMode: FieldLabelMode;
  registerControl: (element: HTMLElement | null) => void;
  focusControl: () => void;
}

const FieldWiringContext = createContext<FieldWiringContextValue | null>(null);

const FOCUSABLE_SELECTOR = [
  '[data-slot="select-trigger"]',
  'input:not([disabled]):not([type="hidden"])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  'button:not([disabled])',
  '[role="combobox"]:not([aria-disabled="true"])',
  '[role="listbox"]:not([aria-disabled="true"])',
  '[role="radiogroup"] [role="radio"]:not([aria-disabled="true"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(', ');

const fieldOrientationClasses: Record<FieldOrientation, string> = {
  vertical: 'flex-col *:w-full [&>.sr-only]:w-auto',
  horizontal:
    'flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
  responsive:
    'flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
};

function getFieldClassName(orientation: FieldOrientation, className?: string) {
  return cn(
    'group/field flex w-full gap-3 data-[invalid=true]:text-destructive',
    fieldOrientationClasses[orientation],
    className,
  );
}

export function mergeIds(...values: Array<string | undefined | false | null>): string | undefined {
  const seen = new Set<string>();
  for (const value of values) {
    if (!value) continue;
    for (const token of value.split(/\s+/)) {
      if (token) seen.add(token);
    }
  }
  return seen.size > 0 ? Array.from(seen).join(' ') : undefined;
}

export function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref && typeof ref === 'object') {
    (ref as { current: T | null }).current = value;
  }
}

export function isAriaInvalid(value: unknown): boolean {
  return value === true || value === 'true' || value === 'grammar' || value === 'spelling';
}

export function useFieldWiring(): FieldWiringContextValue | null {
  return useContext(FieldWiringContext);
}

/**
 * Clears any enclosing field wiring context for nested auxiliary inputs
 * (such as a search box rendered inside a select popup).
 */
export function FieldWiringReset({ children }: { children: ReactNode }) {
  return <FieldWiringContext.Provider value={null}>{children}</FieldWiringContext.Provider>;
}

export interface FieldShellProps extends Omit<ComponentProps<'div'>, 'children'> {
  id?: string;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  touched?: boolean;
  orientation?: FieldOrientation;
  labelMode?: FieldLabelMode;
  'data-slot'?: string;
  /** Optional focus target callback (e.g. react-hook-form's `field.ref`). */
  focusRef?: (target: HTMLElement | { focus: () => void } | null) => void;
  children: ReactNode | ((controlProps: FieldControlProps) => ReactNode);
}

/**
 * Single source of truth for field ids, label association, description, error state,
 * touched/disabled flags, focus-on-error routing, and layout.
 */
export function FieldShell({
  id,
  label,
  description,
  error,
  invalid,
  disabled,
  touched,
  orientation = 'vertical',
  labelMode = 'for',
  focusRef,
  className,
  'data-slot': dataSlot,
  children,
  ...props
}: FieldShellProps) {
  const fieldId = useFieldId(id);
  const labelId = `${fieldId}-label`;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;
  const isInvalid = Boolean(invalid || error);
  const isDisabled = Boolean(disabled);
  const isTouched = Boolean(touched);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const controlRef = useRef<HTMLElement | null>(null);
  const focusRefLatest = useRef(focusRef);
  focusRefLatest.current = focusRef;

  const focusControl = useCallback(() => {
    if (controlRef.current && typeof controlRef.current.focus === 'function') {
      controlRef.current.focus();
      return;
    }
    const fallback = rootRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    fallback?.focus();
  }, []);

  const fallbackHandle = useMemo(() => ({ focus: focusControl }), [focusControl]);

  const registerControl = useCallback(
    (element: HTMLElement | null) => {
      controlRef.current = element;
      // Forward the real DOM element when registered so callers like react-hook-form
      // keep native methods (select, setCustomValidity, reportValidity).
      focusRefLatest.current?.(element ?? fallbackHandle);
    },
    [fallbackHandle],
  );

  useEffect(() => {
    if (!focusRef) return;
    focusRef(controlRef.current ?? fallbackHandle);
    return () => focusRef(null);
  }, [focusRef, fallbackHandle]);

  const describedBy = mergeIds(Boolean(description) && descriptionId, Boolean(error) && errorId);

  const contextValue = useMemo<FieldWiringContextValue>(
    () => ({
      id: fieldId,
      labelId,
      descriptionId,
      errorId,
      invalid: isInvalid,
      disabled: isDisabled,
      touched: isTouched,
      hasLabel: Boolean(label),
      describedBy,
      labelMode,
      registerControl,
      focusControl,
    }),
    [
      fieldId,
      labelId,
      descriptionId,
      errorId,
      isInvalid,
      isDisabled,
      isTouched,
      label,
      describedBy,
      labelMode,
      registerControl,
      focusControl,
    ],
  );

  const controlProps: FieldControlProps = {
    id: fieldId,
    'aria-invalid': isInvalid || undefined,
    'aria-describedby': describedBy,
    'aria-labelledby': label && labelMode === 'labelledby' ? labelId : undefined,
    disabled: isDisabled || undefined,
    registerControl,
  };

  const renderedControl = typeof children === 'function' ? children(controlProps) : children;

  const labelNode =
    label &&
    (labelMode === 'labelledby' ? (
      <FieldTitle id={labelId}>{label}</FieldTitle>
    ) : (
      <FieldLabel id={labelId} htmlFor={fieldId}>
        {label}
      </FieldLabel>
    ));

  const descriptionNode = description && (
    <FieldDescription id={descriptionId}>{description}</FieldDescription>
  );

  const errorNode = error && <FieldError id={errorId}>{error}</FieldError>;

  return (
    <FieldWiringContext.Provider value={contextValue}>
      <div
        {...props}
        ref={rootRef}
        role="group"
        data-slot={dataSlot ?? 'field'}
        data-orientation={orientation}
        data-invalid={isInvalid || undefined}
        data-disabled={isDisabled || undefined}
        data-touched={isTouched || undefined}
        className={getFieldClassName(orientation, className)}
      >
        {orientation === 'horizontal' ? (
          <>
            {renderedControl}
            {(labelNode || descriptionNode || errorNode) && (
              <FieldContent>
                {labelNode}
                {descriptionNode}
                {errorNode}
              </FieldContent>
            )}
          </>
        ) : (
          <>
            {labelNode}
            {renderedControl}
            {descriptionNode}
            {errorNode}
          </>
        )}
      </div>
    </FieldWiringContext.Provider>
  );
}

export interface PlainFieldProps {
  id?: string;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  labelMode?: FieldLabelMode;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  className?: string;
  'data-slot'?: string;
  children: (controlProps: FieldControlProps) => ReactNode;
}

/**
 * Plain-props adapter over the field wiring seam.
 * - Inside an enclosing `FieldShell` (e.g. `FormField`): merges outer wiring with any local
 *   metadata so parent invalid state, ids, and focus registration are preserved.
 * - Standalone: keeps a single stable host `<div>` (`display: contents` when unlabelled/errorless,
 *   full `Field` styling when `label`, `description`, or `error` is present) so toggling
 *   validation messages never remounts uncontrolled controls.
 */
export function FieldAdapter({
  id,
  label,
  description,
  error,
  disabled,
  labelMode = 'for',
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
  className,
  'data-slot': dataSlot,
  children,
}: PlainFieldProps) {
  const outer = useFieldWiring();
  const localId = useFieldId(id ?? outer?.id);
  const localLabelId = `${localId}-local-label`;
  const localDescriptionId = `${localId}-local-description`;
  const localErrorId = `${localId}-local-error`;
  const hasOwnShell = Boolean(label || description || error);
  const ownInvalid = isAriaInvalid(ariaInvalid);

  if (outer) {
    const effectiveInvalid = ownInvalid || Boolean(error) || outer.invalid;
    const effectiveDisabled = disabled ?? (outer.disabled || undefined);
    const effectiveDescribedBy = mergeIds(
      ariaDescribedBy,
      outer.describedBy,
      Boolean(description) && localDescriptionId,
      Boolean(error) && localErrorId,
    );
    const useLabelledBy = labelMode === 'labelledby' || outer.labelMode === 'labelledby';
    const effectiveLabelledBy = mergeIds(
      ariaLabelledBy,
      useLabelledBy && outer.hasLabel ? outer.labelId : undefined,
      useLabelledBy && label ? localLabelId : undefined,
    );

    const controlNode = children({
      id: id ?? outer.id,
      'aria-invalid': effectiveInvalid ? true : undefined,
      'aria-describedby': effectiveDescribedBy,
      'aria-labelledby': effectiveLabelledBy,
      disabled: effectiveDisabled,
      registerControl: outer.registerControl,
    });

    if (!hasOwnShell) {
      return controlNode;
    }

    return (
      <>
        {label &&
          (useLabelledBy ? (
            <FieldTitle id={localLabelId}>{label}</FieldTitle>
          ) : (
            <FieldLabel id={localLabelId} htmlFor={id ?? outer.id}>
              {label}
            </FieldLabel>
          ))}
        {controlNode}
        {description && <FieldDescription id={localDescriptionId}>{description}</FieldDescription>}
        {error && <FieldError id={localErrorId}>{error}</FieldError>}
      </>
    );
  }

  const labelId = `${localId}-label`;
  const descriptionId = `${localId}-description`;
  const errorId = `${localId}-error`;
  const isInvalid = ownInvalid || Boolean(error);
  const isDisabled = Boolean(disabled);
  const describedBy = mergeIds(
    ariaDescribedBy,
    Boolean(description) && descriptionId,
    Boolean(error) && errorId,
  );
  const labelledBy = mergeIds(
    ariaLabelledBy,
    label && labelMode === 'labelledby' ? labelId : undefined,
  );

  const controlNode = children({
    id: localId,
    'aria-invalid': isInvalid ? true : undefined,
    'aria-describedby': describedBy,
    'aria-labelledby': labelledBy,
    disabled: disabled,
    registerControl: () => undefined,
  });

  const labelNode =
    label &&
    (labelMode === 'labelledby' ? (
      <FieldTitle id={labelId}>{label}</FieldTitle>
    ) : (
      <FieldLabel id={labelId} htmlFor={localId}>
        {label}
      </FieldLabel>
    ));

  const descriptionNode = description && (
    <FieldDescription id={descriptionId}>{description}</FieldDescription>
  );
  const errorNode = error && <FieldError id={errorId}>{error}</FieldError>;

  return (
    <div
      role={hasOwnShell ? 'group' : undefined}
      data-slot={hasOwnShell ? (dataSlot ?? 'field') : undefined}
      data-orientation={hasOwnShell ? 'vertical' : undefined}
      data-invalid={hasOwnShell && isInvalid ? true : undefined}
      data-disabled={hasOwnShell && isDisabled ? true : undefined}
      className={hasOwnShell ? getFieldClassName('vertical', className) : 'contents'}
    >
      {labelNode}
      {controlNode}
      {descriptionNode}
      {errorNode}
    </div>
  );
}
