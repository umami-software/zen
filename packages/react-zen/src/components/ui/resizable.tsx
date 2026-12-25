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
      className={cn("zen-resizable-panel-group-resizable", className)}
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
      className={cn("zen-resizable-handle", className)}
      {...props}
    >
      {withHandle && <div className="zen-resizable-handle-grip" />}
    </SDK.ResizableHandle>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
