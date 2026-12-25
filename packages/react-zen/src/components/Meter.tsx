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
    <SDK.Meter {...props} data-slot="meter" className={cn('zen-meter', className)}>
      {(label || showValue) && (
        <div data-slot="meter-header" className="zen-meter-header">
          {label && (
            <SDK.MeterLabel data-slot="meter-label" className="zen-meter-label">
              {label}
            </SDK.MeterLabel>
          )}
          {showValue && <SDK.MeterValue data-slot="meter-value" className="zen-meter-value" />}
        </div>
      )}
      <SDK.MeterTrack data-slot="meter-track" className="zen-meter-track">
        <SDK.MeterIndicator data-slot="meter-indicator" className="zen-meter-indicator" />
      </SDK.MeterTrack>
    </SDK.Meter>
  );
}
