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
    <SDK.CalendarDay
      {...props}
      className={cn(
        "size-8 cursor-pointer rounded-md p-0 text-center text-sm font-normal outline-none select-none hover:bg-muted focus-visible:relative focus-visible:ring-3 focus-visible:ring-ring/50 data-outside:text-muted-foreground data-disabled:cursor-default data-disabled:opacity-50 data-today:bg-muted data-selected:bg-primary! data-selected:text-primary-foreground! data-range-middle:rounded-none data-range-middle:bg-muted! data-range-middle:text-foreground!",
        className
      )}
    />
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
    className: "aria-disabled:opacity-50",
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
      className={cn(
        "w-fit shrink-0 bg-background p-3 in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        className
      )}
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
          "relative flex items-center justify-between gap-1 text-sm font-medium",
          monthCaptions ? "-mb-8" : "mb-2"
        )}
      >
        <SDK.CalendarPrevious className={nav}>
          <ChevronLeftIcon className="rtl:rotate-180" />
        </SDK.CalendarPrevious>
        {captionLayout !== "label" && captionLayout !== "dropdown-years" && (
          <SDK.CalendarMonthSelect className="rounded-md bg-background text-sm" />
        )}
        <SDK.CalendarHeading
          className={
            captionLayout === "dropdown" || monthCaptions
              ? "sr-only"
              : "text-sm font-medium"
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
          <SDK.CalendarYearSelect className="rounded-md bg-background text-sm" />
        )}
        <SDK.CalendarNext className={nav}>
          <ChevronRightIcon className="rtl:rotate-180" />
        </SDK.CalendarNext>
      </div>
      <div className="flex flex-col items-start gap-4 md:flex-row">
        {offsets.map((offset) => (
          <SDK.CalendarGrid
            key={offset}
            offset={offset}
            className="shrink-0 border-separate border-spacing-x-0 border-spacing-y-1"
          >
            {({ weeks, weekdays, label }) => (
              <>
                {months > 1 && (
                  <caption className="mb-2 h-8 text-sm leading-8 font-medium">
                    {label}
                  </caption>
                )}
                <SDK.CalendarWeekdays>
                  {(index) => (
                    <>
                      {index === 0 && showWeekNumber && (
                        <th scope="col" className="size-8" aria-label="Week">
                          #
                        </th>
                      )}
                      <SDK.CalendarWeekday
                        index={index}
                        className="size-8 text-xs font-normal text-muted-foreground"
                      />
                    </>
                  )}
                </SDK.CalendarWeekdays>
                {showWeekNumber ? (
                  <tbody>
                    {weeks.map((week) => (
                      <tr key={week[0].date}>
                        <th
                          scope="row"
                          className="text-xs font-normal text-muted-foreground"
                        >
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
