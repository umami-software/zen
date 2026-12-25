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
      className={cn("zen-command", className)}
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
        className={cn("zen-command-dialog-dialog-content", className)}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="zen-visually-hidden">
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
    <div
      data-slot="command-input-wrapper"
      className="zen-command-input-wrapper"
    >
      <InputGroup className="zen-command-input-input-group">
        <SDK.CommandInput
          aria-label={props.placeholder || "Search commands"}
          className={cn("zen-command-input", className)}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="zen-command-input-search-icon" />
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
    <SDK.CommandList className={cn("zen-command-list", className)} {...props} />
  )
}

function CommandEmpty({
  className,
  ...props
}: PartProps<typeof SDK.CommandEmpty>) {
  return (
    <SDK.CommandEmpty
      className={cn("zen-command-empty", className)}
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
    <SDK.CommandGroup className={cn("zen-command-group", className)} {...props}>
      {heading != null && (
        <SDK.CommandGroupLabel className="zen-command-group-label">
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
      className={cn("zen-command-separator", className)}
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
      className={cn("zen-command-item", className)}
      {...props}
    >
      {children}
      <CheckIcon className="zen-command-item-check-icon" />
    </SDK.CommandItem>
  )
}

function CommandShortcut({
  className,
  ...props
}: PartProps<typeof SDK.CommandShortcut>) {
  return (
    <SDK.CommandShortcut
      className={cn("zen-command-shortcut", className)}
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
