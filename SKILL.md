# SKILL.md - Using @umami/react-zen

This guide covers how to use the zen component library in your React applications.

Zen uses React 19, UI SDK and native CSS. Import controls and their parts from Zen.

## Installation

```bash
pnpm add @umami/react-zen
```

Import the standalone stylesheet once in your application entry point.

```js
import '@umami/react-zen/styles.css';
```

It includes the UI SDK layer, theme tokens, components and responsive style props. For standalone
theme tokens without components, import `@umami/react-zen/tokens.css`.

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

## Setup

Use components directly after importing the stylesheet. No app provider is required.

```jsx
import { Button } from '@umami/react-zen';

export function App() {
  return <Button>Save</Button>;
}
```

### Optional configuration

- Call `useInitTheme()` once at the app root to restore the saved theme and both palettes and follow system changes in system mode.
- Mount one `<Toaster duration={3000} />` to display notifications from `useToast()`.
- Tooltips work by default. Use `TooltipProvider` to share `delay` and `closeDelay` across a subtree.

Use `ZenProvider` to set up all three together. It already calls `useInitTheme()` and renders a toaster.

| Prop | Values | Description |
|------|--------|-------------|
| `theme` | `'light'` \| `'dark'` | Initial theme; takes precedence over saved preference and `colorScheme` |
| `colorScheme` | `'light'` \| `'dark'` \| `'system'` | Initial scheme when nothing is stored |
| `basePalette` | `'gray'` \| `'slate'` \| `'mauve'` \| `'blush'` \| `'taupe'` \| `'sand'` \| `'olive'` \| `'sage'` \| `'mist'` | Base palette |
| `accentPalette` | `AccentPalette` | Brand and selection colors. Defaults to `'base'` |
| `toast` | `{ duration?: number, position?: ... }` | Toast defaults |
| `tooltip` | `TooltipProvider` props (`delay`, `closeDelay`) | Shared tooltip settings |

## Theme

- Use semantic CSS variables such as `--surface-canvas`, `--text-default` and `--border-default`.
  Pair `--surface-accent` with `--text-on-accent`. Use `--surface-hover` for
  highlights and `--surface-selected` for selection. Keep raw palette values out of components.
- **Dark mode** is the `.dark` class (on `<html>`, or any ancestor). `data-theme` is not used.
- **Base palettes** are selected with `<html data-base-palette="slate">` (or `ZenProvider basePalette`).
- **Accent palettes** control brand and selection colors. Use `data-accent-palette="blue"`, `<ZenProvider accentPalette="blue">` or `useTheme().setAccentPalette('blue')`. Use `'base'` to follow the base palette. `ACCENT_PALETTES` lists all choices.
- **Fonts**: Zen ships none. Components inherit the app font; set `--font-sans` / `--font-mono`
  on `:root` after importing Zen.
- Override the semantic variables on `:root` and `.dark` after importing Zen's stylesheet.

```css
:root {
  --surface-accent: oklch(0.546 0.245 262.881);
  --radius: 0.5rem;
}
.dark {
  --surface-accent: oklch(0.707 0.165 254.624);
}
```

## Layout

### Box

Universal container with styling props:

```tsx
<Box padding="4" margin="2" backgroundColor="secondary" borderRadius="lg" border>
  Content
</Box>
```

### Flexbox, Row, Column

```tsx
<Row gap="4" justifyContent="space-between" alignItems="center">
  <Text>Left</Text>
  <Text>Right</Text>
</Row>

<Column gap="2">
  <Text>First</Text>
  <Text>Second</Text>
</Column>

<Flexbox direction={{ base: 'column', md: 'row' }} wrap="wrap" gap="2">
  {items.map(item => <Item key={item.id} />)}
</Flexbox>
```

### Grid and Container

```tsx
<Grid columns={{ base: '1', md: '3' }} gap="4">
  <Box>1</Box>
  <Box>2</Box>
  <Box>3</Box>
</Grid>

<Container>Centered, max-width content</Container>
<Container fluid>Full width</Container>
```

### Responsive Props

Most style props take a responsive object. Breakpoints: `base`, `sm`, `md`, `lg`, `xl`, `2xl`.

```tsx
<Box
  padding={{ base: '2', md: '4', lg: '6' }}
  display={{ base: 'none', md: 'block' }}
  width={{ base: 'full', md: '1/2', lg: '1/3' }}
>
  Responsive content
</Box>
```

### Color props

`color`, `backgroundColor`, `borderColor` (and their `hover`/`focus`/`active` versions),
`decorationColor`, and Icon `strokeColor`/`fillColor` take **a theme token name or a Tailwind palette
color**. Use the role suffix, for example `color="muted"` resolves to `var(--text-muted)`.

- Text includes `default`, `muted`, `disabled`, `on-secondary`, `on-hover`, `on-selected` and `on-inverse`.
- Background includes `canvas`, `base`, `card`, `elevated`, `secondary`, `hover`, `selected` and `inverse`.
- Borders include `default`, `input`, `focus`, `muted` and `strong`.
- Each supports `accent`, `danger`, `success`, `warning` and `info`. Pair a solid or tinted
  background with matching text, e.g. `accent` with `on-accent`, `danger-tint` with `on-danger-tint`.

```tsx
<Text color="muted">Muted text</Text>
<Box backgroundColor="card" border borderColor="input">Card-like panel</Box>
<Box backgroundColor="blue-50">Palette color (doesn't follow dark mode)</Box>
```

## Typography

```tsx
<Heading size="4xl">Page Title</Heading>
<Heading size="lg">Subsection</Heading>

<Text>Default text</Text>
<Text size="sm" color="muted">Small muted text</Text>
<Text weight="bold" color="danger">Bold error text</Text>

<Code>inline code</Code>
<Blockquote>Quoted text</Blockquote>
```

## Buttons

Zen Button. Variants: `default` (primary, the default), `secondary`, `outline`, `ghost`,
`destructive`, `link`. Sizes: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`.

```tsx
<Button>Save</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline" size="icon" aria-label="Settings"><Settings /></Button>
<Button disabled onClick={handleClick}>Disabled</Button>

// Zen buttons take the same props
<Button loading={saving}>Submit</Button>
<CopyButton value="text to copy" />
```

Icons come from `lucide-react` (`import { Settings } from 'lucide-react'`). Wrap them in `Icon` for
size and color props: `<Icon size="lg" color="muted"><Check /></Icon>`. Icon sizes match the text sizes of
the same name (`xs` 12px … `xl` 20px); use `className` or `style` for larger icons.

## Forms

The form system is built on react-hook-form. `Form` takes `useForm` options (`defaultValues`,
`values`, `mode`, `resolver`, …).

```tsx
import {
  Button,
  Form,
  FormButtons,
  FormField,
  FormResetButton,
  FormSubmitButton,
  PasswordInput,
  TextInput,
} from '@umami/react-zen';

function LoginForm() {
  return (
    <Form onSubmit={data => console.log(data)} defaultValues={{ email: '', password: '' }}>
      <FormField
        name="email"
        label="Email"
        description="We'll never share your email"
        rules={{ required: 'Email is required' }}
      >
        <TextInput type="email" />
      </FormField>

      <FormField name="password" label="Password" rules={{ required: 'Password is required' }}>
        <PasswordInput />
      </FormField>

      <FormButtons>
        <FormResetButton>Reset</FormResetButton>
        <FormSubmitButton>Login</FormSubmitButton>
      </FormButtons>
    </Form>
  );
}
```

`FormField` binds its child by type: `checked`/`onCheckedChange` (Checkbox, Switch),
`pressed`/`onPressedChange` (Toggle), native `value`/`onChange` (Input, Textarea, InputGroupInput,
InputGroupTextarea, native elements), and `value`/`onValueChange` for everything else (TextInput,
Select, RadioGroup, NumberInput, …). A render-function child gets
`{ field, fieldState, context, controlProps }` and wires the control itself. `FormSubmitButton` takes
`loading`, `disabled`, `requireValid` and Button variants; `FormButtons` is a right-aligned flex
container (`display: flex; align-items: center; justify-content: flex-end; gap: var(--space-3)`).

### Fields

```tsx
<TextInput label="Name" placeholder="Enter text" onValueChange={setName} />
<TextInput label="Notes" asTextArea />
<PasswordInput label="Password" />
<SearchInput label="Search" delay={300} onSearch={handleSearch} />
<NumberInput label="Quantity" min={0} max={10} onValueChange={setQty} />
<DatePicker label="Date" value={date} onValueChange={setDate} />
```

Use `onValueChange` for the value on all of these fields. On text inputs (`TextInput`,
`PasswordInput`, `SearchInput`), `onChange` is the native input event.

### Zen controls

Checkbox and Switch take no label children. Pair them with `Field` + `FieldLabel` (or `Label`):

```tsx
<Field orientation="horizontal">
  <Checkbox id="terms" checked={agreed} onCheckedChange={setAgreed} />
  <FieldLabel htmlFor="terms">Accept terms</FieldLabel>
</Field>

<RadioGroup value={size} onValueChange={setSize}>
  <Field orientation="horizontal">
    <Radio value="sm" id="size-sm" />
    <FieldLabel htmlFor="size-sm">Small</FieldLabel>
  </Field>
</RadioGroup>

<SegmentedControl aria-label="View" value={view} onValueChange={setView}>
  <SegmentedControlItem value="list">List</SegmentedControlItem>
  <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
</SegmentedControl>

<Toolbar aria-label="Formatting">
  <Toggle aria-label="Bold"><Bold /></Toggle>
  <Toggle aria-label="Italic"><Italic /></Toggle>
</Toolbar>

<Select value={country} onValueChange={setCountry}>
  <SelectTrigger style={{ width: '12rem' }}>
    <SelectValue placeholder="Country" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="us">United States</SelectItem>
    <SelectItem value="uk">United Kingdom</SelectItem>
  </SelectContent>
</Select>
```

For searchable options, put `SelectInput`, `SelectEmpty` and `SelectList` directly inside `SelectContent`. Put the items inside `SelectList`. Use `SearchSelect` for an array of `{ id, name }` options and optional remote search. Use `Combobox` for an editable trigger.

### Dynamic Field Arrays

```tsx
<FormFieldArray name="items" label="Items">
  {({ fields, append, remove }) => (
    <>
      {fields.map((field, index) => (
        <Row key={field.id} gap="2">
          <FormField name={`items.${index}.name`}>
            <TextInput />
          </FormField>
          <Button variant="ghost" onClick={() => remove(index)}>Remove</Button>
        </Row>
      ))}
      <Button variant="outline" onClick={() => append({ name: '' })}>Add Item</Button>
    </>
  )}
</FormFieldArray>
```

## Item, Listbox and TagGroup

```tsx
<ItemGroup>
  <Item role="listitem">First row</Item>
  <ItemSeparator />
  <Item role="listitem">Second row</Item>
</ItemGroup>

<Listbox aria-label="Options" value={selected} onValueChange={setSelected}>
  <ListboxItem value="1">Option 1</ListboxItem>
  <ListboxItem value="2">Option 2</ListboxItem>
</Listbox>

<TagGroup label="Skills" onRemove={value => removeTag(value)}>
  <Tag value="react">React</Tag>
  <Tag value="ts" variant="outline">TypeScript</Tag>
</TagGroup>
```

Use `ItemGroup` and `Item` for styled rows. Use `Listbox` for an always-visible picker with one value or `null`, or pass `multiple` for an array. `SegmentedControl` presents one choice as a row of radio buttons.

## Overlays

All overlays are Zen parts. Triggers use UI SDK's `render` prop to render your own element.

```tsx
<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Make changes to your profile.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
      <Button>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

<Menu>
  <MenuTrigger render={<Button variant="outline" />}>Options</MenuTrigger>
  <MenuContent>
    <MenuItem onClick={edit}>Edit</MenuItem>
    <MenuSeparator />
    <MenuItem variant="destructive" onClick={remove}>Delete</MenuItem>
  </MenuContent>
</Menu>

<Tooltip>
  <TooltipTrigger render={<Button variant="outline" />}>Hover me</TooltipTrigger>
  <TooltipContent>Helpful information</TooltipContent>
</Tooltip>

<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>Click me</PopoverTrigger>
  <PopoverContent>Popover content</PopoverContent>
</Popover>

<Tabs defaultValue="account">
  <TabsList>
    <TabsTab value="account">Account</TabsTab>
    <TabsTab value="password">Password</TabsTab>
  </TabsList>
  <TabsPanel value="account">…</TabsPanel>
  <TabsPanel value="password">…</TabsPanel>
</Tabs>
```

For a context menu, replace `MenuTrigger` with `MenuContextTrigger` and keep the same `MenuContent` and items.

Use `Drawer` for panels that open from an edge. Set `side`, `swipeable`, `showHandle` and `showCloseButton` on the root. The default is a swipeable bottom panel. For a fixed side panel, use the following pattern.

```tsx
<Drawer side="right" swipeable={false} showCloseButton>
  <DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader><DrawerTitle>Filters</DrawerTitle></DrawerHeader>
    {/* Filter controls */}
  </DrawerContent>
</Drawer>
```

Other overlays include `AlertDialog`, `HoverCard`, `Menubar` and `Command`.

### ConfirmationDialog

A Zen AlertDialog that makes the user type a value before confirming:

```tsx
<ConfirmationDialog
  trigger={<Button variant="destructive">Delete</Button>}
  title="Delete website?"
  description="This action cannot be undone."
  value="my-website"
  confirmLabel="Delete"
  onConfirm={handleDelete}   // a returned promise keeps the dialog open until it resolves
/>
```

Or control it with `open` / `onOpenChange`. `variant` sets the confirm button (default
`destructive`).

## Feedback

```tsx
<Alert>
  <AlertTitle>Heads up!</AlertTitle>
  <AlertDescription>Informational message</AlertDescription>
</Alert>
<Alert variant="destructive">
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>Something went wrong.</AlertDescription>
</Alert>

<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="destructive">Error</Badge>

<Loading />
<Spinner />
<Dots />
<Progress value={75} />
<ProgressCircle value={50} />
<Skeleton style={{ height: '1rem', width: '8rem' }} />

<StatusLight variant="success">Active</StatusLight>      // success | warning | destructive | info | muted
<StatusLight variant="destructive">Failed</StatusLight>
```

## Toast Notifications

Mount a single `Toaster` unless you already use `ToastProvider` or `ZenProvider`. The standalone
toaster defaults to persistent notifications. Use `duration={3000}` to match `ZenProvider`.

```tsx
import { useToast } from '@umami/react-zen';

function MyComponent() {
  const { toast } = useToast();

  return (
    <Button
      onClick={() =>
        toast('File deleted', {
          title: 'Deleted',
          variant: 'success', // default | success | destructive
          actions: ['Undo'],
          onClose: action => {
            if (action === 'Undo') restore();
          },
        })
      }
    >
      Delete
    </Button>
  );
}
```

## Data

```tsx
<DataTable data={rows} selectionMode="multiple" selectedRows={ids} onSelectedRowsChange={setIds}>
  <DataColumn id="name" label="Name" />
  <DataColumn id="email" label="Email" />
  <DataColumn id="status" label="Status">
    {row => <StatusLight variant="success">{row.status}</StatusLight>}
  </DataColumn>
</DataTable>

<SearchInput value={search} onValueChange={setSearch} />
<DataTable data={rows} filter={search} pageSize={20} defaultSorting={[{ id: 'name', desc: false }]}>
  <DataColumn id="name" label="Name" sortable />
  <DataColumn id="created" label="Created" sortable value={row => new Date(row.created)}>
    {row => formatDate(row.created)}
  </DataColumn>
</DataTable>

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

DataTable is built on TanStack Table. Rows are keyed by their `id` (or index; override with
`getRowId`). `sortable` columns sort on header click; `filter` matches text and number columns
(`filterable={false}` opts out); `pageSize` adds Previous/Next paging; `value` gives a column with a
custom cell a value to sort and filter by; `emptyState` replaces "No results."; `loading` shows
placeholder rows that match the columns (`loadingRows` sets how many). In card mode, `renderCard={(row,
{ isSelected, toggleSelected, cells }) => ...}` replaces the default card and `renderCardSkeleton` its
loading placeholder.

## Sidebar

The Zen Sidebar. Collapses off canvas or to icons on desktop, renders as a non-swipeable `Drawer` below `md`,
and toggles with Cmd/Ctrl+B.

```tsx
<SidebarProvider>
  <Sidebar collapsible="icon" variant="sidebar">
    <SidebarHeader>{/* logo / team switcher */}</SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Platform</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive tooltip="Home" render={<a href="/" />}>
                <Home />
                <span>Home</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarFooter>{/* user menu */}</SidebarFooter>
    <SidebarRail />
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
    {children}
  </SidebarInset>
</SidebarProvider>

const { state, open, setOpen, isMobile, toggleSidebar } = useSidebar();
```

## Theming Hooks

`useTheme()` reads and updates the store. To initialize it from saved preferences, call
`useInitTheme()` once in a root component or use `ZenProvider`.

```tsx
import { BASE_PALETTES, useTheme } from '@umami/react-zen';

function ThemeControls() {
  const { theme, basePalette, setTheme, setBasePalette } = useTheme();

  return (
    <Row gap="2">
      <Button variant="outline" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle theme
      </Button>
      <Select value={basePalette} onValueChange={setBasePalette}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {BASE_PALETTES.map(p => (
            <SelectItem key={p} value={p}>{p}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Row>
  );
}
```

For a light, dark and system selector, bind `SegmentedControl` to `useTheme().mode` and call `setMode` with the selected preference.

## Utility Hooks

```tsx
const breakpoint = useBreakpoint();         // 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | null
const debouncedQuery = useDebounce(query, 300);
const isMobile = useIsMobile();
const lines = useHighlightedCode(code, 'tsx');
```

## Render Prop

Zen components take a `render` prop to swap the rendered element, which is how you use a router
link:

```tsx
<Button render={<a href="/page" />}>Go to page</Button>
<Button render={<Link to="/page" />}>Navigate</Button>
```

## TypeScript

Component prop types are exported (`BoxProps`, `TextProps`, `FormFieldProps`, …), as are `Theme`,
`BasePalette` and `AccentPalette`. Derive prop value types from them:

```tsx
import type { AccentPalette, BasePalette, BoxProps, TextProps, Theme } from '@umami/react-zen';

type BackgroundColor = BoxProps['backgroundColor'];
type TextColor = TextProps['color'];
```

## Best Practices

1. **Use theme tokens** (`muted`, `default`) rather than palette colors so UI
   follows dark mode and both palettes.
2. **Prefer component props over raw `className`** on Zen layout components
   (`<Text color="muted">` rather than `<Text className="text-muted">`).
   Zen components are styled with `variant`, `size` and `className`.
3. **Use responsive props** for mobile-first responsive design.
4. **Use FormField** for form inputs to get labels, descriptions and error handling.
5. **Use Row/Column** for simple layouts, Flexbox for complex ones.
6. **Use explicit string values** on TabsTab and TabsPanel. Set defaultValue on Tabs.

## Component Reference

| Category | Components |
|----------|------------|
| Layout | Box, Flexbox, Row, Column, Grid, Container, Navbar, Sidebar, Separator, ScrollArea, ResizablePanelGroup, ResizablePanel, ResizableHandle, AspectRatio |
| Buttons | Button, ButtonGroup, CopyButton, Toggle, Toolbar |
| Typography | Text, Heading, Code, CodeBlock, Blockquote, Label, Kbd |
| Forms | Form, FormField, FormFieldArray, FormController, FormButtons, FormSubmitButton, FormResetButton, Field |
| Inputs | TextInput, PasswordInput, SearchInput, NumberInput, DatePicker, DateInput, TimeInput, ColorPicker, FileInput, Rating, TokenInput, Input, InputGroup, Textarea, OTPInput, Checkbox, CheckboxGroup, RadioGroup, Radio, Switch, Slider |
| Selection | Select, SearchSelect, Combobox, Autocomplete, Command, Listbox, SegmentedControl, Tree, TagGroup |
| Feedback | Alert, Badge, Empty, Toast, Toaster, ToastProvider, Loading, Spinner, Dots, Skeleton, Progress, ProgressCircle, Meter, StatusLight |
| Overlays | Dialog, AlertDialog, ConfirmationDialog, Drawer, Popover, HoverCard, Tooltip, FloatingTooltip, Menu, Menubar, TriggerMenu |
| Data | Table, DataTable, DataCard, Card, ChartContainer, Item, ItemGroup, ItemSeparator, Breadcrumb, Pagination, Carousel, Calendar, Accordion, Collapsible, Tabs, Stepper, Timeline, Waterfall |
| Media | Image, ImageCropper, Icon, Avatar |
| Theme | useInitTheme, useTheme, ZenProvider |
