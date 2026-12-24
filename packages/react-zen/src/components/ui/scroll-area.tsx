import * as SDK from "@ui-sdk/react/scroll-area"
import { cn } from "cn"

import type { PartProps } from "@/components/lib/parts"

function ScrollArea({
  className,
  children,
  ...props
}: PartProps<typeof SDK.ScrollArea>) {
  return (
    <SDK.ScrollArea className={cn("relative", className)} {...props}>
      <SDK.ScrollAreaViewport className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1">
        <SDK.ScrollAreaContent>{children}</SDK.ScrollAreaContent>
      </SDK.ScrollAreaViewport>
      <ScrollAreaScrollbar />
      <SDK.ScrollAreaCorner />
    </SDK.ScrollArea>
  )
}

function ScrollAreaScrollbar({
  className,
  orientation = "vertical",
  ...props
}: PartProps<typeof SDK.ScrollAreaScrollbar>) {
  return (
    <SDK.ScrollAreaScrollbar
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <SDK.ScrollAreaThumb className="relative flex-1 rounded-full bg-border" />
    </SDK.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollAreaScrollbar }

/** @deprecated Use ScrollAreaScrollbar instead. */
export const ScrollBar = ScrollAreaScrollbar
