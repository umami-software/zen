import * as SDK from "@ui-sdk/react/menu"
import { Menubar as SDKMenubar } from "@ui-sdk/react/menubar"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"
import type * as React from "react"
import type { PartProps } from "@/components/lib/parts"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"

function Menubar({ className, ...props }: PartProps<typeof SDKMenubar>) {
  return (
    <SDKMenubar
      className={cn("zen-menubar-sdkmenubar", className)}
      {...props}
    />
  )
}

function MenubarMenu({ ...props }: React.ComponentProps<typeof Menu>) {
  return <Menu {...props} />
}

function MenubarGroup({ ...props }: React.ComponentProps<typeof MenuGroup>) {
  return <MenuGroup data-zen="menubar-group" {...props} />
}

function MenubarTrigger({
  className,
  ...props
}: React.ComponentProps<typeof MenuTrigger>) {
  return (
    <MenuTrigger
      data-zen="menubar-trigger"
      className={cn("zen-menubar-trigger-menu-trigger", className)}
      {...props}
    />
  )
}

function MenubarContent({
  className,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof MenuContent>) {
  return (
    <MenuContent
      data-zen="menubar-content"
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={cn("zen-menubar-content-menu-content", className)}
      {...props}
    />
  )
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenuItem>) {
  return (
    <MenuItem
      data-zen="menubar-item"
      data-inset={inset}
      data-variant={variant}
      className={cn("zen-menubar-item-menu-item", className)}
      {...props}
    />
  )
}

function MenubarCheckboxItem({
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
      className={cn("zen-menubar-checkbox-item-menu-checkbox-item", className)}
      checked={checked}
      {...props}
    >
      <span className="zen-menubar-checkbox-item">
        <SDK.MenuItemIndicator>
          <CheckIcon />
        </SDK.MenuItemIndicator>
      </span>
      {children}
    </SDK.MenuCheckboxItem>
  )
}

function MenubarRadioGroup({
  ...props
}: React.ComponentProps<typeof MenuRadioGroup>) {
  return <MenuRadioGroup data-zen="menubar-radio-group" {...props} />
}

function MenubarRadioItem({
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
      className={cn("zen-menubar-radio-item-menu-radio-item", className)}
      {...props}
    >
      <span className="zen-menubar-radio-item">
        <SDK.MenuItemIndicator>
          <CheckIcon />
        </SDK.MenuItemIndicator>
      </span>
      {children}
    </SDK.MenuRadioItem>
  )
}

function MenubarGroupLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenuGroupLabel> & {
  inset?: boolean
}) {
  return (
    <MenuGroupLabel
      data-zen="menubar-label"
      data-inset={inset}
      className={cn("zen-menubar-group-label-menu-group-label", className)}
      {...props}
    />
  )
}

function MenubarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparator>) {
  return (
    <MenuSeparator
      data-zen="menubar-separator"
      className={cn("zen-menubar-separator-menu-separator", className)}
      {...props}
    />
  )
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<typeof MenuShortcut>) {
  return (
    <MenuShortcut
      data-zen="menubar-shortcut"
      className={cn("zen-menubar-shortcut-menu-shortcut", className)}
      {...props}
    />
  )
}

function MenubarSub({ ...props }: React.ComponentProps<typeof MenuSub>) {
  return <MenuSub {...props} />
}

function MenubarSubTrigger({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenuSubTrigger> & {
  inset?: boolean
}) {
  return (
    <MenuSubTrigger
      data-zen="menubar-sub-trigger"
      data-inset={inset}
      className={cn("zen-menubar-sub-trigger-menu-sub-trigger", className)}
      {...props}
    />
  )
}

function MenubarSubContent({
  className,
  ...props
}: React.ComponentProps<typeof MenuSubContent>) {
  return (
    <MenuSubContent
      data-zen="menubar-sub-content"
      className={cn("zen-menubar-sub-content-menu-sub-content", className)}
      {...props}
    />
  )
}

export {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarGroupLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
}
