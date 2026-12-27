# Zen

A modern UI foundation for React.

[Documentation](https://zen.umami.is/) · [Playground](https://zen.umami.is/playground)

- **Complete component set** — Buttons, inputs, forms, dialogs, menus, tables, charts, calendars, toasts, and more.
- **Built-in theming** — Light and dark mode, 9 neutral palettes, and 17 accent colors out of the box.
- **Layout & typography** — Simple, composable primitives for spacing, grids, and text.
- **Drop-in styling** — Import one stylesheet and start building. Works standalone or alongside Tailwind CSS.

## Quick start

Requires React 19.

```shell
pnpm add @umami/react-zen
```

Import the stylesheet once in your app entry point:

```js
import '@umami/react-zen/styles.css';
```

Use components directly — no provider required:

```jsx
import { Button } from '@umami/react-zen';

export function App() {
  return <Button>Save</Button>;
}
```

See the [documentation](https://zen.umami.is/docs) for theming, Tailwind integration, layout guides, and component APIs.

## Development

```shell
pnpm install
pnpm dev
```

- `packages/react-zen` — Component library
- `apps/docs` — Documentation site (`http://localhost:9001`)

```shell
pnpm build
pnpm lint
pnpm --filter @umami/react-zen test
pnpm --filter @umami/react-zen test:browser
```

## License

[MIT](./LICENSE)
