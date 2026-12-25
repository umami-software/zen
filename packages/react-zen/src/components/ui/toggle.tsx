import * as SDK from "@ui-sdk/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

const toggleVariants = cva("zen-toggle", {
  variants: {
    variant: {
      default: "zen-toggle--variant-default",
      outline: "zen-toggle--variant-outline",
    },
    size: {
      default: "zen-toggle--size-default",
      sm: "zen-toggle--size-sm",
      lg: "zen-toggle--size-lg",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: PartProps<typeof SDK.Toggle> & VariantProps<typeof toggleVariants>) {
  return (
    <SDK.Toggle
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
