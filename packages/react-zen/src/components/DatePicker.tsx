import { CalendarIcon } from 'lucide-react';
import type { ComponentProps, FocusEvent, ReactNode } from 'react';
import { useRef } from 'react';
import { useControllableState } from '@/components/hooks/useControllableState';
import { assignRef, FieldAdapter } from '@/components/lib/field';
import { Button } from '@/components/ui/button';
import { Calendar, type CalendarMatcher, type CalendarProps } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export interface DatePickerProps {
  id?: string;
  name?: string;
  value?: Date | null;
  defaultValue?: Date;
  /** Earliest selectable date. */
  min?: Date;
  /** Latest selectable date. */
  max?: Date;
  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: ReactNode;
  /** BCP 47 locale used to format the selected date. */
  locale?: string;
  disabled?: boolean;
  readOnly?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  formatOptions?: Intl.DateTimeFormatOptions;
  /** Receives `undefined` when the selected date is cleared. */
  onValueChange?: (date: Date | undefined) => void;
  onBlur?: (event: FocusEvent<HTMLButtonElement>) => void;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  triggerProps?: Omit<ComponentProps<typeof Button>, 'children'>;
  calendarProps?: Omit<CalendarProps, 'mode' | 'selected' | 'onSelect' | 'required'>;
  className?: string;
}

export function DatePicker(props: DatePickerProps) {
  const {
    id,
    name,
    value,
    defaultValue,
    min,
    max,
    label,
    description,
    error,
    placeholder = 'Select date',
    locale,
    disabled,
    readOnly,
    open: openProp,
    defaultOpen,
    onOpenChange,
    formatOptions = { dateStyle: 'medium' },
    onValueChange,
    onBlur,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-labelledby': ariaLabelledBy,
    triggerProps,
    calendarProps,
    className,
  } = props;

  const normalizedValue = value instanceof Date ? value : value === null ? null : undefined;
  const normalizedDefault = defaultValue instanceof Date ? defaultValue : undefined;

  const [rawDate, setDate] = useControllableState<Date | null | undefined>({
    value: normalizedValue,
    controlled: 'value' in props,
    defaultValue: normalizedDefault,
    hasDefault: 'defaultValue' in props,
    fallback: undefined,
    onChange: onValueChange ? next => onValueChange(next ?? undefined) : undefined,
    isEqual: (a, b) =>
      (a instanceof Date ? a.getTime() : null) === (b instanceof Date ? b.getTime() : null),
  });
  const date = rawDate ?? undefined;

  const [open, setOpenState] = useControllableState<boolean>({
    value: openProp,
    controlled: 'open' in props,
    defaultValue: defaultOpen,
    hasDefault: 'defaultOpen' in props,
    fallback: false,
    onChange: onOpenChange,
  });

  const isDisabled = disabled ?? triggerProps?.disabled;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const setOpen = (nextOpen: boolean) => {
    const wasOpen = openRef.current;
    openRef.current = nextOpen;
    setOpenState(nextOpen);
    if (wasOpen && !nextOpen) {
      // Defer blur notification until focus has settled outside the composite picker.
      queueMicrotask(() => {
        const active = typeof document !== 'undefined' ? document.activeElement : null;
        if (active !== triggerRef.current && !contentRef.current?.contains(active)) {
          onBlur?.({
            target: triggerRef.current,
            currentTarget: triggerRef.current,
          } as unknown as FocusEvent<HTMLButtonElement>);
        }
      });
    }
  };

  const handleSelect = (nextDate: Date | undefined) => {
    if (readOnly) {
      return;
    }

    setDate(nextDate);
    setOpen(false);
  };

  const disabledDays: CalendarMatcher[] = [];

  if (min) {
    disabledDays.push({ before: min });
  }
  if (max) {
    disabledDays.push({ after: max });
  }
  if (calendarProps?.disabled !== undefined) {
    disabledDays.push(
      ...(Array.isArray(calendarProps.disabled)
        ? calendarProps.disabled
        : [calendarProps.disabled]),
    );
  }

  return (
    <FieldAdapter
      id={id ?? triggerProps?.id}
      label={label}
      description={description}
      error={error}
      disabled={isDisabled}
      aria-invalid={ariaInvalid ?? triggerProps?.['aria-invalid']}
      aria-describedby={ariaDescribedBy ?? triggerProps?.['aria-describedby']}
      aria-labelledby={ariaLabelledBy ?? triggerProps?.['aria-labelledby']}
      data-slot="date-picker"
    >
      {fieldControl => {
        const handleRef = (element: HTMLButtonElement | null) => {
          triggerRef.current = element;
          assignRef(triggerProps?.ref, element);
          fieldControl.registerControl(element);
        };

        return (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  {...triggerProps}
                  ref={handleRef}
                  id={fieldControl.id}
                  name={name ?? triggerProps?.name}
                  data-zen="date-picker-trigger"
                  data-empty={!date || undefined}
                  disabled={fieldControl.disabled}
                  aria-readonly={readOnly || undefined}
                  aria-invalid={fieldControl['aria-invalid']}
                  aria-describedby={fieldControl['aria-describedby']}
                  aria-labelledby={fieldControl['aria-labelledby']}
                  onBlur={event => {
                    triggerProps?.onBlur?.(event);
                    const nextTarget = event.relatedTarget as Node | null;
                    if (!openRef.current && !contentRef.current?.contains(nextTarget)) {
                      onBlur?.(event);
                    }
                  }}
                  className={cn(
                    'w-full justify-start text-left font-normal data-empty:text-muted-foreground',
                    triggerProps?.className as string | undefined,
                    className,
                  )}
                />
              }
            >
              <CalendarIcon />
              {date ? new Intl.DateTimeFormat(locale, formatOptions).format(date) : placeholder}
            </PopoverTrigger>
            <PopoverContent
              ref={contentRef}
              data-zen="date-picker-content"
              className="w-auto p-0"
              align="start"
            >
              <Calendar
                locale={locale}
                {...calendarProps}
                mode="single"
                readOnly={readOnly || calendarProps?.readOnly}
                selected={date}
                defaultMonth={calendarProps?.defaultMonth ?? date}
                startMonth={calendarProps?.startMonth ?? min}
                endMonth={calendarProps?.endMonth ?? max}
                disabled={disabledDays.length ? disabledDays : undefined}
                onSelect={handleSelect}
              />
            </PopoverContent>
          </Popover>
        );
      }}
    </FieldAdapter>
  );
}
