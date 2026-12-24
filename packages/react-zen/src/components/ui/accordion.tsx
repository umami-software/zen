import * as SDK from "@ui-sdk/react/accordion"
import { cn } from "cn"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import type { PartProps } from "@/components/lib/parts"

function Accordion({ className, ...props }: PartProps<typeof SDK.Accordion>) {
  return (
    <SDK.Accordion
      className={cn("flex w-full flex-col data-horizontal:flex-row", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: PartProps<typeof SDK.AccordionItem>) {
  return (
    <SDK.AccordionItem
      className={cn("not-last:border-b", className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: PartProps<typeof SDK.AccordionTrigger>) {
  return (
    <SDK.AccordionHeader className="flex">
      <SDK.AccordionTrigger
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-md border border-transparent py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:after:border-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
          className
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
        />
        <ChevronUpIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
        />
      </SDK.AccordionTrigger>
    </SDK.AccordionHeader>
  )
}

function AccordionPanel({
  className,
  children,
  ...props
}: PartProps<typeof SDK.AccordionPanel>) {
  return (
    <SDK.AccordionPanel
      className="overflow-hidden text-sm h-(--accordion-panel-height) motion-safe:transition-[height] data-starting-style:h-0 data-ending-style:h-0"
      {...props}
    >
      <div
        className={cn(
          "pt-0 pb-4 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </SDK.AccordionPanel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionPanel }

/** @deprecated Use AccordionPanel instead. */
export const AccordionContent = AccordionPanel
