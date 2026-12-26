'use client';

import { BASE_PALETTES, type BasePalette, cn, useTheme } from '@umami/react-zen';
import { useEffect, useState } from 'react';

interface BasePaletteSwitcherProps {
  className?: string;
}

const BASE_PALETTE_LABELS: Record<BasePalette, string> = {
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

export function BasePaletteSwitcher({ className }: BasePaletteSwitcherProps) {
  const { basePalette, setBasePalette } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentBasePalette = mounted ? basePalette : 'gray';

  return (
    <div
      role="group"
      aria-label="Base palette"
      className={cn(
        'inline-flex flex-wrap items-center overflow-hidden rounded-md border border-default bg-base',
        className,
      )}
    >
      {BASE_PALETTES.map(option => (
        <button
          key={option}
          type="button"
          onClick={() => setBasePalette(option)}
          aria-pressed={currentBasePalette === option}
          className={cn(
            'flex h-9 cursor-pointer items-center justify-center px-3 text-sm outline-none transition-colors',
            '[&:not(:first-child)]:border-l [&:not(:first-child)]:border-default',
            'hover:bg-hover',
            'focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset',
            currentBasePalette === option ? 'bg-secondary text-on-secondary' : 'text-muted',
          )}
        >
          {BASE_PALETTE_LABELS[option]}
        </button>
      ))}
    </div>
  );
}
