'use client';

import { cn, PALETTES, type Palette, useTheme } from '@umami/react-zen';
import { useEffect, useState } from 'react';

interface PaletteSwitcherProps {
  className?: string;
}

const PALETTE_LABELS: Record<Palette, string> = {
  gray: 'Gray',
  slate: 'Slate',
  mauve: 'Mauve',
  blush: 'Blush',
  taupe: 'Taupe',
  sand: 'Sand',
  olive: 'Olive',
  sage: 'Sage',
  mist: 'Mist',
};

export function PaletteSwitcher({ className }: PaletteSwitcherProps) {
  const { palette, setPalette } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentPalette = mounted ? palette : 'gray';

  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center overflow-hidden rounded-md border border-default bg-base',
        className,
      )}
    >
      {PALETTES.map(paletteOption => (
        <button
          key={paletteOption}
          type="button"
          onClick={() => setPalette(paletteOption)}
          aria-label={PALETTE_LABELS[paletteOption]}
          aria-pressed={currentPalette === paletteOption}
          className={cn(
            'flex h-9 cursor-pointer items-center justify-center px-3 text-sm outline-none transition-colors',
            '[&:not(:first-child)]:border-l [&:not(:first-child)]:border-default',
            'hover:bg-hover',
            'focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset',
            currentPalette === paletteOption ? 'bg-secondary text-on-secondary' : 'text-muted',
          )}
        >
          {PALETTE_LABELS[paletteOption]}
        </button>
      ))}
    </div>
  );
}
