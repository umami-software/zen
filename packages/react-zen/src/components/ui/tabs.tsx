import * as SDK from "@ui-sdk/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: PartProps<typeof SDK.Tabs>) {
  return (
    <SDK.Tabs
      activation="automatic"
      orientation={orientation}
      className={cn("zen-tabs", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva("zen-tabs-list", {
  variants: {
    variant: {
      default: "zen-tabs-list--variant-default",
      line: "zen-tabs-list--variant-line",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

function TabsList({
  className,
  variant = "default",
  ...props
}: PartProps<typeof SDK.TabsList> & VariantProps<typeof tabsListVariants>) {
  return (
    <SDK.TabsList
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTab({ className, ...props }: PartProps<typeof SDK.TabsTab>) {
  return <SDK.TabsTab className={cn("zen-tabs-tab", className)} {...props} />
}

function TabsPanel({ className, ...props }: PartProps<typeof SDK.TabsPanel>) {
  return (
    <SDK.TabsPanel className={cn("zen-tabs-panel", className)} {...props} />
  )
}

export { Tabs, TabsList, TabsTab, TabsPanel, tabsListVariants }
