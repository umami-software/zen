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
      className={cn("zen-checkbox", className)}
      {...props}
    >
      <SDK.CheckboxIndicator className="zen-checkbox-indicator">
        {({ indeterminate }) => (indeterminate ? <MinusIcon /> : <CheckIcon />)}
      </SDK.CheckboxIndicator>
    </SDK.Checkbox>
  )
}

export { Checkbox }
