export const BASE_PALETTES = [
  'gray',
  'slate',
  'mauve',
  'blush',
  'taupe',
  'sand',
  'olive',
  'sage',
  'mist',
] as const;

const HUES = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
] as const;

export const ACCENT_PALETTES = ['base', ...HUES] as const;
export const ACCENT_COLORS = [...BASE_PALETTES, ...HUES] as const;

export const COLOR_SHADES = [
  '50',
  '75',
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
