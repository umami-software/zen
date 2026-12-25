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
      className={cn("zen-menu-context-trigger", className)}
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
        "zen-menu-content",
        context ? "zen-menu-content--context" : "zen-menu-content--anchored",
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
      className={cn("zen-menu-group-label", className)}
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
      className={cn("zen-menu-item", className)}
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
      className={cn("zen-menu-sub-trigger", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="zen-menu-sub-trigger-chevron-right-icon" />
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
        !context && "zen-menu-sub-content",
        popupMotion,
        "zen-menu-sub-content-surface",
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
      className={cn("zen-menu-checkbox-item", className)}
      checked={checked}
      {...props}
    >
      <span
        className="zen-menu-checkbox-item-indicator"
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
      className={cn("zen-menu-radio-item", className)}
      {...props}
    >
      <span
        className="zen-menu-radio-item-indicator"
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
      className={cn("zen-menu-separator", className)}
      {...props}
    />
  )
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn("zen-menu-shortcut", className)}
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
