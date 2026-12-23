import * as SDK from "@ui-sdk/react/slider"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: PartProps<typeof SDK.Slider>) {
  const _values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min]

  return (
    <SDK.Slider
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      <SDK.SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SDK.SliderTrack className="relative grow overflow-hidden rounded-full bg-muted select-none data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5">
          <SDK.SliderIndicator className="bg-primary select-none data-horizontal:h-full data-vertical:w-full" />
        </SDK.SliderTrack>
        {Array.from({ length: _values.length }, (_, index) => (
          <SDK.SliderThumb
            // biome-ignore lint/suspicious/noArrayIndexKey: the thumb index is its stable identity while dragging.
            key={index}
            index={index}
            className="block size-4 shrink-0 rounded-full border border-primary bg-white shadow-sm ring-ring/50 transition-[color,box-shadow] select-none hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SDK.SliderControl>
    </SDK.Slider>
  )
}

export { Slider }
