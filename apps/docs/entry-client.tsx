import { type Theme, ToastContext, Toaster, useTheme } from '@umami/react-zen';
import { ShisoApp } from '@umami/shiso/client';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles.css';

const element = document.getElementById('root');

if (!element) {
  throw new Error('Shiso could not find the root element.');
}

function getDocumentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function syncFromShiso(theme: Theme, isUserChange: boolean) {
  if (isUserChange) {
    useTheme.getState().setTheme(theme);
    try {
      localStorage.setItem('shiso-theme', theme);
    } catch {
      // Theme still works when storage is unavailable.
    }
    return;
  }

  // On initial load, preserve any stored Zen preference (such as 'system') instead
  // of overwriting it with Shiso's resolved light/dark value.
  let storedMode: string | null = null;
  try {
    storedMode = localStorage.getItem('theme');
  } catch {
    storedMode = null;
  }

  if (storedMode === 'system') {
    useTheme.getState().initTheme();
    document.documentElement.setAttribute('data-theme', useTheme.getState().theme);
  } else {
    useTheme.getState().initTheme(undefined, theme);
  }
}

// Keep Shiso's data-theme attribute aligned with the Zen theme store.
useTheme.subscribe((state, prevState) => {
  if (state.theme !== prevState.theme) {
    if (document.documentElement.getAttribute('data-theme') !== state.theme) {
      document.documentElement.setAttribute('data-theme', state.theme);
    }
    try {
      localStorage.setItem('shiso-theme', state.theme);
    } catch {
      // Ignore storage errors.
    }
  }
});

// Shiso initializes data-theme before this bundle runs, while React Zen also
// relies on the dark class and its own store. Keep both theme systems aligned.
syncFromShiso(getDocumentTheme(), false);
useTheme.getState().initBasePalette();
useTheme.getState().initAccentPalette();

const themeObserver = new MutationObserver(mutations => {
  const current = getDocumentTheme();
  const themeChanged = mutations.some(
    mutation => mutation.attributeName === 'data-theme' && mutation.oldValue !== current,
  );

  if (themeChanged && current !== useTheme.getState().theme) {
    syncFromShiso(current, true);
  }
});

themeObserver.observe(document.documentElement, {
  attributeFilter: ['data-theme'],
  attributeOldValue: true,
});

const app = (
  <ToastContext.Provider value={{ duration: 3000 }}>
    <ShisoApp />
  </ToastContext.Provider>
);

// Production pages are prerendered, so hydrate them. The dev server sends an
// empty root (<!--app-html--> is only filled by the prerender step), so render.
if (element.firstElementChild) {
  hydrateRoot(element, app);
} else {
  createRoot(element).render(app);
}

// Shiso prerenders only the application. Keep this client-only sibling outside
// its hydration root so the markup and React-generated IDs match on first load.
const notifications = document.createElement('div');
document.body.appendChild(notifications);
createRoot(notifications).render(<Toaster duration={3000} />);
