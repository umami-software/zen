# Zen

A modern UI foundation for React.

Zen brings together semantic theming, layout primitives, interactive controls and composed
interface patterns in one cohesive package.

Zen 2.0 uses React 19, [UI SDK](https://ui-sdk.dev/docs/react/components) and native CSS. Read the [2.0 migration guide](./MIGRATION-2.0.md)
before upgrading.

[Documentation](https://zen.umami.is/) ·
[Component source](./packages/react-zen/src/components) ·
[Migrating from 0.x](./MIGRATION-1.0.md)

## Contents

- Zen maintains the interactive controls and their public parts
- Layout and typography primitives with style props (Box, Row, Column, Grid, Text, Heading)
- Fields, react-hook-form forms, DataTable, toasts and other Zen components
- Semantic surface, text and border colors with light and dark modes and nine palettes
  (gray, slate, mauve, blush, taupe, sand, olive, sage, mist)

## Installation

```shell
pnpm add @umami/react-zen
```

Import the standalone stylesheet once in your application entry point.

```js
import '@umami/react-zen/styles.css';
```

It includes the UI SDK layer, theme tokens, components and responsive style props.
`styles.full.css` remains available as an alias. Use one of the two imports.

### Optional Tailwind CSS v4 integration

If your app uses Tailwind utilities, use this import order in your main stylesheet.
The adapter maps utilities such as `bg-accent`, `text-on-accent` and `border-focus`
to Zen tokens. Tailwind only needs to scan your application code.

```css
@import "@umami/react-zen/layer.css";
@import "tailwindcss";
@import "@umami/react-zen/styles.css";
@import "@umami/react-zen/tailwind.css";
```

## Usage

After importing the stylesheet, use components directly. No app provider is required.

```jsx
import { Button } from '@umami/react-zen';

export function App() {
  return <Button>Save</Button>;
}
```

For optional features, call [`useInitTheme()`](https://zen.umami.is/docs/design/themes) once to
restore saved preferences, mount a [`Toaster`](https://zen.umami.is/docs/components/toast) for
notifications, or use [`TooltipProvider`](https://zen.umami.is/docs/components/tooltip) to share
tooltip delays. [`ZenProvider`](https://zen.umami.is/docs/install#optional-configuration) combines all three.

Use `.dark` for dark mode. Color props supply the role, so
`<Box backgroundColor="accent" color="on-accent" />` uses `--surface-accent` and
`--text-on-accent`. Use `hover` for highlights and `selected` for selection.
Override the [semantic tokens](./packages/react-zen/src/styles/tokens.css) on `:root` and `.dark`.
Both stylesheet options include them. For variables alone, import `@umami/react-zen/tokens.css`.
Zen uses your app's `--font-sans`.

See the [documentation](https://zen.umami.is/docs) for component APIs, the theme, and patterns.

## Migrating from 0.x

1.0 has no backward compatibility layer. Read [MIGRATION-1.0.md](./MIGRATION-1.0.md) and run the
codemod once:

```shell
pnpm dlx tsx packages/react-zen/codemods/zen-1.0.ts <your-src-dir> --dry   # preview
pnpm dlx tsx packages/react-zen/codemods/zen-1.0.ts <your-src-dir>
```

## Development

This repository is a pnpm and Turborepo monorepo:

- `packages/react-zen` contains the component package
- `apps/docs` contains the documentation site

Install dependencies:

```shell
pnpm install
```

Run the workspace in development:

```shell
pnpm dev
```

Build all packages and apps:

```shell
pnpm build
```

Lint the workspace:

```shell
pnpm lint
```

To run a command for one workspace:

```shell
pnpm --filter @umami/react-zen build
pnpm --filter react-zen-docs dev
```

The documentation development server runs at `http://localhost:9001`.

## Browser regression tests

The suite bundles local fixtures and docs examples without a server.

```shell
pnpm --filter @umami/react-zen build
pnpm --filter @umami/react-zen exec playwright install chromium firefox webkit
pnpm --filter @umami/react-zen test:browser
BROWSER=firefox pnpm --filter @umami/react-zen test:browser
BROWSER=webkit pnpm --filter @umami/react-zen test:browser
```

Set `SOURCE=1` to exercise source or `CHANNEL=chrome` to run with installed Chrome.

## License

[MIT](./LICENSE)
