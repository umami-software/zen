# React Zen and UI SDK component inventory

Updated after the consolidation on `ui-sdk`, using [Zen's public exports](packages/react-zen/src/components/index.ts) and [UI SDK for React](https://ui-sdk.dev/docs/react/components) pinned to `0.1.0-beta.26`.

**Zen covers 55 of 56 SDK families.** It uses 39 through Zen wrappers and 10 through direct re-exports. Six have local counterparts. Preferences overlaps with Zen’s theme store. The [2.0 guide](MIGRATION-2.0.md) covers the compatibility changes.

## Popover and HoverCard

**Keep both. Choose by what pressing the trigger should do.** Both can open on hover. Their default triggers and keyboard behavior differ.

| Intent | Use | What happens |
| --- | --- | --- |
| Preview a destination | [HoverCard](https://ui-sdk.dev/docs/react/components/hover-card) | Hover or sustained keyboard focus previews the link. Click or tap follows it. Keep essential information on the destination page. |
| Edit or act in a panel | [Popover](https://ui-sdk.dev/docs/react/components/popover) | Click, tap or keyboard activation opens a dialog. Add `openOnHover` for a pointer preview. Tabbing to the trigger alone leaves it closed. |
| Explain a control | Tooltip | Short label or hint on hover and focus. Keep actions out of the hint. |
| Follow the pointer over a visualization | FloatingTooltip | Tracks mouse coordinates and clamps to the viewport. Provide an accessible alternative for essential values. |

The [HoverCard example](apps/docs/content/docs/components/hover-card.mdx) uses the trigger’s built-in anchor. Apply button styles directly to retain navigation.

```tsx
<HoverCardTrigger href="https://github.com/umami-software" className={buttonVariants({ variant: 'link' })}>
  @umami-software
</HoverCardTrigger>
```

[Shared styles](packages/react-zen/src/components/lib/overlay.ts) handle the surface and animation in [popover.tsx](packages/react-zen/src/components/ui/popover.tsx) and [hover-card.tsx](packages/react-zen/src/components/ui/hover-card.tsx). They retain separate SDK roots, focus behavior and layout defaults. Popover uses `w-72` and an alignment offset of 0. HoverCard uses `w-64` and an offset of 4.

## Cleanup and compatibility

| When | Candidate | Recommendation |
| --- | --- | --- |
| Removed | Unused `ui/spinner.tsx` | The public [Spinner](packages/react-zen/src/components/Spinner.tsx) retains its animation and `quiet` option. |
| After the promised 2.0 compatibility window | 28 `DropdownMenu*` and `ContextMenu*` exports | Retire both sets of aliases. Use Menu with MenuTrigger or MenuContextTrigger. Keep the context-menu example as a Menu recipe. |
| Same window | 8 `Sheet*` exports | Use Drawer. Move `side` and `showCloseButton` to its root. For the old defaults use `side="right" swipeable={false} showCloseButton`. |
| Same window | 21 other deprecated names | Retire the old panel, tab, radio, backdrop, handle, scrollbar, group label, select arrow, OTP, loading button and pagination names together. The [migration table](MIGRATION-2.0.md#component-names) gives each replacement. |

Of those 57 deprecated exports, **55 are exact aliases** in the built package. Only [Sheet and SheetContent](packages/react-zen/src/components/ui/sheet.tsx) adapt props. Removing aliases primarily simplifies imports and autocomplete. Check downstream imports before a breaking release.

## Shared implementations

| Components | Behavior |
| --- | --- |
| Button, LoadingButton, FormSubmitButton | Button owns the spinner, disabled state, `aria-busy` and `data-loading`. LoadingButton is a compatibility alias. FormSubmitButton provides form validity and submission state. |
| CopyButton, CodeBlockCopyButton, TextInput | [useClipboard](packages/react-zen/src/components/hooks/useClipboard.ts) handles clipboard writes, failures and copied-state timers. |
| Popover, HoverCard, Tooltip, Menu, Menubar, Select, Combobox, Autocomplete | The popup components share directional animations. Menubar inherits them from Menu. Dialog and AlertDialog share backdrop and panel styles. |
| SearchSelect and Select | [Select](packages/react-zen/src/components/ui/select.tsx) accepts SelectInput and SelectEmpty above an explicit SelectList. [SearchSelect](packages/react-zen/src/components/SearchSelect.tsx) adds cached labels, server filtering, ordered multiple IDs, removable badges, loading and form integration. |

### Similar components worth keeping

- **Autocomplete, Combobox, Listbox and Select** handle free text, editable option selection, an always-visible list and a popup choice respectively. SearchInput only emits a query. TagGroup displays removable labels, while TokenInput edits mixed text and tokens.
- **Dialog, AlertDialog and ConfirmationDialog** cover general tasks, decisions and typed confirmation. ConfirmationDialog already builds on AlertDialog and adds async retry handling. Each keeps its own dismissal rules.
- **Progress and ProgressCircle** use SDK Progress. The circular variant reuses ProgressCircle. Meter represents a measurement such as quota usage. Loading handles placement and chooses Spinner or Dots.
- **Row and Column** already delegate to Flexbox. **Table and DataTable** separate markup from TanStack state. **Card and DataCard** separate arbitrary content from a label/value grid. Removing these names saves little implementation work.

## Additions

- PopoverClose dismisses an open panel and returns focus to the trigger.
- [Pagination](apps/docs/app/examples/PaginationExample.tsx) generates page controls from `pageCount` or `total` and `pageSize`. The existing manual links still work.
- PasswordInput delegates visibility and caret handling to UI SDK while keeping Zen's `revealed` props.
- ToolbarInput supports keyboard navigation between editable fields and neighboring controls.
- ScrollArea can show a jump button via `scrollToEnd`. Progress accepts `variant="circular"` and `showPercentage`.

## Full inventory by family

### 49 families using SDK React components

The names below are Zen's public entry points. A row can include several Zen components backed by one SDK family.

| Area | SDK families | Zen names |
| --- | ---: | --- |
| Disclosure and panels | 3 | Accordion, Collapsible, Tabs |
| Buttons and choices | 8 | Button, Checkbox + CheckboxGroup, RadioGroup + Radio, Rating, SegmentedControl, Slider, Switch, Toggle |
| Specialized inputs | 6 | Calendar, ColorPicker, FileInput, NumberInput, OTPInput, PasswordInput |
| Suggestions and commands | 4 | Autocomplete, Combobox, Command, Select |
| Overlays | 6 | AlertDialog, Dialog, Drawer, HoverCard, Popover, Tooltip |
| Navigation and actions | 5 | Menu, Menubar, Navbar (SDK NavigationMenu), Pagination, Toolbar |
| Display and feedback | 3 | Avatar, Meter, Progress + ProgressCircle |
| Structure | 4 | Carousel, ResizablePanelGroup + ResizablePanel + ResizableHandle (SDK Resizable), ScrollArea, Separator |
| Direct exports through [controls.ts](packages/react-zen/src/components/ui/controls.ts) | 10 | DateInput, ImageCropper, Listbox, Stepper, TimeInput, Timeline, TokenInput, Tree, TriggerMenu, Waterfall |

### 7 families without a direct SDK React component import

| SDK family | Current Zen approach | Recommendation |
| --- | --- | --- |
| DatePicker | Calendar + Popover with local `Date` values and reselect-to-clear | Keep. SDK DatePicker uses ISO values. Consider typed entry or ranges only if needed. |
| Field | Field layout, FieldAdapter and React Hook Form integration | Keep a single owner for labels, errors, refs and invalid-field focus. |
| Input, Label, Textarea | Styled native elements | Keep native events and refs. Revisit for specific needs such as a built-in clear action. |
| Toast | Zen store, ToastProvider, Toast, Toaster and SDK core layer integration | Keep until an adapter preserves sticky duration zero, pause/resume, action results and exactly one close callback. |
| Preferences | No general equivalent. ZenProvider and useTheme cover theme settings. | Defer. |

### Zen components without a dedicated SDK family

| Area | Zen components and compositions |
| --- | --- |
| Layout and navigation | AspectRatio, Box, Column, Container, Flexbox, Grid, Row, Breadcrumb, Sidebar |
| Typography and media | Blockquote, Code, CodeBlock, Heading, Icon, Image, Kbd, Text |
| Data and content | Badge, Card, Chart (ChartContainer and parts), DataCard, DataTable + DataColumn, Empty, Item, Table, TagGroup + Tag |
| Controls and overlays | ButtonGroup, CopyButton, LoadingButton, ConfirmationDialog, FloatingTooltip, InputGroup, SearchInput, SearchSelect, TextInput |
| Forms | Form, FormButtons, FormController, FormField, FormFieldArray, FormResetButton, FormSubmitButton |
| Feedback and setup | Alert, Dots, Loading, Skeleton, Spinner, StatusLight, ZenProvider |

## How this was checked

Compared the installed SDK's 56 component guides with imports and re-exports under `packages/react-zen/src`. Checked the public barrel against the built runtime. Its 511 exports comprise 424 current component and part names, 57 deprecated component names and 30 utilities, hooks, constants or contexts. The inventory groups compound parts under their family. Coverage counts functional counterparts, so it does not imply prop parity.

The [browser tests](packages/react-zen/tests/browser.mjs) exercise the built components in isolated fixtures. They cover keyboard navigation, controlled state, form submission and reset, clipboard feedback, selection order and remote results. No external consumer audit, physical touch or screen reader testing was performed.
