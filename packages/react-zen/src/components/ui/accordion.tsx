import * as SDK from "@ui-sdk/react/accordion"
import { cn } from "cn"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import type { PartProps } from "@/components/lib/parts"

function Accordion({ className, ...props }: PartProps<typeof SDK.Accordion>) {
  return <SDK.Accordion className={cn("zen-accordion", className)} {...props} />
}

function AccordionItem({
  className,
  ...props
}: PartProps<typeof SDK.AccordionItem>) {
  return (
    <SDK.AccordionItem
      className={cn("zen-accordion-item", className)}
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
    <SDK.AccordionHeader className="zen-accordion-header">
      <SDK.AccordionTrigger
        className={cn("zen-accordion-trigger", className)}
        {...props}
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="zen-accordion-trigger-icon"
        />
        <ChevronUpIcon
          data-slot="accordion-trigger-icon"
          className="zen-accordion-trigger-icon-expanded"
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
    <SDK.AccordionPanel className="zen-accordion-panel" {...props}>
      <div className={cn("zen-accordion-panel-inner", className)}>
        {children}
      </div>
    </SDK.AccordionPanel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionPanel }
