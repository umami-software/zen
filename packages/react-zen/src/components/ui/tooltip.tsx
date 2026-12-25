import * as SDK from "@ui-sdk/react/tooltip"
import { cn } from "cn"
import { createContext, useContext } from "react"
import { popupMotion } from "@/components/lib/overlay"
import type { PartProps } from "@/components/lib/parts"

type Timing = { delay?: number; closeDelay?: number }
const TimingContext = createContext<Timing>({ delay: 0, closeDelay: 0 })
function TooltipProvider({
  children,
  delay = 0,
  closeDelay = 0,
}: Timing & { children?: React.ReactNode }) {
  return (
    <TimingContext.Provider value={{ delay, closeDelay }}>
      {children}
    </TimingContext.Provider>
  )
}
function Tooltip(props: SDK.TooltipProps) {
  const timing = useContext(TimingContext)
  return <SDK.Tooltip {...timing} {...props} />
}
function TooltipTrigger({ ...props }: PartProps<typeof SDK.TooltipTrigger>) {
  return <SDK.TooltipTrigger {...props} />
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: PartProps<typeof SDK.TooltipContent>) {
  return (
    <SDK.TooltipContent
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      className={cn(popupMotion, "zen-tooltip-content", className)}
      {...props}
    >
      {children}
      <SDK.TooltipArrow className="zen-tooltip-content-tooltip-arrow" />
    </SDK.TooltipContent>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
