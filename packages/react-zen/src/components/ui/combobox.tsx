import * as SDK from "@ui-sdk/react/combobox"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"
import * as React from "react"
import type { PartProps } from "@/components/lib/parts"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

type ComboboxProps<T, M extends boolean> = Omit<
  SDK.ComboboxProps<T>,
  "items" | "filter" | "multiple" | "value" | "defaultValue" | "onValueChange"
> & {
  multiple?: M
  value?: SDK.ComboboxValueData<T, M>
  defaultValue?: SDK.ComboboxValueData<T, M>
  onValueChange?: (
    value: SDK.ComboboxValueData<NoInfer<T>, M>,
    details: Parameters<NonNullable<SDK.ComboboxProps<T>["onValueChange"]>>[1]
  ) => void
  items?: readonly T[]
  filter?: ((value: T, query: string) => boolean) | null
  itemToStringLabel?: (value: T) => string
  itemToStringValue?: (value: T) => string
  inputValue?: string
  onInputValueChange?: (value: string) => void
}
function Combobox<T = string, M extends boolean = false>({
  items,
  filter,
  itemToStringLabel,
  itemToStringValue,
  inputValue,
  onInputValueChange,
  ...props
}: ComboboxProps<T, M>) {
  const label = props.itemToLabel ?? itemToStringLabel
  const data = React.useMemo(
    () =>
      items?.map((value) => ({
        value,
        label: label?.(value) ?? String(value),
      })),
    [items, label]
  )
  const options = {
    items: data,
    filter:
      filter === null
        ? false
        : filter &&
          ((item: SDK.ListItem<T>, query: string) => filter(item.value, query)),
    itemToLabel: label,
    itemToValue: itemToStringValue,
    query: inputValue,
    onQueryChange: onInputValueChange,
    ...props,
  }
  // Rest destructuring loses the SDK's conditional relationship between multiple and value.
  return <SDK.Combobox<T, M> {...(options as SDK.ComboboxProps<T, M>)} />
}

function ComboboxValue<T = string>({
  children,
}: {
  children?: React.ReactNode | ((value: T) => React.ReactNode)
}) {
  return (
    <SDK.ComboboxValue>
      {typeof children === "function"
        ? (state) => children(state.value as T)
        : children}
    </SDK.ComboboxValue>
  )
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: PartProps<typeof SDK.ComboboxTrigger>) {
  return (
    <SDK.ComboboxTrigger
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
    </SDK.ComboboxTrigger>
  )
}

function ComboboxClear({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxClear>) {
  return (
    <SDK.ComboboxClear
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </SDK.ComboboxClear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled,
  showTrigger = true,
  showClear = false,
  ...props
}: PartProps<typeof SDK.ComboboxInput> & {
  children?: React.ReactNode
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <SDK.ComboboxInput
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: Omit<PartProps<typeof SDK.ComboboxContent>, "anchor"> & {
  anchor?:
    | React.RefObject<HTMLElement | null>
    | SDK.ComboboxContentProps["anchor"]
}) {
  return (
    <SDK.ComboboxContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={
        anchor && typeof anchor === "object" && "current" in anchor
          ? {
              getBoundingClientRect: () =>
                anchor.current?.getBoundingClientRect() ?? new DOMRect(),
            }
          : anchor
      }
      data-chips={!!anchor}
      className={cn(
        "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-md bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[chips=true]:min-w-(--anchor-width) data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        className
      )}
      {...props}
    />
  )
}

type CollectionProps<T> = {
  children?: React.ReactNode | ((item: T, index: number) => React.ReactNode)
}
const VisibleItems = React.createContext<SDK.ListData<unknown>>([])
function ComboboxList<T = string>({
  className,
  children,
  ...props
}: Omit<PartProps<typeof SDK.ComboboxList>, "children"> & CollectionProps<T>) {
  return (
    <SDK.ComboboxList
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className
      )}
      {...props}
    >
      {(state) => (
        <VisibleItems.Provider value={state.items}>
          {typeof children === "function" ? (
            <ComboboxCollection<T>>{children}</ComboboxCollection>
          ) : (
            (children ?? <SDK.ComboboxItems items={state.items} />)
          )}
        </VisibleItems.Provider>
      )}
    </SDK.ComboboxList>
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: PartProps<typeof SDK.ComboboxItem>) {
  return (
    <SDK.ComboboxItem
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SDK.ComboboxItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SDK.ComboboxItemIndicator>
    </SDK.ComboboxItem>
  )
}

function ComboboxGroup({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxGroup>) {
  return <SDK.ComboboxGroup className={cn(className)} {...props} />
}

function ComboboxGroupLabel({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxGroupLabel>) {
  return (
    <SDK.ComboboxGroupLabel
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection<T = string>({ children }: CollectionProps<T>) {
  const items = React.useContext(VisibleItems)
  if (typeof children !== "function") return <>{children}</>
  return (
    <>
      {items.map((item, index) =>
        children(
          (typeof item === "string"
            ? item
            : "value" in item
              ? item.value
              : item) as T,
          index
        )
      )}
    </>
  )
}

function ComboboxEmpty({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxEmpty>) {
  return (
    <SDK.ComboboxEmpty
      className={cn(
        "flex w-full justify-center py-2 text-center text-sm text-muted-foreground empty:hidden",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxSeparator>) {
  return (
    <SDK.ComboboxSeparator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxChips>) {
  return (
    <SDK.ComboboxChips
      className={cn(
        "flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-transparent bg-clip-padding px-2.5 py-1.5 text-sm shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1.5 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: PartProps<typeof SDK.ComboboxChip> & {
  showRemove?: boolean
}) {
  return (
    <SDK.ComboboxChip
      className={cn(
        "flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-sm bg-muted px-1.5 text-xs font-medium whitespace-nowrap text-foreground has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <SDK.ComboboxChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none" />
        </SDK.ComboboxChipRemove>
      )}
    </SDK.ComboboxChip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: PartProps<typeof SDK.ComboboxInput>) {
  return (
    <SDK.ComboboxInput
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}

/** @deprecated Use ComboboxGroupLabel instead. */
export const ComboboxLabel = ComboboxGroupLabel
