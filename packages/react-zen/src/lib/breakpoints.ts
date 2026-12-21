// Tailwind 4 default breakpoints (mobile-first, min-width values in px)
export const BREAKPOINT_MIN_WIDTHS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export const Breakpoints = ['base', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
export type Breakpoint = (typeof Breakpoints)[number];
export type Responsive<T> = T | Partial<Record<Breakpoint, T>>;
