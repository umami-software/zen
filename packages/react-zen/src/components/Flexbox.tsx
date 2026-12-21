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
import { Box, type BoxProps } from './Box';
import { resolveStyleProps } from './lib/tailwind';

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
  children,
  ...props
}: FlexboxProps) {
  const resolved = resolveStyleProps(
    { display, flexDirection: direction, flexWrap: wrap, gap, gapX, gapY },
    { className },
  );

  return (
    <Box {...props} className={resolved.className}>
      {children}
    </Box>
  );
}
