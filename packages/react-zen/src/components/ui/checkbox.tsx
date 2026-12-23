import * as SDK from "@ui-sdk/react/checkbox"
import { cn } from "cn"
import { CheckIcon, MinusIcon } from "lucide-react"
import type { PartProps } from "@/components/lib/parts"

function Checkbox({
  className,
  indeterminate,
  checked,
  onCheckedChange,
  ...props
}: Omit<PartProps<typeof SDK.Checkbox>, "onCheckedChange"> & {
  indeterminate?: boolean
  onCheckedChange?: (
    checked: boolean,
    details: Parameters<
      NonNullable<React.ComponentProps<typeof SDK.Checkbox>["onCheckedChange"]>
    >[1]
  ) => void
}) {
  return (
    <SDK.Checkbox
      checked={indeterminate ? "indeterminate" : checked}
      onCheckedChange={(next, details) =>
        onCheckedChange?.(next === true, details)
      }
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input shadow-xs transition-shadow outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-indeterminate:bg-primary data-indeterminate:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <SDK.CheckboxIndicator className="grid place-content-center text-current transition-none [&>svg]:size-3.5">
        {({ indeterminate }) => (indeterminate ? <MinusIcon /> : <CheckIcon />)}
      </SDK.CheckboxIndicator>
    </SDK.Checkbox>
  )
}

export { Checkbox }
