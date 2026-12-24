import * as SDK from "@ui-sdk/react/collapsible"
import type { PartProps } from "@/components/lib/parts"

function Collapsible({ ...props }: PartProps<typeof SDK.Collapsible>) {
  return <SDK.Collapsible {...props} />
}

function CollapsibleTrigger({
  ...props
}: PartProps<typeof SDK.CollapsibleTrigger>) {
  return <SDK.CollapsibleTrigger {...props} />
}

function CollapsiblePanel({
  ...props
}: PartProps<typeof SDK.CollapsiblePanel>) {
  return <SDK.CollapsiblePanel {...props} />
}

export { Collapsible, CollapsibleTrigger, CollapsiblePanel }

/** @deprecated Use CollapsiblePanel instead. */
export const CollapsibleContent = CollapsiblePanel
