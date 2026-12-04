"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/*
 * A segmented control: the items always sit together in one muted track, and a pressed item is
 * raised out of it, styled like an outline Button.
 *
 * In single-select mode the raised pill is one indicator element that slides to the pressed item,
 * like TabsList's. Base UI's ToggleGroup has no Indicator part, so it is measured here. With
 * `multiple`, several items can be pressed at once, so each pressed item paints its own pill.
 */

const toggleGroupClassName =
  "group/toggle-group relative isolate inline-flex w-fit shrink-0 items-center rounded-lg bg-muted p-px text-muted-foreground data-vertical:flex-col data-vertical:items-stretch"

// The track adds 1px on each side, so items are 2px shorter than the matching Button size.
const toggleGroupItemVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent font-medium whitespace-nowrap text-foreground/60 dark:text-muted-foreground transition-[color,background-color,box-shadow] outline-none hover:text-foreground dark:hover:text-foreground focus-visible:z-10 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 aria-pressed:text-foreground dark:aria-pressed:text-foreground motion-reduce:transition-none group-data-vertical/toggle-group:justify-start [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      size: {
        sm: "h-[calc(--spacing(8)-2px)] min-w-[calc(--spacing(8)-2px)] px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "h-[calc(--spacing(9)-2px)] min-w-[calc(--spacing(9)-2px)] px-2.5 text-sm",
        lg: "h-[calc(--spacing(10)-2px)] min-w-[calc(--spacing(10)-2px)] px-3 text-sm",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
)

// The pressed pill is styled like an outline Button. Used directly on items in multi-select
// groups, where there is no single indicator to slide.
const pressedItemClassName =
  "aria-pressed:border-border aria-pressed:bg-background aria-pressed:bg-clip-padding aria-pressed:shadow-xs dark:aria-pressed:border-input dark:aria-pressed:bg-input/30"

const indicatorClassName =
  "pointer-events-none absolute top-0 left-0 rounded-md border border-border bg-background bg-clip-padding opacity-0 shadow-xs data-[active=true]:opacity-100 data-[animate=true]:transition-[translate,width,height] data-[animate=true]:duration-200 data-[animate=true]:ease-out motion-reduce:transition-none dark:border-input dark:bg-input/30"

type ToggleGroupSize = VariantProps<typeof toggleGroupItemVariants>["size"]

const ToggleGroupContext = React.createContext<{
  size?: ToggleGroupSize
  hasIndicator?: boolean
}>({
  size: "default",
  hasIndicator: false,
})

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function ToggleGroupIndicator() {
  const ref = React.useRef<HTMLSpanElement>(null)

  useIsomorphicLayoutEffect(() => {
    const indicator = ref.current
    const group = indicator?.parentElement
    if (!indicator || !group) return

    let frame = 0

    const update = () => {
      const pressed = group.querySelector<HTMLElement>(
        ':scope > [data-slot="toggle-group-item"][aria-pressed="true"]'
      )

      if (!pressed) {
        indicator.dataset.active = "false"
        indicator.dataset.animate = "false"
        return
      }

      // Appearing (first render, or nothing was pressed): jump into place, then slide from here on.
      const appearing = indicator.dataset.active !== "true"
      if (appearing) indicator.dataset.animate = "false"

      indicator.style.width = `${pressed.offsetWidth}px`
      indicator.style.height = `${pressed.offsetHeight}px`
      indicator.style.translate = `${pressed.offsetLeft}px ${pressed.offsetTop}px`
      indicator.dataset.active = "true"

      if (appearing) {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          indicator.dataset.animate = "true"
        })
      }
    }

    const resizeObserver = new ResizeObserver(update)
    const observeItems = () => {
      resizeObserver.disconnect()
      resizeObserver.observe(group)
      for (const item of group.querySelectorAll(
        ':scope > [data-slot="toggle-group-item"]'
      )) {
        resizeObserver.observe(item)
      }
    }

    const mutationObserver = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observeItems()
      update()
    })
    mutationObserver.observe(group, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-pressed"],
    })

    observeItems()
    update()

    return () => {
      cancelAnimationFrame(frame)
      mutationObserver.disconnect()
      resizeObserver.disconnect()
    }
  }, [])

  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="toggle-group-indicator"
      className={indicatorClassName}
    />
  )
}

function ToggleGroup({
  className,
  size = "default",
  orientation = "horizontal",
  // Kept so existing call sites still type-check; the group is always connected now.
  variant: _variant,
  spacing: _spacing,
  multiple = false,
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleGroupItemVariants> & {
    orientation?: "horizontal" | "vertical"
    /** @deprecated No effect: the group always renders as one segmented control. */
    variant?: "default" | "outline" | null
    /** @deprecated No effect: items are always joined. */
    spacing?: number
  }) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-size={size}
      data-orientation={orientation}
      orientation={orientation}
      multiple={multiple}
      // Multi-select pills are separate, so a gap keeps neighbours from reading as one blob.
      className={cn(toggleGroupClassName, multiple && "gap-1", className)}
      {...props}
    >
      {multiple ? null : <ToggleGroupIndicator />}
      <ToggleGroupContext.Provider value={{ size, hasIndicator: !multiple }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  size,
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleGroupItemVariants>) {
  const context = React.useContext(ToggleGroupContext)
  const resolvedSize = size ?? context.size ?? "default"

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-size={resolvedSize}
      className={cn(
        toggleGroupItemVariants({ size: resolvedSize }),
        !context.hasIndicator && pressedItemClassName,
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
