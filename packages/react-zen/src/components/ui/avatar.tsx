import * as SDK from "@ui-sdk/react/avatar"
import { cn } from "cn"
import type * as React from "react"
import type { PartProps } from "@/components/lib/parts"

function Avatar({
  className,
  size = "default",
  ...props
}: PartProps<typeof SDK.Avatar> & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <SDK.Avatar
      data-size={size}
      className={cn("zen-avatar", className)}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  ...props
}: PartProps<typeof SDK.AvatarImage>) {
  return (
    <SDK.AvatarImage className={cn("zen-avatar-image", className)} {...props} />
  )
}

function AvatarFallback({
  className,
  ...props
}: PartProps<typeof SDK.AvatarFallback>) {
  return (
    <SDK.AvatarFallback
      className={cn("zen-avatar-fallback", className)}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn("zen-avatar-badge", className)}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn("zen-avatar-group", className)}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn("zen-avatar-group-count", className)}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
