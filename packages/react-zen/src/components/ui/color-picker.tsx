import * as SDK from "@ui-sdk/react/color-picker"
import type { ComponentProps } from "react"

export function ColorPicker({
  children,
  ...props
}: ComponentProps<typeof SDK.ColorPicker>) {
  return (
    <SDK.ColorPicker {...props}>
      {children ?? (
        <>
          <SDK.ColorPickerArea>
            <SDK.ColorPickerAreaThumb />
          </SDK.ColorPickerArea>
          <SDK.ColorPickerSlider channel="hue" aria-label="Hue">
            <SDK.ColorPickerSliderThumb />
          </SDK.ColorPickerSlider>
          <div className="zen-color-picker">
            <SDK.ColorPickerSwatch />
            <SDK.ColorPickerInput aria-label="Color value" />
          </div>
        </>
      )}
    </SDK.ColorPicker>
  )
}
