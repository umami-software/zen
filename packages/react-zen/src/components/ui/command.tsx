import * as SDK from "@ui-sdk/react/command"
import { cn } from "cn"
import { CheckIcon, SearchIcon } from "lucide-react"
import * as React from "react"
import type { PartProps } from "@/components/lib/parts"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { InputGroup, InputGroupAddon } from "@/components/ui/input-group"

function Command({
  className,
  filter,
  shouldFilter = true,
  onValueChange,
  loop = false,
  ...props
}: Omit<PartProps<typeof SDK.Command>, "filter" | "onValueChange"> & {
  shouldFilter?: boolean
  filter?:
    | ((value: string, query: string, keywords?: string[]) => number)
    | "fuzzy"
    | "contains"
    | "startsWith"
    | false
  onValueChange?: (value: string) => void
}) {
  return (
    <SDK.Command
      loop={loop}
      onValueChange={(value) => onValueChange?.(value ?? "")}
      filter={
        !shouldFilter
          ? false
          : typeof filter === "function"
            ? (item, query) => filter(item.value, query, item.keywords)
            : filter
      }
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-xl! bg-popover p-1 text-popover-foreground",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0",
          className
        )}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: Omit<PartProps<typeof SDK.CommandInput>, "value" | "defaultValue">) {
  return (
    <div data-slot="command-input-wrapper" className="p-1 pb-0">
      <InputGroup className="h-8! rounded-lg! border-input/30 bg-input/30 shadow-none! *:data-[slot=input-group-addon]:pl-2!">
        <SDK.CommandInput
          aria-label={props.placeholder || "Search commands"}
          className={cn(
            "w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({
  className,
  ...props
}: PartProps<typeof SDK.CommandList>) {
  return (
    <SDK.CommandList
      className={cn(
        "no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none",
        className
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: PartProps<typeof SDK.CommandEmpty>) {
  return (
    <SDK.CommandEmpty
      className={cn("py-6 text-center text-sm", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  heading,
  children,
  ...props
}: PartProps<typeof SDK.CommandGroup> & { heading?: React.ReactNode }) {
  return (
    <SDK.CommandGroup
      className={cn("overflow-hidden p-1 text-foreground", className)}
      {...props}
    >
      {heading != null && (
        <SDK.CommandGroupLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
          {heading}
        </SDK.CommandGroupLabel>
      )}
      {children}
    </SDK.CommandGroup>
  )
}

function CommandSeparator({
  className,
  ...props
}: PartProps<typeof SDK.CommandSeparator>) {
  return (
    <SDK.CommandSeparator
      className={cn("-mx-1 h-px w-auto bg-border", className)}
      {...props}
    />
  )
}

function itemText(children: React.ReactNode): string {
  return React.Children.toArray(children)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number")
        return String(child)
      if (
        React.isValidElement<{ children?: React.ReactNode }>(child) &&
        child.type !== CommandShortcut
      )
        return itemText(child.props.children)
      return ""
    })
    .join("")
}

function CommandItem({
  className,
  children,
  label,
  value,
  onSelect,
  ...props
}: Omit<PartProps<typeof SDK.CommandItem>, "onSelect"> & {
  onSelect?: (value: string) => unknown
}) {
  const id = React.useId()
  const key = value ?? label ?? (itemText(children).trim() || id)
  return (
    <SDK.CommandItem
      value={key}
      label={label ?? key}
      onSelect={() => onSelect?.(key)}
      className={cn(
        "group/command-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted data-highlighted:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-highlighted:**:[svg]:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </SDK.CommandItem>
  )
}

function CommandShortcut({
  className,
  ...props
}: PartProps<typeof SDK.CommandShortcut>) {
  return (
    <SDK.CommandShortcut
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-data-highlighted/command-item:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
