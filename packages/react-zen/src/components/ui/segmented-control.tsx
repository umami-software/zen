import * as SDK from "@ui-sdk/react/segmented-control"
import {
  Children,
  type ComponentProps,
  isValidElement,
  type ReactNode,
} from "react"

export {
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control"

export type SegmentedControlProps<T extends string = string> = ComponentProps<
  typeof SDK.SegmentedControl<T>
> & {
  size?: "sm" | "default" | "lg"
}

function withIndicator(children: ReactNode) {
  // Allow an explicit indicator for custom styling or rendering.
  const custom = Children.toArray(children).some(
    (child) =>
      isValidElement(child) && child.type === SDK.SegmentedControlIndicator
  )
  if (custom) return children
  return (
    <>
      <SDK.SegmentedControlIndicator />
      {children}
    </>
  )
}

export function SegmentedControl<T extends string = string>({
  size = "default",
  children,
  ...props
}: SegmentedControlProps<T>) {
  return (
    <SDK.SegmentedControl<T> {...props} data-size={size}>
      {typeof children === "function"
        ? (state) => withIndicator(children(state))
        : withIndicator(children)}
    </SDK.SegmentedControl>
  )
}
