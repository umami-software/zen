'use client';

import { ACCENT_PALETTES, useTheme } from '@umami/react-zen';
import { Check } from 'lucide-react';
import { useId } from 'react';

export function AccentPaletteSwitcher() {
  const name = useId();
  const { accentPalette, setAccentPalette } = useTheme();

  return (
    <div className="@container w-full max-w-[640px]">
      <div
        role="radiogroup"
        aria-label="Accent palette"
        className="grid grid-cols-6 justify-items-center gap-y-3 @[310px]:grid-cols-9 @[576px]:grid-cols-18"
      >
        {ACCENT_PALETTES.map(option => {
          const label =
            option === 'base' ? 'Match base' : option[0].toUpperCase() + option.slice(1);
          return (
            <label
              key={option}
              title={label}
              data-accent-palette={option}
              className="relative flex size-7 items-center justify-center"
            >
              <input
                type="radio"
                name={name}
                aria-label={label}
                value={option}
                checked={accentPalette === option}
                onChange={() => setAccentPalette(option)}
                className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full bg-accent outline-offset-2 checked:outline checked:outline-accent focus-visible:outline-2 focus-visible:outline-dashed"
              />
              {accentPalette === option && (
                <Check
                  aria-hidden
                  className="pointer-events-none relative size-4 text-on-accent"
                  strokeWidth={3}
                />
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}
