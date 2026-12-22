import { useEffect } from 'react';
import { type ThemeMode, useTheme } from '@/components/hooks/useTheme';
import { Monitor, Moon, Sun } from '@/components/icons';
import { cn } from '@/lib/utils';

export type { ThemeMode };

export interface ThemeSwitcherProps {
  className?: string;
}

const options: { value: ThemeMode; icon: React.ReactNode; label: string }[] = [
  { value: 'light', icon: <Sun />, label: 'Light' },
  { value: 'dark', icon: <Moon />, label: 'Dark' },
  { value: 'system', icon: <Monitor />, label: 'System' },
];

export function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const mode = useTheme(state => state.mode);
  const setMode = useTheme(state => state.setMode);
  const ensureInitialized = useTheme(state => state.ensureInitialized);

  // Restore stored preference when rendered standalone without ZenProvider,
  // without overriding an already-initialized provider.
  useEffect(() => {
    const release = useTheme.retain();
    ensureInitialized();
    return release;
  }, [ensureInitialized]);

  return (
    <div
      className={cn(
        'inline-flex items-center overflow-hidden rounded-md border bg-background shadow-xs dark:border-input dark:bg-input/30',
        className,
      )}
    >
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          onClick={() => setMode(option.value)}
          aria-label={option.label}
          aria-pressed={mode === option.value}
          className={cn(
            'flex size-9 cursor-pointer items-center justify-center outline-none transition-colors [&_svg]:size-(--icon-size)',
            'not-first:border-l not-first:border-border dark:not-first:border-input',
            'hover:bg-muted hover:text-foreground',
            'focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
            mode === option.value ? 'bg-muted text-foreground' : 'text-muted-foreground',
          )}
        >
          {option.icon}
        </button>
      ))}
    </div>
  );
}
