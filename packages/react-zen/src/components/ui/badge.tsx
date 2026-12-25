import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { mergeProps, useRender } from "@/components/lib/render"

const badgeVariants = cva("zen-badge", {
  variants: {
    variant: {
      default: "zen-badge--variant-default",
      secondary: "zen-badge--variant-secondary",
      destructive: "zen-badge--variant-destructive",
      outline: "zen-badge--variant-outline",
      ghost: "zen-badge--variant-ghost",
      link: "zen-badge--variant-link",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
