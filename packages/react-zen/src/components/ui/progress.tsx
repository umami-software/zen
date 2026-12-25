import * as SDK from "@ui-sdk/react/progress"
import { cn } from "cn"
import type { PartProps } from "@/components/lib/parts"
import { ProgressCircle } from "@/components/ProgressCircle"

function Progress({
  className,
  children,
  value,
  variant = "linear",
  showPercentage,
  ...props
}: PartProps<typeof SDK.Progress> & {
  variant?: "linear" | "circular"
  showPercentage?: boolean
}) {
  if (variant === "circular") {
    return (
      <ProgressCircle
        {...props}
        value={value}
        className={className}
        showPercentage={showPercentage}
      >
        {children}
      </ProgressCircle>
    )
  }
  return (
    <SDK.Progress
      value={value}
      data-slot="progress"
      className={cn("zen-progress", className)}
      {...props}
    >
      {children}
      {showPercentage && value != null && <ProgressValue />}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </SDK.Progress>
  )
}

function ProgressTrack({
  className,
  ...props
}: PartProps<typeof SDK.ProgressTrack>) {
  return (
    <SDK.ProgressTrack
      className={cn("zen-progress-track", className)}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: PartProps<typeof SDK.ProgressIndicator>) {
  return (
    <SDK.ProgressIndicator
      className={cn("zen-progress-indicator", className)}
      {...props}
    />
  )
}

function ProgressLabel({
  className,
  ...props
}: PartProps<typeof SDK.ProgressLabel>) {
  return (
    <SDK.ProgressLabel
      className={cn("zen-progress-label", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({
  className,
  ...props
}: PartProps<typeof SDK.ProgressValue>) {
  return (
    <SDK.ProgressValue
      className={cn("zen-progress-value", className)}
      data-slot="progress-value"
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
