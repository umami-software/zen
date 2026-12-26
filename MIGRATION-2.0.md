# Migrating React Zen from 1.x to 2.0

Keep importing components from `@umami/react-zen`. Existing `ZenProvider` setups continue to work. Zen now uses UI SDK for behavior and CSS for theme and toast motion. Zen installs matching versions of `@ui-sdk/core` and `@ui-sdk/react` (currently `0.1.0-beta.26`). You can remove Base UI and React Spring from your app if nothing else uses them.

## React and CSS

Upgrade both `react` and `react-dom` to `^19.0.0`. Use React 19 types with `@types/react` 19.2.10 or newer. Read a child's ref from `element.props.ref`. Custom components used with `render` should forward the ref and all received DOM props.

ES modules and CommonJS are both available. CommonJS needs a Node runtime that can require synchronous ES modules because UI SDK ships as ESM. Use the same module format consistently within an application.

Import the standalone stylesheet once in your application entry point.

```js
import '@umami/react-zen/styles.css';
```

It includes the UI SDK layer, theme tokens, components and responsive style props.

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

### Updating custom styles

- Remove any `@source` directive pointing at Zen. Components and style props use native CSS.
- The standalone stylesheet no longer generates utility classes. Replace uses such as
  `<Box className="h-32" />` with `<Box height="32" />` or define the class in your own CSS.
  Apps with Tailwind can keep utilities in their own build.
- Use `className` for application styles and `style` for inline overrides. If you call
  `resolveStyleProps` directly, spread **both** returned properties onto the element.
- Replace selectors targeting internal utility classes with public `data-slot` selectors.
  Set typography via `--font-size-sm`, `--font-leading-sm` and `--font-weight-medium`.
  Use `--space-4` for a spacing step or `--spacing` for the base unit.

## Optional app provider

You can use Zen components directly after importing the stylesheet. If you remove `ZenProvider`,
keep the features your app uses.

- Call `useInitTheme()` once at the app root to restore saved preferences and follow system changes.
  Pass any existing provider settings as `useInitTheme(theme, colorScheme, basePalette, accentPalette)`.
- Mount one `<Toaster duration={3000} />` for notifications. Copy any custom `duration` and
  `position` from the provider's `toast` prop. A standalone `Toaster` defaults to persistent toasts.
- Tooltips work without setup. Move custom `delay` and `closeDelay` settings to `TooltipProvider`.

## Base palette

Rename the `ZenProvider` prop and `useTheme()` state field from `palette` to `basePalette`.
Use `setBasePalette`, `initBasePalette`, `BasePalette` and `BASE_PALETTES` in place of
`setPalette`, `initPalette`, `Palette` and `PALETTES`. Update HTML and CSS selectors from
`data-palette` to `data-base-palette`. Zen saves the selection under `zen.basePalette`
and ignores the old `zen.palette` key.

## Accent palette

The default `accentPalette="base"` follows the base palette. Select a separate brand color
with `data-accent-palette="blue"`, the `ZenProvider` prop `accentPalette` or
`useTheme().setAccentPalette('blue')`. For custom brand overrides use `--surface-accent` in
`:root` and `.dark` in place of `--color-brand-900` and `--color-brand-200`.

## Theme colors

For secondary fills, rename `--surface-muted` to `--surface-secondary` and `--text-on-muted`
to `--text-on-secondary`. Use `backgroundColor="secondary"` with `color="on-secondary"` or the
utilities `bg-secondary text-on-secondary`. Keep `muted` for secondary text and quiet borders.

**Accent now means brand.** Change any existing use of `accent` for a neutral item highlight.
Update both the surface and its text. The prop names supply the role, so use
`backgroundColor="accent"`, `color="on-accent"` and `borderColor="accent"`.

| Previous intent | CSS variables | Utilities |
| --- | --- | --- |
| Primary action | `--surface-accent`, `--text-on-accent` | `bg-accent text-on-accent` |
| Primary action hover | `--surface-accent-hover` | `hover:bg-accent-hover` |
| Highlighted option (formerly accent) | `--surface-hover`, `--text-on-hover` | `bg-hover text-on-hover` |
| Selected option | `--surface-selected`, `--text-on-selected` | `bg-selected text-on-selected` |
| Page and control backgrounds | `--surface-canvas`, `--surface-base` | `bg-canvas`, `bg-base` |
| Card and popover | `--surface-card`, `--surface-elevated` | `bg-card`, `bg-elevated` |
| Foreground and muted foreground | `--text-default`, `--text-muted` | `text-default`, `text-muted` |
| Border, input and ring | `--border-default`, `--border-input`, `--border-focus` | `border-default`, `border-input`, `ring-focus` |
| Destructive action | `--surface-danger`, `--text-on-danger` | `bg-danger text-on-danger` |

Use the role names in color props, CSS overrides and Tailwind utilities. The old names are
removed. For example, replace `color="primary"` with `color="accent"`, `color="destructive"`
with `color="danger"`, and `borderColor="ring"` with `borderColor="focus"`.
Component variants such as `<Button variant="destructive">` are independent of color props.

For chart series, replace `--chart-1` through `--chart-5` with the corresponding
`--color-base-300`, `--color-base-500`, `--color-base-600`, `--color-base-700` and
`--color-base-800`. Sidebar colors use the standard surface, text and border variables.

## Layout types

Use `Breakpoint` for responsive keys. Replace `GridTemplateColumns`, `GridTemplateRows` and
`GridTemplateAreas` with `GridProps['columns']`, `GridProps['rows']` and `GridProps['areas']`.

## Component names

Zen 2.0 removes the old names. Update imports, JSX and any references in types together. The table covers 21 renamed exports. The [menu](#menus) and [drawer](#sheets-and-drawers) sections cover the remaining 36.

| Removed name | Replacement |
| --- | --- |
| `AccordionContent`, `CollapsibleContent` | `AccordionPanel`, `CollapsiblePanel` |
| `TabsTrigger`, `TabsContent` | `TabsTab`, `TabsPanel` |
| `RadioGroupItem` | `Radio` inside `RadioGroup` |
| `DialogOverlay`, `AlertDialogOverlay`, `DrawerOverlay` | `DialogBackdrop`, `AlertDialogBackdrop`, `DrawerBackdrop` |
| `DrawerSwipeHandle` | `DrawerHandle` |
| `ScrollBar` | `ScrollAreaScrollbar` |
| `SelectLabel`, `ComboboxLabel`, `MenubarLabel` | `SelectGroupLabel`, `ComboboxGroupLabel`, `MenubarGroupLabel` |
| `SelectScrollUpButton`, `SelectScrollDownButton` | `SelectScrollUpArrow`, `SelectScrollDownArrow` |
| `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator` | `OTPInput`, `OTPInputGroup`, `OTPInputSlot`, `OTPInputSeparator` |
| `PaginationContent` | `PaginationList` |
| `LoadingButton` | `Button` with the same `loading` prop |

Replace `LoadingButtonProps` with `ComponentProps<typeof Button>` from React. Use `SelectGroupLabel` and `ComboboxGroupLabel` for headings inside option groups. Keep using `FieldLabel` for the field itself.

### Toast subscriptions

Replace `const { toast, dismiss, toasts } = useToast()` with separate calls. Only subscribe to the queue in components that display it.

```tsx
const { toast, dismiss } = useToast();
const toasts = useToasts();
```

### Theme controls

Remove imports of `ThemeButton`, `ThemeSwitcher` and their props types. Use `useTheme` inside your own controls. Call `useInitTheme()` once or use `ZenProvider` to restore saved preferences. The store no longer exposes `ensureInitialized()`. It reads the mode from `theme` and ignores `theme-mode`.

```tsx
function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Toggle theme</Button>
  );
}

function Appearance() {
  const { mode, setMode } = useTheme();
  return (
    <SegmentedControl aria-label="Theme" value={mode} onValueChange={next => next && setMode(next)}>
      <SegmentedControlItem value="light">Light</SegmentedControlItem>
      <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
      <SegmentedControlItem value="system">System</SegmentedControlItem>
    </SegmentedControl>
  );
}
```

For a scoped `target`, use local state and `<Box theme={dark ? 'dark' : undefined}>` to switch between dark mode and the inherited theme.

### Inputs

Rename these imports, JSX tags and prop types together. The old input names have no aliases in 2.0. The props and ref targets stay the same.

| 1.x | 2.0 | Wrapper selector |
| --- | --- | --- |
| `TextField`, `TextFieldProps` | `TextInput`, `TextInputProps` | `[data-slot="text-input"]` |
| `PasswordField`, `PasswordFieldProps` | `PasswordInput`, `PasswordInputProps` | `[data-slot="password-input"]` |
| `SearchField`, `SearchFieldProps` | `SearchInput`, `SearchInputProps` | `[data-slot="search-input"]` |
| `NumberField`, `NumberFieldProps` | `NumberInput`, `NumberInputProps` | `[data-zen="number-input"]` |

The stepper buttons now use `data-zen="number-input-decrement"` and `data-zen="number-input-increment"`. Keep `Input` for the basic native control. `Field`, `FieldLabel`, `FormField` and `FormFieldArray` keep their names.

`PasswordInput` now hides revealed values on form submit, reset and page hide. If you control `revealed`, handle `onRevealedChange(false)` for these events as well as toggle presses.

### Menus

Replace both `DropdownMenu` and `ContextMenu` with `Menu`. Use `MenuTrigger` for a button and `MenuContextTrigger` for a right-click or long press. Replace both `DropdownMenuLabel` and `ContextMenuLabel` with `MenuGroupLabel` inside a group. For the remaining parts, change the prefix to `Menu`, keeping the suffix. For example, `DropdownMenuItem` and `ContextMenuItem` both become `MenuItem`. Merge duplicate imports.

```tsx
<Menu>
  <MenuContextTrigger tabIndex={0}>Right-click here</MenuContextTrigger>
  <MenuContent>
    <MenuGroup>
      <MenuGroupLabel>Document</MenuGroupLabel>
      <MenuItem onSelect={rename}>Rename</MenuItem>
    </MenuGroup>
  </MenuContent>
</Menu>
```

### Sheets and drawers

Use `Drawer` for both fixed and swipeable panels. Change the `Sheet` prefix to `Drawer` on each part. Move `side` and `showCloseButton` from `SheetContent` to the root. The old Sheet defaults correspond to a right-hand drawer with swiping disabled and a close button.

```tsx
<Drawer side="right" swipeable={false} showCloseButton>
  <DrawerTrigger>Edit</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Edit profile</DrawerTitle>
    </DrawerHeader>
  </DrawerContent>
</Drawer>
```

By default, `Drawer` opens from the bottom, allows swiping and hides both the handle and the close button. Replace `showSwipeHandle` with `showHandle` and `swipeDirection` with `side`. Use `top` for `up`, `bottom` for `down`, and keep `left` and `right`. With `swipeable={false}`, Zen hides the handle and uses the pointer driver to disable dragging on touch screens too.

Remove all `Sheet*` imports. Check custom CSS, render callbacks and controllers for assumptions about the previous panel markup.

## Widget APIs

These five widgets now use UI SDK. Remove their previous dependencies from your app if nothing else imports them.

### Calendar and DatePicker

Keep using local `Date` objects and `mode`, `selected` and `onSelect`. An explicit `selected={undefined}` controls an empty selection. Omit `selected` for internal state. Multiple selections are sorted by date. A range commits after the second press. Track its preview with `onAnchorChange`, which also reports cancellation on Escape.

```tsx
// 1.x
<Calendar locale={fr} mode="range" onSelect={setRange} components={{ DayButton: CustomDay }} />

// 2.0
<Calendar locale="fr-FR" mode="range" onSelect={setRange} onAnchorChange={setStart}
  renderDay={({ label, today }) => today ? <strong>{label}</strong> : label} />
```

Use Zen's `CalendarProps`, `CalendarMatcher` and `CalendarRange` types. Ranges have two dates, `from` and `to`. Locale objects with a `code` still work. The same calendar options apply to `DatePicker.calendarProps`. Replace DayPicker `components`, `formatters`, `classNames` and modifier overrides with `renderDay` and CSS targeting `[data-slot="calendar-day"]`, `[data-selected]` and `[data-range-middle]`. `CalendarDayButton` now renders the focusable SDK grid cell and takes an ISO date string as `value`. The last `onSelect` argument is a native mouse or keyboard event.

### Command

Move controlled search from `<CommandInput value={query} onValueChange={setQuery} />` to `<Command query={query} onQueryChange={setQuery}>`. Root `value` still controls the highlighted item. Composed commands keep JSX order when filtered. Use the root `items` prop for ranked results. Give custom items a unique `value`. Use `shortcut="mod+k"` on a `CommandItem` and nest `<CommandShortcut />` to display the platform keys. Move `CommandEmpty` outside `CommandList` so the live region is separate from the listbox.

### Carousel

`setApi` and `useCarousel().api` return a UI SDK controller. Pages start at 1. Replace `selectedScrollSnap() + 1` with `getPage()`, `scrollSnapList().length` with `getPageCount()` and `scrollTo(index)` with `setPage(index + 1)`. Replace Embla event subscriptions with `api.subscribe(update)`, which returns a cleanup function. For simple page changes use `onPageChange` directly.

```tsx
// 1.x
<Carousel opts={{ loop: true, startIndex: 1 }} plugins={[Autoplay()]}>{slides}</Carousel>

// 2.0
<Carousel loop defaultPage={2} defaultPlaying interval={5000}>
  {slides}
  <CarouselPlayToggle>{({ playing }) => playing ? 'Pause' : 'Play'}</CarouselPlayToggle>
</Carousel>
```

Remove `opts` and pass `loop`, `align`, `skipSnaps` and `dragFree` directly to `Carousel`. Replace `startIndex` with `defaultPage={startIndex + 1}`, `slidesToScroll` with `slidesPerPage` and `watchDrag` with `drag`. Embla plugins and engine methods are no longer supported.

### OTPInput and Resizable

`OTPInput` keeps `onChange`, `onComplete` and the input ref. Patterns match one character at a time. Replace `pattern={REGEXP_ONLY_DIGITS}` with `pattern="digits"`. Paste handles spaces and dashes automatically. Remove `pasteTransformer`, password-manager and no-script options. The SDK root takes the styling props, and slots use `[data-slot="otp-input-slot"][data-active]`.

Panel sizes still accept numeric pixels, percentage strings, `px` and `rem`. Layout callbacks and `defaultLayout` now use percentages in panel order. Replace `defaultLayout={{ left: 25, right: 75 }}` with `defaultLayout={[25, 75]}`. Use stable panel IDs and `autoSaveId="editor"` on the group to persist layouts. Replace imperative group and panel refs with a `createResizableController()` passed to the group's `controller` prop.

## Buttons and composition

Remove `nativeButton`. Use a button for an action and an anchor or router link for navigation. Specify `type="submit"` for form submissions. Use `render` to compose triggers into one interactive element.

```tsx
// 1.x
<Button nativeButton={false} render={<Link to="/account" />}>Account</Button>

// 2.0
<Button render={<Link to="/account" />}>Account</Button>
<DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>
```

An element passed to `render` keeps its own children when supplied. Class names combine, the element's style wins on conflicting keys, and both refs receive the node. Its event handler runs first. Use `event.preventDefault()` to stop the merged handler. Remove calls to `preventBaseUIHandler()`.

On styled parts, pass a string to `className`, an object to `style` and ordinary children unless the part explicitly supports a function. Use state attributes for conditional styles or a `render` function for custom markup. A function receives props and the new part state. Spread the props, including children and ref, onto the host element.

```tsx
// 1.x
<TabsTrigger value="docs" className={state => state.active ? "font-bold" : ""}>Docs</TabsTrigger>

// 2.0
<TabsTab value="docs" className="data-selected:font-bold">Docs</TabsTab>
<Button render={props => <button {...props} data-track="save" />}>Save</Button>
```

## Tabs

Give each trigger and matching panel the same **explicit string** ID. Convert numeric state with `String(id)` and preserve `null` for controlled no-selection. Set `defaultValue` for the initial server selection. Disabled tabs can receive arrow-key focus but cannot be selected. Set `activation="manual"` on the root to require Enter or Space. The default is automatic.

```tsx
// 1.x
<Tabs defaultValue={0}>
  <TabsList activateOnFocus={false}><TabsTrigger value={0}>Home</TabsTrigger></TabsList>
  <TabsContent value={0}>Welcome</TabsContent>
</Tabs>

// 2.0
<Tabs defaultValue="home" activation="manual">
  <TabsList><TabsTab value="home">Home</TabsTab></TabsList>
  <TabsPanel value="home">Welcome</TabsPanel>
</Tabs>
```

## Overlays, events and focus

Remove the six portal exports from imports and JSX. They were `DialogPortal`, `AlertDialogPortal`, `DrawerPortal`, `DropdownMenuPortal`, `ContextMenuPortal` and `MenubarPortal`. Content uses the browser top layer and stays under its DOM ancestors by default. Check ancestor selectors, inherited theme colors and row click handlers. Move a nested form out of its enclosing form. Use `container` with a mounted DOM element if you need a different parent. Set `keepMounted` on content where supported.

```tsx
// 1.x
<DialogPortal container={host}>
  <DialogContent><DialogTitle>Settings</DialogTitle></DialogContent>
</DialogPortal>

// 2.0
<DialogContent container={host} keepMounted>
  <DialogTitle>Settings</DialogTitle>
</DialogContent>
```

`AlertDialog` and `ConfirmationDialog` now close on backdrop clicks by default, like `Dialog`. Pass `closeOnOutsidePress={false}` to keep the previous behavior.

Use controlled state in place of `actionsRef.current.close()`. Where a change callback receives details, `details.reason` explains the request and `details.cancel()` vetoes it. Recheck any old reason strings and remove Base UI event types. Zen callbacks such as `SearchSelect.onValueChange` still receive the selected ID or IDs.

```tsx
// 1.x
<Dialog actionsRef={actions} disablePointerDismissal>
  <DialogContent initialFocus={inputRef}>{children}</DialogContent>
</Dialog>

// 2.0
<Dialog open={open} closeOnOutsidePress={false}
  onOpenChange={(next, details) => {
    if (!next && saving) return details.cancel()
    setOpen(next)
  }}>
  <DialogContent initialFocus={() => inputRef.current}>{children}</DialogContent>
</Dialog>
```

Call `setOpen(false)` after saving. Use the same element or function pattern for `finalFocus`. In menus, change `closeOnClick={false}` to `closeOnSelect={false}` on items. Use `loop` where you previously set `loopFocus`.

Move `openOnHover` from `PopoverTrigger` to `Popover` and `disabled` from `ContextMenu` to `MenuContextTrigger`. Move per-trigger tooltip and hover card delays to the root. Shared tooltip delays default to zero milliseconds. The SDK groups nearby tooltips automatically, so remove the provider's `timeout` setting.

```tsx
// 1.x
<TooltipProvider delay={100} timeout={500}>
  <Tooltip><TooltipTrigger delay={250}>Info</TooltipTrigger><TooltipContent>Help</TooltipContent></Tooltip>
</TooltipProvider>

// 2.0
<TooltipProvider delay={100} closeDelay={50}>
  <Tooltip delay={250}><TooltipTrigger>Info</TooltipTrigger><TooltipContent>Help</TooltipContent></Tooltip>
</TooltipProvider>
```

## Selection and forms

Use an array of strings or labeled values for `Select.items`. Convert record keys to values. Supply text labels for typeahead and use the item or value children for rich markup. Single selection can be `null`. With `multiple`, use an array for the value and callback.

```tsx
// 1.x
<Select items={{ fr: "France", it: "Italy" }}>{children}</Select>

// 2.0
<Select items={[{ value: "fr", label: "France" }, { value: "it", label: "Italy" }]}>
  {children}
</Select>
```

For free text, replace `Autocomplete.mode` with `inlineComplete` and `filter`. The default filters a list. Use `filter={false}` for unfiltered suggestions. The old inline-only mode has no exact equivalent. The popup remains available during inline completion. `positionerProps` now applies to the popup content. Put input attributes in `inputProps` and customize suggestions with `renderItem`.

```tsx
// 1.x
<Autocomplete items={cities} mode="both" autoHighlight />

// 2.0
<Autocomplete items={cities} inlineComplete autoHighlight />
```

On both `Select` and `Combobox`, replace `itemToStringLabel` and `itemToStringValue` with `itemToLabel` and `itemToValue`. On `Combobox`, replace `inputValue` and `onInputValueChange` with `query` and `onQueryChange`. Raw items and `filter={null}` for server filtering still work.

Keep `ComboboxCollection` inside a `ComboboxList`. Give each removable chip its value so the correct selection is removed.

```tsx
// 1.x
<ComboboxChip key={city.id}>{city.name}</ComboboxChip>

// 2.0
<ComboboxChip key={city.id} value={city}>{city.name}</ComboboxChip>
```

`SearchSelect` now uses `Select`. Update `contentProps` types from `ComboboxContent` to `SelectContent`. Switch popup selectors from `combobox-content`, `combobox-input` and `combobox-item` to `select-content`, `select-input` and `select-item`. The trigger now has the combobox role. If you compose your own searchable Select, put `SelectInput`, `SelectEmpty` and `SelectList` directly inside `SelectContent` and put options inside the list.

`SearchSelect` keeps `onSearch`, cached labels and ordered ID arrays. Its badge buttons now sit beside the trigger. Avoid selectors that assume buttons are nested. Keep `SelectTrigger` inside `FormField`'s `Select` so the label and invalid-field focus target the visible control. Use `NumberInput.inputRef` to focus the input and `ref` for the wrapper. Use `null` for an empty number.

### Segmented controls and toggles

`ToggleGroup` and `ToggleGroupItem` have been removed. For one choice, use `SegmentedControl` and `SegmentedControlItem`. Change `value`, `defaultValue` and `onValueChange` from arrays to a single string or `null`. The control keeps the same sizes and includes the sliding indicator automatically.

```tsx
<SegmentedControl aria-label="Theme" size="sm" value={theme} onValueChange={setTheme}>
  <SegmentedControlItem value="light">Light</SegmentedControlItem>
  <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
</SegmentedControl>
```

The options are radios. Clicking the current choice keeps it selected. Outside a toolbar, arrow keys change the selection. For the old `multiple` mode, use independent `Toggle` buttons with `pressed` and `onPressedChange` inside a `Toolbar`. Use `CheckboxGroup` for an array of form values.

### Lists

Zen 2.0 removes `List`, `ListItem`, `ListSection`, `ListSeparator` and their prop types. Use native `ul` and `li` for simple lists, `ItemGroup` for styled rows, and `Listbox` for selection.

| Previous API | 2.0 |
| --- | --- |
| Display-only `List` and `ListItem` | `ItemGroup` and `<Item role="listitem">` |
| Display-only `ListSection` | Give each group a heading and reference it with `aria-labelledby` |
| `ListSeparator` | `ItemSeparator` between rows or `Separator` between form sections |
| `<List selectionMode="single" defaultValue={['a']}>` | `<Listbox defaultValue="a">` |
| `<List selectionMode="multiple" defaultValue={['a']}>` | `<Listbox multiple defaultValue={['a']}>` |
| `ListItem` in a selectable list | `ListboxItem` with an explicit `value` |
| `ListSection title` and `ListSeparator` in a selectable list | `ListboxGroup`, `ListboxGroupLabel` and `ListboxSeparator` |
| `showCheckmark` | Put a checkmark inside `ListboxItemIndicator` |
| `label`, `description` and `error` | Use `FormField` for form wiring or supply ARIA attributes directly |

Update single-selection state, form defaults and `onValueChange` handlers to use one value or `null`. Multiple selection still uses an array. By default single selection follows focus and arrow navigation wraps. To keep the previous single-selection behavior, pass `activation="manual"`, `deselectable` and `loop={false}`.

## Custom CSS and test selectors

UI SDK supplies `data-slot` for its parts. Prefer accessible role and name queries in tests. When you need selectors, use the rendered attributes.

| Target | 2.0 selector |
| --- | --- |
| Active tab and its panel | `[data-slot="tabs-tab"][data-selected]` and `[data-slot="tabs-panel"]` |
| Selected segment | `[data-slot="segmented-control-item"][data-checked]` |
| Pressed toggle | `[data-slot="toggle"][data-pressed]` |
| Dropdown, context or menubar item | `[data-slot="menu-item"]` |
| Menu shortcuts and submenus | `[data-slot="menu-shortcut"]` and `[data-zen="menu-sub-content"]` |
| Menu checkbox and radio indicators | `[data-slot="menu-checkbox-item-indicator"]` and `[data-slot="menu-radio-item-indicator"]` |
| Dialog backdrop and content | `[data-slot="dialog-backdrop"]` and `[data-slot="dialog-content"]` |
| Drawer content | `[data-slot="drawer-content"]` |
| Number input | `[data-slot="number-input-control"]` |
| Listbox and options | `[data-slot="listbox"]` and `[data-slot="listbox-item"]` |
| SearchSelect badges | `[data-slot="search-select-badge"]` |

Use `[data-open]` for open popups and `[data-ending-style]` for exit motion. Presence flags such as `data-selected=""` match `[data-selected]`. For attributes that explicitly emit `"false"`, compare the value, for example `[aria-selected="true"]`.
