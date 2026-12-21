import type { ReactNode } from 'react';
import type { HeadingSize, Responsive } from '@/lib/types';
import { Text, type TextProps } from './Text';

type HeadingElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface HeadingProps extends Omit<TextProps, 'as' | 'size'> {
  children?: ReactNode;
  size?: Responsive<HeadingSize>;
  as?: HeadingElement;
}

export function Heading({
  size = '2xl',
  spacing = 'tight',
  weight = 'semibold',
  as = 'h2',
  className,
  children,
  ...props
}: HeadingProps) {
  const resolvedSize =
    typeof size === 'object' && size !== null && !('base' in size)
      ? { base: 'sm' as const, ...size }
      : size;

  return (
    <Text
      {...props}
      as={as}
      size={resolvedSize}
      spacing={spacing}
      weight={weight}
      className={className}
    >
      {children}
    </Text>
  );
}
