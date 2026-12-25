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
      className={cn("zen-slider", className)}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      <SDK.SliderControl className="zen-slider-control">
        <SDK.SliderTrack className="zen-slider-track">
          <SDK.SliderIndicator className="zen-slider-indicator" />
        </SDK.SliderTrack>
        {Array.from({ length: _values.length }, (_, index) => (
          <SDK.SliderThumb
            // biome-ignore lint/suspicious/noArrayIndexKey: the thumb index is its stable identity while dragging.
            key={index}
            index={index}
            className="zen-slider-thumb"
          />
        ))}
      </SDK.SliderControl>
    </SDK.Slider>
  )
}

export { Slider }
