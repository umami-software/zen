import type { HTMLAttributes, ReactNode } from 'react';
import type {
  FontColor,
  FontSize,
  FontWeight,
  LetterSpacing,
  LineHeight,
  Responsive,
  TextAlign,
  TextDecorationStyle,
  TextIndent,
  TextTransform,
  TextWrap,
  VerticalAlign,
  Whitespace,
  WordBreak,
} from '@/lib/types';
import { resolveStyleProps } from '../lib/styleProps';
import { type RenderProp, resolveRender } from './lib/render';

export interface TextProps extends Omit<HTMLAttributes<HTMLElement>, 'color'> {
  color?: FontColor;
  size?: Responsive<FontSize>;
  weight?: Responsive<FontWeight>;
  align?: Responsive<TextAlign>;
  spacing?: Responsive<LetterSpacing>;
  lineHeight?: Responsive<LineHeight>;
  wrap?: Responsive<TextWrap>;
  whitespace?: Responsive<Whitespace>;
  wordBreak?: Responsive<WordBreak>;
  transform?: Responsive<TextTransform>;
  indent?: Responsive<TextIndent>;
  verticalAlign?: Responsive<VerticalAlign>;
  truncate?: Responsive<boolean>;
  italic?: Responsive<boolean>;
  underline?: Responsive<boolean>;
  strikethrough?: Responsive<boolean>;
  decorationStyle?: Responsive<TextDecorationStyle>;
  decorationColor?: FontColor;
  as?:
    | 'span'
    | 'div'
    | 'label'
    | 'p'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'code'
    | 'blockquote';
  render?: RenderProp<TextRenderProps>;
}

export interface TextRenderProps {
  className: string;
  children?: ReactNode;
  [key: string]: unknown;
}

export function Text({
  color,
  size = 'sm',
  weight,
  align,
  spacing,
  lineHeight,
  wrap,
  whitespace,
  wordBreak,
  transform,
  indent,
  verticalAlign,
  truncate,
  italic,
  underline,
  strikethrough,
  decorationStyle,
  decorationColor,
  as = 'span',
  render,
  className,
  children,
  ...props
}: TextProps) {
  const Component = as;

  const { className: classes = '', style } = resolveStyleProps(
    {
      fontSize: size,
      fontWeight: weight,
      textAlign: align,
      letterSpacing: spacing,
      lineHeight,
      textWrap: wrap,
      whitespace,
      wordBreak,
      textTransform: transform,
      textIndent: indent,
      verticalAlign,
      color,
      truncate,
      italic,
      underline,
      strikethrough,
      decorationStyle,
      decorationColor,
    },
    { className, style: props.style },
  );

  const renderProps: TextRenderProps = {
    ...props,
    className: classes,
    style,
    children,
  };

  const defaultElement = (
    <Component {...props} className={classes} style={style}>
      {children}
    </Component>
  );

  return resolveRender(render, renderProps, defaultElement);
}
