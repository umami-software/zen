import * as SDK from "@ui-sdk/react/hover-card"
import { cn } from "cn"
import { popupMotion, popupSurface } from "@/components/lib/overlay"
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
        popupMotion,
        popupSurface,
        "zen-hover-card-content",
        className
      )}
      {...props}
    />
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
