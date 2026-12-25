import * as SDK from "@ui-sdk/react/menu"
import { cn } from "cn"
import { CheckIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { popupMotion } from "@/components/lib/overlay"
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
        popupMotion,
        "z-50 max-h-(--available-height) origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-closed:overflow-hidden",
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
      data-zen="menu-sub-content"
      className={cn(
        !context && "w-auto min-w-[96px]",
        popupMotion,
        "rounded-md bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100",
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
        data-slot="menu-checkbox-item-indicator"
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
        data-slot="menu-radio-item-indicator"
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
  return (
    <span
      data-slot="menu-shortcut"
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
