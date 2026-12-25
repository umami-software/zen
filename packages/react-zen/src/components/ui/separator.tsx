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
      className={cn("zen-separator", className)}
      {...props}
    />
  )
}

export { Separator }
