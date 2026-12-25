import * as SDK from "@ui-sdk/react/alert-dialog"
import { cn } from "cn"

import * as React from "react"
import type { PartProps } from "@/components/lib/parts"

import { Button } from "@/components/ui/button"

export type AlertDialogProps = PartProps<typeof SDK.AlertDialog> & {
  /** Close on backdrop clicks. Defaults to true. */
  closeOnOutsidePress?: boolean
}

function AlertDialog({
  closeOnOutsidePress = true,
  controller,
  onDismissAttempt,
  ...props
}: AlertDialogProps) {
  const [localController] = React.useState(() =>
    SDK.createAlertDialogController()
  )
  const dialog = controller ?? localController

  return (
    <SDK.AlertDialog
      {...props}
      controller={dialog}
      onDismissAttempt={(details) => {
        // The SDK always refuses outside presses on alerts. Treat them like Cancel.
        if (
          details.reason === "outside-press" &&
          closeOnOutsidePress &&
          props.dismissible !== false
        ) {
          dialog.close({ reason: "close-press", event: details.event })
          return
        }
        onDismissAttempt?.(details)
      }}
    />
  )
}

function AlertDialogTrigger({
  ...props
}: PartProps<typeof SDK.AlertDialogTrigger>) {
  return <SDK.AlertDialogTrigger {...props} />
}

function AlertDialogBackdrop({
  className,
  ...props
}: PartProps<typeof SDK.AlertDialogBackdrop>) {
  return (
    <SDK.AlertDialogBackdrop
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/50 duration-100 data-open:animate-in data-open:fade-in-0 data-ending-style:animate-out data-ending-style:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  size = "default",
  ...props
}: PartProps<typeof SDK.AlertDialogContent> & {
  size?: "default" | "sm"
}) {
  return (
    <>
      <AlertDialogBackdrop />
      <SDK.AlertDialogContent
        data-size={size}
        className={cn(
          "group/alert-dialog-content fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-6 rounded-xl bg-popover p-6 text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
          className
        )}
        {...props}
      />
    </>
  )
}

function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center has-data-[slot=alert-dialog-media]:grid-rows-[auto_auto_1fr] has-data-[slot=alert-dialog-media]:gap-x-6 sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left sm:group-data-[size=default]/alert-dialog-content:has-data-[slot=alert-dialog-media]:grid-rows-[auto_1fr]",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn(
        "mb-2 inline-flex size-16 items-center justify-center rounded-md bg-muted sm:group-data-[size=default]/alert-dialog-content:row-span-2 *:[svg:not([class*='size-'])]:size-8",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({
  className,
  ...props
}: PartProps<typeof SDK.AlertDialogTitle>) {
  return (
    <SDK.AlertDialogTitle
      className={cn(
        "text-lg font-medium sm:group-data-[size=default]/alert-dialog-content:group-has-data-[slot=alert-dialog-media]/alert-dialog-content:col-start-2",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: PartProps<typeof SDK.AlertDialogDescription>) {
  return (
    <SDK.AlertDialogDescription
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dialog-action"
      className={cn(className)}
      {...props}
    />
  )
}

function AlertDialogCancel({
  className,
  variant = "outline",
  size = "default",
  ...props
}: PartProps<typeof SDK.AlertDialogClose> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <SDK.AlertDialogClose
      className={cn(className)}
      render={<Button variant={variant} size={size} />}
      {...props}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogBackdrop,
  AlertDialogTitle,
  AlertDialogTrigger,
}

/** @deprecated Use AlertDialogBackdrop instead. */
export const AlertDialogOverlay = AlertDialogBackdrop
