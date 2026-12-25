import type {
  AlignContent,
  AlignItems,
  FlexDirection,
  FlexDisplay,
  FlexWrap,
  Gap,
  JustifyContent,
  JustifyItems,
  Responsive,
} from '@/lib/types';
import { resolveStyleProps } from '../lib/styleProps';
import { Box, type BoxProps } from './Box';

export interface FlexboxProps extends Omit<BoxProps, 'display' | 'gap'> {
  display?: Responsive<FlexDisplay>;
  direction?: Responsive<FlexDirection>;
  wrap?: Responsive<FlexWrap>;
  justifyContent?: Responsive<JustifyContent>;
  justifyItems?: Responsive<JustifyItems>;
  alignContent?: Responsive<AlignContent>;
  alignItems?: Responsive<AlignItems>;
  gap?: Responsive<Gap>;
  gapX?: Responsive<Gap>;
  gapY?: Responsive<Gap>;
}

export function Flexbox({
  display = 'flex',
  direction,
  wrap,
  gap,
  gapX,
  gapY,
  className,
  style,
  children,
  ...props
}: FlexboxProps) {
  const resolved = resolveStyleProps(
    { display, flexDirection: direction, flexWrap: wrap, gap, gapX, gapY },
    { className, style },
  );

  return (
    <Box {...props} className={resolved.className} style={resolved.style}>
      {children}
    </Box>
  );
}
