import * as SDK from "@ui-sdk/react/select"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import * as React from "react"
import {
  type PopupAnchor,
  popupMotion,
  resolveAnchor,
} from "@/components/lib/overlay"
import type { PartProps } from "@/components/lib/parts"
import { Input } from "@/components/ui/input"

const Select = SDK.Select

function SelectGroup({
  className,
  ...props
}: PartProps<typeof SDK.SelectGroup>) {
  return (
    <SDK.SelectGroup className={cn("zen-select-group", className)} {...props} />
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
    <SDK.SelectValue className={cn("zen-select-value", className)} {...props}>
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
      className={cn("zen-select-trigger", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="zen-select-icon-size-md" />
    </SDK.SelectTrigger>
  )
}

function SelectInput({
  className,
  render = <Input />,
  ...props
}: PartProps<typeof SDK.SelectInput>) {
  return (
    <SDK.SelectInput
      render={render}
      className={cn("zen-select-input", className)}
      {...props}
    />
  )
}

function SelectEmpty({
  className,
  ...props
}: PartProps<typeof SDK.SelectEmpty>) {
  return (
    <SDK.SelectEmpty className={cn("zen-select-empty", className)} {...props} />
  )
}

function SelectList({ className, ...props }: PartProps<typeof SDK.SelectList>) {
  return (
    <SDK.SelectList className={cn("zen-select-list", className)} {...props} />
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger,
  anchor,
  ...props
}: Omit<PartProps<typeof SDK.SelectContent>, "anchor"> & {
  anchor?: PopupAnchor
}) {
  // Existing markup supplies only options. An explicit list leaves room for a fixed search field.
  const explicitList = React.Children.toArray(children).some(
    (child) => React.isValidElement(child) && child.type === SelectList
  )
  const overlap = alignItemWithTrigger ?? !explicitList
  return (
    <SDK.SelectContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={resolveAnchor(anchor)}
      alignItemWithTrigger={overlap}
      data-align-trigger={overlap}
      className={cn(
        popupMotion,
        explicitList
          ? "zen-select-content--with-list"
          : "zen-select-content--scroll",
        "zen-select-content",
        className
      )}
      {...props}
    >
      {explicitList ? (
        children
      ) : (
        <>
          <SelectScrollUpArrow />
          <SDK.SelectList>{children}</SDK.SelectList>
          <SelectScrollDownArrow />
        </>
      )}
    </SDK.SelectContent>
  )
}

function SelectGroupLabel({
  className,
  ...props
}: PartProps<typeof SDK.SelectGroupLabel>) {
  return (
    <SDK.SelectGroupLabel
      className={cn("zen-select-group-label", className)}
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
      // Keep the accessible name intact when the SDK wraps matches in <mark>.
      aria-label={typeof children === "string" ? children : undefined}
      className={cn("zen-select-item", className)}
      {...props}
    >
      <SDK.SelectItemText className="zen-select-item-text">
        {typeof children === "string" || children == null
          ? children
          : () => children}
      </SDK.SelectItemText>
      <SDK.SelectItemIndicator
        render={<span className="zen-select-item-indicator" />}
      >
        <CheckIcon className="zen-select-item-check-icon" />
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
      className={cn("zen-select-separator", className)}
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
      className={cn("zen-select-scroll-up-arrow", className)}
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
      className={cn("zen-select-scroll-down-arrow", className)}
      {...props}
    >
      <ChevronDownIcon />
    </SDK.SelectScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectInput,
  SelectEmpty,
  SelectList,
  SelectGroup,
  SelectItem,
  SelectGroupLabel,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
