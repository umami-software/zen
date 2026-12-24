import * as SDK from "@ui-sdk/react/drawer"
import { cn } from "cn"
import { XIcon } from "lucide-react"
import * as React from "react"
import type { PartProps } from "@/components/lib/parts"
import { Button } from "@/components/ui/button"

const DrawerContext = React.createContext({
  swipeable: true,
  showHandle: false,
  showCloseButton: false,
  modal: true,
})

type DrawerProps = SDK.DrawerProps & {
  /** Allow touch, mouse and pen drags. Defaults to true. */
  swipeable?: boolean
  /** Add a grab handle when swipeable. */
  showHandle?: boolean
  /** Add a close button in the top-right corner of the panel. */
  showCloseButton?: boolean
  /** @deprecated Use showHandle instead. */
  showSwipeHandle?: boolean
  /** @deprecated Use side instead, with top or bottom for up or down. */
  swipeDirection?: "up" | "down" | "left" | "right"
}

function Drawer({
  modal = true,
  swipeable = true,
  showSwipeHandle,
  showHandle = showSwipeHandle ?? false,
  showCloseButton = false,
  swipeDirection = "down",
  side = swipeDirection === "up"
    ? "top"
    : swipeDirection === "down"
      ? "bottom"
      : swipeDirection,
  driver,
  ...props
}: DrawerProps) {
  // Only the pointer driver honors data-drawer-no-drag on touch screens.
  return (
    <DrawerContext.Provider
      value={{ swipeable, showHandle, showCloseButton, modal: modal === true }}
    >
      <SDK.Drawer
        {...props}
        modal={modal}
        side={side}
        driver={swipeable ? driver : "pointer"}
      />
    </DrawerContext.Provider>
  )
}

function DrawerTrigger({ ...props }: PartProps<typeof SDK.DrawerTrigger>) {
  return <SDK.DrawerTrigger {...props} />
}

function DrawerClose({ ...props }: PartProps<typeof SDK.DrawerClose>) {
  return <SDK.DrawerClose {...props} />
}

function DrawerBackdrop({
  className,
  ...props
}: PartProps<typeof SDK.DrawerBackdrop>) {
  const { swipeable } = React.useContext(DrawerContext)
  return (
    <SDK.DrawerBackdrop
      className={cn(
        "fixed inset-0 z-50",
        swipeable
          ? "bg-black/30"
          : "bg-black/10 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function DrawerHandle({
  className,
  ...props
}: PartProps<typeof SDK.DrawerHandle>) {
  const { swipeable } = React.useContext(DrawerContext)
  if (!swipeable) return null
  return (
    <SDK.DrawerHandle
      aria-label="Resize drawer"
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
  const { swipeable, showHandle, showCloseButton, modal } =
    React.useContext(DrawerContext)
  return (
    <>
      {modal && <DrawerBackdrop />}
      <SDK.DrawerContent
        data-drawer-no-drag={swipeable ? undefined : ""}
        className={cn(
          "group/drawer fixed z-50 flex flex-col overflow-auto overscroll-contain bg-popover text-sm text-popover-foreground shadow-lg outline-none data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-[90dvh] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-[90dvh] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:w-3/4 data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:w-3/4",
          swipeable
            ? "data-[side=bottom]:rounded-t-xl data-[side=top]:rounded-b-xl"
            : "gap-4 bg-clip-padding data-[side=bottom]:border-t data-[side=top]:border-b data-[side=left]:border-r data-[side=right]:border-l data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        {showHandle && <DrawerHandle />}
        {children}
        {showCloseButton && (
          <DrawerClose
            render={
              <Button
                variant="ghost"
                className="absolute top-4 right-4"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DrawerClose>
        )}
      </SDK.DrawerContent>
    </>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  const { swipeable, showCloseButton } = React.useContext(DrawerContext)
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex shrink-0 flex-col p-4",
        swipeable ? "gap-0.5 pb-0 md:gap-1.5" : "gap-1.5",
        showCloseButton && "pr-14",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  const { swipeable } = React.useContext(DrawerContext)
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex shrink-0 flex-col gap-2 p-4",
        swipeable && "pt-0",
        className
      )}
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
  type DrawerProps,
  Drawer,
  DrawerBackdrop,
  DrawerHandle,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}

/** @deprecated Use DrawerBackdrop instead. */
export const DrawerOverlay = DrawerBackdrop
/** @deprecated Use DrawerHandle instead. */
export const DrawerSwipeHandle = DrawerHandle
