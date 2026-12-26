import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createThemeStore,
  type ThemeMediaQueryLike,
  type ThemeRootElementLike,
  type ThemeStorageLike,
} from '@/components/hooks/useTheme';

function createFakeEnv(
  options: {
    stored?: Record<string, string>;
    systemDark?: boolean;
    throwingStorage?: boolean;
  } = {},
) {
  const data = new Map<string, string>(Object.entries(options.stored ?? {}));
  const classes = new Set<string>();
  const attrs = new Map<string, string>();
  const listeners = new Set<() => void>();

  const storage: ThemeStorageLike = {
    getItem: key => {
      if (options.throwingStorage) throw new Error('Storage denied');
      return data.get(key) ?? null;
    },
    setItem: (key, value) => {
      if (options.throwingStorage) throw new Error('Storage denied');
      data.set(key, value);
    },
  };

  const mediaQuery: ThemeMediaQueryLike = {
    matches: Boolean(options.systemDark),
    addEventListener: (_type, listener) => {
      listeners.add(listener);
    },
    removeEventListener: (_type, listener) => {
      listeners.delete(listener);
    },
  };

  const rootElement: ThemeRootElementLike = {
    classList: {
      contains: token => classes.has(token),
      toggle: (token, force) => {
        const next = force ?? !classes.has(token);
        if (next) classes.add(token);
        else classes.delete(token);
        return next;
      },
    },
    getAttribute: name => attrs.get(name) ?? null,
    setAttribute: (name, value) => {
      attrs.set(name, value);
    },
  };

  const setSystemDark = (dark: boolean) => {
    mediaQuery.matches = dark;
    for (const listener of [...listeners]) {
      listener();
    }
  };

  const store = createThemeStore({
    getStorage: () => storage,
    matchMedia: () => mediaQuery,
    getRootElement: () => rootElement,
  });

  return { store, data, classes, attrs, listeners, setSystemDark };
}

describe('theme preference store', () => {
  it('follows precedence: explicit preferred > stored preference > colorScheme > system', () => {
    // Explicit preferred beats stored and OS
    const env1 = createFakeEnv({ stored: { theme: 'light' }, systemDark: false });
    env1.store.getState().initTheme('dark', 'light');
    assert.equal(env1.store.getState().mode, 'dark');
    assert.equal(env1.store.getState().theme, 'dark');
    assert.equal(env1.classes.has('dark'), true);
    // initTheme does not clobber stored user choice
    assert.equal(env1.data.get('theme'), 'light');

    // Stored preference beats colorScheme
    const env2 = createFakeEnv({ stored: { theme: 'dark' }, systemDark: false });
    env2.store.getState().initTheme(undefined, 'light');
    assert.equal(env2.store.getState().mode, 'dark');
    assert.equal(env2.store.getState().theme, 'dark');

    // colorScheme beats system fallback when nothing stored
    const env3 = createFakeEnv({ systemDark: false });
    env3.store.getState().initTheme(undefined, 'dark');
    assert.equal(env3.store.getState().mode, 'dark');
    assert.equal(env3.store.getState().theme, 'dark');

    // System fallback when neither preferred, stored, nor explicit colorScheme
    const env4 = createFakeEnv({ systemDark: true });
    env4.store.getState().initTheme();
    assert.equal(env4.store.getState().mode, 'system');
    assert.equal(env4.store.getState().theme, 'dark');
    env4.store.dispose();
  });

  it('tracks OS color-scheme changes while in system mode and stops when an explicit theme is set', () => {
    const env = createFakeEnv({ systemDark: false });
    env.store.getState().setMode('system');

    assert.equal(env.store.getState().mode, 'system');
    assert.equal(env.store.getState().theme, 'light');
    assert.equal(env.data.get('theme'), 'system');
    assert.equal(env.listeners.size, 1);

    env.setSystemDark(true);
    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.classes.has('dark'), true);

    // Choosing light mode stops the system listener.
    env.store.getState().setTheme('light');
    assert.equal(env.store.getState().mode, 'light');
    assert.equal(env.store.getState().theme, 'light');
    assert.equal(env.data.get('theme'), 'light');
    assert.equal(env.listeners.size, 0);

    // OS switches back to dark -> ignored because mode is now explicit 'light'
    env.setSystemDark(false);
    env.setSystemDark(true);
    assert.equal(env.store.getState().theme, 'light');
    assert.equal(env.classes.has('dark'), false);
  });

  it('uses only the theme key and leaves unrelated preferences untouched', () => {
    const env = createFakeEnv({
      stored: { 'theme-mode': 'system', theme: 'light' },
      systemDark: true,
    });
    env.store.getState().initTheme();
    assert.equal(env.store.getState().mode, 'light');
    assert.equal(env.listeners.size, 0);
    env.store.getState().setMode('dark');
    assert.equal(env.data.get('theme'), 'dark');
    assert.equal(env.data.get('theme-mode'), 'system');
  });

  it('reconciles external preference change from system to explicit dark even when colors match', () => {
    const env = createFakeEnv({ systemDark: true });
    env.store.getState().setMode('system');
    assert.equal(env.store.getState().mode, 'system');
    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.listeners.size, 1);

    // External host switches preference to explicit 'dark' while OS is already dark
    env.data.set('theme', 'dark');
    env.store.getState().syncTheme();

    assert.equal(env.store.getState().mode, 'dark');
    assert.equal(env.listeners.size, 0);

    // Subsequent OS change to light must not override explicit dark
    env.setSystemDark(false);
    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.classes.has('dark'), true);
  });

  it('releases the system listener when the last subscriber unmounts', () => {
    const env = createFakeEnv({ systemDark: true });
    const releaseA = env.store.retain();
    env.store.getState().initTheme();
    const releaseB = env.store.retain();
    assert.equal(env.listeners.size, 1);
    releaseA();
    assert.equal(env.listeners.size, 1);
    releaseB();
    assert.equal(env.listeners.size, 0);
  });

  it('syncs theme and base palette changes initiated externally on the DOM', () => {
    const env = createFakeEnv({ systemDark: false });
    env.store.getState().initTheme('light');

    env.classes.add('dark');
    env.attrs.set('data-base-palette', 'olive');
    env.attrs.set('data-accent-palette', 'violet');
    env.store.getState().syncTheme();

    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.store.getState().mode, 'dark');
    assert.equal(env.store.getState().basePalette, 'olive');
    assert.equal(env.store.getState().accentPalette, 'violet');
    env.attrs.delete('data-accent-palette');
    env.store.getState().syncTheme();
    assert.equal(env.store.getState().accentPalette, 'base');
  });

  it('restores a saved accent, allows an initial override and persists explicit changes', () => {
    const env = createFakeEnv({ stored: { 'zen.accentPalette': 'blue' } });
    const { initAccentPalette, setAccentPalette, setBasePalette, setTheme } = env.store.getState();
    initAccentPalette('emerald');
    assert.equal(env.store.getState().accentPalette, 'emerald');
    assert.equal(env.data.get('zen.accentPalette'), 'blue');
    initAccentPalette();
    assert.equal(env.attrs.get('data-accent-palette'), 'blue');
    setAccentPalette('rose');
    setBasePalette('mist');
    setTheme('dark');
    assert.equal(env.store.getState().accentPalette, 'rose');
    assert.equal(env.attrs.get('data-accent-palette'), 'rose');
    assert.equal(env.data.get('zen.accentPalette'), 'rose');
    setAccentPalette('base');
    assert.equal(env.data.get('zen.accentPalette'), 'base');
    assert.equal(env.store.getState().basePalette, 'mist');
  });

  it('follows the base palette by default and ignores invalid saved accents', () => {
    const env = createFakeEnv({ stored: { 'zen.accentPalette': 'unknown' } });
    assert.equal(env.store.getState().accentPalette, 'base');
    env.store.getState().initAccentPalette();
    assert.equal(env.attrs.get('data-accent-palette'), 'base');
  });

  it('applies and persists the base palette independently of the theme', () => {
    const env = createFakeEnv({ stored: { theme: 'dark', 'zen.basePalette': 'mist' } });
    const { initBasePalette, setBasePalette } = env.store.getState();
    initBasePalette();
    assert.equal(env.store.getState().basePalette, 'mist');
    assert.equal(env.attrs.get('data-base-palette'), 'mist');
    setBasePalette('sage');
    assert.equal(env.store.getState().basePalette, 'sage');
    assert.equal(env.attrs.get('data-base-palette'), 'sage');
    assert.equal(env.data.get('zen.basePalette'), 'sage');
    assert.equal(env.data.get('theme'), 'dark');
    initBasePalette('slate');
    assert.equal(env.attrs.get('data-base-palette'), 'slate');
    assert.equal(env.data.get('zen.basePalette'), 'sage');
  });

  it('defaults to gray when a saved base palette is no longer available', () => {
    const env = createFakeEnv({ stored: { 'zen.basePalette': 'stone' } });
    assert.equal(env.store.getState().basePalette, 'gray');
    env.store.getState().initBasePalette();
    assert.equal(env.attrs.get('data-base-palette'), 'gray');
  });

  it('degrades gracefully when storage throws', () => {
    const env = createFakeEnv({ systemDark: true, throwingStorage: true });
    assert.doesNotThrow(() => {
      env.store.getState().initTheme();
      env.store.getState().setTheme('light');
      env.store.getState().setBasePalette('slate');
      env.store.getState().setAccentPalette('blue');
    });
    assert.equal(env.store.getState().theme, 'light');
    assert.equal(env.store.getState().basePalette, 'slate');
    assert.equal(env.store.getState().accentPalette, 'blue');
  });
});
