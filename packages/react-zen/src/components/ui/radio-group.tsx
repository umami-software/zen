import * as SDK from "@ui-sdk/react/radio"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

function RadioGroup({ className, ...props }: PartProps<typeof SDK.RadioGroup>) {
  return (
    <SDK.RadioGroup className={cn("zen-radio-group", className)} {...props} />
  )
}

function Radio({ className, ...props }: PartProps<typeof SDK.Radio>) {
  return (
    <SDK.Radio className={cn("zen-radio", className)} {...props}>
      <SDK.RadioIndicator className="zen-radio-indicator">
        <span className="zen-radio-dot" />
      </SDK.RadioIndicator>
    </SDK.Radio>
  )
}

export { RadioGroup, Radio }
