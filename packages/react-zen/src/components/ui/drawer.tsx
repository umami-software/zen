import * as SDK from "@ui-sdk/react/drawer"
import { cn } from "cn"
import * as React from "react"
import type { PartProps } from "@/components/lib/parts"

const DrawerContext = React.createContext({
  showSwipeHandle: false,
  modal: true,
})
function Drawer({
  modal = true,
  showSwipeHandle = false,
  swipeDirection = "down",
  ...props
}: Omit<SDK.DrawerProps, "side"> & {
  showSwipeHandle?: boolean
  swipeDirection?: "up" | "down" | "left" | "right"
}) {
  const side =
    swipeDirection === "up"
      ? "top"
      : swipeDirection === "down"
        ? "bottom"
        : swipeDirection
  return (
    <DrawerContext.Provider value={{ showSwipeHandle, modal: modal === true }}>
      <SDK.Drawer modal={modal} side={side} {...props} />
    </DrawerContext.Provider>
  )
}
function DrawerTrigger({ ...props }: PartProps<typeof SDK.DrawerTrigger>) {
  return <SDK.DrawerTrigger {...props} />
}

function DrawerClose({ ...props }: PartProps<typeof SDK.DrawerClose>) {
  return <SDK.DrawerClose {...props} />
}

function DrawerOverlay({
  className,
  ...props
}: PartProps<typeof SDK.DrawerBackdrop>) {
  return (
    <SDK.DrawerBackdrop
      className={cn("fixed inset-0 z-50 bg-black/30", className)}
      {...props}
    />
  )
}
function DrawerSwipeHandle({
  className,
  ...props
}: PartProps<typeof SDK.DrawerHandle>) {
  return (
    <SDK.DrawerHandle
      className={cn(
        "mx-auto my-3 h-1.5 w-16 shrink-0 cursor-grab rounded-full bg-muted-foreground/40 group-data-[side=left]/drawer:my-auto group-data-[side=left]/drawer:h-16 group-data-[side=left]/drawer:w-1.5 group-data-[side=right]/drawer:my-auto group-data-[side=right]/drawer:h-16 group-data-[side=right]/drawer:w-1.5",
        className
      )}
      {...props}
    />
  )
}
function DrawerContent({
  className,
  children,
  ...props
}: PartProps<typeof SDK.DrawerContent>) {
  const { showSwipeHandle, modal } = React.useContext(DrawerContext)
  return (
    <>
      {modal && <DrawerOverlay />}
      <SDK.DrawerContent
        className={cn(
          "group/drawer fixed z-50 flex flex-col overflow-auto overscroll-contain bg-popover text-sm text-popover-foreground shadow-lg outline-none data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[90dvh] data-[side=bottom]:rounded-t-xl data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[90dvh] data-[side=top]:rounded-b-xl data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:w-3/4 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:w-3/4",
          className
        )}
        {...props}
      >
        {showSwipeHandle && <DrawerSwipeHandle />}
        {children}
      </SDK.DrawerContent>
    </>
  )
}
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex shrink-0 flex-col gap-0.5 p-4 pb-0 group-data-[swipe-axis=y]/drawer-popup:text-center md:gap-1.5 md:text-left",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex shrink-0 flex-col gap-2 p-4 pt-0", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: PartProps<typeof SDK.DrawerTitle>) {
  return (
    <SDK.DrawerTitle
      className={cn("font-medium text-foreground", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: PartProps<typeof SDK.DrawerDescription>) {
  return (
    <SDK.DrawerDescription
      className={cn("text-sm text-balance text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerOverlay,
  DrawerSwipeHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
