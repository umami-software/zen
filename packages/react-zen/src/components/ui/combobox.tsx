import * as SDK from "@ui-sdk/react/combobox"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"
import * as React from "react"
import {
  type PopupAnchor,
  popupMotion,
  resolveAnchor,
} from "@/components/lib/overlay"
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
}
function Combobox<T = string, M extends boolean = false>({
  items,
  filter,
  itemToLabel,
  ...props
}: ComboboxProps<T, M>) {
  const data = React.useMemo(
    () =>
      items?.map((value) => ({
        value,
        label: itemToLabel?.(value) ?? String(value),
      })),
    [items, itemToLabel]
  )
  const options = {
    items: data,
    filter:
      filter === null
        ? false
        : filter &&
          ((item: SDK.ListItem<T>, query: string) => filter(item.value, query)),
    itemToLabel,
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
      className={cn("zen-combobox-trigger", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="zen-combobox-trigger-chevron-down-icon" />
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
      <XIcon className="zen-combobox-clear-xicon" />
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
    <InputGroup className={cn("zen-combobox-input-input-group", className)}>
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
            className="zen-combobox-input-input-group-button"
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
  anchor?: PopupAnchor
}) {
  return (
    <SDK.ComboboxContent
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={resolveAnchor(anchor)}
      data-chips={!!anchor}
      className={cn(popupMotion, "zen-combobox-content", className)}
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
    <SDK.ComboboxList className={cn("zen-combobox-list", className)} {...props}>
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
    <SDK.ComboboxItem className={cn("zen-combobox-item", className)} {...props}>
      {children}
      <SDK.ComboboxItemIndicator
        render={<span className="zen-combobox-item-check" />}
      >
        <CheckIcon className="zen-combobox-item-check-icon" />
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
      className={cn("zen-combobox-group-label", className)}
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
      className={cn("zen-combobox-empty", className)}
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
      className={cn("zen-combobox-separator", className)}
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
      className={cn("zen-combobox-chips", className)}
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
    <SDK.ComboboxChip className={cn("zen-combobox-chip", className)} {...props}>
      {children}
      {showRemove && (
        <SDK.ComboboxChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="zen-combobox-chip-remove"
          data-slot="combobox-chip-remove"
        >
          <XIcon className="zen-combobox-chip-xicon" />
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
      className={cn("zen-combobox-chips-input-combobox-input", className)}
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
