import type { ComponentProps, ReactNode } from 'react';
import {
  type AccentPalette,
  type BasePalette,
  type Theme,
  useInitTheme,
} from '@/components/hooks/useTheme';
import type { ToasterProps } from '@/components/toast/Toaster';
import { ToastProvider } from '@/components/toast/ToastProvider';
import { TooltipProvider } from '@/components/ui/tooltip';

const defaultToastConfig = {
  duration: 3000,
} satisfies ToasterProps;

export interface ZenProviderProps {
  theme?: Theme;
  colorScheme?: 'light' | 'dark' | 'system';
  basePalette?: BasePalette;
  /** Brand and selection colors. 'base' follows the base palette. */
  accentPalette?: AccentPalette;
  toast?: ToasterProps;
  /** Props for the shared `TooltipProvider` (`delay`, `closeDelay`). */
  tooltip?: Omit<ComponentProps<typeof TooltipProvider>, 'children'>;
  children: ReactNode;
}

export function ZenProvider({
  children,
  theme,
  colorScheme,
  basePalette,
  accentPalette,
  toast,
  tooltip,
}: ZenProviderProps) {
  useInitTheme(theme, colorScheme, basePalette, accentPalette);

  return (
    <TooltipProvider {...tooltip}>
      <ToastProvider {...defaultToastConfig} {...toast}>
        {children}
      </ToastProvider>
    </TooltipProvider>
  );
}
