import * as SDK from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"
import { Spinner } from "@/components/Spinner"

const buttonVariants = cva("zen-button", {
  variants: {
    variant: {
      default: "zen-button--variant-default",
      outline: "zen-button--variant-outline",
      secondary: "zen-button--variant-secondary",
      ghost: "zen-button--variant-ghost",
      destructive: "zen-button--variant-destructive",
      link: "zen-button--variant-link",
    },
    size: {
      default: "zen-button--size-default",
      xs: "zen-button--size-xs",
      sm: "zen-button--size-sm",
      lg: "zen-button--size-lg",
      icon: "zen-button--size-icon",
      "icon-xs": "zen-button--size-icon-xs",
      "icon-sm": "zen-button--size-icon-sm",
      "icon-lg": "zen-button--size-icon-lg",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

function Button({
  className,
  variant = "default",
  size = "default",
  onClick,
  loading,
  disabled,
  children,
  ...props
}: Omit<PartProps<typeof SDK.Button>, "onClick"> & {
  loading?: boolean
  onClick?: React.MouseEventHandler<HTMLButtonElement>
} & VariantProps<typeof buttonVariants>) {
  return (
    <SDK.Button
      disabled={disabled || loading}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      onClick={onClick as React.MouseEventHandler<HTMLElement>}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <>
          <Spinner data-icon="inline-start" aria-hidden="true" />
          {children}
        </>
      ) : (
        children
      )}
    </SDK.Button>
  )
}

export { Button, buttonVariants }
