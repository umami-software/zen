import * as SDK from "@ui-sdk/react/popover"
import { cn } from "cn"
import type * as React from "react"
import { popupMotion, popupSurface } from "@/components/lib/overlay"
import type { PartProps } from "@/components/lib/parts"

function Popover({ ...props }: PartProps<typeof SDK.Popover>) {
  return <SDK.Popover {...props} />
}

function PopoverTrigger({ ...props }: PartProps<typeof SDK.PopoverTrigger>) {
  return <SDK.PopoverTrigger {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: PartProps<typeof SDK.PopoverContent>) {
  return (
    <SDK.PopoverContent
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        popupMotion,
        popupSurface,
        "zen-popover-content",
        className
      )}
      {...props}
    />
  )
}

function PopoverClose(props: PartProps<typeof SDK.PopoverClose>) {
  return <SDK.PopoverClose {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("zen-popover-header", className)}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: PartProps<typeof SDK.PopoverTitle>) {
  return (
    <SDK.PopoverTitle
      className={cn("zen-popover-title", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PartProps<typeof SDK.PopoverDescription>) {
  return (
    <SDK.PopoverDescription
      className={cn("zen-popover-description", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
