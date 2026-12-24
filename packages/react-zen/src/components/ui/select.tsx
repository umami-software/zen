import * as SDK from "@ui-sdk/react/select"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import type * as React from "react"
import type { PartProps } from "@/components/lib/parts"

function Select<T = string, M extends boolean = false>({
  itemToStringLabel,
  itemToStringValue,
  ...props
}: SDK.SelectProps<T, M> & {
  itemToStringLabel?: (value: T) => string
  itemToStringValue?: (value: T) => string
}) {
  return (
    <SDK.Select<T, M>
      {...({
        itemToLabel: itemToStringLabel,
        itemToValue: itemToStringValue,
        ...props,
      } as SDK.SelectProps<T, M>)}
    />
  )
}

function SelectGroup({
  className,
  ...props
}: PartProps<typeof SDK.SelectGroup>) {
  return (
    <SDK.SelectGroup className={cn("scroll-my-1 p-1", className)} {...props} />
  )
}

function SelectValue<T = string>({
  className,
  children,
  ...props
}: Omit<PartProps<typeof SDK.SelectValue>, "children"> & {
  children?: React.ReactNode | ((value: T) => React.ReactNode)
}) {
  return (
    <SDK.SelectValue
      className={cn("flex flex-1 text-left", className)}
      {...props}
    >
      {typeof children === "function"
        ? (state) => children(state.value as T)
        : children}
    </SDK.SelectValue>
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: PartProps<typeof SDK.SelectTrigger> & {
  size?: "sm" | "default"
}) {
  return (
    <SDK.SelectTrigger
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-md border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </SDK.SelectTrigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: PartProps<typeof SDK.SelectContent>) {
  return (
    <SDK.SelectContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      data-align-trigger={alignItemWithTrigger}
      className={cn(
        "relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        className
      )}
      {...props}
    >
      <SelectScrollUpArrow />
      <SDK.SelectList>{children}</SDK.SelectList>
      <SelectScrollDownArrow />
    </SDK.SelectContent>
  )
}

function SelectGroupLabel({
  className,
  ...props
}: PartProps<typeof SDK.SelectGroupLabel>) {
  return (
    <SDK.SelectGroupLabel
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: PartProps<typeof SDK.SelectItem>) {
  return (
    <SDK.SelectItem
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SDK.SelectItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SDK.SelectItemText>
      <SDK.SelectItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SDK.SelectItemIndicator>
    </SDK.SelectItem>
  )
}

function SelectSeparator({
  className,
  ...props
}: PartProps<typeof SDK.SelectSeparator>) {
  return (
    <SDK.SelectSeparator
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpArrow({
  className,
  ...props
}: PartProps<typeof SDK.SelectScrollUpArrow>) {
  return (
    <SDK.SelectScrollUpArrow
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SDK.SelectScrollUpArrow>
  )
}

function SelectScrollDownArrow({
  className,
  ...props
}: PartProps<typeof SDK.SelectScrollDownArrow>) {
  return (
    <SDK.SelectScrollDownArrow
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SDK.SelectScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectGroupLabel,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}

/** @deprecated Use SelectGroupLabel instead. */
export const SelectLabel = SelectGroupLabel
/** @deprecated Use SelectScrollUpArrow instead. */
export const SelectScrollUpButton = SelectScrollUpArrow
/** @deprecated Use SelectScrollDownArrow instead. */
export const SelectScrollDownButton = SelectScrollDownArrow
