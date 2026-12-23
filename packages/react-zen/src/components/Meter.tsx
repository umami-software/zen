import * as SDK from '@ui-sdk/react/meter';
import type { ReactNode } from 'react';
import type { PartProps } from '@/components/lib/parts';
import { cn } from '@/lib/utils';

export interface MeterProps extends PartProps<typeof SDK.Meter> {
  label?: ReactNode;
  showValue?: boolean;
}

export function Meter({ label, showValue, className, ...props }: MeterProps) {
  return (
    <SDK.Meter {...props} data-slot="meter" className={cn('flex w-full flex-col gap-3', className)}>
      {(label || showValue) && (
        <div data-slot="meter-header" className="flex items-center justify-between gap-3">
          {label && (
            <SDK.MeterLabel data-slot="meter-label" className="text-sm font-medium">
              {label}
            </SDK.MeterLabel>
          )}
          {showValue && (
            <SDK.MeterValue
              data-slot="meter-value"
              className="ml-auto text-sm text-muted-foreground tabular-nums"
            />
          )}
        </div>
      )}
      <SDK.MeterTrack
        data-slot="meter-track"
        className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <SDK.MeterIndicator
          data-slot="meter-indicator"
          className="h-full bg-primary transition-all"
        />
      </SDK.MeterTrack>
    </SDK.Meter>
  );
}
