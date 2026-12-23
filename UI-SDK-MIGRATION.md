# React Zen migration to UI SDK

## Assignment

Migrate `@umami/react-zen` and its documentation to [UI SDK for React](https://ui-sdk.dev/docs/react/components). Finish the migration across the package, including the React Spring removal. The first five components are an integration check. Continue through the remaining components, packaging, tests and documentation in this plan.

The desired result is a React 19 design system with Zen's existing look, import paths, component names and common JSX patterns. Applications should install Zen, import its CSS and use `ZenProvider` as before. Keep UI SDK behind Zen's components. Treat the React peer change and unavoidable API changes as a **Zen 2.0** migration. Leave versioning and publishing to the maintainer.

Work from the current checkout. Follow the repository instructions, use pnpm, preserve unrelated work and use the existing docs server if available. Do not start a dev server, run destructive shell commands, commit, push or publish. Use patches for source changes. Mark the checkboxes as you finish and record any unresolved behavior with a reproducible example.

## Scope and defaults

| Area | Decision |
| --- | --- |
| Components | Adapt the existing files in `packages/react-zen/src/components/ui/` in place. Zen now maintains them. Retain the public barrel in `src/components/index.ts`. Avoid a simultaneous directory reorganization. |
| Behavior | Replace every Base UI import, including types and utilities. Use named parts from `@ui-sdk/react/<component>`. Reach for core behaviors only when the React parts cannot express the interaction. |
| Appearance | Keep Tailwind v4, CVA, `cn`, Lucide, theme variables, seven palettes, status colors, scoped and global dark mode, style props and both CSS builds. Omit the optional SDK visual theme. |
| Existing Zen features | Keep React Hook Form, the field wiring, toast store, theme store, TanStack Table, Recharts, Shiki, layout and typography. Migrate their integration points. |
| Independent widgets | Keep `cmdk`, `react-day-picker`, `embla-carousel-react`, `input-otp` and `react-resizable-panels` for this migration. Their APIs are independent of Base UI. Verify all five against the new wrappers. See the final section for replacements. |
| Breaking changes | Preserve common props and callbacks. For unsupported Base UI features, provide a working adapter or a documented, type-visible change with before/after examples. Never silently discard props or ship inert placeholder exports. |

Paths below are relative to `packages/react-zen/` unless indicated otherwise. Run commands from the repository root.

## 1. Capture the baseline

- [x] Read `README.md`, `SKILL.md`, `MIGRATION-1.0.md`, the package manifest, `tsup.config.ts`, `css.mjs`, the public barrel and `apps/docs/styles.css`. Use the 1.0 migration guide as historical context.
- [x] Check `git status --short --branch`, then run `pnpm install --frozen-lockfile`. Record any baseline failures before editing. The local installation at planning time differed from the lockfile for Shiso.
- [x] Run the validation commands in section 9. Save the built declarations, runtime export list and screenshots outside the package for comparison. Include the docs playground, fields, nested overlays, menus, Sidebar and both theme modes.
- [x] Establish a repeatable browser test path. Use the existing docs site at `http://localhost:9001` if running. Otherwise bundle small fixtures with esbuild and load them in a browser using static HTML or Playwright's `page.setContent`. Exercise the built package as well as source examples.
- [x] Capture minified and gzipped bundles for Button alone, Button + Switch + Tabs, those three plus Dialog, Popover, Tooltip, Menu, Select and Combobox, and a screen using ZenProvider. Keep the entry code, production defines, bundler version and React externals identical for the final run.

Baseline on ui-sdk (Node 24.14.0, pnpm 11.16.0) matched the counts below. Frozen install, 62 tests, types, lint and Shiso check/build passed. Package build emitted JS and declarations then failed on an unused, undeclared glob import in css.mjs. Browser baseline used the existing full stylesheet, built entry and docs React 19.2.4. Saved declarations, exports, esbuild inputs and 16 Chrome captures outside the checkout.

At `a09956f`, Zen 1.0.17 has 52 files in `src/components/ui`. Of those, 32 import Base UI. Ten more files outside that directory import it. The installed package passed 62 tests and lint. Recount against the actual checkout.

```sh
rg -l '@base-ui/|@react-spring/' packages/react-zen/src | sort
rg -n 'nativeButton|actionsRef|useRender|mergeProps|\.Portal|\.Positioner' packages/react-zen/src apps/docs
rg -il 'shadcn|base ui|base-ui' apps/docs/content/docs
```

## 2. Remove React Spring and align React

- [x] In `src/components/ThemeButton.tsx`, keep both decorative icons mounted and transition opacity, vertical offset and scale. Preserve the accessible name, click callback, local target behavior and global preference persistence. Disable motion under reduced motion and avoid an initial animation.
- [x] In `src/components/toast/Toaster.tsx`, use the existing `tw-animate-css` utilities or local CSS for the 100 ms entry and exit. Enter horizontally from the left for left positions and from the right otherwise. Exit upward for top positions and downward otherwise.
- [x] Keep dismissed items in a **presentation-only** list keyed by toast ID until the exit finishes. Remove them immediately from the active store. Disable interaction and hide exiting items from assistive technology. Handle canceled or missing animations, reduced motion and unmount. Do not let a child's animation finish the parent exit. Preserve stacking, hover pause/resume, sticky duration zero, action results and exactly one close callback.
- [x] Remove the two animation type suppressions, the tsup external and the dependency using `pnpm --filter @umami/react-zen remove @react-spring/web`. Test rapid theme toggles and overlapping automatic, manual and action dismissals before changing the primitives.
- [x] Set React and React DOM peers to `^19.0.0`. Align package development and docs React versions with each other. Use compatible React 19 types with `@types/react` at least 19.2.10. Check actual resolution with `pnpm --filter @umami/react-zen list react react-dom`. Keep React external. Fix React 19 ref handling, including the legacy `element.ref` read in `forms/FormField.tsx`.

## 3. Establish the SDK and styling conventions

- [x] Install the reviewed pair as exact runtime dependencies. UI SDK is in beta. Use the versioned docs in `packages/react-zen/node_modules/@ui-sdk/react/docs/` and the installed declarations when live docs differ. Review [installation](https://ui-sdk.dev/docs/react/installation) and [server rendering](https://ui-sdk.dev/docs/react/server-rendering).

```sh
pnpm --filter @umami/react-zen add -E @ui-sdk/react@0.1.0-beta.26 @ui-sdk/core@0.1.0-beta.26
```

- [x] Keep both SDK packages and their subpaths external in tsup. Preserve ESM, CommonJS, declarations, source maps and the `'use client'` entry boundary. Test a packed consumer early. The SDK ships ESM, so verify actual `require()` behavior on supported Node versions. If needed, adapt the CJS build and check for duplicated core state. Do not silently drop the CJS export.
- [x] Replace the shadcn CLI maintenance policy. Retire `components.json`, update the barrel comment and remove the `src/components/ui` exclusion from root `biome.json` as these files become maintained source. Keep required attribution and useful token provenance. Avoid unrelated formatting churn.
- [x] Replace `src/styles/shadcn.css` with Zen-owned variants and utilities. Keep used shimmer, scrollbar and accordion styles. Update **both** `css.mjs` and `src/styles/tailwind.css`, plus docs CSS. Preserve the generated safelist and `@source "./dist"`.
- [x] Follow [SDK styling and animation](https://ui-sdk.dev/docs/react/styling-and-animation). Declare the SDK layer before Tailwind and include the SDK's pre-hydration rules. For the minimal stylesheet, expose the layer CSS through Zen if a separate first import is needed. Document that import and test it with pnpm's isolated dependency resolution. Include the layer in the full stylesheet automatically. Verify closed panels and hidden form controls before hydration.
- [x] Inspect the rendered DOM for each family. SDK parts own `data-slot`. Use their actual slots and state attributes, or a separate Zen marker for custom selectors. Update Tailwind classes, `src/styles/zen.css`, JavaScript queries and tests together. Account for presence attributes such as `data-selected=""` and explicit false values.
- [x] Replace `src/components/lib/render.ts` dependencies. Evaluate `mergeProps` and `renderElement` from `@ui-sdk/react/primitive`. Preserve Zen's `RenderProp`, `resolveRender`, `mergeProps` and `useRender` contracts where used. Test element and function rendering, children precedence, refs, style merging, class names, event sequence and cancellation. Check Box, Text, Badge, Breadcrumb, ButtonGroup, Item, TagGroup and Sidebar. See [parts and composition](https://ui-sdk.dev/docs/react/parts-and-composition).

## 4. Prove the integration on five components

Treat these as the first production implementations. Migrate all parts of a compound component together so roots and descendants share the same context. Keep Base UI installed temporarily for untouched families.

| Component | Implementation and proof |
| --- | --- |
| Button | Use `@ui-sdk/react/button`. Preserve `buttonVariants`, sizes, disabled state, form type and ref. Test a router link, a real anchor and a composed dialog trigger. Remove internal `nativeButton` usage and document the 2.0 replacement. Verify one interactive element and one click. |
| Tabs | Map TabsTrigger to TabsTab and TabsContent to TabsPanel. Fix the line underline selector in `zen.css` for `tabs-tab` and switch active styles to presence-based selection. Use explicit string values and document conversion of implicit or numeric values. Test both orientations, disabled items, keyboard activation, controlled null, and initial server selection. [Tabs reference](https://ui-sdk.dev/docs/react/components/tabs) |
| Dialog | Compose DialogContent, DialogBackdrop and the needed layout parts. Keep Header, Footer, Title, Description, Close and `showCloseButton`. Verify labeling, Escape, outside press, focus trap, return focus, animation and scroll locking. |
| Select | Replace the raw Base UI root alias with a typed Zen wrapper. Preserve generic inference for items, single/multiple values, labels, placeholders, grouping, disabled options, trigger alignment and scrolling. Verify submit, reset and focus through FormField. |
| SearchSelect | Migrate `ui/combobox.tsx` and `SearchSelect.tsx` together. Complete the behavior checks in section 6. Test it inside Dialog before extending the overlay pattern. |

Integration checkpoint passed with the five wrappers. Chrome exercised a link, composed dialog trigger, disabled tab focus, selection, search in a dialog, Escape and focus return. The package built and a clean React 19 consumer required the tarball on Node 24.14.0.

Run tests, declarations, CSS builds and the browser fixtures. Resolve shared rendering, typing and CSS issues here. Carry the proven conventions through the rest of the library.

## 5. Migrate every remaining component family

Track by source file. A row is complete when its docs examples render and its interaction checks pass.

| Done | Files or exports | SDK target and behavior to preserve |
| --- | --- | --- |
| [x] | Input, Textarea, Label, Field, InputGroup, TextField, PasswordField, SearchField | SDK Input where needed and existing native elements for straightforward markup. Preserve input refs, clear/password actions, event shapes and label associations. |
| [x] | Checkbox, CheckboxGroup, RadioGroup, Switch | CheckboxGroup from `/checkbox`, RadioGroup and Radio from `/radio`, Switch and SwitchThumb. Check indeterminate state, labels, readonly/disabled, values and hidden inputs. |
| [x] | Toggle, ToggleGroup | Use Toggle and ToggleGroup from `/toggle`. Retain array values, single and multiple modes, keyboard navigation and the single-selection sliding indicator. Update the indicator's DOM query and resize/selection observers. |
| [x] | Accordion, Collapsible, Avatar, Separator | Use corresponding SDK parts. Test orientation, disclosure, measured heights, mount/unmount, disabled state and image fallback. |
| [x] | Progress, ProgressCircle, Meter, Slider, ScrollArea | Migrate types as well as rendering. Check determinate and indeterminate output, range thumbs, keyboard steps, orientation, viewport and scrollbar behavior. |
| [x] | NumberField | Map to NumberInput, NumberInputControl, Group and stepper parts. Preserve ref targeting, empty values, parsing, formatting, min/max, step, blur and form behavior. |
| [x] | AlertDialog, ConfirmationDialog, Drawer, Sheet | Use AlertDialog, Drawer and Dialog as appropriate. Preserve Sheet sides and Drawer gestures. Replace `actionsRef.current.close()` with a controller or controlled state. Keep async confirmation open on throw/rejection, prevent double submit and reset on close. |
| [x] | Popover, HoverCard, Tooltip, ZenProvider, DatePicker | Compose SDK content directly. Preserve placement, arrow, delay overrides and Calendar selection. Check popup focus transitions and scoped themes. |
| [x] | DropdownMenu, ContextMenu, Menubar, Navbar, Toolbar | Use Menu, MenuContextTrigger, MenuSub, Menubar, NavigationMenu and Toolbar. Verify right click, keyboard invocation, typeahead, submenu focus, check/radio items, links and close behavior. |
| [x] | Autocomplete | Use Autocomplete parts from `/autocomplete` for editable text and suggestions. Preserve free text, clearing, custom items, empty and status messages. Keep it distinct from selection-only controls. |
| [x] | Sidebar and dependent compositions | Recheck mobile Sheet, collapsed tooltips, shortcuts, persisted state and custom links. Exercise CommandDialog, DataTable row actions, Calendar and DatePicker after replacing their nested controls. |
| [x] | Remaining presentational files | Audit Alert, AspectRatio, Card, Chart, CodeBlock, Empty, Kbd, Pagination, Skeleton, Spinner and Table. Retain simple markup, update selectors/imports and keep the existing public Spinner export. Verify the five independent widgets listed above. |

### Overlay rules

- [x] Replace internal Portal/Positioner/Popup chains with SDK content placement. For public DialogPortal, AlertDialogPortal, DrawerPortal, DropdownMenuPortal, ContextMenuPortal and MenubarPortal, inventory usage and map supported container/mounting behavior to content. Document removals where there is no equivalent. Avoid wrappers that accept but ignore a container.
- [x] Test nested overlays and clicks inside cards, rows and forms. SDK popups use the browser top layer and remain in the DOM hierarchy by default. Check parent selectors, inherited colors, event propagation, click-away dismissal and focus restoration. Verify Zen toasts remain usable over modals using the SDK's persistent layer integration as needed. [Popup guide](https://ui-sdk.dev/docs/react/popups)
- [x] Retain `TooltipProvider` and `ZenProvider.tooltip` with a small Zen context for shared delay and close delay. Preserve Zen's default zero delay and local overrides. SDK grouping is automatic. Explicitly document any change to the old `timeout` setting. [Tooltip guide](https://ui-sdk.dev/docs/react/components/tooltip)

## 6. Preserve selection and form semantics

Complete the selection work during section 4 and repeat the form checks as each control lands. Use [Combobox](https://ui-sdk.dev/docs/react/components/combobox) and [Forms](https://ui-sdk.dev/docs/react/forms) as references.

| Current behavior | Implementation and regression test |
| --- | --- |
| Generic Combobox | Replace the direct root alias. Map the collection renderer to SDK item rendering, group labels to group labels, and chip/clear/anchor features to working equivalents. Compile fixtures using string and object items, custom labels, and single and multiple selection. |
| Search inside the popup | Keep search text, open state and selected IDs independent. Translate `inputValue` and `onInputValueChange` to `query` and `onQueryChange`. Keep the public `onSearch` callback, including clearing. Preserve focus as the popup opens. |
| Server-side search | Preserve Zen's `filter={null}` and pass `filter={false}` internally. Keep name matching and custom predicates for local search. Select an item, replace results with a page excluding that ID and assert that its label remains visible. Test loading, empty results and disabled items. |
| Multiple selection | Preserve the discriminated union, selection order, cached names, custom rendering and accessible badge removal. Do not nest buttons. Removing with pointer, Enter or Space must neither submit the form nor toggle the popup. |
| Controlled values | Keep `useControllableState` where Zen owns state. Test an omitted value, explicit undefined, null, empty array, and a parent rejecting a change. Check one notification per action without a second independent source of truth. |
| React Hook Form | Review `src/components/forms/FormField.tsx`, `lib/field.tsx` and `lib/field.test.tsx`. Bindings depend on component identity, especially Select and SelectTrigger. Preserve checked, pressed, native event, text and value callbacks. Preserve reset, default values, field arrays and render-function children. |
| Accessibility and forms | Verify one label and description/error chain per control, merged IDs and refs, focus on the first invalid field and disabled controls excluded from submission. Check real FormData against expected names and values. Avoid duplicate SDK and Zen hidden inputs. Moving focus into a popup must not mark its field touched prematurely. |

## 7. Remove legacy dependencies and update consumers

- [x] Once the last runtime and type imports are gone, run `pnpm --filter @umami/react-zen remove @base-ui/react`. Clean up tsup externals, obsolete casts, obsolete comments and dead CSS. Review the lockfile for unrelated upgrades. Check the **Zen package** dependency graph. Shiso independently brings Base UI into the docs workspace.
- [x] Update root `README.md` and `SKILL.md`, `apps/docs/content/docs/`, `apps/docs/content/pages/home.tsx`, examples, playground, MDX bindings and installation CSS. Check rendered examples, code snippets and prop tables together. Preserve historical `MIGRATION-1.0.md` and the 1.0 codemod fixtures.
- [x] Write root `MIGRATION-2.0.md` from the actual declaration and behavior diff. Include React requirements, CSS import order, component or part renames, render semantics, event details and cancellation, tab IDs, portal/container usage, tooltip timing, changed slots and any unsupported public props. Include concrete before/after JSX. No downstream app edits are required.

## 8. Add regression coverage

- [x] Add regression tests alongside each implementation. Extend the existing Node/tsx suites for server markup, render utilities, field wiring, controlled state and toast lifetime. Put type fixtures under a typechecked path. Make incorrect single/multiple callbacks fail typechecking. Do not loosen assertions to accommodate regressions.
- [x] Add a repeatable browser suite for real keyboard and pointer interactions. Use a development-only runner if needed. Include tests for the five components in section 4, the selection cases in section 6, a menu inside a dialog, asynchronous confirmation failure and retry, modal toasts, mobile Sidebar and reduced motion. Record the exact command in the README.
- [x] Exercise Chromium, Firefox and WebKit where available. Inspect focus after Escape, tab order, screen-reader names, clipping near viewport edges, scroll locks, hidden controls before hydration and console warnings. Report untested browsers. Compare light/dark and desktop/mobile captures to the baseline. Check all seven palettes for token resolution.
- [x] Use `apps/docs/app/examples/` as realistic fixtures, including `FormInputsExample`, `FormFieldArrayExample`, `SearchSelectExample`, `ConfirmationDialogExample`, `DataTableExample`, `ThemeButtonExample` and `ToastExample`. Test a standalone package consumer too. The docs scan source directly and can hide missing distribution classes.

## 9. Validate and report

Run the package checks after each family, then the full sequence on the completed migration. Run the new browser suite separately. The dependency and source scans are final removal checks.

```sh
pnpm install --frozen-lockfile
pnpm --filter @umami/react-zen test
pnpm --filter @umami/react-zen exec tsc --noEmit --emitDeclarationOnly false --incremental false
pnpm --filter @umami/react-zen lint
pnpm --filter @umami/react-zen build
pnpm --filter react-zen-docs check
pnpm --filter react-zen-docs build
pnpm --filter @umami/react-zen why @base-ui/react
pnpm --filter @umami/react-zen why @react-spring/web
rg -n '@base-ui/|@react-spring/' packages/react-zen/{src,package.json,tsup.config.ts,dist} -g '!*.map'
git diff --check
git status --short
```

The final `rg` should return no matches (exit 1). Confirm both dependency paths are absent from Zen. Inspect any matches in declarations, lazy chunks and generated output. Never hand-edit generated files to clear a check.

### Definition of done

- [x] Every component family is accounted for. No Base UI or React Spring runtime or type dependency ships in Zen. No shadcn regeneration step remains.
- [x] Package tests, type checks, lint, package build, docs check and docs build pass. New interaction tests cover the failure cases above. Identify any pre-existing failures with baseline evidence.
- [x] Pack Zen into a temporary directory with `pnpm --dir packages/react-zen pack --pack-destination <absolute-temp-dir>`. Install the tarball in a clean React 19 consumer outside the workspace. Verify ESM imports, CommonJS require, TypeScript declarations, SSR and hydration, both CSS paths and no missing peer or deep import errors.
- [x] Compare exports, screenshots and gzipped sizes against section 1. Explain material increases and check for duplicate runtimes or whole-library imports. Earlier isolated samples measured 29.0 → 43.5 KB for three controls and 107.0 → 134.1 KB for the expanded set. These are estimates for planning. Measure the actual migrated package, including the effect of removing React Spring.
- [x] Hand back a summary of changed APIs, migration guide link, tests and browser results, bundle comparisons and unresolved issues. If an SDK defect blocks a family, isolate a minimal reproduction, finish independent work and identify the remaining gap explicitly. Keep the last working behavior available until the replacement passes.

### Verification results

- All section 9 commands passed. The frozen installation was current. All 66 tests passed with no skips, along with package TypeScript, Biome, both JS formats, declarations, both CSS builds, docs TypeScript, Shiso validation and production prerendering. The undeclared, unused `glob` import that broke the baseline CSS build is gone.
- Neither dependency has a path from Zen. The scan returned exit 1 with no matches. Shiso still has its own Base UI dependency. The docs retain the baseline Shiso icon registry and chunk size warnings. No change was needed to the MDX binding, which re-exports the package barrel.
- The [browser suite](packages/react-zen/tests/browser.mjs) passed with `CHANNEL=chrome`, `BROWSER=firefox` and `BROWSER=webkit` using `pnpm --filter @umami/react-zen test:browser`. It checks keyboard and pointer behavior, form submission and focus, modal scroll locking, overlay placement, drawer dragging, toasts, reduced motion and the independent widgets. The fixtures use intercepted HTTPS pages and require no dev server. All 69 prerendered component routes loaded in Chrome without script or hydration errors.
- Compared 16 captures at 390 and 1250 pixels, in light and dark mode, across Playground, FormInputs, Sidebar and a dialog with a nested menu. The controls retained Zen styling. The mobile playground's existing fixed sidebar squeezed the preview into 90 pixels at 390 pixels wide. The settings panel now wraps below the preview. The dialog trigger's focus outline follows SDK focus behavior. Browser checks cover accessible names and simulated pointer input. Physical touch devices and screen reader software were not exercised.
- A clean pnpm project installed the packed tarball with React 19.2.4. It passed strict TypeScript, ESM and CommonJS export checks, server rendering, hydration, tab interaction, pre-hydration visibility and all seven palettes in both modes with each CSS path. CommonJS loaded on Node 20.20.2, 22.14.0, 22.24.0 and 24.14.0. The SDK adapter and application resolved the same `@ui-sdk/core@0.1.0-beta.26`.
- The runtime barrel went from 381 to 375 exports. Only the six portal helpers were removed. See [Migrating to Zen 2.0](MIGRATION-2.0.md) for replacements, other prop changes and examples. No package version or release changes were made.

### Bundle comparison

Bytes from esbuild 0.27.2 with `bundle`, `minify`, ESM, `process.env.NODE_ENV="production"` and `react` and `react-dom` external. The same script selected named exports from `dist/index.mjs` for each family, including compound parts. Button and Switch use just the named control. Gzip uses Node's `gzipSync` defaults.

| Production entry | Before minified | After minified | Before gzip | After gzip |
| --- | ---: | ---: | ---: | ---: |
| Button | 1,070,551 | 77,001 | 302,013 | 29,377 |
| Button, Switch, Tabs | 1,093,977 | 124,176 | 308,459 | 45,553 |
| Above plus Dialog, Popover, Tooltip, DropdownMenu, Select and Combobox | 1,209,109 | 411,736 | 340,458 | 141,539 |
| Expanded set plus ZenProvider and ThemeButton | 1,232,825 | 423,406 | 349,454 | 146,118 |

The initial figures include the old distribution's unrelated code. Splitting the build into smaller chunks and naming the internal Lucide imports lets consumers drop unused widgets. The reduction also includes removal of React Spring. These are comparisons of complete Zen distributions, so they do not isolate the cost of switching primitive libraries.

## Separate follow-up opportunities

UI SDK also offers Command, Calendar/DatePicker, Carousel, OTP Input and Resizable. Evaluate each independently once the core migration is green. Check cmdk filtering and shortcuts, DayPicker date/range/locale props, Embla's exported API and plugins, OTP paste/autofill, and panel layout persistence and keyboard resizing. Replace a dependency only with a tested migration for those consumer contracts. Avoid folding unrelated new components into this work.
