import type { HTMLAttributes } from 'react';
import { cn } from '../lib/styleProps';
import { Box } from './Box';
import { Row } from './Row';

export interface DotsProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'zen-dots-size--sm',
  md: 'zen-dots-size--md',
  lg: 'zen-dots-size--lg',
};

function Dot({ size }: { size: 'sm' | 'md' | 'lg' }) {
  return <Box className={cn('zen-dot', sizeMap[size])} />;
}

const gapMap = {
  sm: '1',
  md: '1.5',
  lg: '2',
} as const;

export function Dots({ size = 'md', className, color: _color, ...props }: DotsProps) {
  return (
    <Row {...props} alignItems="center" gap={gapMap[size]} className={className}>
      <Dot size={size} />
      <Dot size={size} />
      <Dot size={size} />
    </Row>
  );
}
