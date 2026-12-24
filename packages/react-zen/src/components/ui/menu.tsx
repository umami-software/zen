import * as SDK from "@ui-sdk/react/menu"
import { cn } from "cn"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import type { PartProps } from "@/components/lib/parts"

const ContextPlacement = React.createContext(false)

function isContextEvent(event: Event) {
  if (event.type === "contextmenu") return true
  // A long press can open the context trigger without a contextmenu event.
  if (!(event.target instanceof Element)) return false
  const trigger = event.target.closest(
    '[data-slot="menu-trigger"], [data-slot="menu-context-trigger"]'
  )
  return trigger?.getAttribute("data-slot") === "menu-context-trigger"
}

function Menu({ onOpenChange, ...props }: PartProps<typeof SDK.Menu>) {
  // A controlled or initially open menu can render before any trigger event.
  const [context, setContext] = React.useState(() =>
    React.Children.toArray(props.children).some(
      (child) =>
        React.isValidElement(child) && child.type === MenuContextTrigger
    )
  )
  return (
    <ContextPlacement.Provider value={context}>
      <SDK.Menu
        {...props}
        onOpenChange={(open, details) => {
          onOpenChange?.(open, details)
          if (!open || details.canceled || !details.event) return
          setContext(isContextEvent(details.event))
        }}
      />
    </ContextPlacement.Provider>
  )
}

function MenuTrigger({ ...props }: PartProps<typeof SDK.MenuTrigger>) {
  return <SDK.MenuTrigger {...props} />
}

function MenuContextTrigger({
  className,
  ...props
}: PartProps<typeof SDK.MenuContextTrigger>) {
  return (
    <SDK.MenuContextTrigger
      className={cn("select-none", className)}
      {...props}
    />
  )
}

function MenuContent({
  align = "start",
  alignOffset,
  side,
  sideOffset,
  className,
  ...props
}: PartProps<typeof SDK.MenuContent>) {
  const context = React.useContext(ContextPlacement)
  return (
    <SDK.MenuContent
      align={align}
      alignOffset={alignOffset ?? (context ? 4 : 0)}
      side={side ?? (context ? "right" : "bottom")}
      sideOffset={sideOffset ?? (context ? 0 : 4)}
      className={cn(
        "z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-closed:overflow-hidden data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        context ? "min-w-36" : "w-(--anchor-width) min-w-32",
        className
      )}
      {...props}
    />
  )
}

function MenuGroup({ ...props }: PartProps<typeof SDK.MenuGroup>) {
  return <SDK.MenuGroup {...props} />
}

function MenuGroupLabel({
  className,
  inset,
  ...props
}: PartProps<typeof SDK.MenuGroupLabel> & {
  inset?: boolean
}) {
  return (
    <SDK.MenuGroupLabel
      data-inset={inset}
      className={cn(
        "px-2 py-1.5 text-xs font-medium text-muted-foreground data-inset:pl-8",
        className
      )}
      {...props}
    />
  )
}

function MenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: PartProps<typeof SDK.MenuItem> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <SDK.MenuItem
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/menu-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function MenuSub({ ...props }: PartProps<typeof SDK.MenuSub>) {
  return <SDK.MenuSub {...props} />
}

function MenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: PartProps<typeof SDK.MenuSubTrigger> & {
  inset?: boolean
}) {
  return (
    <SDK.MenuSubTrigger
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-8 data-open:bg-accent data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto" />
    </SDK.MenuSubTrigger>
  )
}

function MenuSubContent({
  align = "start",
  alignOffset,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}: PartProps<typeof SDK.MenuSubContent>) {
  const context = React.useContext(ContextPlacement)
  return (
    <SDK.MenuSubContent
      data-zen={
        context ? "context-menu-sub-content" : "dropdown-menu-sub-content"
      }
      className={cn(
        !context && "w-auto min-w-[96px]",
        "rounded-md bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        className
      )}
      align={align}
      alignOffset={alignOffset ?? (context ? undefined : -3)}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function MenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: PartProps<typeof SDK.MenuCheckboxItem> & {
  inset?: boolean
}) {
  return (
    <SDK.MenuCheckboxItem
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <SDK.MenuItemIndicator>
          <CheckIcon />
        </SDK.MenuItemIndicator>
      </span>
      {children}
    </SDK.MenuCheckboxItem>
  )
}

function MenuRadioGroup({ ...props }: PartProps<typeof SDK.MenuRadioGroup>) {
  return <SDK.MenuRadioGroup {...props} />
}

function MenuRadioItem({
  className,
  children,
  inset,
  ...props
}: PartProps<typeof SDK.MenuRadioItem> & {
  inset?: boolean
}) {
  return (
    <SDK.MenuRadioItem
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <SDK.MenuItemIndicator>
          <CheckIcon />
        </SDK.MenuItemIndicator>
      </span>
      {children}
    </SDK.MenuRadioItem>
  )
}

function MenuSeparator({
  className,
  ...props
}: PartProps<typeof SDK.MenuSeparator>) {
  return (
    <SDK.MenuSeparator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  const context = React.useContext(ContextPlacement)
  return (
    <span
      data-slot={context ? "context-menu-shortcut" : "dropdown-menu-shortcut"}
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-focus/menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Menu,
  MenuTrigger,
  MenuContextTrigger,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubTrigger,
  MenuSubContent,
}

/** @deprecated Use Menu instead. */
export const DropdownMenu = Menu
/** @deprecated Use MenuTrigger instead. */
export const DropdownMenuTrigger = MenuTrigger
/** @deprecated Use MenuContent instead. */
export const DropdownMenuContent = MenuContent
/** @deprecated Use MenuGroup instead. */
export const DropdownMenuGroup = MenuGroup
/** @deprecated Use MenuGroupLabel instead. */
export const DropdownMenuLabel = MenuGroupLabel
/** @deprecated Use MenuItem instead. */
export const DropdownMenuItem = MenuItem
/** @deprecated Use MenuCheckboxItem instead. */
export const DropdownMenuCheckboxItem = MenuCheckboxItem
/** @deprecated Use MenuRadioGroup instead. */
export const DropdownMenuRadioGroup = MenuRadioGroup
/** @deprecated Use MenuRadioItem instead. */
export const DropdownMenuRadioItem = MenuRadioItem
/** @deprecated Use MenuSeparator instead. */
export const DropdownMenuSeparator = MenuSeparator
/** @deprecated Use MenuShortcut instead. */
export const DropdownMenuShortcut = MenuShortcut
/** @deprecated Use MenuSub instead. */
export const DropdownMenuSub = MenuSub
/** @deprecated Use MenuSubTrigger instead. */
export const DropdownMenuSubTrigger = MenuSubTrigger
/** @deprecated Use MenuSubContent instead. */
export const DropdownMenuSubContent = MenuSubContent
/** @deprecated Use Menu instead. */
export const ContextMenu = Menu
/** @deprecated Use MenuContextTrigger instead. */
export const ContextMenuTrigger = MenuContextTrigger
/** @deprecated Use MenuContent instead. */
export const ContextMenuContent = MenuContent
/** @deprecated Use MenuGroup instead. */
export const ContextMenuGroup = MenuGroup
/** @deprecated Use MenuGroupLabel instead. */
export const ContextMenuLabel = MenuGroupLabel
/** @deprecated Use MenuItem instead. */
export const ContextMenuItem = MenuItem
/** @deprecated Use MenuCheckboxItem instead. */
export const ContextMenuCheckboxItem = MenuCheckboxItem
/** @deprecated Use MenuRadioGroup instead. */
export const ContextMenuRadioGroup = MenuRadioGroup
/** @deprecated Use MenuRadioItem instead. */
export const ContextMenuRadioItem = MenuRadioItem
/** @deprecated Use MenuSeparator instead. */
export const ContextMenuSeparator = MenuSeparator
/** @deprecated Use MenuShortcut instead. */
export const ContextMenuShortcut = MenuShortcut
/** @deprecated Use MenuSub instead. */
export const ContextMenuSub = MenuSub
/** @deprecated Use MenuSubTrigger instead. */
export const ContextMenuSubTrigger = MenuSubTrigger
/** @deprecated Use MenuSubContent instead. */
export const ContextMenuSubContent = MenuSubContent
