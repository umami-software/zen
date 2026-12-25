import * as SDK from '@ui-sdk/react/progress';
import type { PartProps } from '@/components/lib/parts';
import { cn } from '@/lib/utils';

export interface ProgressCircleProps extends PartProps<typeof SDK.Progress> {
  showPercentage?: boolean;
}

const RADIUS = 45;
const CIRCUMFERENCE = RADIUS * 2 * Math.PI;

export function ProgressCircle({
  className,
  showPercentage,
  children,
  value,
  min = 0,
  max = 100,
  ...props
}: ProgressCircleProps) {
  // `value == null` puts UI SDK in the indeterminate state.
  const isIndeterminate = value === null || value === undefined;
  const numericValue = isIndeterminate ? min : value;
  const percentage = Math.max(0, Math.min(100, ((numericValue - min) / (max - min)) * 100));
  const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;

  return (
    <SDK.Progress
      {...props}
      data-slot="progress-circle"
      value={value}
      min={min}
      max={max}
      className={cn('zen-progress-circle', className)}
    >
      {children}
      <svg
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn(
          'zen-progress-circle-svg',
          isIndeterminate && 'zen-progress-circle-svg--indeterminate',
        )}
      >
        <circle
          data-slot="progress-circle-track"
          className="zen-progress-circle-track"
          cx="50"
          cy="50"
          r={RADIUS}
        />
        <circle
          data-slot="progress-circle-indicator"
          className="zen-progress-circle-indicator"
          cx="50"
          cy="50"
          r={RADIUS}
          strokeLinecap={isIndeterminate ? 'round' : undefined}
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={isIndeterminate ? CIRCUMFERENCE * 0.75 : offset}
        />
      </svg>
      {showPercentage && !isIndeterminate && (
        <SDK.ProgressValue
          data-slot="progress-circle-value"
          className="zen-progress-circle-value"
        />
      )}
    </SDK.Progress>
  );
}
