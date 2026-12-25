import * as SDK from "@ui-sdk/react/scroll-area"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"
import { Button } from "@/components/ui/button"

function ScrollArea({
  className,
  children,
  scrollToEnd,
  ...props
}: PartProps<typeof SDK.ScrollArea> & { scrollToEnd?: React.ReactNode }) {
  return (
    <SDK.ScrollArea className={cn("zen-scroll-area", className)} {...props}>
      <SDK.ScrollAreaViewport className="zen-scroll-area-viewport">
        <SDK.ScrollAreaContent>{children}</SDK.ScrollAreaContent>
      </SDK.ScrollAreaViewport>
      <ScrollAreaScrollbar />
      <SDK.ScrollAreaCorner />
      {scrollToEnd && (
        <SDK.ScrollAreaScrollToEnd
          className="zen-scroll-area-scroll-to-end"
          render={<Button size="sm" variant="outline" />}
        >
          {scrollToEnd}
        </SDK.ScrollAreaScrollToEnd>
      )}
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
      className={cn("zen-scroll-area-scrollbar", className)}
      {...props}
    >
      <SDK.ScrollAreaThumb className="zen-scroll-area-thumb" />
    </SDK.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollAreaScrollbar }
