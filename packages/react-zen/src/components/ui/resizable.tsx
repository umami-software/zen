import * as SDK from "@ui-sdk/react/resizable"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

export { createResizableController } from "@ui-sdk/react/resizable"

function ResizablePanelGroup({
  className,
  onLayoutChanged,
  onLayoutCommit,
  ...props
}: PartProps<typeof SDK.Resizable> & {
  onLayoutChanged?: (
    layout: number[],
    meta: { isUserInteraction: boolean }
  ) => void
}) {
  return (
    <SDK.Resizable
      className={cn("size-full", className)}
      onLayoutCommit={(layout, details) => {
        onLayoutCommit?.(layout, details)
        onLayoutChanged?.(layout, { isUserInteraction: !!details.event })
      }}
      {...props}
    />
  )
}

// Zen's numeric panel sizes are pixels. The SDK treats numbers as percentages.
type Size = SDK.ResizableSize | `${number}`
function panelSize(size?: Size): SDK.ResizableSize | undefined {
  if (typeof size === "number") return `${size}px`
  if (
    size === undefined ||
    size.endsWith("%") ||
    size.endsWith("px") ||
    size.endsWith("rem")
  )
    return size as SDK.ResizableSize | undefined
  return Number(size)
}

function ResizablePanel({
  defaultSize,
  minSize,
  maxSize,
  collapsedSize,
  ...props
}: Omit<
  PartProps<typeof SDK.ResizablePanel>,
  "defaultSize" | "minSize" | "maxSize" | "collapsedSize"
> & {
  defaultSize?: Size
  minSize?: Size
  maxSize?: Size
  collapsedSize?: Size
}) {
  return (
    <SDK.ResizablePanel
      {...props}
      defaultSize={panelSize(defaultSize)}
      minSize={panelSize(minSize)}
      maxSize={panelSize(maxSize)}
      collapsedSize={panelSize(collapsedSize)}
    />
  )
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: PartProps<typeof SDK.ResizableHandle> & {
  withHandle?: boolean
}) {
  return (
    <SDK.ResizableHandle
      className={cn(
        "relative flex w-px items-center justify-center bg-border ring-offset-background after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-focus focus-visible:outline-hidden aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-6 w-1 shrink-0 rounded-lg bg-border" />
      )}
    </SDK.ResizableHandle>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
