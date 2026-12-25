import type { ReactNode } from 'react';
import { cn } from '../lib/styleProps';
import { Box, type BoxProps } from './Box';

export interface ContainerProps extends BoxProps {
  children?: ReactNode;
  fluid?: boolean;
  centered?: boolean;
}

export function Container({
  centered = true,
  fluid,
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Box
      {...props}
      className={cn(
        'zen-container',
        fluid ? 'zen-container--fluid' : 'zen-container--fixed',
        centered && 'zen-container--centered',
        className,
      )}
    >
      {children}
    </Box>
  );
}
