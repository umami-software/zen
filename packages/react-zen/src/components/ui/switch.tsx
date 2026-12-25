import * as SDK from "@ui-sdk/react/switch"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

function Switch({
  className,
  size = "default",
  ...props
}: PartProps<typeof SDK.Switch> & {
  size?: "sm" | "default"
}) {
  return (
    <SDK.Switch
      data-size={size}
      className={cn("zen-switch", className)}
      {...props}
    >
      <SDK.SwitchThumb className="zen-switch-thumb" />
    </SDK.Switch>
  )
}

export { Switch }
