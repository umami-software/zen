import { Box, type BoxProps } from '@/components/Box';
import { Dots } from '@/components/Dots';
import { Spinner } from '@/components/Spinner';
import { cn } from '@/lib/utils';

export interface LoadingProps extends BoxProps {
  size?: 'sm' | 'md' | 'lg';
  icon?: 'dots' | 'spinner';
  placement?: 'absolute' | 'center' | 'inline';
  className?: string;
}

const placementClasses = {
  absolute: 'zen-loading-placement--absolute',
  center: 'zen-loading-placement--center',
  inline: 'zen-loading-placement--inline',
};

const spinnerSizes = {
  sm: 'zen-loading-spinner-sizes--sm',
  md: 'zen-loading-spinner-sizes--md',
  lg: 'zen-loading-spinner-sizes--lg',
};

export function Loading({
  size = 'md',
  placement = 'inline',
  icon = 'spinner',
  className,
  ...props
}: LoadingProps) {
  return (
    <Box
      {...props}
      role="status"
      aria-label={props['aria-label'] ?? 'Loading'}
      data-slot="loading"
      className={cn('zen-loading', placementClasses[placement], className)}
    >
      {icon === 'dots' && <Dots size={size} />}
      {icon === 'spinner' && (
        <Spinner role={undefined} aria-hidden="true" className={spinnerSizes[size]} />
      )}
    </Box>
  );
}
