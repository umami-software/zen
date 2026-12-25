"use client"

import * as SDK from "@ui-sdk/react/otp-input"
import { cn } from "cn"
import { MinusIcon } from "lucide-react"
import { type Ref, useCallback } from "react"
import { assignRef } from "@/components/lib/field"
import type { PartProps } from "@/components/lib/parts"

type OTPInputProps = Omit<
  PartProps<typeof SDK.OTPInput>,
  "pattern" | "ref" | "onValueChange" | "onValueCommit" | "textAlign"
> & {
  maxLength: number
  pattern?: string | RegExp
  textAlign?: "left" | "right" | "start" | "end" | "center"
  ref?: Ref<HTMLInputElement>
  containerClassName?: string
  onChange?: (value: string) => void
  onComplete?: (value: string) => void
}

function characterPattern(pattern: string | RegExp): SDK.OTPInputPattern {
  if (
    pattern instanceof RegExp ||
    pattern === "digits" ||
    pattern === "letters" ||
    pattern === "alphanumeric"
  )
    return pattern
  return new RegExp(pattern)
}

function OTPInput({
  ref,
  className,
  containerClassName,
  pattern = /./,
  inputMode = "numeric",
  textAlign,
  onChange,
  onComplete,
  ...props
}: OTPInputProps) {
  const setRoot = useCallback(
    (root: HTMLDivElement | null) => {
      assignRef(
        ref,
        root?.querySelector<HTMLInputElement>(
          '[data-slot="otp-input-control"]'
        ) ?? null
      )
    },
    [ref]
  )
  return (
    <SDK.OTPInput
      {...props}
      ref={setRoot}
      className={cn("zen-otp-input", containerClassName, className)}
      pattern={characterPattern(pattern)}
      inputMode={inputMode}
      textAlign={
        textAlign === "left"
          ? "start"
          : textAlign === "right"
            ? "end"
            : textAlign
      }
      onValueChange={(value) => onChange?.(value)}
      onValueCommit={(value) => onComplete?.(value)}
    />
  )
}

function OTPInputGroup({
  className,
  ...props
}: PartProps<typeof SDK.OTPInputGroup>) {
  return (
    <SDK.OTPInputGroup
      className={cn("zen-otp-input-group", className)}
      {...props}
    />
  )
}

function OTPInputSlot({
  className,
  ...props
}: PartProps<typeof SDK.OTPInputSlot>) {
  return (
    <SDK.OTPInputSlot
      className={cn("zen-otp-input-slot", className)}
      {...props}
    >
      {({ char, hasFakeCaret }) => (
        <>
          {char}
          {hasFakeCaret && <div className="zen-otp-input-slot-caret" />}
        </>
      )}
    </SDK.OTPInputSlot>
  )
}

function OTPInputSeparator({
  className,
  ...props
}: PartProps<typeof SDK.OTPInputSeparator>) {
  return (
    <SDK.OTPInputSeparator
      className={cn("zen-otp-input-separator", className)}
      {...props}
    >
      <MinusIcon />
    </SDK.OTPInputSeparator>
  )
}

export { OTPInput, OTPInputGroup, OTPInputSlot, OTPInputSeparator }
