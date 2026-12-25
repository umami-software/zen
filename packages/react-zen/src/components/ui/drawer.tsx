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
}

function Drawer({
  modal = true,
  swipeable = true,
  showHandle = false,
  showCloseButton = false,
  side = "bottom",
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
        "zen-drawer-backdrop",
        swipeable
          ? "zen-drawer-backdrop--swipeable"
          : "zen-drawer-backdrop--fixed",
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
      className={cn("zen-drawer-handle", className)}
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
          "zen-drawer-content",
          swipeable
            ? "zen-drawer-content--swipeable"
            : "zen-drawer-content--fixed",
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
                className="zen-drawer-content-button"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="zen-visually-hidden">Close</span>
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
        "zen-drawer-header",
        swipeable ? "zen-drawer-header--swipeable" : "zen-drawer-header--fixed",
        showCloseButton && "zen-drawer-header--closable",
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
        "zen-drawer-footer",
        swipeable && "zen-drawer-footer--swipeable",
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
    <SDK.DrawerTitle className={cn("zen-drawer-title", className)} {...props} />
  )
}

function DrawerDescription({
  className,
  ...props
}: PartProps<typeof SDK.DrawerDescription>) {
  return (
    <SDK.DrawerDescription
      className={cn("zen-drawer-description", className)}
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
