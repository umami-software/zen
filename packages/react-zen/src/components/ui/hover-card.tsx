import * as SDK from "@ui-sdk/react/hover-card"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

function HoverCard({ ...props }: PartProps<typeof SDK.HoverCard>) {
  return <SDK.HoverCard {...props} />
}

function HoverCardTrigger({
  ...props
}: PartProps<typeof SDK.HoverCardTrigger>) {
  return <SDK.HoverCardTrigger {...props} />
}

function HoverCardContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 4,
  ...props
}: PartProps<typeof SDK.HoverCardContent>) {
  return (
    <SDK.HoverCardContent
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-64 origin-(--transform-origin) rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        className
      )}
      {...props}
    />
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
