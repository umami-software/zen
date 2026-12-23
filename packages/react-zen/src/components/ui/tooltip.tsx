import * as SDK from "@ui-sdk/react/tooltip"
import { cn } from "cn"
import { createContext, useContext } from "react"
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
      className={cn(
        "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95",
        className
      )}
      {...props}
    >
      {children}
      <SDK.TooltipArrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" />
    </SDK.TooltipContent>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
