import type { ReactNode } from 'react';
import { cn } from '../lib/styleProps';
import { Text, type TextProps } from './Text';

export interface BlockquoteProps extends Omit<TextProps, 'as'> {
  children?: ReactNode;
}

export function Blockquote({ className, children, ...props }: BlockquoteProps) {
  return (
    <Text {...props} as="blockquote" className={cn('zen-blockquote-text', className)}>
      {children}
    </Text>
  );
}
