import * as SDK from "@ui-sdk/react/dialog"
import { cn } from "cn"
import { XIcon } from "lucide-react"
import type * as React from "react"
import { dialogBackdrop, dialogSurface } from "@/components/lib/overlay"
import type { PartProps } from "@/components/lib/parts"
import { Button } from "@/components/ui/button"

function Dialog({ ...props }: PartProps<typeof SDK.Dialog>) {
  return <SDK.Dialog {...props} />
}

function DialogTrigger({ ...props }: PartProps<typeof SDK.DialogTrigger>) {
  return <SDK.DialogTrigger {...props} />
}

function DialogClose({ ...props }: PartProps<typeof SDK.DialogClose>) {
  return <SDK.DialogClose {...props} />
}

function DialogBackdrop({
  className,
  ...props
}: PartProps<typeof SDK.DialogBackdrop>) {
  return (
    <SDK.DialogBackdrop className={cn(dialogBackdrop, className)} {...props} />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = false,
  ...props
}: PartProps<typeof SDK.DialogContent> & {
  showCloseButton?: boolean
}) {
  return (
    <>
      <DialogBackdrop />
      <SDK.DialogContent
        className={cn(dialogSurface, "zen-dialog-content", className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SDK.DialogClose
            render={
              <Button
                variant="ghost"
                className="zen-dialog-content-button"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="zen-visually-hidden">Close</span>
          </SDK.DialogClose>
        )}
      </SDK.DialogContent>
    </>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("zen-dialog-header", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("zen-dialog-footer", className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <SDK.DialogClose render={<Button variant="outline" />}>
          Close
        </SDK.DialogClose>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  ...props
}: PartProps<typeof SDK.DialogTitle>) {
  return (
    <SDK.DialogTitle className={cn("zen-dialog-title", className)} {...props} />
  )
}

function DialogDescription({
  className,
  ...props
}: PartProps<typeof SDK.DialogDescription>) {
  return (
    <SDK.DialogDescription
      className={cn("zen-dialog-description", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogBackdrop,
  DialogTitle,
  DialogTrigger,
}
