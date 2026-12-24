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
      className={cn(
        "inline-flex items-center data-disabled:opacity-50 data-disabled:cursor-not-allowed",
        containerClassName,
        className
      )}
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
      className={cn(
        "flex items-center rounded-md has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40",
        className
      )}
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
      className={cn(
        "relative flex size-9 items-center justify-center border-y border-r border-input text-sm shadow-xs transition-all outline-none first:rounded-l-md first:border-l last:rounded-r-md aria-invalid:border-destructive data-active:z-10 data-active:border-ring data-active:ring-3 data-active:ring-ring/50 data-active:aria-invalid:border-destructive data-active:aria-invalid:ring-destructive/20 dark:bg-input/30 dark:data-active:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    >
      {({ char, hasFakeCaret }) => (
        <>
          {char}
          {hasFakeCaret && (
            <div className="pointer-events-none absolute h-4 w-px animate-caret-blink bg-foreground duration-1000" />
          )}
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
      className={cn(
        "flex items-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MinusIcon />
    </SDK.OTPInputSeparator>
  )
}

export { OTPInput, OTPInputGroup, OTPInputSlot, OTPInputSeparator }

/** @deprecated Use OTPInput instead. */
export const InputOTP = OTPInput
/** @deprecated Use OTPInputGroup instead. */
export const InputOTPGroup = OTPInputGroup
/** @deprecated Use OTPInputSlot instead. */
export const InputOTPSlot = OTPInputSlot
/** @deprecated Use OTPInputSeparator instead. */
export const InputOTPSeparator = OTPInputSeparator
