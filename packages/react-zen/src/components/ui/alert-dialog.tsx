import * as SDK from "@ui-sdk/react/alert-dialog"
import { cn } from "cn"
import * as React from "react"
import { dialogBackdrop, dialogSurface } from "@/components/lib/overlay"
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
      className={cn(dialogBackdrop, className)}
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
        className={cn(dialogSurface, "zen-alert-dialog-content", className)}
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
      className={cn("zen-alert-dialog-header", className)}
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
      className={cn("zen-alert-dialog-footer", className)}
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
      className={cn("zen-alert-dialog-media", className)}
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
      className={cn("zen-alert-dialog-title", className)}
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
      className={cn("zen-alert-dialog-description", className)}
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
