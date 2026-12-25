import {
  type CSSProperties,
  type ElementType,
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import type {
  AlignContent,
  AlignItems,
  AlignSelf,
  BackgroundColor,
  Border,
  BorderColor,
  BorderRadius,
  BorderWidth,
  BoxShadow,
  Cursor,
  Display,
  FlexGrow,
  FlexShrink,
  FontColor,
  Height,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  Margin,
  MaxHeight,
  MaxWidth,
  MinHeight,
  MinWidth,
  Opacity,
  Overflow,
  Padding,
  PointerEvents,
  Position,
  Responsive,
  Spacing,
  StateStyles,
  TextAlign,
  Width,
} from '@/lib/types';
import { resolveStyleProps } from '../lib/styleProps';
import { type RenderProp, resolveRender } from './lib/render';

export interface BoxProps extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  display?: Responsive<Display>;
  color?: FontColor;
  backgroundColor?: BackgroundColor;
  border?: Responsive<Border>;
  borderWidth?: Responsive<BorderWidth>;
  borderColor?: BorderColor;
  borderRadius?: Responsive<BorderRadius>;
  shadow?: Responsive<BoxShadow>;

  padding?: Responsive<Padding>;
  paddingX?: Responsive<Padding>;
  paddingY?: Responsive<Padding>;
  paddingTop?: Responsive<Padding>;
  paddingRight?: Responsive<Padding>;
  paddingBottom?: Responsive<Padding>;
  paddingLeft?: Responsive<Padding>;

  margin?: Responsive<Margin>;
  marginX?: Responsive<Margin>;
  marginY?: Responsive<Margin>;
  marginTop?: Responsive<Margin>;
  marginRight?: Responsive<Margin>;
  marginBottom?: Responsive<Margin>;
  marginLeft?: Responsive<Margin>;
  spaceX?: Responsive<Spacing>;
  spaceY?: Responsive<Spacing>;

  width?: Responsive<Width | string>;
  minWidth?: Responsive<MinWidth | string>;
  maxWidth?: Responsive<MaxWidth | string>;

  height?: Responsive<Height | string>;
  minHeight?: Responsive<MinHeight | string>;
  maxHeight?: Responsive<MaxHeight | string>;

  position?: Responsive<Position>;
  textAlign?: Responsive<TextAlign>;

  top?: string;
  right?: string;
  bottom?: string;
  left?: string;

  overflow?: Responsive<Overflow>;
  overflowX?: Responsive<Overflow>;
  overflowY?: Responsive<Overflow>;

  cursor?: Responsive<Cursor>;
  opacity?: Responsive<Opacity>;
  pointerEvents?: Responsive<PointerEvents>;

  alignContent?: Responsive<AlignContent>;
  alignItems?: Responsive<AlignItems>;
  alignSelf?: Responsive<AlignSelf>;
  justifyContent?: Responsive<JustifyContent>;
  justifyItems?: Responsive<JustifyItems>;
  justifySelf?: Responsive<JustifySelf>;

  flexBasis?: string;
  flexGrow?: FlexGrow;
  flexShrink?: FlexShrink;
  fill?: boolean;

  gridArea?: string;
  gridRow?: string;
  gridColumn?: string;

  order?: number;
  zIndex?: number;

  /** Scopes dark-mode tokens to this subtree (adds the `dark` class). */
  theme?: 'dark';

  // State styles
  hover?: StateStyles;
  focus?: StateStyles;
  active?: StateStyles;

  as?: string;
  render?: RenderProp<BoxRenderProps>;
}

export interface BoxRenderProps {
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [key: string]: unknown;
}

export const Box = forwardRef(function Box(
  {
    display,
    color,
    backgroundColor,
    border,
    borderWidth,
    borderColor,
    borderRadius,
    shadow,
    padding,
    paddingX,
    paddingY,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    margin,
    marginX,
    marginY,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    spaceX,
    spaceY,
    width,
    minWidth,
    maxWidth,
    height,
    minHeight,
    maxHeight,
    position,
    textAlign,
    top,
    right,
    bottom,
    left,
    overflow,
    overflowX,
    overflowY,
    cursor,
    opacity,
    pointerEvents,
    alignContent,
    alignItems,
    alignSelf,
    justifyContent,
    justifyItems,
    justifySelf,
    flexBasis,
    flexGrow,
    flexShrink,
    fill,
    gridArea,
    gridRow,
    gridColumn,
    order,
    zIndex,
    theme,
    hover,
    focus,
    active,
    as = 'div',
    render,
    className,
    style,
    children,
    ...props
  }: BoxProps,
  ref: Ref<HTMLElement>,
) {
  const Component = as as ElementType;

  const resolved = resolveStyleProps(
    {
      display,
      color,
      backgroundColor,
      border,
      borderWidth,
      borderColor,
      borderRadius,
      shadow,
      padding,
      paddingX,
      paddingY,
      paddingTop,
      paddingRight,
      paddingBottom,
      paddingLeft,
      margin,
      marginX,
      marginY,
      marginTop,
      marginRight,
      marginBottom,
      marginLeft,
      spaceX,
      spaceY,
      width,
      minWidth,
      maxWidth,
      height,
      minHeight,
      maxHeight,
      position,
      textAlign,
      top,
      right,
      bottom,
      left,
      overflow,
      overflowX,
      overflowY,
      cursor,
      opacity,
      pointerEvents,
      alignContent,
      alignItems,
      alignSelf,
      justifyContent,
      justifyItems,
      justifySelf,
      flexBasis,
      flexGrow,
      flexShrink,
      fill,
      gridArea,
      gridRow,
      gridColumn,
      order,
      zIndex,
      theme,
      hover,
      focus,
      active,
    },
    { className, style },
  );

  const renderProps: BoxRenderProps = {
    ...props,
    className: resolved.className,
    style: resolved.style,
    children,
  };

  const defaultElement = (
    <Component ref={ref} {...props} className={resolved.className} style={resolved.style}>
      {children}
    </Component>
  );

  return resolveRender(render, renderProps, defaultElement);
});
