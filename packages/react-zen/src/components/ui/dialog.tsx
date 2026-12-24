import * as SDK from "@ui-sdk/react/dialog"
import { cn } from "cn"
import { XIcon } from "lucide-react"
import type * as React from "react"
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
    <SDK.DialogBackdrop
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/50 duration-100 data-open:animate-in data-open:fade-in-0 data-ending-style:animate-out data-ending-style:fade-out-0",
        className
      )}
      {...props}
    />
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
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-xl bg-popover p-6 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-md data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SDK.DialogClose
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
      className={cn("flex flex-col gap-2", className)}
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
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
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
    <SDK.DialogTitle
      className={cn("leading-none font-medium", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: PartProps<typeof SDK.DialogDescription>) {
  return (
    <SDK.DialogDescription
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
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

/** @deprecated Use DialogBackdrop instead. */
export const DialogOverlay = DialogBackdrop
