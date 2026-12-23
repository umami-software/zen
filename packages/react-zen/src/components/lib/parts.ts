import type { ComponentProps, CSSProperties, ElementType, ReactNode } from 'react';

// Zen reserves className for composed Tailwind classes. State is available via render.
type Styles = { className?: string; style?: CSSProperties; children?: ReactNode };
export type PartProps<T extends ElementType> = Omit<ComponentProps<T>, keyof Styles> &
  Pick<Styles, Extract<keyof ComponentProps<T>, keyof Styles>>;
