import type {
  AlignContent,
  AlignItems,
  Gap,
  GridAutoFlow,
  GridColumns,
  GridDisplay,
  GridRows,
  GridTemplateAreas,
  JustifyContent,
  JustifyItems,
  Responsive,
} from '@/lib/types';
import { resolveStyleProps } from '../lib/styleProps';
import { Box, type BoxProps } from './Box';

export interface GridProps extends Omit<BoxProps, 'display'> {
  display?: Responsive<GridDisplay>;
  justifyContent?: Responsive<JustifyContent>;
  justifyItems?: Responsive<JustifyItems>;
  alignContent?: Responsive<AlignContent>;
  alignItems?: Responsive<AlignItems>;
  gap?: Responsive<Gap>;
  gapX?: Responsive<Gap>;
  gapY?: Responsive<Gap>;
  autoFlow?: Responsive<GridAutoFlow>;
  rows?: Responsive<GridRows | string>;
  columns?: Responsive<GridColumns | string>;
  areas?: GridTemplateAreas;
}

export function Grid({
  display = 'grid',
  gap,
  gapX,
  gapY,
  autoFlow,
  rows,
  columns,
  areas,
  className,
  style,
  children,
  ...props
}: GridProps) {
  const resolved = resolveStyleProps(
    { display, gap, gapX, gapY, autoFlow, rows, columns, areas },
    { className, style },
  );

  return (
    <Box {...props} className={resolved.className} style={resolved.style}>
      {children}
    </Box>
  );
}
