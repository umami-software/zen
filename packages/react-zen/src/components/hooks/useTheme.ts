import { useEffect, useLayoutEffect } from 'react';
import { create } from 'zustand';
import { ACCENT_PALETTES, BASE_PALETTES } from '../../lib/constants';

export type Theme = 'light' | 'dark';
export type ThemeMode = 'light' | 'dark' | 'system';
export { ACCENT_PALETTES, BASE_PALETTES };
export type AccentPalette = (typeof ACCENT_PALETTES)[number];
export type BasePalette = (typeof BASE_PALETTES)[number];

const VALID_MODES = new Set<ThemeMode>(['light', 'dark', 'system']);

const THEME_STORAGE_KEY = 'theme';
const BASE_PALETTE_STORAGE_KEY = 'zen.basePalette';
const ACCENT_PALETTE_STORAGE_KEY = 'zen.accentPalette';

function readPalette<T extends string>(
  value: string | null,
  options: readonly T[],
  fallback: T,
): T {
  return options.find(option => option === value) ?? fallback;
}

export interface ThemeStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export interface ThemeMediaQueryLike {
  matches: boolean;
  addEventListener: (type: 'change', listener: () => void) => void;
  removeEventListener: (type: 'change', listener: () => void) => void;
}

export interface ThemeRootElementLike {
  classList: {
    contains: (token: string) => boolean;
    toggle: (token: string, force?: boolean) => boolean;
  };
  getAttribute: (name: string) => string | null;
  setAttribute: (name: string, value: string) => void;
}

export interface ThemeEnvironment {
  getStorage?: () => ThemeStorageLike | null;
  matchMedia?: (query: string) => ThemeMediaQueryLike | null;
  getRootElement?: () => ThemeRootElementLike | null;
}

export interface ThemeState {
  /** Resolved theme currently applied (`'light'` or `'dark'`). */
  theme: Theme;
  /** User/app preference (`'light'`, `'dark'`, or `'system'`). */
  mode: ThemeMode;
  basePalette: BasePalette;
  accentPalette: AccentPalette;
  /** Sets an explicit light/dark theme (also updates `mode` and persists). */
  setTheme: (theme: Theme) => void;
  /** Sets the preference (`'light'`, `'dark'`, or `'system'`), resolves `theme`, persists, and manages OS listener. */
  setMode: (mode: ThemeMode) => void;
  setBasePalette: (basePalette: BasePalette) => void;
  setAccentPalette: (accentPalette: AccentPalette) => void;
  /** Syncs store state from the DOM and shared storage (e.g. when next-themes or Shiso updates theme). */
  syncTheme: () => void;
  /** Resolves initial theme with precedence: explicit `preferred` > stored preference > `colorScheme` > `'system'`. */
  initTheme: (preferred?: Theme, colorScheme?: ThemeMode) => void;
  initBasePalette: (preferred?: BasePalette) => void;
  initAccentPalette: (preferred?: AccentPalette) => void;
}

const defaultEnvironment: Required<ThemeEnvironment> = {
  getStorage: () => {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  },
  matchMedia: query => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
    return window.matchMedia(query);
  },
  getRootElement: () => {
    if (typeof document === 'undefined') return null;
    return document.documentElement;
  },
};

function isThemeMode(value: string | null): value is ThemeMode {
  return value !== null && VALID_MODES.has(value as ThemeMode);
}

export function createThemeStore(env: ThemeEnvironment = {}) {
  const getStorage = env.getStorage ?? defaultEnvironment.getStorage;
  const matchMedia = env.matchMedia ?? defaultEnvironment.matchMedia;
  const getRootElement = env.getRootElement ?? defaultEnvironment.getRootElement;

  let activeMediaQuery: ThemeMediaQueryLike | null = null;
  let activeMediaListener: (() => void) | null = null;
  let subscriberCount = 0;

  const readStorage = (key: string): string | null => {
    try {
      return getStorage()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  };

  const writeStorage = (key: string, value: string): void => {
    try {
      getStorage()?.setItem(key, value);
    } catch {
      // Theme still works when storage is unavailable.
    }
  };

  const getSystemTheme = (): Theme => {
    return matchMedia('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
  };

  const resolveMode = (mode: ThemeMode): Theme => {
    return mode === 'system' ? getSystemTheme() : mode;
  };

  const getStoredMode = (): ThemeMode | undefined => {
    const stored = readStorage(THEME_STORAGE_KEY);
    if (isThemeMode(stored)) return stored;
    return undefined;
  };

  const applyTheme = (theme: Theme) => {
    getRootElement()?.classList.toggle('dark', theme === 'dark');
  };

  const applyBasePalette = (basePalette: BasePalette) => {
    getRootElement()?.setAttribute('data-base-palette', basePalette);
  };

  const applyAccentPalette = (accentPalette: AccentPalette) => {
    getRootElement()?.setAttribute('data-accent-palette', accentPalette);
  };

  const stopSystemListener = () => {
    if (activeMediaQuery && activeMediaListener) {
      activeMediaQuery.removeEventListener('change', activeMediaListener);
      activeMediaQuery = null;
      activeMediaListener = null;
    }
  };

  const useStore = create<ThemeState>((set, get) => {
    const syncSystemListener = (mode: ThemeMode) => {
      stopSystemListener();
      if (mode !== 'system') return;

      const mq = matchMedia('(prefers-color-scheme: dark)');
      if (!mq) return;

      const listener = () => {
        if (get().mode !== 'system') return;
        const resolved = mq.matches ? 'dark' : 'light';
        set({ theme: resolved });
        applyTheme(resolved);
      };

      mq.addEventListener('change', listener);
      activeMediaQuery = mq;
      activeMediaListener = listener;
    };

    const applyMode = (mode: ThemeMode, persist: boolean) => {
      const theme = resolveMode(mode);
      set({ mode, theme });
      if (persist) writeStorage(THEME_STORAGE_KEY, mode);
      applyTheme(theme);
      syncSystemListener(mode);
    };

    return {
      theme: 'light',
      mode: 'system',
      basePalette: 'gray',
      accentPalette: 'base',
      setTheme: theme => {
        applyMode(theme, true);
      },
      setMode: mode => {
        applyMode(mode, true);
      },
      setBasePalette: basePalette => {
        set({ basePalette });
        writeStorage(BASE_PALETTE_STORAGE_KEY, basePalette);
        applyBasePalette(basePalette);
      },
      setAccentPalette: accentPalette => {
        set({ accentPalette });
        writeStorage(ACCENT_PALETTE_STORAGE_KEY, accentPalette);
        applyAccentPalette(accentPalette);
      },
      syncTheme: () => {
        const root = getRootElement();
        if (!root) return;
        const domTheme = root.classList.contains('dark') ? 'dark' : 'light';
        const domBasePalette = readPalette(
          root.getAttribute('data-base-palette'),
          BASE_PALETTES,
          'gray',
        );
        const domAccentPalette = readPalette(
          root.getAttribute('data-accent-palette'),
          ACCENT_PALETTES,
          'base',
        );
        const storedMode = getStoredMode();
        const state = get();
        const updates: Partial<ThemeState> = {};

        let nextMode = state.mode;
        if (storedMode && storedMode !== state.mode && resolveMode(storedMode) === domTheme) {
          nextMode = storedMode;
        } else if (domTheme !== state.theme) {
          if (state.mode !== 'system' || getSystemTheme() !== domTheme) {
            nextMode = domTheme;
          }
        }

        if (domTheme !== state.theme) {
          updates.theme = domTheme;
        }
        if (nextMode !== state.mode) {
          updates.mode = nextMode;
          syncSystemListener(nextMode);
        }
        if (domBasePalette !== state.basePalette) {
          updates.basePalette = domBasePalette;
        }
        if (domAccentPalette !== state.accentPalette) {
          updates.accentPalette = domAccentPalette;
        }
        if (Object.keys(updates).length > 0) {
          set(updates);
        }
      },
      initTheme: (preferred?: Theme, colorScheme: ThemeMode = 'system') => {
        if (!getRootElement() && !getStorage() && !matchMedia('(prefers-color-scheme: dark)')) {
          return;
        }
        const initialMode: ThemeMode = preferred ?? getStoredMode() ?? colorScheme;
        applyMode(initialMode, false);
      },
      initBasePalette: (preferred?: BasePalette) => {
        if (!getRootElement() && !getStorage()) return;
        const initial =
          preferred ?? readPalette(readStorage(BASE_PALETTE_STORAGE_KEY), BASE_PALETTES, 'gray');
        set({ basePalette: initial });
        applyBasePalette(initial);
      },
      initAccentPalette: (preferred?: AccentPalette) => {
        if (!getRootElement() && !getStorage()) return;
        const initial =
          preferred ??
          readPalette(readStorage(ACCENT_PALETTE_STORAGE_KEY), ACCENT_PALETTES, 'base');
        set({ accentPalette: initial });
        applyAccentPalette(initial);
      },
    };
  });

  const retain = () => {
    subscriberCount += 1;
    return () => {
      subscriberCount = Math.max(0, subscriberCount - 1);
      if (subscriberCount === 0) {
        stopSystemListener();
      }
    };
  };

  return Object.assign(useStore, { dispose: stopSystemListener, retain });
}

export const useTheme = createThemeStore();

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function useInitTheme(
  preferred?: Theme,
  colorScheme?: ThemeMode,
  preferredBasePalette?: BasePalette,
  preferredAccentPalette?: AccentPalette,
) {
  const initTheme = useTheme(s => s.initTheme);
  const initBasePalette = useTheme(s => s.initBasePalette);
  const initAccentPalette = useTheme(s => s.initAccentPalette);
  const syncTheme = useTheme(s => s.syncTheme);

  useIsomorphicLayoutEffect(() => {
    const release = useTheme.retain();
    initTheme(preferred, colorScheme);
    return release;
  }, [preferred, colorScheme, initTheme]);

  useIsomorphicLayoutEffect(() => {
    initBasePalette(preferredBasePalette);
  }, [preferredBasePalette, initBasePalette]);

  useIsomorphicLayoutEffect(() => {
    initAccentPalette(preferredAccentPalette);
  }, [preferredAccentPalette, initAccentPalette]);

  // Watch for DOM changes from external hosts (e.g. next-themes, Shiso)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof MutationObserver === 'undefined') return;

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributeFilter: ['class', 'data-base-palette', 'data-accent-palette'],
    });

    return () => observer.disconnect();
  }, [syncTheme]);
}
