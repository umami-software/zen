import {
  addDays,
  daysBetween,
  endOfMonth,
  formatDate,
  startOfMonth,
  startOfWeek,
  toISODate,
} from "@ui-sdk/core/date"
import * as SDK from "@ui-sdk/react/calendar"
import { cn } from "cn"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import type { ComponentProps, ReactNode } from "react"
import { type Button, buttonVariants } from "@/components/ui/button"

export type CalendarRange = { from: Date; to: Date }
export type CalendarMatcher =
  | boolean
  | Date
  | CalendarRange
  | { before: Date }
  | { after: Date }
  | { before: Date; after: Date }
  | { dayOfWeek: number | number[] }
  | ((date: Date) => boolean)

type Selection<T> = {
  selected?: T
  onSelect?: (
    selected: T,
    triggerDate: Date,
    modifiers: Record<string, boolean>,
    event: MouseEvent | KeyboardEvent
  ) => void
}

type RangeOptions = {
  excludeDisabled?: boolean
  onAnchorChange?: (start: Date | undefined) => void
}

type CalendarSelection =
  | { mode?: undefined; selected?: never; onSelect?: never; required?: never }
  | ({ mode: "single"; required?: false } & Selection<Date | undefined>)
  | ({ mode: "single"; required: true } & Selection<Date>)
  | ({
      mode: "multiple"
      min?: number
      max?: number
      required?: boolean
    } & Selection<Date[]>)
  | ({
      mode: "range"
      required?: boolean
      min?: number
      max?: number
    } & RangeOptions &
      Selection<CalendarRange>)

export type CalendarProps = Omit<
  ComponentProps<"div">,
  "children" | "onSelect" | "defaultValue"
> &
  CalendarSelection & {
    month?: Date
    defaultMonth?: Date
    onMonthChange?: (month: Date) => void
    startMonth?: Date
    endMonth?: Date
    today?: Date
    numberOfMonths?: number
    pagedNavigation?: boolean
    captionLayout?: "label" | "dropdown" | "dropdown-months" | "dropdown-years"
    buttonVariant?: ComponentProps<typeof Button>["variant"]
    disabled?: CalendarMatcher | CalendarMatcher[]
    readOnly?: boolean
    locale?:
      | string
      | {
          code: string
          options?: { weekStartsOn?: number; firstWeekContainsDate?: number }
        }
    weekStartsOn?: number
    fixedWeeks?: boolean
    showOutsideDays?: boolean
    showWeekNumber?: boolean
    footer?: ReactNode
    renderDay?: (state: SDK.CalendarDayState) => ReactNode
  }

function localDate(iso: string) {
  // A bare ISO date parses as UTC, which can move it to the previous day.
  return new Date(`${iso}T00:00:00`)
}

function iso(date: Date) {
  const value = toISODate(date)
  if (!value) throw new RangeError("Expected a valid calendar date")
  return value
}

function unavailable(matcher: CalendarMatcher): SDK.DateMatcher {
  if (typeof matcher === "boolean") return () => matcher
  if (typeof matcher === "function") return (date) => matcher(localDate(date))
  if (matcher instanceof Date) return iso(matcher)
  if ("dayOfWeek" in matcher) return { weekday: [matcher.dayOfWeek].flat() }
  if ("from" in matcher) return { from: iso(matcher.from), to: iso(matcher.to) }
  if ("before" in matcher && "after" in matcher) {
    const before = iso(matcher.before)
    const after = iso(matcher.after)
    return after < before
      ? (day) => day > after && day < before
      : (day) => day > after || day < before
  }
  if ("before" in matcher) return { before: iso(matcher.before) }
  return { after: iso(matcher.after) }
}

function selection(value: CalendarProps["selected"]): SDK.CalendarValue {
  if (Array.isArray(value)) return value.map(iso)
  if (value && "from" in value) return [iso(value.from), iso(value.to)]
  return toISODate(value) ?? null
}

function weekNumber(start: string, weekday: number, firstDay: number) {
  const year = Number(addDays(start, 7 - firstDay).slice(0, 4))
  const first = startOfWeek(`${year}-01-0${firstDay}`, weekday)
  return 1 + daysBetween(first, start) / 7
}

export function CalendarDayButton({
  className,
  ...props
}: Omit<ComponentProps<typeof SDK.CalendarDay>, "className"> & {
  className?: string
}) {
  return (
    <SDK.CalendarDay {...props} className={cn("zen-calendar-day", className)} />
  )
}

export function Calendar(props: CalendarProps) {
  const {
    mode,
    selected,
    onSelect,
    required,
    className,
    month,
    defaultMonth,
    onMonthChange,
    startMonth,
    endMonth,
    today,
    numberOfMonths = 1,
    pagedNavigation,
    buttonVariant = "ghost",
    captionLayout = "label",
    locale,
    disabled,
    readOnly,
    weekStartsOn,
    fixedWeeks,
    showOutsideDays = true,
    showWeekNumber,
    footer,
    renderDay,
    min,
    max,
    excludeDisabled,
    onAnchorChange,
    ...root
  }: CalendarProps & RangeOptions & { min?: number; max?: number } = props
  const language = typeof locale === "string" ? locale : locale?.code
  const options = typeof locale === "object" ? locale.options : undefined
  const months = Number.isFinite(numberOfMonths)
    ? Math.max(1, Math.floor(numberOfMonths))
    : 1
  const offsets = Array.from({ length: months }, (_, offset) => offset)
  const monthCaptions = months > 1 && captionLayout === "label"
  const nav = buttonVariants({
    variant: buttonVariant,
    size: "icon-sm",
    className: "zen-calendar-nav",
  })
  const day = (cell: SDK.CalendarGridCell) => (
    <CalendarDayButton key={cell.date} value={cell.date}>
      {renderDay}
    </CalendarDayButton>
  )

  const change: NonNullable<SDK.CalendarOptions["onValueChange"]> = (
    value,
    details
  ) => {
    const event = details.event
    if (!event || !(event.target instanceof Element)) return
    const cell = event.target.closest<HTMLElement>("[data-slot=calendar-day]")
    if (!cell?.dataset.value) return
    // Allow the first additions while building a minimum-size selection.
    const wasSelected = "selected" in cell.dataset
    if (
      mode === "multiple" &&
      Array.isArray(value) &&
      (wasSelected
        ? value.length < Math.max(min ?? 0, required ? 1 : 0)
        : max !== undefined && value.length > max)
    ) {
      details.cancel()
      return
    }
    if (!onSelect) return
    const args = [
      localDate(cell.dataset.value),
      {
        selected: wasSelected,
        today: "today" in cell.dataset,
        outside: "outside" in cell.dataset,
        disabled: "disabled" in cell.dataset,
        range_start: "rangeStart" in cell.dataset,
        range_middle: "rangeMiddle" in cell.dataset,
        range_end: "rangeEnd" in cell.dataset,
      },
      event,
    ] as const
    if (mode === "range" && Array.isArray(value))
      onSelect({ from: localDate(value[0]), to: localDate(value[1]) }, ...args)
    if (mode === "multiple" && Array.isArray(value))
      onSelect(value.map(localDate), ...args)
    if (mode === "single") {
      if (typeof value === "string") onSelect(localDate(value), ...args)
      else if (!required) onSelect(undefined, ...args)
    }
  }

  return (
    <SDK.Calendar
      {...root}
      className={cn("zen-calendar", className)}
      mode={mode}
      value={"selected" in props ? selection(selected) : undefined}
      onValueChange={change}
      readOnly={!mode || readOnly}
      deselectable={!required}
      unavailable={
        disabled === undefined ? undefined : [disabled].flat().map(unavailable)
      }
      month={toISODate(month)?.slice(0, 7)}
      defaultMonth={toISODate(defaultMonth)?.slice(0, 7)}
      onMonthChange={(next) => onMonthChange?.(localDate(`${next}-01`))}
      min={startMonth && startOfMonth(iso(startMonth))}
      max={endMonth && endOfMonth(iso(endMonth))}
      minDays={mode === "range" && min !== undefined ? min + 1 : undefined}
      maxDays={mode === "range" && max !== undefined ? max + 1 : undefined}
      allowUnavailable={!excludeDisabled}
      onAnchorChange={(anchor) =>
        onAnchorChange?.(anchor ? localDate(anchor) : undefined)
      }
      today={toISODate(today)}
      months={months}
      pageBy={pagedNavigation ? "page" : "month"}
      locale={language}
      weekStartsOn={weekStartsOn ?? options?.weekStartsOn}
      weekdayFormat="two-letter"
      fixedWeeks={fixedWeeks}
      showOutsideDays={showOutsideDays}
    >
      <div
        className={cn(
          "zen-calendar-header",
          monthCaptions ? "zen-calendar--multiple" : "zen-calendar--single"
        )}
      >
        <SDK.CalendarPrevious className={nav}>
          <ChevronLeftIcon className="zen-calendar-chevron-left-icon" />
        </SDK.CalendarPrevious>
        {captionLayout !== "label" && captionLayout !== "dropdown-years" && (
          <SDK.CalendarMonthSelect className="zen-calendar-month-select" />
        )}
        <SDK.CalendarHeading
          className={
            captionLayout === "dropdown" || monthCaptions
              ? "zen-visually-hidden"
              : "zen-calendar-heading"
          }
        >
          {({ month, label }) => {
            if (captionLayout === "dropdown-months")
              return formatDate(`${month}-01`, language, { year: "numeric" })
            if (captionLayout === "dropdown-years")
              return formatDate(`${month}-01`, language, { month: "long" })
            return label
          }}
        </SDK.CalendarHeading>
        {captionLayout !== "label" && captionLayout !== "dropdown-months" && (
          <SDK.CalendarYearSelect className="zen-calendar-year-select" />
        )}
        <SDK.CalendarNext className={nav}>
          <ChevronRightIcon className="zen-calendar-chevron-right-icon" />
        </SDK.CalendarNext>
      </div>
      <div className="zen-calendar-months">
        {offsets.map((offset) => (
          <SDK.CalendarGrid
            key={offset}
            offset={offset}
            className="zen-calendar-grid"
          >
            {({ weeks, weekdays, label }) => (
              <>
                {months > 1 && (
                  <caption className="zen-calendar-caption">{label}</caption>
                )}
                <SDK.CalendarWeekdays>
                  {(index) => (
                    <>
                      {index === 0 && showWeekNumber && (
                        <th
                          scope="col"
                          className="zen-calendar-week-header"
                          aria-label="Week"
                        >
                          #
                        </th>
                      )}
                      <SDK.CalendarWeekday
                        index={index}
                        className="zen-calendar-weekday"
                      />
                    </>
                  )}
                </SDK.CalendarWeekdays>
                {showWeekNumber ? (
                  <tbody>
                    {weeks.map((week) => (
                      <tr key={week[0].date}>
                        <th scope="row" className="zen-calendar-week-number">
                          {weekNumber(
                            week[0].date,
                            weekdays[0],
                            options?.firstWeekContainsDate ?? 1
                          )}
                        </th>
                        {week.map((cell) =>
                          cell.hidden ? <td key={cell.date} /> : day(cell)
                        )}
                      </tr>
                    ))}
                  </tbody>
                ) : (
                  <SDK.CalendarWeeks>{day}</SDK.CalendarWeeks>
                )}
              </>
            )}
          </SDK.CalendarGrid>
        ))}
      </div>
      {footer && <div role="status">{footer}</div>}
    </SDK.Calendar>
  )
}
