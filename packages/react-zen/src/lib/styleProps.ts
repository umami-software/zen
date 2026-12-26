import { cn } from 'cn';
import type { CSSProperties } from 'react';
import { type Breakpoint, Breakpoints, type Responsive } from './breakpoints';
import { borderRoles, surfaceRoles, textRoles } from './colorTokens';
import { palette } from './palette';
import { keywords, type StyleProperty, states } from './styleRules';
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
  FlexDirection,
  FlexDisplay,
  FlexGrow,
  FlexShrink,
  FlexWrap,
  FontColor,
  FontSize,
  FontWeight,
  Gap,
  GridAutoFlow,
  GridColumns,
  GridDisplay,
  GridRows,
  GridTemplateAreas,
  Height,
  JustifyContent,
  JustifyItems,
  JustifySelf,
  LetterSpacing,
  LineHeight,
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
  Spacing,
  StateStyles,
  TextAlign,
  TextDecorationStyle,
  TextIndent,
  TextTransform,
  TextWrap,
  VerticalAlign,
  Whitespace,
  Width,
  WordBreak,
} from './types';

export { cn };

export interface StyleProps {
  display?: Responsive<Display | FlexDisplay | GridDisplay>;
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

  flexDirection?: Responsive<FlexDirection>;
  flexWrap?: Responsive<FlexWrap>;
  flexBasis?: string;
  flexGrow?: FlexGrow;
  flexShrink?: FlexShrink;
  fill?: boolean;

  gap?: Responsive<Gap>;
  gapX?: Responsive<Gap>;
  gapY?: Responsive<Gap>;

  autoFlow?: Responsive<GridAutoFlow>;
  rows?: Responsive<GridRows | string>;
  columns?: Responsive<GridColumns | string>;
  areas?: GridTemplateAreas;
  gridArea?: string;
  gridRow?: string;
  gridColumn?: string;

  order?: number;
  zIndex?: number;
  theme?: 'dark';

  hover?: StateStyles;
  focus?: StateStyles;
  active?: StateStyles;

  // Typography
  fontSize?: Responsive<FontSize>;
  fontWeight?: Responsive<FontWeight>;
  textAlign?: Responsive<TextAlign>;
  letterSpacing?: Responsive<LetterSpacing>;
  lineHeight?: Responsive<LineHeight>;
  textWrap?: Responsive<TextWrap>;
  whitespace?: Responsive<Whitespace>;
  wordBreak?: Responsive<WordBreak>;
  textTransform?: Responsive<TextTransform>;
  textIndent?: Responsive<TextIndent>;
  verticalAlign?: Responsive<VerticalAlign>;
  truncate?: Responsive<boolean>;
  italic?: Responsive<boolean>;
  underline?: Responsive<boolean>;
  strikethrough?: Responsive<boolean>;
  decorationStyle?: Responsive<TextDecorationStyle>;
  decorationColor?: FontColor;
}

export interface ResolvedStyles {
  className?: string;
  style?: CSSProperties;
}

const textColorTokens = new Set<string>([
  ...textRoles,
  'foreground',
  'primary',
  'primary-foreground',
  'secondary-foreground',
  'accent-foreground',
  'background',
  'card-foreground',
  'popover-foreground',
  'destructive',
]);

const backgroundColorTokens = new Set<string>([
  ...surfaceRoles,
  'background',
  'page',
  'popover',
  'primary',
  'foreground',
  'sidebar',
  'destructive',
]);

const borderColorTokens = new Set<string>([
  ...borderRoles,
  'border',
  'ring',
  'primary',
  'destructive',
]);

const roleColors = {
  text: { roles: textRoles, tokens: textColorTokens, fallback: 'default' },
  surface: { roles: surfaceRoles, tokens: backgroundColorTokens, fallback: 'secondary' },
  border: { roles: borderRoles, tokens: borderColorTokens, fallback: 'default' },
};

function colorValue(role: keyof typeof roleColors, value?: string | boolean, svg = false) {
  if (!value) return;
  if (value === 'transparent') return value;
  const { roles, tokens, fallback } = roleColors[role];
  const token = value === true ? fallback : value;
  if (roles.some(name => name === token)) return `var(--${role}-${token})`;
  if (tokens.has(token)) return `var(--${token})`;
  const separator = Object.hasOwn(palette, token) ? -1 : token.lastIndexOf('-');
  const name = separator < 0 ? token : token.slice(0, separator);
  const shade = separator < 0 ? '500' : token.slice(separator + 1);
  if (!Object.hasOwn(palette, name) || !Object.hasOwn(palette[name], shade)) return;
  return svg ? palette[name][shade] : `var(--color-${name}-${shade})`;
}

export function getCssColorValue(value: FontColor | string | undefined) {
  return colorValue('text', value, true);
}

function space(value: string) {
  if (value === 'auto') return value;
  const token = `var(--space-${value.replace(/^-/, '').replace('.', '_')})`;
  return value.startsWith('-') ? `calc(-1 * ${token})` : token;
}

function dimension(value: string, width: boolean) {
  if (/^(px|\d+(\.5)?)$/.test(value)) return space(value);
  if (/^\d+\/\d+$/.test(value)) return `calc(100% * ${value})`;
  if (value === 'full') return '100%';
  if (value === 'screen') return width ? '100vw' : '100vh';
  if (value === 'min' || value === 'max' || value === 'fit') return `${value}-content`;
  if (/^[sld]v[wh]$/.test(value)) return `100${value}`;
  if (/^([23]?xs|sm|md|lg|[2-7]?xl)$/.test(value)) return `var(--container-${value})`;
  if (/^screen-(sm|md|lg|xl|2xl)$/.test(value)) return `var(--breakpoint-${value.slice(7)})`;
  return value === 'prose' ? '65ch' : value;
}

function track(value: string) {
  return /^([1-9]|1[012])$/.test(value) ? `repeat(${value}, minmax(0, 1fr))` : value;
}

function at<T>(value: Responsive<T> | undefined, bp: Breakpoint): T | undefined {
  if (typeof value === 'object' && value !== null)
    return (value as Partial<Record<Breakpoint, T>>)[bp];
  return bp === 'base' ? (value as T | undefined) : undefined;
}

/** Emit a class only when a property is present. This prevents custom properties
 * inherited from an ancestor from turning into declarations on a nested Box. */
export function resolveStyleProps(props: StyleProps, base?: ResolvedStyles): ResolvedStyles {
  const classes: string[] = [];
  const vars: Record<string, string | number> = {};
  function set(property: StyleProperty, value: string | number | undefined, scope = 'base') {
    if (value === undefined || value === '') return;
    const name = `zen-${scope}-${property}`;
    // CSS-wide keywords on a custom property affect the variable itself.
    if (keywords.some(word => word === value)) {
      classes.push(`${name}-${value}`);
      return;
    }
    if (!Object.hasOwn(vars, `--${name}`)) classes.push(name);
    vars[`--${name}`] = value;
  }
  function colorsFor(styles: StateStyles, scope: string) {
    set('color', colorValue('text', styles.color), scope);
    set('background-color', colorValue('surface', styles.backgroundColor), scope);
    set('border-color', colorValue('border', styles.borderColor), scope);
    if (styles.opacity !== undefined) set('opacity', Number(styles.opacity) / 100, scope);
  }
  colorsFor(
    { color: props.color, backgroundColor: props.backgroundColor, borderColor: props.borderColor },
    'base',
  );
  set('text-decoration-color', colorValue('text', props.decorationColor));
  if (props.theme === 'dark') classes.push('dark');

  let underline = false,
    strike = false,
    truncate = false,
    italic = false;
  let whitespace: Whitespace | undefined;
  let border: Border | undefined;
  let width: BorderWidth | undefined;
  let lineHeight: LineHeight | undefined;
  const responsive = Object.values(props).some(value => value && typeof value === 'object');
  for (const bp of Breakpoints) {
    if (!responsive && bp !== 'base') break;
    const put = (property: StyleProperty, value?: string | number) => set(property, value, bp);
    const read = <T>(value?: Responsive<T>) => at(value, bp);
    for (const [key, property] of simpleEntries) {
      const value = read(props[key as keyof typeof simpleProps] as Responsive<string>);
      if (value !== undefined) put(property, value);
    }
    for (const [key, property] of spacingEntries) {
      const value = read(props[key as keyof typeof spacingProps]);
      if (value === true) {
        if (key === 'padding') {
          put('padding-inline', space('3'));
          put('padding-block', space('2'));
        } else
          put(
            property,
            space(['paddingY', 'paddingTop', 'paddingBottom'].includes(key) ? '2' : '3'),
          );
      } else if (value) put(property, space(value));
    }
    for (const [key, property] of sizeEntries) {
      const value = read(props[key as keyof typeof sizeProps]);
      if (value)
        put(
          property,
          key === 'columns' || key === 'rows'
            ? track(value)
            : dimension(value, property.endsWith('width')),
        );
    }

    const nextBorder = read(props.border);
    const nextWidth = read(props.borderWidth);
    if (nextBorder || nextWidth) {
      border = nextBorder ?? border;
      width = nextWidth ?? width;
      const px = width ? { sm: 1, md: 2, lg: 4, xl: 8 }[width] : 1;
      const edge = border && border !== true && border !== 'none' ? border : undefined;
      put(
        'border-width',
        edge
          ? ['top', 'right', 'bottom', 'left']
              .map(side => (side === edge ? `${px}px` : '0'))
              .join(' ')
          : border === 'none'
            ? '0'
            : `${px}px`,
      );
    }
    const radius = read(props.borderRadius);
    if (radius)
      put(
        'border-radius',
        radius === 'none' ? '0' : `var(--radius-${radius === true ? 'lg' : radius})`,
      );
    const shadow = read(props.shadow);
    if (shadow)
      put(
        'box-shadow',
        shadow === 'none' ? 'none' : `var(--shadow-${shadow === true ? 'md' : shadow})`,
      );
    const flow = read(props.autoFlow);
    if (flow) put('grid-auto-flow', flow.replace('-', ' '));
    const opacity = read(props.opacity);
    if (opacity !== undefined) put('opacity', Number(opacity) / 100);

    const size = read(props.fontSize);
    if (size) {
      put('font-size', `var(--font-size-${size})`);
      put('line-height', `var(--font-leading-${size})`);
    }
    const weight = read(props.fontWeight);
    if (weight) put('font-weight', `var(--font-weight-${weight})`);
    const spacing = read(props.letterSpacing);
    if (spacing) put('letter-spacing', `var(--tracking-${spacing})`);
    const nextHeight = read(props.lineHeight);
    lineHeight = nextHeight ?? lineHeight;
    if (lineHeight && (size || nextHeight))
      put(
        'line-height',
        /^\d/.test(lineHeight) ? space(lineHeight) : `var(--line-height-${lineHeight})`,
      );
    const wordBreak = read(props.wordBreak);
    if (wordBreak) {
      put(
        'word-break',
        wordBreak === 'all' ? 'break-all' : wordBreak === 'keep' ? 'keep-all' : 'normal',
      );
      put('overflow-wrap', wordBreak === 'words' ? 'break-word' : 'normal');
    }
    const wrap = read(props.whitespace);
    whitespace = wrap ?? whitespace;
    const next: boolean = read(props.truncate) ?? truncate;
    if (next !== truncate) {
      put('overflow', next ? 'hidden' : 'visible');
      put('text-overflow', next ? 'ellipsis' : 'clip');
      put('white-space', next ? 'nowrap' : (whitespace ?? 'normal'));
    } else if (wrap && !next) put('white-space', wrap);
    truncate = next;
    const slant: boolean = read(props.italic) ?? italic;
    if (italic !== slant) put('font-style', slant ? 'italic' : 'normal');
    italic = slant;
    const u: boolean = read(props.underline) ?? underline;
    const s: boolean = read(props.strikethrough) ?? strike;
    if (u !== underline || s !== strike)
      put(
        'text-decoration-line',
        [u && 'underline', s && 'line-through'].filter(Boolean).join(' ') || 'none',
      );
    underline = u;
    strike = s;
  }

  for (const state of states) {
    const styles = props[state];
    if (styles) colorsFor(styles, state);
  }
  const inline: CSSProperties = {};
  for (const key of [
    'top',
    'right',
    'bottom',
    'left',
    'flexBasis',
    'flexGrow',
    'flexShrink',
    'gridArea',
    'gridRow',
    'gridColumn',
    'order',
    'zIndex',
  ] as const) {
    if (props[key] !== undefined) Object.assign(inline, { [key]: props[key] });
  }
  if (props.fill) inline.flex = 1;
  if (props.areas) inline.gridTemplateAreas = props.areas;
  return {
    className: cn(classes, base?.className) || undefined,
    style:
      Object.keys(vars).length || Object.keys(inline).length
        ? { ...inline, ...vars, ...base?.style }
        : base?.style,
  };
}

const simpleProps = {
  display: 'display',
  position: 'position',
  overflow: 'overflow',
  overflowX: 'overflow-x',
  overflowY: 'overflow-y',
  cursor: 'cursor',
  pointerEvents: 'pointer-events',
  alignContent: 'align-content',
  alignItems: 'align-items',
  alignSelf: 'align-self',
  justifyContent: 'justify-content',
  justifyItems: 'justify-items',
  justifySelf: 'justify-self',
  flexDirection: 'flex-direction',
  flexWrap: 'flex-wrap',
  textAlign: 'text-align',
  textWrap: 'text-wrap',
  textTransform: 'text-transform',
  verticalAlign: 'vertical-align',
  decorationStyle: 'text-decoration-style',
} as const;
const sizeProps = {
  width: 'width',
  minWidth: 'min-width',
  maxWidth: 'max-width',
  height: 'height',
  minHeight: 'min-height',
  maxHeight: 'max-height',
  columns: 'grid-template-columns',
  rows: 'grid-template-rows',
} as const;
const spacingProps = {
  padding: 'padding',
  paddingX: 'padding-inline',
  paddingY: 'padding-block',
  paddingTop: 'padding-top',
  paddingRight: 'padding-right',
  paddingBottom: 'padding-bottom',
  paddingLeft: 'padding-left',
  margin: 'margin',
  marginX: 'margin-inline',
  marginY: 'margin-block',
  marginTop: 'margin-top',
  marginRight: 'margin-right',
  marginBottom: 'margin-bottom',
  marginLeft: 'margin-left',
  spaceX: 'space-x',
  spaceY: 'space-y',
  gap: 'gap',
  gapX: 'column-gap',
  gapY: 'row-gap',
  textIndent: 'text-indent',
} as const;

const simpleEntries = Object.entries(simpleProps);
const spacingEntries = Object.entries(spacingProps);
const sizeEntries = Object.entries(sizeProps);
