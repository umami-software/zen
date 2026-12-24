import type { DrawerProps } from "@ui-sdk/react/drawer"
import * as React from "react"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

type SheetOptions = {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}

// Legacy SheetContent owns options that Drawer needs on the root.
const SheetOptionsContext = React.createContext<React.Dispatch<
  React.SetStateAction<SheetOptions>
> | null>(null)

/** @deprecated Use Drawer with side="right" swipeable={false} showCloseButton. */
function Sheet({ children, ...props }: Omit<DrawerProps, "side">) {
  // Read direct children for server rendering. The effect also covers wrapped
  // content and changes to the options after mount.
  const [options, setOptions] = React.useState<SheetOptions>(() => {
    const content = React.Children.toArray(children).find(
      (child) => React.isValidElement(child) && child.type === SheetContent
    )
    if (!React.isValidElement<SheetOptions>(content)) return {}
    return {
      side: content.props.side,
      showCloseButton: content.props.showCloseButton,
    }
  })
  return (
    <SheetOptionsContext.Provider value={setOptions}>
      <Drawer
        {...props}
        side={options.side ?? "right"}
        swipeable={false}
        showCloseButton={options.showCloseButton ?? true}
      >
        {children}
      </Drawer>
    </SheetOptionsContext.Provider>
  )
}

/** @deprecated Use DrawerContent and move side and showCloseButton to Drawer. */
function SheetContent({
  side,
  showCloseButton,
  ...props
}: React.ComponentProps<typeof DrawerContent> & SheetOptions) {
  const setOptions = React.useContext(SheetOptionsContext)
  React.useLayoutEffect(() => {
    setOptions?.((prev) =>
      prev.side === side && prev.showCloseButton === showCloseButton
        ? prev
        : { side, showCloseButton }
    )
  }, [setOptions, side, showCloseButton])
  return <DrawerContent data-zen="sheet-content" {...props} />
}

export { Sheet, SheetContent }

/** @deprecated Use DrawerTrigger instead. */
export const SheetTrigger = DrawerTrigger
/** @deprecated Use DrawerClose instead. */
export const SheetClose = DrawerClose
/** @deprecated Use DrawerHeader instead. */
export const SheetHeader = DrawerHeader
/** @deprecated Use DrawerFooter instead. */
export const SheetFooter = DrawerFooter
/** @deprecated Use DrawerTitle instead. */
export const SheetTitle = DrawerTitle
/** @deprecated Use DrawerDescription instead. */
export const SheetDescription = DrawerDescription
