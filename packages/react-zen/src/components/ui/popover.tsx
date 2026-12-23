import * as SDK from "@ui-sdk/react/popover"
import { cn } from "cn"

import type * as React from "react"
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
        "z-50 flex w-72 origin-(--transform-origin) flex-col gap-4 rounded-md bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        className
      )}
      {...props}
    />
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({
  className,
  ...props
}: PartProps<typeof SDK.PopoverTitle>) {
  return (
    <SDK.PopoverTitle className={cn("font-medium", className)} {...props} />
  )
}

function PopoverDescription({
  className,
  ...props
}: PartProps<typeof SDK.PopoverDescription>) {
  return (
    <SDK.PopoverDescription
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
