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
    removeItem: key => {
      if (options.throwingStorage) throw new Error('Storage denied');
      data.delete(key);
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

  it('migrates legacy two-key theme-mode=system + theme=light format and retires theme-mode', () => {
    const env = createFakeEnv({
      stored: { 'theme-mode': 'system', theme: 'light' },
      systemDark: true,
    });
    env.store.getState().initTheme();

    assert.equal(env.store.getState().mode, 'system');
    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.classes.has('dark'), true);
    assert.equal(env.data.get('theme'), 'system');
    assert.equal(env.data.has('theme-mode'), false);
    assert.equal(env.listeners.size, 1);
    env.store.dispose();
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

  it('releases the system listener when the last retained provider unmounts and initializes standalone controls once', () => {
    const env = createFakeEnv({ systemDark: true });
    const releaseA = env.store.retain();
    env.store.getState().ensureInitialized();
    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.listeners.size, 1);

    // A second ensureInitialized call must not override an explicit theme set in between
    env.store.getState().setTheme('light');
    env.store.getState().ensureInitialized();
    assert.equal(env.store.getState().theme, 'light');

    // Re-enter system mode with two retainers; only releasing both stops the listener
    env.store.getState().setMode('system');
    const releaseB = env.store.retain();
    assert.equal(env.listeners.size, 1);
    releaseA();
    assert.equal(env.listeners.size, 1);
    releaseB();
    assert.equal(env.listeners.size, 0);
  });

  it('syncs theme and palette changes initiated externally on the DOM', () => {
    const env = createFakeEnv({ systemDark: false });
    env.store.getState().initTheme('light');

    env.classes.add('dark');
    env.attrs.set('data-palette', 'olive');
    env.store.getState().syncTheme();

    assert.equal(env.store.getState().theme, 'dark');
    assert.equal(env.store.getState().mode, 'dark');
    assert.equal(env.store.getState().palette, 'olive');
  });

  it('defaults to gray when a saved palette is no longer available', () => {
    const env = createFakeEnv({ stored: { 'zen.palette': 'stone' } });
    assert.equal(env.store.getState().palette, 'gray');
    env.store.getState().initPalette();
    assert.equal(env.attrs.get('data-palette'), 'gray');
  });

  it('degrades gracefully when storage throws', () => {
    const env = createFakeEnv({ systemDark: true, throwingStorage: true });
    assert.doesNotThrow(() => {
      env.store.getState().initTheme();
      env.store.getState().setTheme('light');
      env.store.getState().setPalette('slate');
    });
    assert.equal(env.store.getState().theme, 'light');
    assert.equal(env.store.getState().palette, 'slate');
  });
});
