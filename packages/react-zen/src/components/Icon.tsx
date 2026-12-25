import { cloneElement, type HTMLAttributes, isValidElement, type ReactElement } from 'react';
import type { FillColor, FontColor, StrokeColor } from '@/lib/types';
import { cn, getCssColorValue, resolveStyleProps } from '../lib/styleProps';

export type StrokeWidth = '0.5' | '1' | '1.5' | '2' | '3' | '4';

export interface IconProps extends Omit<HTMLAttributes<HTMLElement>, 'color' | 'size'> {
  color?: FontColor;
  /** Matches the text size of the same name (xs 12px … xl 20px). Omit to use the theme's `--icon-size`. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  rotate?: number;
  strokeWidth?: StrokeWidth;
  strokeColor?: StrokeColor;
  fillColor?: FillColor;
}

// Match the type scale. The md icon lines up with base text.
const sizeMap = {
  xs: 'zen-icon-size--xs', // 12px
  sm: 'zen-icon-size--sm', // 14px
  md: 'zen-icon-size--md', // 16px
  lg: 'zen-icon-size--lg', // 18px
  xl: 'zen-icon-size--xl', // 20px
};

const strokeWidthMap: Record<StrokeWidth, string> = {
  '0.5': 'zen-icon--stroke-0-5',
  '1': 'zen-icon--stroke-1',
  '1.5': 'zen-icon--stroke-1-5',
  '2': 'zen-icon--stroke-2',
  '3': 'zen-icon--stroke-3',
  '4': 'zen-icon--stroke-4',
};

export function Icon({
  color,
  size,
  rotate,
  strokeWidth,
  strokeColor,
  fillColor,
  style,
  className,
  children,
  ...props
}: IconProps) {
  // Wrapper classes for positioning and rotation
  const wrapperClasses = 'zen-icon';

  const wrapperStyle: React.CSSProperties = {
    ...style,
    transform: rotate ? `rotate(${rotate}deg)` : style?.transform,
  };

  // Build SVG classes
  const resolved = resolveStyleProps({ color });
  const svgClasses = cn(
    size ? sizeMap[size] : 'zen-icon-default',
    resolved.className,
    strokeWidth && strokeWidthMap[strokeWidth],
    className,
  );

  // SVG-specific props to pass to the child
  const svgProps: Record<string, any> = {
    className: svgClasses,
  };

  if (resolved.style) {
    const child = isValidElement<{ style?: React.CSSProperties }>(children)
      ? children.props.style
      : undefined;
    svgProps.style = { ...resolved.style, ...child };
  }
  const resolvedStroke = getCssColorValue(strokeColor);
  const resolvedFill = getCssColorValue(fillColor);
  if (resolvedStroke) {
    svgProps.stroke = resolvedStroke;
  }
  if (resolvedFill) {
    svgProps.fill = resolvedFill;
  }

  // Clone the child element to pass SVG props
  const clonedChild = isValidElement(children)
    ? cloneElement(children as ReactElement, svgProps)
    : children;

  return (
    <span {...props} className={wrapperClasses} style={wrapperStyle}>
      {clonedChild}
    </span>
  );
}
