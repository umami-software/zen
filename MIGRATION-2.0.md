# Migrating React Zen from 1.x to 2.0

Keep importing components from `@umami/react-zen` and wrapping the app in `ZenProvider`. Zen now uses UI SDK for behavior and CSS for theme and toast motion. Zen installs matching versions of `@ui-sdk/core` and `@ui-sdk/react` (currently `0.1.0-beta.26`). You can remove Base UI and React Spring from your app if nothing else uses them.

## React and CSS

Upgrade both `react` and `react-dom` to `^19.0.0`. Use React 19 types with `@types/react` 19.2.10 or newer. Read a child's ref from `element.props.ref`. Custom components used with `render` should forward the ref and all received DOM props.

ES modules and CommonJS are both available. CommonJS needs a Node runtime that can require synchronous ES modules because UI SDK ships as ESM. Use the same module format consistently within an application.

If you import `@umami/react-zen/styles.full.css`, keep that single import. For Tailwind v4 builds using `styles.css`, add the **first** line below before any Tailwind imports. It sets the cascade order and hides closed content and form helpers before hydration.

```css
@import "@umami/react-zen/layer.css";
@import "tailwindcss";
@import "@umami/react-zen/styles.css";
```

## Component names

Update named imports and JSX together. The previous names in this first table remain available as deprecated aliases in 2.0. They use the same implementations and props as the new names.

| Previous name | Preferred name |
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

Use `SelectGroupLabel` and `ComboboxGroupLabel` for headings inside option groups. Keep using `FieldLabel` for the field itself.

### Inputs

Rename these imports, JSX tags and prop types together. The old input names have no aliases in 2.0. The props and ref targets stay the same.

| 1.x | 2.0 | Wrapper selector |
| --- | --- | --- |
| `TextField`, `TextFieldProps` | `TextInput`, `TextInputProps` | `[data-slot="text-input"]` |
| `PasswordField`, `PasswordFieldProps` | `PasswordInput`, `PasswordInputProps` | `[data-slot="password-input"]` |
| `SearchField`, `SearchFieldProps` | `SearchInput`, `SearchInputProps` | `[data-slot="search-input"]` |
| `NumberField`, `NumberFieldProps` | `NumberInput`, `NumberInputProps` | `[data-zen="number-input"]` |

The stepper buttons now use `data-zen="number-input-decrement"` and `data-zen="number-input-increment"`. Keep `Input` for the basic native control. `Field`, `FieldLabel`, `FormField` and `FormFieldArray` keep their names.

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

By default, `Drawer` opens from the bottom, allows swiping and hides both the handle and the close button. Replace `showSwipeHandle` with `showHandle` and `swipeDirection` with `side`. Use `top` for `up`, `bottom` for `down`, and keep `left` and `right`. The new props take precedence. With `swipeable={false}`, Zen hides the handle and uses the pointer driver to disable dragging on touch screens too.

The `Sheet*` exports and old Drawer props are deprecated. Existing Sheet markup now renders Drawer parts, so check custom CSS, render callbacks and controllers that rely on Dialog-specific behavior.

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

`Combobox` still accepts raw items, `itemToStringLabel`, `itemToStringValue` and `filter={null}` for server filtering. Use `query` and `onQueryChange` for search text or keep the `inputValue` and `onInputValueChange` aliases. Use `onQueryChange` for the additional change details. Keep `ComboboxCollection` inside a `ComboboxList`. Give each removable chip its value so the correct selection is removed.

```tsx
// 1.x
<ComboboxChip key={city.id}>{city.name}</ComboboxChip>

// 2.0
<ComboboxChip key={city.id} value={city}>{city.name}</ComboboxChip>
```

`SearchSelect` keeps `onSearch`, cached labels and ordered ID arrays. Its badge buttons now sit beside the trigger. Avoid selectors that assume buttons are nested. Keep `SelectTrigger` inside `FormField`'s `Select` so the label and invalid-field focus target the visible control. Use `NumberInput.inputRef` to focus the input and `ref` for the wrapper. Use `null` for an empty number.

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
| Pressed toggle group item | `[data-slot="toggle"][data-pressed]` |
| Dropdown, context or menubar item | `[data-slot="menu-item"]` |
| Dialog backdrop and content | `[data-slot="dialog-backdrop"]` and `[data-slot="dialog-content"]` |
| Drawer content, including deprecated Sheet content | `[data-slot="drawer-content"]` |
| Number input | `[data-slot="number-input-control"]` |
| Listbox and options | `[data-slot="listbox"]` and `[data-slot="listbox-item"]` |
| SearchSelect badges | `[data-slot="search-select-badge"]` |

Use `[data-open]` for open popups and `[data-ending-style]` for exit motion. Presence flags such as `data-selected=""` match `[data-selected]`. For attributes that explicitly emit `"false"`, compare the value, for example `[aria-selected="true"]`.
