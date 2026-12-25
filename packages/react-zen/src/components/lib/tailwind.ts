import { cn } from 'cn';
import type { CSSProperties } from 'react';
import { type Breakpoint, Breakpoints, type Responsive } from '../../lib/breakpoints';
import { borderRoles, surfaceRoles, textRoles } from '../../lib/colorTokens';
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
} from '../../lib/types';

export { cn };

// ---------------------------------------------------------------------------
// Scales & class maps
// ---------------------------------------------------------------------------

const SPACING_SCALE = [
  '0',
  'px',
  '0.5',
  '1',
  '1.5',
  '2',
  '2.5',
  '3',
  '3.5',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '14',
  '16',
  '20',
  '24',
  '28',
  '32',
  '36',
  '40',
  '44',
  '48',
  '52',
  '56',
  '60',
  '64',
  '72',
  '80',
  '96',
] as const;

const NEGATIVE_SPACING_SCALE = [
  '-px',
  '-0.5',
  '-1',
  '-1.5',
  '-2',
  '-2.5',
  '-3',
  '-3.5',
  '-4',
  '-5',
  '-6',
  '-7',
  '-8',
  '-9',
  '-10',
  '-11',
  '-12',
  '-14',
  '-16',
  '-20',
  '-24',
] as const;

const FRACTION_SCALE = [
  '1/2',
  '1/3',
  '2/3',
  '1/4',
  '2/4',
  '3/4',
  '1/5',
  '2/5',
  '3/5',
  '4/5',
  '1/6',
  '2/6',
  '3/6',
  '4/6',
  '5/6',
  '1/12',
  '2/12',
  '3/12',
  '4/12',
  '5/12',
  '6/12',
  '7/12',
  '8/12',
  '9/12',
  '10/12',
  '11/12',
] as const;

const COLOR_SHADES = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

function buildPrefixedMap(
  prefix: string,
  values: readonly string[],
  extra?: Record<string, string>,
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const val of values) {
    if (val.startsWith('-')) {
      map[val] = `-${prefix}-${val.slice(1)}`;
    } else {
      map[val] = `${prefix}-${val}`;
    }
  }
  return extra ? { ...map, ...extra } : map;
}

const paddingMap = buildPrefixedMap('p', SPACING_SCALE, { true: 'px-3 py-2' });
const pxMap = buildPrefixedMap('px', SPACING_SCALE, { true: 'px-3' });
const pyMap = buildPrefixedMap('py', SPACING_SCALE, { true: 'py-2' });
const ptMap = buildPrefixedMap('pt', SPACING_SCALE);
const prMap = buildPrefixedMap('pr', SPACING_SCALE);
const pbMap = buildPrefixedMap('pb', SPACING_SCALE);
const plMap = buildPrefixedMap('pl', SPACING_SCALE);

const marginValues = ['auto', ...SPACING_SCALE, ...NEGATIVE_SPACING_SCALE] as const;
const marginMap = buildPrefixedMap('m', marginValues);
const mxMap = buildPrefixedMap('mx', marginValues);
const myMap = buildPrefixedMap('my', marginValues);
const mtMap = buildPrefixedMap('mt', marginValues);
const mrMap = buildPrefixedMap('mr', marginValues);
const mbMap = buildPrefixedMap('mb', marginValues);
const mlMap = buildPrefixedMap('ml', marginValues);

const gapMap = buildPrefixedMap('gap', SPACING_SCALE, { true: 'gap-3' });
const gapXMap = buildPrefixedMap('gap-x', SPACING_SCALE, { true: 'gap-x-3' });
const gapYMap = buildPrefixedMap('gap-y', SPACING_SCALE, { true: 'gap-y-3' });

const spaceXMap = buildPrefixedMap('space-x', SPACING_SCALE);
const spaceYMap = buildPrefixedMap('space-y', SPACING_SCALE);

const fontSizeMap = buildPrefixedMap('text', [
  'xs',
  'sm',
  'base',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
  '6xl',
  '7xl',
  '8xl',
  '9xl',
]);

const fontWeightMap = buildPrefixedMap('font', [
  'thin',
  'extralight',
  'light',
  'normal',
  'medium',
  'semibold',
  'bold',
  'extrabold',
  'black',
]);

const borderRadiusMap = buildPrefixedMap(
  'rounded',
  ['none', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', 'full'],
  { true: 'rounded-lg' },
);

const borderWidthMap: Record<string, string> = {
  sm: 'border',
  md: 'border-2',
  lg: 'border-4',
  xl: 'border-8',
};

const shadowMap = buildPrefixedMap('shadow', ['none', 'sm', 'md', 'lg', 'xl', '2xl', 'inner'], {
  true: 'shadow-md',
});

const displayMap: Record<string, string> = {
  none: 'hidden',
  block: 'block',
  inline: 'inline',
  'inline-block': 'inline-block',
  flex: 'flex',
  'inline-flex': 'inline-flex',
  grid: 'grid',
  'inline-grid': 'inline-grid',
};

const positionMap: Record<string, string> = {
  static: 'static',
  relative: 'relative',
  absolute: 'absolute',
  fixed: 'fixed',
  sticky: 'sticky',
};

const overflowValues = ['visible', 'hidden', 'clip', 'scroll', 'auto'] as const;
const overflowMap = buildPrefixedMap('overflow', overflowValues);
const overflowXMap = buildPrefixedMap('overflow-x', overflowValues);
const overflowYMap = buildPrefixedMap('overflow-y', overflowValues);

const cursorMap = buildPrefixedMap('cursor', [
  'auto',
  'default',
  'pointer',
  'wait',
  'text',
  'move',
  'help',
  'not-allowed',
  'none',
  'grab',
  'grabbing',
]);

const opacityValues = [
  '0',
  '5',
  '10',
  '15',
  '20',
  '25',
  '30',
  '35',
  '40',
  '45',
  '50',
  '55',
  '60',
  '65',
  '70',
  '75',
  '80',
  '85',
  '90',
  '95',
  '100',
] as const;
const opacityMap = buildPrefixedMap('opacity', opacityValues);

const pointerEventsMap: Record<string, string> = {
  none: 'pointer-events-none',
  auto: 'pointer-events-auto',
};

const flexDirectionMap: Record<string, string> = {
  row: 'flex-row',
  'row-reverse': 'flex-row-reverse',
  column: 'flex-col',
  'column-reverse': 'flex-col-reverse',
};

const flexWrapMap: Record<string, string> = {
  wrap: 'flex-wrap',
  nowrap: 'flex-nowrap',
  'wrap-reverse': 'flex-wrap-reverse',
};

const justifyContentMap: Record<string, string> = {
  center: 'justify-center',
  start: 'justify-start',
  end: 'justify-end',
  'flex-start': 'justify-start',
  'flex-end': 'justify-end',
  left: '[justify-content:left]',
  right: '[justify-content:right]',
  'space-between': 'justify-between',
  'space-around': 'justify-around',
  'space-evenly': 'justify-evenly',
  stretch: 'justify-stretch',
};

const justifyItemsMap: Record<string, string> = {
  start: 'justify-items-start',
  end: 'justify-items-end',
  'flex-start': 'justify-items-start',
  'flex-end': 'justify-items-end',
  'self-start': 'justify-items-start',
  'self-end': 'justify-items-end',
  left: '[justify-items:left]',
  right: '[justify-items:right]',
  center: 'justify-items-center',
  stretch: 'justify-items-stretch',
  baseline: '[justify-items:baseline]',
};

const justifySelfMap: Record<string, string> = {
  auto: 'justify-self-auto',
  center: 'justify-self-center',
  start: 'justify-self-start',
  end: 'justify-self-end',
  'flex-start': 'justify-self-start',
  'flex-end': 'justify-self-end',
  'self-start': '[justify-self:self-start]',
  'self-end': '[justify-self:self-end]',
  stretch: 'justify-self-stretch',
  baseline: '[justify-self:baseline]',
};

const alignContentMap: Record<string, string> = {
  center: 'content-center',
  start: 'content-start',
  end: 'content-end',
  'flex-start': 'content-start',
  'flex-end': 'content-end',
  'space-between': 'content-between',
  'space-around': 'content-around',
  'space-evenly': 'content-evenly',
  stretch: 'content-stretch',
  baseline: 'content-baseline',
};

const alignItemsMap: Record<string, string> = {
  center: 'items-center',
  start: 'items-start',
  end: 'items-end',
  'flex-start': 'items-start',
  'flex-end': 'items-end',
  'self-start': 'items-start',
  'self-end': 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const alignSelfMap: Record<string, string> = {
  auto: 'self-auto',
  center: 'self-center',
  start: 'self-start',
  end: 'self-end',
  'flex-start': 'self-start',
  'flex-end': 'self-end',
  'self-start': 'self-start',
  'self-end': 'self-end',
  stretch: 'self-stretch',
  baseline: 'self-baseline',
};

const textAlignMap = buildPrefixedMap('text', ['left', 'center', 'right']);
const textWrapMap = buildPrefixedMap('text', ['wrap', 'nowrap', 'balance', 'pretty']);

const textTransformMap: Record<string, string> = {
  uppercase: 'uppercase',
  lowercase: 'lowercase',
  capitalize: 'capitalize',
  none: 'normal-case',
};

const letterSpacingMap = buildPrefixedMap('tracking', [
  'tighter',
  'tight',
  'normal',
  'wide',
  'wider',
  'widest',
]);

const lineHeightMap = buildPrefixedMap('leading', [
  'none',
  'tight',
  'snug',
  'normal',
  'relaxed',
  'loose',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
]);

const whitespaceMap = buildPrefixedMap('whitespace', [
  'normal',
  'nowrap',
  'pre',
  'pre-line',
  'pre-wrap',
  'break-spaces',
]);

const wordBreakMap: Record<string, string> = {
  normal: 'break-normal',
  words: 'break-words',
  all: 'break-all',
  keep: 'break-keep',
};

const verticalAlignMap = buildPrefixedMap('align', [
  'baseline',
  'top',
  'middle',
  'bottom',
  'text-top',
  'text-bottom',
  'sub',
  'super',
]);

const textDecorationStyleMap = buildPrefixedMap('decoration', [
  'solid',
  'double',
  'dotted',
  'dashed',
  'wavy',
]);

const textIndentMap = buildPrefixedMap('indent', SPACING_SCALE.slice(0, 22));

const gridAutoFlowMap: Record<string, string> = {
  row: 'grid-flow-row',
  column: 'grid-flow-col',
  dense: 'grid-flow-dense',
  'row-dense': 'grid-flow-row-dense',
  'column-dense': 'grid-flow-col-dense',
};

const gridTrackValues = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  'none',
  'subgrid',
] as const;
const gridColumnsMap = buildPrefixedMap('grid-cols', gridTrackValues);
const gridRowsMap = buildPrefixedMap('grid-rows', gridTrackValues);

const borderMap: Record<string, string> = {
  true: 'border border-default',
  none: 'border-0',
  top: 'border-t border-default',
  right: 'border-r border-default',
  bottom: 'border-b border-default',
  left: 'border-l border-default',
};

const borderWithoutColorMap: Record<string, string> = {
  true: 'border',
  none: 'border-0',
  top: 'border-t',
  right: 'border-r',
  bottom: 'border-b',
  left: 'border-l',
};

const widthMap = buildPrefixedMap('w', [
  ...SPACING_SCALE,
  ...FRACTION_SCALE,
  'auto',
  'full',
  'screen',
  'svw',
  'lvw',
  'dvw',
  'min',
  'max',
  'fit',
]);

const heightMap = buildPrefixedMap('h', [
  ...SPACING_SCALE,
  ...FRACTION_SCALE,
  'auto',
  'full',
  'screen',
  'svh',
  'lvh',
  'dvh',
  'min',
  'max',
  'fit',
]);

const minWidthMap = buildPrefixedMap('min-w', [
  ...SPACING_SCALE,
  ...FRACTION_SCALE,
  'full',
  'min',
  'max',
  'fit',
]);

const maxWidthMap = buildPrefixedMap('max-w', [
  ...SPACING_SCALE,
  ...FRACTION_SCALE,
  'none',
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
  '6xl',
  '7xl',
  'full',
  'min',
  'max',
  'fit',
  'prose',
  'screen-sm',
  'screen-md',
  'screen-lg',
  'screen-xl',
  'screen-2xl',
]);

const minHeightMap = buildPrefixedMap('min-h', [
  ...SPACING_SCALE,
  ...FRACTION_SCALE,
  'full',
  'screen',
  'svh',
  'lvh',
  'dvh',
  'min',
  'max',
  'fit',
]);

const maxHeightMap = buildPrefixedMap('max-h', [
  ...SPACING_SCALE,
  ...FRACTION_SCALE,
  'none',
  'full',
  'screen',
  'svh',
  'lvh',
  'dvh',
  'min',
  'max',
  'fit',
]);

// ---------------------------------------------------------------------------
// Theme & palette colors
// ---------------------------------------------------------------------------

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
  'secondary',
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

const defaultColorToken = {
  text: 'default',
  bg: 'muted',
  border: 'default',
  decoration: 'default',
} as const;

const tailwindColorHex: Record<string, Record<string, string>> = {
  gray: {
    '50': '#f9fafb',
    '100': '#f3f4f6',
    '200': '#e5e7eb',
    '300': '#d1d5db',
    '400': '#9ca3af',
    '500': '#6b7280',
    '600': '#4b5563',
    '700': '#374151',
    '800': '#1f2937',
    '900': '#111827',
    '950': '#030712',
  },
  slate: {
    '50': '#f8fafc',
    '100': '#f1f5f9',
    '200': '#e2e8f0',
    '300': '#cbd5e1',
    '400': '#94a3b8',
    '500': '#64748b',
    '600': '#475569',
    '700': '#334155',
    '800': '#1e293b',
    '900': '#0f172a',
    '950': '#020617',
  },
  zinc: {
    '50': '#fafafa',
    '100': '#f4f4f5',
    '200': '#e4e4e7',
    '300': '#d4d4d8',
    '400': '#a1a1aa',
    '500': '#71717a',
    '600': '#52525b',
    '700': '#3f3f46',
    '800': '#27272a',
    '900': '#18181b',
    '950': '#09090b',
  },
  neutral: {
    '50': '#fafafa',
    '100': '#f5f5f5',
    '200': '#e5e5e5',
    '300': '#d4d4d4',
    '400': '#a3a3a3',
    '500': '#737373',
    '600': '#525252',
    '700': '#404040',
    '800': '#262626',
    '900': '#171717',
    '950': '#0a0a0a',
  },
  stone: {
    '50': '#fafaf9',
    '100': '#f5f5f4',
    '200': '#e7e5e4',
    '300': '#d6d3d1',
    '400': '#a8a29e',
    '500': '#78716c',
    '600': '#57534e',
    '700': '#44403c',
    '800': '#292524',
    '900': '#1c1917',
    '950': '#0c0a09',
  },
  red: {
    '50': '#fef2f2',
    '100': '#fee2e2',
    '200': '#fecaca',
    '300': '#fca5a5',
    '400': '#f87171',
    '500': '#ef4444',
    '600': '#dc2626',
    '700': '#b91c1c',
    '800': '#991b1b',
    '900': '#7f1d1d',
    '950': '#450a0a',
  },
  orange: {
    '50': '#fff7ed',
    '100': '#ffedd5',
    '200': '#fed7aa',
    '300': '#fdba74',
    '400': '#fb923c',
    '500': '#f97316',
    '600': '#ea580c',
    '700': '#c2410c',
    '800': '#9a3412',
    '900': '#7c2d12',
    '950': '#431407',
  },
  amber: {
    '50': '#fffbeb',
    '100': '#fef3c7',
    '200': '#fde68a',
    '300': '#fcd34d',
    '400': '#fbbf24',
    '500': '#f59e0b',
    '600': '#d97706',
    '700': '#b45309',
    '800': '#92400e',
    '900': '#78350f',
    '950': '#451a03',
  },
  yellow: {
    '50': '#fefce8',
    '100': '#fef9c3',
    '200': '#fef08a',
    '300': '#fde047',
    '400': '#facc15',
    '500': '#eab308',
    '600': '#ca8a04',
    '700': '#a16207',
    '800': '#854d0e',
    '900': '#713f12',
    '950': '#422006',
  },
  lime: {
    '50': '#f7fee7',
    '100': '#ecfccb',
    '200': '#d9f99d',
    '300': '#bef264',
    '400': '#a3e635',
    '500': '#84cc16',
    '600': '#65a30d',
    '700': '#4d7c0f',
    '800': '#3f6212',
    '900': '#365314',
    '950': '#1a2e05',
  },
  green: {
    '50': '#f0fdf4',
    '100': '#dcfce7',
    '200': '#bbf7d0',
    '300': '#86efac',
    '400': '#4ade80',
    '500': '#22c55e',
    '600': '#16a34a',
    '700': '#15803d',
    '800': '#166534',
    '900': '#14532d',
    '950': '#052e16',
  },
  emerald: {
    '50': '#ecfdf5',
    '100': '#d1fae5',
    '200': '#a7f3d0',
    '300': '#6ee7b7',
    '400': '#34d399',
    '500': '#10b981',
    '600': '#059669',
    '700': '#047857',
    '800': '#065f46',
    '900': '#064e3b',
    '950': '#022c22',
  },
  teal: {
    '50': '#f0fdfa',
    '100': '#ccfbf1',
    '200': '#99f6e4',
    '300': '#5eead4',
    '400': '#2dd4bf',
    '500': '#14b8a6',
    '600': '#0d9488',
    '700': '#0f766e',
    '800': '#115e59',
    '900': '#134e4a',
    '950': '#042f2e',
  },
  cyan: {
    '50': '#ecfeff',
    '100': '#cffafe',
    '200': '#a5f3fc',
    '300': '#67e8f9',
    '400': '#22d3ee',
    '500': '#06b6d4',
    '600': '#0891b2',
    '700': '#0e7490',
    '800': '#155e75',
    '900': '#164e63',
    '950': '#083344',
  },
  sky: {
    '50': '#f0f9ff',
    '100': '#e0f2fe',
    '200': '#bae6fd',
    '300': '#7dd3fc',
    '400': '#38bdf8',
    '500': '#0ea5e9',
    '600': '#0284c7',
    '700': '#0369a1',
    '800': '#075985',
    '900': '#0c4a6e',
    '950': '#082f49',
  },
  blue: {
    '50': '#eff6ff',
    '100': '#dbeafe',
    '200': '#bfdbfe',
    '300': '#93c5fd',
    '400': '#60a5fa',
    '500': '#3b82f6',
    '600': '#2563eb',
    '700': '#1d4ed8',
    '800': '#1e40af',
    '900': '#1e3a8a',
    '950': '#172554',
  },
  indigo: {
    '50': '#eef2ff',
    '100': '#e0e7ff',
    '200': '#c7d2fe',
    '300': '#a5b4fc',
    '400': '#818cf8',
    '500': '#6366f1',
    '600': '#4f46e5',
    '700': '#4338ca',
    '800': '#3730a3',
    '900': '#312e81',
    '950': '#1e1b4b',
  },
  violet: {
    '50': '#f5f3ff',
    '100': '#ede9fe',
    '200': '#ddd6fe',
    '300': '#c4b5fd',
    '400': '#a78bfa',
    '500': '#8b5cf6',
    '600': '#7c3aed',
    '700': '#6d28d9',
    '800': '#5b21b6',
    '900': '#4c1d95',
    '950': '#2e1065',
  },
  purple: {
    '50': '#faf5ff',
    '100': '#f3e8ff',
    '200': '#e9d5ff',
    '300': '#d8b4fe',
    '400': '#c084fc',
    '500': '#a855f7',
    '600': '#9333ea',
    '700': '#7e22ce',
    '800': '#6b21a8',
    '900': '#581c87',
    '950': '#3b0764',
  },
  fuchsia: {
    '50': '#fdf4ff',
    '100': '#fae8ff',
    '200': '#f5d0fe',
    '300': '#f0abfc',
    '400': '#e879f9',
    '500': '#d946ef',
    '600': '#c026d3',
    '700': '#a21caf',
    '800': '#86198f',
    '900': '#701a75',
    '950': '#4a044e',
  },
  pink: {
    '50': '#fdf2f8',
    '100': '#fce7f3',
    '200': '#fbcfe8',
    '300': '#f9a8d4',
    '400': '#f472b6',
    '500': '#ec4899',
    '600': '#db2777',
    '700': '#be185d',
    '800': '#9d174d',
    '900': '#831843',
    '950': '#500724',
  },
  rose: {
    '50': '#fff1f2',
    '100': '#ffe4e6',
    '200': '#fecdd3',
    '300': '#fda4af',
    '400': '#fb7185',
    '500': '#f43f5e',
    '600': '#e11d48',
    '700': '#be123c',
    '800': '#9f1239',
    '900': '#881337',
    '950': '#4c0519',
  },
};

const tailwindColors = new Set(Object.keys(tailwindColorHex));
const colorShadeSet = new Set<string>(COLOR_SHADES);

function isTailwindColor(value: string): boolean {
  const parts = value.split('-');
  if (parts.length === 2 && tailwindColors.has(parts[0]) && colorShadeSet.has(parts[1])) {
    return true;
  }
  return tailwindColors.has(value);
}

type ColorPrefix = 'text' | 'bg' | 'border' | 'decoration';

function normalizeColorProp(value: string | boolean | undefined): string | undefined {
  if (value === undefined || value === null || value === false) return undefined;
  return value === true ? 'true' : value;
}

function resolveColorClass(
  value: string | boolean | undefined,
  prefix: ColorPrefix,
  tokens: Set<string>,
): string {
  const normalized = normalizeColorProp(value);
  if (!normalized) return '';
  if (normalized === 'true') return `${prefix}-${defaultColorToken[prefix]}`;
  if (normalized === 'transparent') return `${prefix}-transparent`;
  if (tokens.has(normalized)) return `${prefix}-${normalized}`;
  if (isTailwindColor(normalized)) {
    return tailwindColors.has(normalized)
      ? `${prefix}-${normalized}-500`
      : `${prefix}-${normalized}`;
  }
  return '';
}

/** CSS color value for SVG stroke/fill props. Accepts the same values as text color. */
export function getCssColorValue(value: FontColor | string | undefined): string | undefined {
  const normalized = normalizeColorProp(value);
  if (!normalized) return undefined;
  if (normalized === 'true') return `var(--text-${defaultColorToken.text})`;
  if (normalized === 'transparent') return 'transparent';
  if (textRoles.some(role => role === normalized)) return `var(--text-${normalized})`;
  if (textColorTokens.has(normalized)) {
    return `var(--${normalized})`;
  }

  const parts = normalized.split('-');
  if (parts.length === 2 && tailwindColors.has(parts[0])) {
    return tailwindColorHex[parts[0]]?.[parts[1]];
  }
  if (tailwindColors.has(normalized)) {
    return tailwindColorHex[normalized]?.['500'];
  }

  return undefined;
}

// ---------------------------------------------------------------------------
// Responsive & hybrid (preset / custom CSS) resolution helpers
// ---------------------------------------------------------------------------

function prefixTokens(prefix: string, classList: string): string {
  if (!classList) return '';
  return classList
    .split(/\s+/)
    .filter(Boolean)
    .map(token => `${prefix}:${token}`)
    .join(' ');
}

function prefixForBreakpoint(bp: Breakpoint, classList: string): string {
  if (!classList || bp === 'base') return classList;
  return prefixTokens(bp, classList);
}

function isResponsiveObject<T>(value: Responsive<T>): value is Partial<Record<Breakpoint, T>> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function resolveResponsiveMap<T extends string | number | boolean>(
  value: Responsive<T> | undefined,
  map: Record<string, string>,
): string {
  if (value === undefined || value === null) return '';

  if (isResponsiveObject(value)) {
    const classes: string[] = [];
    for (const bp of Breakpoints) {
      const val = value[bp];
      if (val === undefined || val === false) continue;
      const mapped = map[String(val)];
      if (mapped) {
        classes.push(prefixForBreakpoint(bp, mapped));
      }
    }
    return classes.join(' ');
  }

  if (value === false) return '';
  return map[String(value)] || '';
}

interface BooleanStyleSpec {
  on: string;
  off: string;
}

const BOOLEAN_TEXT_SPECS = {
  italic: { on: 'italic', off: 'not-italic' },
} as const satisfies Record<string, BooleanStyleSpec>;

const TRUNCATE_ON = 'truncate';
const TRUNCATE_RESET_OVERFLOW = 'overflow-visible text-clip';
const DECORATION_BOTH = '[text-decoration-line:underline_line-through]';

function resolveResponsiveBoolean(
  value: Responsive<boolean> | undefined,
  spec: BooleanStyleSpec,
): string {
  if (value === undefined || value === null || value === false) return '';
  if (value === true) return spec.on;

  const classes: string[] = [];
  let active = false;
  for (const bp of Breakpoints) {
    const val = value[bp];
    if (val === undefined) continue;
    if (val) {
      classes.push(prefixForBreakpoint(bp, spec.on));
      active = true;
    } else if (active) {
      classes.push(prefixForBreakpoint(bp, spec.off));
      active = false;
    }
  }
  return classes.join(' ');
}

function getEffectiveValueAtBreakpoint<T extends string>(
  value: Responsive<T> | undefined,
  bp: Breakpoint,
): T | undefined {
  if (value === undefined || value === null) return undefined;
  if (!isResponsiveObject(value)) return value;
  let effective: T | undefined;
  for (const candidate of Breakpoints) {
    if (value[candidate] !== undefined) {
      effective = value[candidate];
    }
    if (candidate === bp) break;
  }
  return effective;
}

function resolveTruncate(
  truncate: Responsive<boolean> | undefined,
  whitespace: Responsive<Whitespace> | undefined,
): string {
  if (truncate === undefined || truncate === null || truncate === false) return '';
  if (truncate === true) return TRUNCATE_ON;

  const classes: string[] = [];
  let active = false;
  for (const bp of Breakpoints) {
    const val = truncate[bp];
    if (val === undefined) continue;
    if (val) {
      classes.push(prefixForBreakpoint(bp, TRUNCATE_ON));
      active = true;
    } else if (active) {
      const effectiveWhitespace = getEffectiveValueAtBreakpoint(whitespace, bp);
      const whitespaceClass = effectiveWhitespace
        ? whitespaceMap[effectiveWhitespace]
        : 'whitespace-normal';
      classes.push(prefixForBreakpoint(bp, `${TRUNCATE_RESET_OVERFLOW} ${whitespaceClass}`));
      active = false;
    }
  }
  return classes.join(' ');
}

function getBooleanAtBreakpoint(
  value: Responsive<boolean> | undefined,
  bp: Breakpoint,
): boolean | undefined {
  if (value === undefined || value === null) return undefined;
  if (!isResponsiveObject(value)) return bp === 'base' ? value : undefined;
  return value[bp];
}

function resolveTextDecorations(
  underline: Responsive<boolean> | undefined,
  strikethrough: Responsive<boolean> | undefined,
): string {
  if (underline === undefined && strikethrough === undefined) return '';

  const classes: string[] = [];
  let u = false;
  let s = false;
  let emittedLine: 'none' | 'underline' | 'line-through' | 'both' = 'none';

  for (const bp of Breakpoints) {
    const nextU = getBooleanAtBreakpoint(underline, bp);
    const nextS = getBooleanAtBreakpoint(strikethrough, bp);
    if (nextU === undefined && nextS === undefined) continue;

    if (nextU !== undefined) u = nextU;
    if (nextS !== undefined) s = nextS;

    const desired: 'none' | 'underline' | 'line-through' | 'both' =
      u && s ? 'both' : u ? 'underline' : s ? 'line-through' : 'none';

    if (desired === emittedLine) continue;

    if (desired === 'both') {
      classes.push(prefixForBreakpoint(bp, DECORATION_BOTH));
    } else if (desired === 'underline') {
      classes.push(prefixForBreakpoint(bp, 'underline'));
    } else if (desired === 'line-through') {
      classes.push(prefixForBreakpoint(bp, 'line-through'));
    } else if (emittedLine !== 'none') {
      classes.push(prefixForBreakpoint(bp, 'no-underline'));
    }

    emittedLine = desired;
  }

  return classes.join(' ');
}

const CSS_WIDE_KEYWORDS = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

interface HybridStyleSpec {
  map: Record<string, string>;
  twPrefix: string;
  varBase: string;
  cssProp: keyof CSSProperties;
  cssKebabProp: string;
}

const HYBRID_SPECS = {
  width: {
    map: widthMap,
    twPrefix: 'w',
    varBase: '--zen-w',
    cssProp: 'width',
    cssKebabProp: 'width',
  },
  minWidth: {
    map: minWidthMap,
    twPrefix: 'min-w',
    varBase: '--zen-min-w',
    cssProp: 'minWidth',
    cssKebabProp: 'min-width',
  },
  maxWidth: {
    map: maxWidthMap,
    twPrefix: 'max-w',
    varBase: '--zen-max-w',
    cssProp: 'maxWidth',
    cssKebabProp: 'max-width',
  },
  height: {
    map: heightMap,
    twPrefix: 'h',
    varBase: '--zen-h',
    cssProp: 'height',
    cssKebabProp: 'height',
  },
  minHeight: {
    map: minHeightMap,
    twPrefix: 'min-h',
    varBase: '--zen-min-h',
    cssProp: 'minHeight',
    cssKebabProp: 'min-height',
  },
  maxHeight: {
    map: maxHeightMap,
    twPrefix: 'max-h',
    varBase: '--zen-max-h',
    cssProp: 'maxHeight',
    cssKebabProp: 'max-height',
  },
  columns: {
    map: gridColumnsMap,
    twPrefix: 'grid-cols',
    varBase: '--zen-cols',
    cssProp: 'gridTemplateColumns',
    cssKebabProp: 'grid-template-columns',
  },
  rows: {
    map: gridRowsMap,
    twPrefix: 'grid-rows',
    varBase: '--zen-rows',
    cssProp: 'gridTemplateRows',
    cssKebabProp: 'grid-template-rows',
  },
} as const satisfies Record<string, HybridStyleSpec>;

function resolveHybridProp(
  value: Responsive<string> | undefined,
  spec: HybridStyleSpec,
  classes: string[],
  inlineStyles: Record<string, unknown>,
): void {
  if (value === undefined || value === null) return;

  if (typeof value === 'string') {
    if (!value) return;
    const mapped = spec.map[value];
    if (mapped) {
      classes.push(mapped);
    } else {
      inlineStyles[spec.cssProp] = value;
    }
    return;
  }

  if (isResponsiveObject(value)) {
    for (const bp of Breakpoints) {
      const val = value[bp];
      if (typeof val !== 'string' || !val) continue;
      const mapped = spec.map[val];
      if (mapped) {
        classes.push(prefixForBreakpoint(bp, mapped));
      } else if (CSS_WIDE_KEYWORDS.has(val)) {
        // CSS-wide keywords (e.g. inherit) must be set on the target property directly,
        // not through a custom property which would inherit the custom property itself.
        classes.push(prefixForBreakpoint(bp, `[${spec.cssKebabProp}:${val}]`));
      } else {
        const varName = bp === 'base' ? spec.varBase : `${spec.varBase}-${bp}`;
        classes.push(prefixForBreakpoint(bp, `${spec.twPrefix}-(${varName})`));
        inlineStyles[varName] = val;
      }
    }
  }
}

type StatePrefix = 'hover' | 'focus' | 'active';

function resolveStateStyles(prefix: StatePrefix, styles: StateStyles | undefined): string {
  if (!styles) return '';

  const classes: string[] = [];

  if (styles.color !== undefined) {
    const colorClass = resolveColorClass(styles.color, 'text', textColorTokens);
    if (colorClass) classes.push(prefixTokens(prefix, colorClass));
  }

  if (styles.backgroundColor !== undefined) {
    const bgClass = resolveColorClass(styles.backgroundColor, 'bg', backgroundColorTokens);
    if (bgClass) classes.push(prefixTokens(prefix, bgClass));
  }

  if (styles.borderColor !== undefined) {
    const borderClass = resolveColorClass(styles.borderColor, 'border', borderColorTokens);
    if (borderClass) classes.push(prefixTokens(prefix, borderClass));
  }

  if (styles.opacity !== undefined) {
    const opacityClass = opacityMap[styles.opacity];
    if (opacityClass) classes.push(prefixTokens(prefix, opacityClass));
  }

  return classes.join(' ');
}

// ---------------------------------------------------------------------------
// Public style prop resolution seam
// ---------------------------------------------------------------------------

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

export function resolveStyleProps(
  props: StyleProps,
  base?: { className?: string; style?: CSSProperties },
): ResolvedStyles {
  const classes: string[] = [];
  const inlineStyles: Record<string, unknown> = {};

  const push = (cls: string) => {
    if (cls) classes.push(cls);
  };

  push(resolveResponsiveMap(props.display, displayMap));
  push(resolveColorClass(props.color, 'text', textColorTokens));
  push(resolveColorClass(props.backgroundColor, 'bg', backgroundColorTokens));
  push(
    resolveResponsiveMap(
      props.border,
      props.borderColor !== undefined ? borderWithoutColorMap : borderMap,
    ),
  );
  push(resolveResponsiveMap(props.borderWidth, borderWidthMap));
  push(resolveColorClass(props.borderColor, 'border', borderColorTokens));
  push(resolveResponsiveMap(props.borderRadius, borderRadiusMap));
  push(resolveResponsiveMap(props.shadow, shadowMap));

  push(resolveResponsiveMap(props.padding, paddingMap));
  push(resolveResponsiveMap(props.paddingX, pxMap));
  push(resolveResponsiveMap(props.paddingY, pyMap));
  push(resolveResponsiveMap(props.paddingTop, ptMap));
  push(resolveResponsiveMap(props.paddingRight, prMap));
  push(resolveResponsiveMap(props.paddingBottom, pbMap));
  push(resolveResponsiveMap(props.paddingLeft, plMap));

  push(resolveResponsiveMap(props.margin, marginMap));
  push(resolveResponsiveMap(props.marginX, mxMap));
  push(resolveResponsiveMap(props.marginY, myMap));
  push(resolveResponsiveMap(props.marginTop, mtMap));
  push(resolveResponsiveMap(props.marginRight, mrMap));
  push(resolveResponsiveMap(props.marginBottom, mbMap));
  push(resolveResponsiveMap(props.marginLeft, mlMap));

  push(resolveResponsiveMap(props.spaceX, spaceXMap));
  push(resolveResponsiveMap(props.spaceY, spaceYMap));

  resolveHybridProp(props.width, HYBRID_SPECS.width, classes, inlineStyles);
  resolveHybridProp(props.minWidth, HYBRID_SPECS.minWidth, classes, inlineStyles);
  resolveHybridProp(props.maxWidth, HYBRID_SPECS.maxWidth, classes, inlineStyles);
  resolveHybridProp(props.height, HYBRID_SPECS.height, classes, inlineStyles);
  resolveHybridProp(props.minHeight, HYBRID_SPECS.minHeight, classes, inlineStyles);
  resolveHybridProp(props.maxHeight, HYBRID_SPECS.maxHeight, classes, inlineStyles);

  push(resolveResponsiveMap(props.position, positionMap));
  push(resolveResponsiveMap(props.overflow, overflowMap));
  push(resolveResponsiveMap(props.overflowX, overflowXMap));
  push(resolveResponsiveMap(props.overflowY, overflowYMap));
  push(resolveResponsiveMap(props.cursor, cursorMap));
  push(resolveResponsiveMap(props.opacity, opacityMap));
  push(resolveResponsiveMap(props.pointerEvents, pointerEventsMap));

  push(resolveResponsiveMap(props.alignContent, alignContentMap));
  push(resolveResponsiveMap(props.alignItems, alignItemsMap));
  push(resolveResponsiveMap(props.alignSelf, alignSelfMap));
  push(resolveResponsiveMap(props.justifyContent, justifyContentMap));
  push(resolveResponsiveMap(props.justifyItems, justifyItemsMap));
  push(resolveResponsiveMap(props.justifySelf, justifySelfMap));

  push(resolveResponsiveMap(props.flexDirection, flexDirectionMap));
  push(resolveResponsiveMap(props.flexWrap, flexWrapMap));

  push(resolveResponsiveMap(props.gap, gapMap));
  push(resolveResponsiveMap(props.gapX, gapXMap));
  push(resolveResponsiveMap(props.gapY, gapYMap));

  push(resolveResponsiveMap(props.autoFlow, gridAutoFlowMap));
  resolveHybridProp(props.columns, HYBRID_SPECS.columns, classes, inlineStyles);
  resolveHybridProp(props.rows, HYBRID_SPECS.rows, classes, inlineStyles);

  if (props.theme === 'dark') {
    classes.push('dark');
  }

  push(resolveStateStyles('hover', props.hover));
  push(resolveStateStyles('focus', props.focus));
  push(resolveStateStyles('active', props.active));

  // Typography
  push(resolveResponsiveMap(props.fontSize, fontSizeMap));
  push(resolveResponsiveMap(props.fontWeight, fontWeightMap));
  push(resolveResponsiveMap(props.textAlign, textAlignMap));
  push(resolveResponsiveMap(props.letterSpacing, letterSpacingMap));
  push(resolveResponsiveMap(props.lineHeight, lineHeightMap));
  push(resolveResponsiveMap(props.textWrap, textWrapMap));
  push(resolveResponsiveMap(props.whitespace, whitespaceMap));
  push(resolveResponsiveMap(props.wordBreak, wordBreakMap));
  push(resolveResponsiveMap(props.textTransform, textTransformMap));
  push(resolveResponsiveMap(props.textIndent, textIndentMap));
  push(resolveResponsiveMap(props.verticalAlign, verticalAlignMap));
  push(resolveTruncate(props.truncate, props.whitespace));
  push(resolveResponsiveBoolean(props.italic, BOOLEAN_TEXT_SPECS.italic));
  push(resolveTextDecorations(props.underline, props.strikethrough));
  push(resolveResponsiveMap(props.decorationStyle, textDecorationStyleMap));
  push(resolveColorClass(props.decorationColor, 'decoration', textColorTokens));

  // Direct inline style props
  if (props.top) inlineStyles.top = props.top;
  if (props.right) inlineStyles.right = props.right;
  if (props.bottom) inlineStyles.bottom = props.bottom;
  if (props.left) inlineStyles.left = props.left;
  if (props.flexBasis) inlineStyles.flexBasis = props.flexBasis;
  if (props.flexGrow !== undefined) inlineStyles.flexGrow = props.flexGrow;
  if (props.flexShrink !== undefined) inlineStyles.flexShrink = props.flexShrink;
  if (props.fill) inlineStyles.flex = 1;
  if (props.areas) inlineStyles.gridTemplateAreas = props.areas;
  if (props.gridArea) inlineStyles.gridArea = props.gridArea;
  if (props.gridRow) inlineStyles.gridRow = props.gridRow;
  if (props.gridColumn) inlineStyles.gridColumn = props.gridColumn;
  if (props.order !== undefined) inlineStyles.order = props.order;
  if (props.zIndex !== undefined) inlineStyles.zIndex = props.zIndex;

  const className = cn(...classes, base?.className) || undefined;
  const hasComputedInlineStyles = Object.keys(inlineStyles).length > 0;
  const style: CSSProperties | undefined = hasComputedInlineStyles
    ? ({ ...base?.style, ...inlineStyles } as CSSProperties)
    : base?.style;

  return { className, style };
}

// ---------------------------------------------------------------------------
// Safelist data export (consumed directly by css.mjs)
// ---------------------------------------------------------------------------

const RESPONSIVE_MAPS: Record<string, Record<string, string>> = {
  paddingMap,
  pxMap,
  pyMap,
  ptMap,
  prMap,
  pbMap,
  plMap,
  marginMap,
  mxMap,
  myMap,
  mtMap,
  mrMap,
  mbMap,
  mlMap,
  gapMap,
  gapXMap,
  gapYMap,
  spaceXMap,
  spaceYMap,
  fontSizeMap,
  fontWeightMap,
  borderRadiusMap,
  borderWidthMap,
  shadowMap,
  displayMap,
  positionMap,
  overflowMap,
  overflowXMap,
  overflowYMap,
  cursorMap,
  opacityMap,
  pointerEventsMap,
  flexDirectionMap,
  flexWrapMap,
  justifyContentMap,
  justifyItemsMap,
  justifySelfMap,
  alignContentMap,
  alignItemsMap,
  alignSelfMap,
  textAlignMap,
  textWrapMap,
  textTransformMap,
  letterSpacingMap,
  lineHeightMap,
  whitespaceMap,
  wordBreakMap,
  verticalAlignMap,
  textDecorationStyleMap,
  textIndentMap,
  gridAutoFlowMap,
  gridColumnsMap,
  gridRowsMap,
  borderMap,
  widthMap,
  heightMap,
  minWidthMap,
  maxWidthMap,
  minHeightMap,
  maxHeightMap,
};

/**
 * Generates Tailwind `@source inline(...)` directives for every runtime-constructed
 * class produced by `resolveStyleProps`, directly from the maps and token tables above.
 */
export function getStyleSafelist(): string[] {
  const bpVariants = `{${Breakpoints.map(bp => (bp === 'base' ? '' : `${bp}:`)).join(',')}}`;
  const stateVariants = '{,hover:,focus:,active:}';
  // Property-specific namespaces let bg-accent, text-accent and border-accent
  // use independent values. Inline references also honor scoped overrides.
  const lines = [
    '@theme inline {',
    ...surfaceRoles.map(role => `  --background-color-${role}: var(--surface-${role});`),
    ...textRoles.map(role => `  --text-color-${role}: var(--text-${role});`),
    ...textRoles.map(role => `  --text-decoration-color-${role}: var(--text-${role});`),
    ...borderRoles.map(role => `  --border-color-${role}: var(--border-${role});`),
    '}',
  ];

  for (const [name, map] of Object.entries(RESPONSIVE_MAPS)) {
    const classes = new Set(
      Object.values(map).flatMap(value => value.split(/\s+/).filter(Boolean)),
    );
    if (classes.size > 0) {
      lines.push(`/* ${name} */`);
      lines.push(`@source inline("${bpVariants}{${[...classes].join(',')}}");`);
    }
  }

  // Boolean responsive text utilities (on and off states)
  const booleanClasses = new Set([
    TRUNCATE_ON,
    ...TRUNCATE_RESET_OVERFLOW.split(/\s+/),
    'whitespace-normal',
    'underline',
    'line-through',
    'no-underline',
    DECORATION_BOTH,
    ...Object.values(BOOLEAN_TEXT_SPECS).flatMap(spec => [
      ...spec.on.split(/\s+/).filter(Boolean),
      ...spec.off.split(/\s+/).filter(Boolean),
    ]),
  ]);
  lines.push('/* booleanText */');
  lines.push(`@source inline("${bpVariants}{${[...booleanClasses].join(',')}}");`);

  // Responsive custom-value sizing and grid template utilities backed by CSS variables
  const hybridClasses: string[] = [];
  const keywordUtilities: string[] = [];
  const cssWideList = [...CSS_WIDE_KEYWORDS].join(',');
  for (const spec of Object.values(HYBRID_SPECS)) {
    for (const bp of Breakpoints) {
      const varName = bp === 'base' ? spec.varBase : `${spec.varBase}-${bp}`;
      hybridClasses.push(prefixForBreakpoint(bp, `${spec.twPrefix}-(${varName})`));
    }
    keywordUtilities.push(`[${spec.cssKebabProp}:{${cssWideList}}]`);
  }
  lines.push('/* responsiveCustomVars */');
  lines.push(`@source inline("${hybridClasses.join(' ')}");`);
  lines.push(`@source inline("${bpVariants}{${keywordUtilities.join(',')}}");`);

  // Theme token and Tailwind palette colors (+ hover/focus/active state variants)
  const resolvedTextTokens = [...textColorTokens];
  const bgTokens = [...backgroundColorTokens];
  const borderTokens = [...borderColorTokens];
  const paletteNames = [...tailwindColors].join(',');
  const paletteShades = COLOR_SHADES.join(',');

  lines.push('/* colors & state styles */');
  lines.push(
    `@source inline("${stateVariants}text-{${['transparent', ...resolvedTextTokens].join(',')}}");`,
  );
  lines.push(`@source inline("${stateVariants}bg-{${['transparent', ...bgTokens].join(',')}}");`);
  lines.push(
    `@source inline("${stateVariants}border-{${['transparent', ...borderTokens].join(',')}}");`,
  );
  lines.push(
    `@source inline("${stateVariants}{bg,text,border}-{${paletteNames}}-{${paletteShades}}");`,
  );
  lines.push(`@source inline("{hover:,focus:,active:}opacity-{${opacityValues.join(',')}}");`);
  lines.push(`@source inline("decoration-{${['transparent', ...resolvedTextTokens].join(',')}}");`);
  lines.push(`@source inline("decoration-{${paletteNames}}-{${paletteShades}}");`);

  return lines;
}
