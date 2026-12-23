import * as SDK from "@ui-sdk/react/separator"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: PartProps<typeof SDK.Separator>) {
  return (
    <SDK.Separator
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
