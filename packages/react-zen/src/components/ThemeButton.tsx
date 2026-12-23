import { type ComponentProps, type RefObject, useEffect, useRef, useState } from 'react';
import { type Theme, useTheme } from '@/components/hooks/useTheme';
import { Moon, Sun } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ThemeButtonProps extends Omit<ComponentProps<typeof Button>, 'children'> {
  /**
   * Scope the theme to this element instead of the document. The button toggles the
   * `dark` class on the target only.
   */
  target?: RefObject<HTMLElement | null> | HTMLElement;
}

function getElement(target: RefObject<HTMLElement | null> | HTMLElement): HTMLElement | null {
  return 'current' in target ? target.current : target;
}

function applyTheme(element: HTMLElement, theme: Theme) {
  element.classList.toggle('dark', theme === 'dark');
}

export function ThemeButton({
  className,
  variant = 'ghost',
  size = 'icon',
  target,
  onClick,
  ...props
}: ThemeButtonProps) {
  const globalTheme = useTheme(state => state.theme);
  const setGlobalTheme = useTheme(state => state.setTheme);
  const [localTheme, setLocalTheme] = useState<Theme | null>(null);
  const initializedRef = useRef(false);

  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    // Apply the stored theme before enabling transitions.
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const isLocal = !!target;

  // Initialize local theme from global theme on mount and apply to target element
  useEffect(() => {
    if (isLocal && target && !initializedRef.current) {
      const element = getElement(target);
      if (element) {
        initializedRef.current = true;
        setLocalTheme(globalTheme);
        applyTheme(element, globalTheme);
      }
    }
  }, [isLocal, target, globalTheme]);

  const theme = isLocal ? (localTheme ?? globalTheme) : globalTheme;

  const handleClick: ThemeButtonProps['onClick'] = event => {
    const newTheme = theme === 'light' ? 'dark' : 'light';

    if (isLocal && target) {
      const element = getElement(target);
      if (element) {
        applyTheme(element, newTheme);
        setLocalTheme(newTheme);
      }
    } else {
      setGlobalTheme(newTheme);
    }

    onClick?.(event);
  };

  return (
    <Button
      {...props}
      variant={variant}
      size={size}
      aria-label={props['aria-label'] ?? 'Toggle theme'}
      className={cn('relative overflow-hidden', className)}
      onClick={handleClick}
    >
      <Sun
        aria-hidden
        className={cn(
          'absolute',
          animate && 'motion-safe:transition-all',
          theme !== 'light' && 'translate-y-5 scale-50 opacity-0',
        )}
      />
      <Moon
        aria-hidden
        className={cn(
          'absolute',
          animate && 'motion-safe:transition-all',
          theme !== 'dark' && '-translate-y-5 scale-50 opacity-0',
        )}
      />
    </Button>
  );
}
