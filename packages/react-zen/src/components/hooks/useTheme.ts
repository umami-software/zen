import { useEffect, useLayoutEffect } from 'react';
import { create } from 'zustand';

export type Theme = 'light' | 'dark';
export type ThemeMode = 'light' | 'dark' | 'system';
export type Palette = 'neutral' | 'stone' | 'zinc' | 'mauve' | 'olive' | 'mist' | 'taupe';

export const PALETTES: Palette[] = ['neutral', 'stone', 'zinc', 'mauve', 'olive', 'mist', 'taupe'];

const VALID_MODES = new Set<ThemeMode>(['light', 'dark', 'system']);

// Use 'theme' key to sync with next-themes (used by Nextra).
// LEGACY_MODE_STORAGE_KEY is migrated once from older ThemeSwitcher builds and then retired.
const THEME_STORAGE_KEY = 'theme';
const LEGACY_MODE_STORAGE_KEY = 'theme-mode';
const PALETTE_STORAGE_KEY = 'zen.palette';

export interface ThemeStorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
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
  palette: Palette;
  /** Sets an explicit light/dark theme (also updates `mode` and persists). */
  setTheme: (theme: Theme) => void;
  /** Sets the preference (`'light'`, `'dark'`, or `'system'`), resolves `theme`, persists, and manages OS listener. */
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: Palette) => void;
  /** Syncs store state from the DOM and shared storage (e.g. when next-themes or Shiso updates theme). */
  syncTheme: () => void;
  /** Resolves initial theme with precedence: explicit `preferred` > stored preference > `colorScheme` > `'system'`. */
  initTheme: (preferred?: Theme, colorScheme?: ThemeMode) => void;
  /** Initializes the store once when used standalone (e.g. `ThemeSwitcher` without `ZenProvider`). */
  ensureInitialized: () => void;
  initPalette: (preferred?: Palette) => void;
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
  let initialized = false;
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

  const removeStorage = (key: string): void => {
    try {
      getStorage()?.removeItem?.(key);
    } catch {
      // Ignore storage errors.
    }
  };

  const getSystemTheme = (): Theme => {
    return matchMedia('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
  };

  const resolveMode = (mode: ThemeMode): Theme => {
    return mode === 'system' ? getSystemTheme() : mode;
  };

  const getStoredMode = (migrateLegacy = false): ThemeMode | undefined => {
    // Older ThemeSwitcher stored both `theme-mode` (the preference, e.g. 'system')
    // and `theme` (the resolved 'light' | 'dark'). Migrate `theme-mode` once and retire it.
    const legacy = readStorage(LEGACY_MODE_STORAGE_KEY);
    if (isThemeMode(legacy)) {
      if (migrateLegacy) {
        writeStorage(THEME_STORAGE_KEY, legacy);
        removeStorage(LEGACY_MODE_STORAGE_KEY);
      }
      return legacy;
    }
    const stored = readStorage(THEME_STORAGE_KEY);
    if (isThemeMode(stored)) return stored;
    return undefined;
  };

  const getStoredPalette = (): Palette => {
    const stored = readStorage(PALETTE_STORAGE_KEY) as Palette | null;
    return stored && PALETTES.includes(stored) ? stored : 'neutral';
  };

  const getThemeFromDOM = (): Theme => {
    return getRootElement()?.classList.contains('dark') ? 'dark' : 'light';
  };

  const getPaletteFromDOM = (): Palette => {
    const palette = getRootElement()?.getAttribute('data-palette') as Palette | null;
    return palette && PALETTES.includes(palette) ? palette : 'neutral';
  };

  const applyTheme = (theme: Theme) => {
    getRootElement()?.classList.toggle('dark', theme === 'dark');
  };

  const applyPalette = (palette: Palette) => {
    getRootElement()?.setAttribute('data-palette', palette);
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
      initialized = true;
      const theme = resolveMode(mode);
      set({ mode, theme });
      if (persist) {
        writeStorage(THEME_STORAGE_KEY, mode);
        removeStorage(LEGACY_MODE_STORAGE_KEY);
      }
      applyTheme(theme);
      syncSystemListener(mode);
    };

    return {
      theme: 'light',
      mode: 'system',
      palette: 'neutral',
      setTheme: theme => {
        applyMode(theme, true);
      },
      setMode: mode => {
        applyMode(mode, true);
      },
      setPalette: palette => {
        set({ palette });
        writeStorage(PALETTE_STORAGE_KEY, palette);
        applyPalette(palette);
      },
      syncTheme: () => {
        if (!getRootElement()) return;
        const domTheme = getThemeFromDOM();
        const domPalette = getPaletteFromDOM();
        const storedMode = getStoredMode(false);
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
        if (domPalette !== state.palette) {
          updates.palette = domPalette;
        }
        if (Object.keys(updates).length > 0) {
          set(updates);
        }
      },
      initTheme: (preferred?: Theme, colorScheme: ThemeMode = 'system') => {
        if (!getRootElement() && !getStorage() && !matchMedia('(prefers-color-scheme: dark)')) {
          return;
        }
        const initialMode: ThemeMode = preferred ?? getStoredMode(true) ?? colorScheme;
        applyMode(initialMode, false);
      },
      ensureInitialized: () => {
        if (initialized) return;
        get().initTheme();
      },
      initPalette: (preferred?: Palette) => {
        if (!getRootElement() && !getStorage()) return;
        const initial = preferred || getStoredPalette();
        set({ palette: initial });
        applyPalette(initial);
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
  preferredPalette?: Palette,
) {
  const initTheme = useTheme(s => s.initTheme);
  const initPalette = useTheme(s => s.initPalette);
  const syncTheme = useTheme(s => s.syncTheme);

  useIsomorphicLayoutEffect(() => {
    const release = useTheme.retain();
    initTheme(preferred, colorScheme);
    initPalette(preferredPalette);
    return release;
  }, [preferred, colorScheme, preferredPalette, initTheme, initPalette]);

  // Watch for DOM changes from external hosts (e.g. next-themes, Shiso)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof MutationObserver === 'undefined') return;

    const observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        if (mutation.attributeName === 'class' || mutation.attributeName === 'data-palette') {
          syncTheme();
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, [syncTheme]);
}
