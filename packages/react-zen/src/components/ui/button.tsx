import * as SDK from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"
import { Spinner } from "@/components/Spinner"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-focus focus-visible:ring-3 focus-visible:ring-focus/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-3 aria-invalid:ring-danger/20 dark:aria-invalid:border-danger/50 dark:aria-invalid:ring-danger/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-accent text-on-accent hover:bg-accent-hover",
        outline:
          "border-default bg-base shadow-xs hover:bg-hover hover:text-default aria-expanded:bg-muted aria-expanded:text-default dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-muted text-on-muted hover:bg-[color-mix(in_oklch,var(--surface-muted),var(--text-default)_5%)] aria-expanded:bg-muted aria-expanded:text-on-muted",
        ghost:
          "hover:bg-hover hover:text-default aria-expanded:bg-muted aria-expanded:text-default dark:hover:bg-hover/50",
        destructive:
          "bg-danger-tint text-on-danger-tint hover:bg-danger/20 focus-visible:border-danger/40 focus-visible:ring-danger/20 dark:hover:bg-danger/30 dark:focus-visible:ring-danger/40",
        link: "text-accent underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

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
