import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSync } from 'esbuild';
import { chromium, firefox, webkit } from 'playwright';

const engine = process.env.BROWSER || 'chromium';
const browser = await { chromium, firefox, webkit }[engine].launch({
  channel: process.env.CHANNEL,
});
const page = await browser.newPage();
page.setDefaultTimeout(5000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', msg => {
  if (['error', 'warning'].includes(msg.type())) errors.push(msg.text());
});
const css = readFileSync(new URL(import.meta.resolve('@umami/react-zen/styles.css')), 'utf8');
const click = name => page.getByRole('button', { name, exact: true }).click();
const key = code => page.keyboard.press(code);

async function fixture(children, extra = '') {
  const code = buildSync({
    stdin: {
      contents: `
        import * as Z from '@umami/react-zen';
        import * as React from 'react';
        import {createRoot} from 'react-dom/client';
        ${extra}
        createRoot(document.querySelector('main')).render(<>${children}</>);
      `,
      resolveDir: process.cwd(),
      loader: 'tsx',
    },
    alias: {
      '@umami/react-zen': resolve(
        process.env.SOURCE ? 'src/components/index.ts' : 'dist/index.mjs',
      ),
    },
    loader: { '.css': 'empty' },
    bundle: true,
    write: false,
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"development"' },
  }).outputFiles[0].text;
  await page.goto('https://zen.test/');
  await page.addStyleTag({ content: css });
  await page.addScriptTag({ content: code });
  await page.locator('main > *').first().waitFor({ state: 'attached' });
}
try {
  await page.route('https://zen.test/', route =>
    route.fulfill({ body: '<!doctype html><main></main>', contentType: 'text/html' }),
  );
  // Basic usage needs only the stylesheet and leaves the host's theme alone.
  await fixture(
    '<Z.Button>Save</Z.Button>',
    `document.documentElement.classList.add('dark');
     document.documentElement.dataset.basePalette = 'slate';`,
  );
  await page.getByRole('button', { name: 'Save' }).waitFor();
  assert.equal(await page.locator('html.dark[data-base-palette="slate"]').count(), 1);
  assert.equal(await page.locator('[data-slot=toaster]').count(), 0);
  // Zen must leave the host's unprefixed theme variables alone.
  assert.doesNotMatch(
    css,
    /--(primary|foreground|background|destructive|ring|sidebar|chart-1)\s*:/,
  );

  // Exercise the standalone sheet with application CSS and no utility compiler.
  await fixture(`
    <style>{'.custom { padding-left: 23px }'}</style>
    <Z.Box id="parent" padding={{base:'1',md:'5'}} width={{base:'50%',md:'300px'}}>
      <Z.Box id="child" />
      <Z.Row id="row" className="custom" padding="2" gap={{base:'1.5',md:'4'}} style={{paddingRight:17}} />
      <Z.Grid id="grid" columns={{base:'1',md:'60px 1fr'}} width="full" />
      <Z.Text id="text" size={{base:'xs',md:'lg'}} whitespace="pre-wrap" truncate={{base:true,md:false}}>Hello</Z.Text>
      <Z.Box id="state" tabIndex={0} width="8" height="8" hover={{opacity:'50'}} focus={{opacity:'80'}} active={{opacity:'20'}} />
    </Z.Box>
  `);
  for (const width of [767, 768]) {
    await page.setViewportSize({ width, height: 800 });
    const wide = width >= 768;
    const layout = await page.evaluate(() => {
      const style = id => getComputedStyle(document.getElementById(id));
      return [
        style('parent').paddingTop,
        style('parent').width,
        style('child').paddingLeft,
        style('row').display,
        style('row').gap,
        style('row').paddingLeft,
        style('row').paddingRight,
        style('grid').gridTemplateColumns,
        style('text').fontSize,
        style('text').whiteSpace,
      ];
    });
    assert.deepEqual(layout, [
      wide ? '20px' : '4px',
      wide ? '300px' : '383.5px',
      '0px',
      'flex',
      wide ? '16px' : '6px',
      '23px',
      '17px',
      wide ? '60px 200px' : '375.5px',
      wide ? '18px' : '12px',
      wide ? 'pre-wrap' : 'nowrap',
    ]);
  }
  const stateBox = page.locator('#state');
  const opacity = () => stateBox.evaluate(el => getComputedStyle(el).opacity);
  await stateBox.hover();
  assert.equal(await opacity(), '0.5');
  await stateBox.focus();
  assert.equal(await opacity(), '0.8');
  await page.mouse.down();
  assert.equal(await opacity(), '0.2');
  await page.mouse.up();
  await page.setViewportSize({ width: 1280, height: 720 });

  // A scoped --radius should scale controls and style props without affecting siblings.
  await fixture(`
    <style>{'.preview { --radius: 0rem } .preview * { transition: none !important }'}</style>
    <Z.Button id="outside">Outside</Z.Button>
    <section className="preview">
      <Z.Button id="button" size="xs">Inside</Z.Button>
      <Z.Input id="input" aria-label="Name" />
      <Z.Checkbox id="checkbox" aria-label="Subscribe" />
      <Z.Progress aria-label="Upload" value={50} />
      <Z.Meter aria-label="Storage" value={60} />
      <Z.Box id="small" borderRadius="sm" />
      <Z.Box id="base" borderRadius />
      <Z.Box id="large" borderRadius={{ base: 'md', md: 'xl' }} />
      <Z.Box id="pill" borderRadius="full" />
    </section>
  `);
  const radii = () =>
    page.evaluate(() => {
      const radius = id => getComputedStyle(document.getElementById(id)).borderTopLeftRadius;
      return {
        outside: radius('outside'),
        button: radius('button'),
        input: radius('input'),
        checkbox: radius('checkbox'),
        progress: getComputedStyle(document.querySelector('[data-slot="progress-track"]'))
          .borderRadius,
        meter: getComputedStyle(document.querySelector('[data-slot="meter-track"]')).borderRadius,
        small: radius('small'),
        base: radius('base'),
        large: radius('large'),
        pill: radius('pill'),
      };
    });
  assert.deepEqual(await radii(), {
    outside: '8px',
    button: '0px',
    input: '0px',
    checkbox: '0px',
    progress: '0px',
    meter: '0px',
    small: '0px',
    base: '0px',
    large: '0px',
    pill: '9999px',
  });
  await page.locator('.preview').evaluate(el => el.style.setProperty('--radius', '15px'));
  assert.deepEqual(await radii(), {
    outside: '8px',
    button: '12px',
    input: '12px',
    checkbox: '6px',
    progress: '9px',
    meter: '9px',
    small: '9px',
    base: '15px',
    large: '21px',
    pill: '9999px',
  });

  // A nested base or theme change should retain an explicitly selected accent.
  await fixture(`
    <Z.Box id="neutral" data-base-palette="slate">
      <Z.Box id="brand" data-accent-palette="blue">
        <Z.Box id="nested" data-base-palette="sage">
          <Z.Box id="dark" theme="dark">
            <Z.Box id="red" data-accent-palette="red" />
            <Z.Box id="yellow" data-accent-palette="yellow" />
            <Z.Box id="reset" data-accent-palette="base" />
          </Z.Box>
        </Z.Box>
      </Z.Box>
    </Z.Box>
  `);
  const token = (id, name) =>
    page
      .locator(`#${id}`)
      .evaluate((el, key) => getComputedStyle(el).getPropertyValue(`--${key}`).trim(), name);
  assert.equal(await token('neutral', 'surface-accent'), await token('neutral', 'color-slate-900'));
  assert.equal(await token('neutral', 'text-on-accent'), await token('neutral', 'color-slate-50'));
  assert.equal(await token('brand', 'text-default'), await token('neutral', 'text-default'));
  assert.equal(await token('brand', 'surface-accent'), await token('brand', 'color-blue-500'));
  assert.equal(await token('brand', 'text-on-accent'), await token('brand', 'color-slate-50'));
  assert.equal(await token('brand', 'text-accent'), await token('brand', 'color-blue-700'));
  assert.equal(await token('nested', 'border-accent'), await token('brand', 'surface-accent'));
  assert.equal(await token('dark', 'surface-accent'), await token('dark', 'color-blue-500'));
  assert.equal(await token('dark', 'text-on-accent'), await token('brand', 'text-on-accent'));
  assert.notEqual(await token('dark', 'text-accent'), await token('brand', 'text-accent'));
  assert.equal(await token('red', 'surface-accent'), await token('red', 'color-red-500'));
  assert.equal(await token('red', 'text-on-accent'), await token('red', 'color-sage-50'));
  assert.equal(await token('yellow', 'text-on-accent'), await token('red', 'text-on-accent'));
  assert.equal(await token('red', 'text-on-selected'), await token('red', 'text-accent'));
  assert.notEqual(await token('red', 'text-accent'), await token('red', 'surface-accent'));
  assert.equal(await token('reset', 'surface-accent'), await token('reset', 'color-sage-200'));
  assert.equal(await token('reset', 'text-on-accent'), await token('reset', 'color-sage-900'));

  // A highlighted option must never pick up the solid brand fill.
  await fixture(`
    <Z.Button>Brand</Z.Button>
    <Z.Box id="accent" backgroundColor="accent" color="on-accent" border borderColor="accent"/>
    <Z.Box id="selection" backgroundColor="selected" color="on-selected"/>
    <Z.Menu><Z.MenuTrigger>Actions</Z.MenuTrigger>
      <Z.MenuContent><Z.MenuItem>Save</Z.MenuItem></Z.MenuContent>
    </Z.Menu>
  `);
  await page.addStyleTag({
    content: `button { transition: none; }
    :root {
      --surface-accent: #123456;
      --text-on-accent: #ffffff;
      --border-accent: #abcdef;
      --surface-hover: #ddeeff;
      --text-on-hover: #112233;
      --surface-selected: #ffeecc;
    }`,
  });
  const colors = locator =>
    locator.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.color, style.borderTopColor];
    });
  const brand = ['rgb(18, 52, 86)', 'rgb(255, 255, 255)'];
  assert.deepEqual((await colors(page.getByRole('button', { name: 'Brand' }))).slice(0, 2), brand);
  assert.deepEqual(await colors(page.locator('#accent')), [...brand, 'rgb(171, 205, 239)']);
  assert.equal((await colors(page.locator('#selection')))[0], 'rgb(255, 238, 204)');
  await click('Actions');
  const saveItem = page.getByRole('menuitem', { name: 'Save' });
  await saveItem.hover();
  assert.deepEqual((await colors(saveItem)).slice(0, 2), ['rgb(221, 238, 255)', 'rgb(17, 34, 51)']);

  await fixture(`
    <form onSubmit={event => { event.preventDefault(); window.password = new FormData(event.currentTarget).get('password') }}>
      <Z.PasswordInput label="Secret" name="password" defaultValue="initial"
        onChange={e=>window.changed=e.target.value} onValueChange={v=>window.value=v}
        onRevealedChange={v=>(window.reveals??=[]).push(v)} />
      <Z.Button type="submit">Sign in</Z.Button>
      <Z.Button type="reset">Reset</Z.Button>
    </form>
    <Z.Button loading>Saving</Z.Button>
    <Z.Progress variant="circular" aria-label="Upload" value={42} showPercentage />
    <Z.Popover><Z.PopoverTrigger>Options</Z.PopoverTrigger><Z.PopoverContent>
      <Z.PopoverTitle>Choices</Z.PopoverTitle><Z.PopoverClose render={<Z.Button/>}>Done</Z.PopoverClose>
    </Z.PopoverContent></Z.Popover>
    <Z.HoverCard delay={0}><Z.HoverCardTrigger href="#profile" className={Z.buttonVariants({variant:"link"})}>Profile</Z.HoverCardTrigger>
      <Z.HoverCardContent>Member details</Z.HoverCardContent></Z.HoverCard>
    <Z.Toolbar aria-label="Tools"><Z.ToolbarButton>Find</Z.ToolbarButton><Z.ToolbarInput aria-label="Filter" /></Z.Toolbar>
  `);
  const secret = page.getByLabel('Secret', { exact: true });
  await secret.fill('test123');
  await secret.evaluate(el => el.setSelectionRange(2, 4));
  await click('Show password');
  assert.deepEqual(await secret.evaluate(el => [el.type, el.selectionStart, el.selectionEnd]), [
    'text',
    2,
    4,
  ]);
  await click('Sign in');
  assert.equal(await secret.getAttribute('type'), 'password');
  assert.deepEqual(
    await page.evaluate(() => [window.password, window.value, window.changed, window.reveals]),
    ['test123', 'test123', 'test123', [true, false]],
  );
  await click('Show password');
  await click('Reset');
  await page.locator('input[name=password][type=password]').waitFor();
  assert.equal(await secret.inputValue(), 'initial');
  assert.equal(await secret.getAttribute('type'), 'password');
  const saving = page.getByRole('button', { name: 'Saving' });
  assert(await saving.isDisabled());
  assert.equal(await saving.getAttribute('aria-busy'), 'true');
  assert.equal(await saving.locator('[data-slot=spinner]').count(), 1);
  await page.getByText('42%').waitFor();
  await click('Options');
  await click('Done');
  await page.locator('[data-slot=popover-trigger]:focus').waitFor();
  // WebKit skips links on plain Tab with its default keyboard settings.
  await key(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
  await page.getByText('Member details').waitFor();
  await key('Enter');
  await page.waitForFunction(() => location.hash === '#profile');
  await key('Escape');
  await page.getByRole('button', { name: 'Find', exact: true }).focus();
  await key('ArrowRight');
  assert(await page.getByLabel('Filter').evaluate(el => el === document.activeElement));

  await fixture(`<Z.Pagination pageCount={12} onPageChange={n=>window.pageNumber=n}/>
    <Z.Pagination aria-label="Articles" total={22} pageSize={10} getHref={page=>'#page-'+page} />
    <Z.Pagination aria-label="Manual links"><Z.PaginationList><Z.PaginationItem>
      <Z.PaginationLink isActive href="#manual">Manual</Z.PaginationLink>
    </Z.PaginationItem></Z.PaginationList></Z.Pagination>`);
  const pages = page.getByRole('navigation', { name: 'pagination', exact: true });
  assert(await pages.getByRole('button', { name: 'Go to previous page' }).isDisabled());
  await click('Go to next page');
  assert.equal(await pages.locator('[aria-current=page]').innerText(), '2');
  assert.equal(await page.evaluate(() => window.pageNumber), 2);
  await pages.getByText('12', { exact: true }).click();
  assert(await pages.getByRole('button', { name: 'Go to next page' }).isDisabled());
  assert.equal(
    await page
      .getByRole('navigation', { name: 'Articles' })
      .getByText('3', { exact: true })
      .getAttribute('href'),
    '#page-3',
  );
  assert.equal(
    await page.getByRole('link', { name: 'Manual' }).getAttribute('aria-current'),
    'page',
  );

  await fixture(`<form><Z.Select name="city"><Z.SelectTrigger aria-label="City"><Z.SelectValue placeholder="City"/></Z.SelectTrigger>
    <Z.SelectContent><Z.SelectInput aria-label="Search cities"/><Z.SelectEmpty>Nothing found</Z.SelectEmpty>
      <Z.SelectList><Z.SelectItem value="pa" label="Paris">Paris</Z.SelectItem><Z.SelectItem value="ny" label="New York">New York</Z.SelectItem></Z.SelectList>
    </Z.SelectContent></Z.Select>
    <Z.SearchSelect multiple name="teams" placeholder="Teams" items={[{id:'b',name:'Beta'},{id:'a',name:'Alpha'}]}/>
    </form>`);
  await page.getByText('City', { exact: true }).click();
  const citySearch = page.getByLabel('Search cities');
  await citySearch.fill('none');
  await page.getByText('Nothing found').waitFor();
  await citySearch.fill('par');
  await page.getByRole('option', { name: 'Paris', exact: true }).waitFor();
  await key('ArrowDown');
  await key('Enter');
  await page.getByRole('combobox', { name: 'Teams' }).click();
  await page.getByRole('option', { name: 'Alpha' }).click();
  await page.getByRole('option', { name: 'Beta' }).click();
  await key('Escape');
  assert.deepEqual(await page.locator('form').evaluate(form => [...new FormData(form)]), [
    ['city', 'pa'],
    ['teams', 'a'],
    ['teams', 'b'],
  ]);
  await fixture(
    `
    <Z.CopyButton value={() => 'button'} aria-label="Copy value" />
    <Z.CodeBlockCopyButton value="code" aria-label="Copy code" />
    <Z.TextInput label="Snippet" allowCopy defaultValue="original" />
    <style>{'.log-window { height: 8rem }'}</style>
    <Z.ScrollArea className="log-window" scrollToEnd="Latest">
      <div style={{height:800}}>Log</div>
    </Z.ScrollArea>
  `,
    `Object.defineProperty(navigator, 'clipboard', { configurable:true, value:{writeText: async value => {
    if(value === 'blocked') throw Error('Denied');
    window.lastCopy = value;
  }}})`,
  );
  await click('Copy value');
  assert.equal(await page.evaluate(() => window.lastCopy), 'button');
  await click('Copy code');
  assert.equal(await page.evaluate(() => window.lastCopy), 'code');
  await page.getByLabel('Snippet').fill('edited');
  await click('Copy');
  assert.equal(await page.evaluate(() => window.lastCopy), 'edited');
  await page.getByLabel('Snippet').fill('blocked');
  await click('Copy');
  assert.equal(
    await page.getByRole('button', { name: 'Copy', exact: true }).getAttribute('data-copied'),
    null,
  );
  await click('Latest');
  await page.waitForFunction(() => {
    const viewport = document.querySelector('[data-slot=scroll-area-viewport]');
    return (
      viewport.scrollTop > 0 &&
      viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 1
    );
  });
  await page.getByText('Latest').waitFor({ state: 'hidden' });

  await fixture(`
    <Z.PasswordInput label="Locked" value="constant" revealed={false}
      onRevealedChange={next=>window.visibilityRequest=next} />
    <Z.Pagination pageCount={5} page={3} onPageChange={next=>window.pageRequest=next} />
    <Z.SearchSelect label="Office" placeholder="Pick" items={[{id:'one',name:'North'},{id:'two',name:'South'}]}
      renderItem={item=><strong>{item.name}</strong>} filter={(item,query)=>item.id.startsWith(query)} />
  `);
  await click('Show password');
  assert.equal(await page.evaluate(() => window.visibilityRequest), true);
  assert.equal(await page.getByLabel('Locked', { exact: true }).getAttribute('type'), 'password');
  await click('Go to next page');
  assert.equal(await page.evaluate(() => window.pageRequest), 4);
  assert.equal(await page.locator('[aria-current=page]').innerText(), '3');
  await page.getByRole('combobox', { name: 'Office' }).click();
  await page.getByPlaceholder('Search').fill('tw');
  await page.getByRole('option', { name: 'South' }).locator('strong').waitFor();
  assert.equal(await page.getByRole('option').count(), 1);
  await key('Escape');

  await fixture(
    '<ThemeToggle/>',
    `localStorage.setItem('theme', 'dark');
    localStorage.setItem('zen.basePalette', 'mist');
    localStorage.setItem('zen.accentPalette', 'blue');
    function ThemeToggle() {
      Z.useInitTheme();
      const { theme, setTheme } = Z.useTheme();
      return <Z.Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Toggle theme</Z.Button>;
    }`,
  );
  await page.locator('html.dark[data-base-palette="mist"][data-accent-palette="blue"]').waitFor();
  assert.equal(await page.locator('[data-slot=toaster]').count(), 0);
  for (let i = 0; i < 5; i++) await click('Toggle theme');
  assert.equal(await page.locator('html.dark').count(), 0);
  assert.equal(await page.evaluate(() => localStorage.getItem('theme')), 'light');

  await fixture(
    '<Notify/><Z.Toaster duration={80}/>',
    `function Notify() {
      const { toast } = Z.useToast();
      return <Z.Button onClick={()=>{
        window.closedActions=[];
        const onClose = action => window.closedActions.push(action || 'auto');
        toast('Fast',{onClose});
        toast('Stay',{duration:0,onClose});
        toast('Action',{duration:0,actions:['Undo'],onClose});
      }}>Notify</Z.Button>;
    }`,
  );
  await click('Notify');
  await page.getByText('Fast').waitFor({ state: 'detached' });
  await click('Undo');
  await page.getByText('Action').waitFor({ state: 'detached' });
  await click('Close');
  await page.locator('[data-slot=toast]').first().waitFor({ state: 'detached' });
  assert.deepEqual(await page.evaluate(() => window.closedActions), ['auto', 'Undo', 'close']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await click('Notify');
  await click('Undo');
  await page.getByText('Action').waitFor({ state: 'detached' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await fixture(`<Z.Button render={<a href="#target"/>}>Link</Z.Button>
    <Z.Tabs defaultValue="a"><Z.TabsList><Z.TabsTab value="a">First</Z.TabsTab>
    <Z.TabsTab disabled value="b">Skip</Z.TabsTab><Z.TabsTab value="c">Last</Z.TabsTab></Z.TabsList>
    <Z.TabsPanel value="a">Alpha</Z.TabsPanel><Z.TabsPanel value="c">Gamma</Z.TabsPanel></Z.Tabs>
    <Z.Dialog><Z.DialogTrigger render={<Z.Button/>}>Open</Z.DialogTrigger><Z.DialogContent showCloseButton>
      <Z.DialogTitle>Choose</Z.DialogTitle>
      <Z.Select name="city"><Z.SelectTrigger><Z.SelectValue placeholder="City"/></Z.SelectTrigger>
      <Z.SelectContent><Z.SelectItem value="a">Athens</Z.SelectItem></Z.SelectContent></Z.Select>
      <Z.SearchSelect placeholder="Country" items={[{id:'fr',name:'France'},{id:'it',name:'Italy'}]}/>
    </Z.DialogContent></Z.Dialog>`);
  await page.getByRole('link').click();
  await page.getByRole('tab', { name: 'First' }).focus();
  await key('ArrowRight');
  assert.equal(await page.locator('[role=tab]:focus').innerText(), 'Skip');
  assert.equal(await page.locator('[aria-selected=true]').innerText(), 'First');
  await key('ArrowRight');
  await page.getByText('Gamma').waitFor();
  await click('Open');
  await page.getByRole('dialog', { name: 'Choose' }).waitFor();
  await page.getByText('City').click();
  await page.getByRole('option', { name: 'Athens' }).click();
  await page.getByText('Country').click();
  const search = page.getByPlaceholder('Search').filter({ visible: true });
  await search.waitFor();
  assert(await search.evaluate(el => el === document.activeElement));
  await search.fill('ita');
  await page.getByRole('option', { name: 'Italy' }).click();
  await page.getByText('Italy').first().waitFor();
  await key('Escape');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await page.waitForSelector('button:focus');
  assert.equal(await page.locator('button:focus').innerText(), 'Open');
  await fixture(
    `<Z.Toaster duration={3000}/>
    <Z.Dialog><Z.DialogTrigger render={<Z.Button/>}>Edit</Z.DialogTrigger>
  <Z.DialogContent><Z.DialogTitle>Edit</Z.DialogTitle>
    <Z.Menu><Z.MenuTrigger render={<Z.Button/>}>Actions</Z.MenuTrigger>
      <Z.MenuContent><SaveItem/></Z.MenuContent>
    </Z.Menu>
  </Z.DialogContent></Z.Dialog>
  <Z.ConfirmationDialog title="Really?" value="yes" trigger={<Z.Button>Delete</Z.Button>}
    onConfirm={async()=>{if(!window.attempts){window.attempts=1;throw Error('Retry')}}}/>`,
    `function SaveItem() {
      const { toast } = Z.useToast();
      return <Z.MenuItem onClick={()=>toast('Saved',{actions:['Undo'],duration:0})}>Save</Z.MenuItem>;
    }`,
  );
  await click('Edit');
  await click('Actions');
  await page.getByRole('menuitem', { name: 'Save' }).click();
  await click('Undo');
  assert(await page.getByRole('dialog').isVisible());
  await key('Escape');
  await click('Delete');
  await page.getByRole('textbox').fill('yes');
  await page.mouse.click(10, 10);
  await page.getByRole('alertdialog').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => window.attempts), undefined);
  await click('Delete');
  assert.equal(await page.getByRole('textbox').inputValue(), '');
  await page.getByRole('textbox').fill('yes');
  await click('Confirm');
  await click('Confirm');
  await page.getByRole('alertdialog').waitFor({ state: 'hidden' });
  await click('Delete');
  assert.equal(await page.getByRole('textbox').inputValue(), '');
  await click('Cancel');

  await fixture(`<Z.AlertDialog>
    <Z.AlertDialogTrigger>Review</Z.AlertDialogTrigger>
    <Z.AlertDialogContent><Z.AlertDialogTitle>Review changes</Z.AlertDialogTitle>
      <Z.AlertDialogCancel>Cancel</Z.AlertDialogCancel>
    </Z.AlertDialogContent>
  </Z.AlertDialog>
  <Z.ConfirmationDialog title="Really?" value="yes" trigger={<Z.Button>Remove</Z.Button>}
    closeOnOutsidePress={false} onDismissAttempt={d=>window.refused=d.reason}/>`);
  await click('Review');
  await page.getByText('Review changes').click();
  assert(await page.getByRole('alertdialog').isVisible());
  await page.mouse.click(10, 10);
  await page.getByRole('alertdialog').waitFor({ state: 'hidden' });
  await page.locator('[data-slot=alert-dialog-trigger]:focus').waitFor();
  await click('Remove');
  await page.getByRole('textbox').fill('yes');
  await page.mouse.click(10, 10);
  assert.equal(await page.evaluate(() => window.refused), 'outside-press');
  assert.equal(await page.getByRole('textbox').inputValue(), 'yes');
  await key('Escape');
  await page.getByRole('alertdialog').waitFor({ state: 'hidden' });

  await fixture(
    `<form onSubmit={e=>{e.preventDefault(); window.submitted=true}}>
    <Z.SearchSelect multiple name="colors" defaultValue={['a','b','c']} items={[{id:'a',name:'Red'},{id:'b',name:'Blue'},{id:'c',name:'Green'}]}/>
    <Remote/></form>`,
    `function Remote(){const [results,setResults]=React.useState([{id:"paris",name:"Paris"}]);return <><Z.SearchSelect name="server" placeholder="Remote" filter={null} items={results} onSearch={q=>window.query=q} onValueChange={()=>setResults([{id:'ny',name:'New York'}])}/>
    <Z.SearchSelect name="controlled" value={null} placeholder="Fixed" items={[{id:'x',name:'No'}]} onValueChange={()=>window.changes=(window.changes||0)+1}/>
    <Z.Checkbox name="ok" value="yes" defaultChecked/>
    <Z.Switch disabled name="disabled" defaultChecked/>
    <Z.NumberInput name="count" defaultValue={2} step={2} max={4}/>
    </>}`,
  );
  for (const [name, method] of [
    ['Red', 'click'],
    ['Blue', 'Enter'],
    ['Green', 'Space'],
  ]) {
    const remove = page.getByRole('button', { name: `Remove ${name}`, exact: true });
    if (method === 'click') await remove.click();
    else await remove.press(method);
    await remove.waitFor({ state: 'detached' });
    assert.equal(await page.getByRole('listbox').count(), 0);
  }
  assert.equal(await page.evaluate(() => window.submitted), undefined);
  await page.getByText('Remote').click();
  await page.getByPlaceholder('Search').filter({ visible: true }).fill('unmatched');
  assert.equal(await page.evaluate(() => window.query), 'unmatched');
  await page.getByRole('option', { name: 'Paris' }).click();
  await page.getByText('Paris', { exact: true }).first().waitFor();
  await page.getByText('Fixed').click();
  await page.getByRole('option', { name: 'No', exact: true }).click();
  await page.getByText('Fixed').waitFor();
  assert.equal(await page.evaluate(() => window.changes), 1);
  await click('Increase');
  const entries = await page.locator('form').evaluate(form => [...new FormData(form)]);
  assert.deepEqual(
    entries.filter(([name]) => ['ok', 'count', 'disabled', 'server'].includes(name)),
    [
      ['server', 'paris'],
      ['ok', 'yes'],
      ['count', '4'],
    ],
  );
  await fixture(`
    <Z.Accordion><Z.AccordionItem value="one"><Z.AccordionTrigger>More</Z.AccordionTrigger><Z.AccordionPanel>Details</Z.AccordionPanel></Z.AccordionItem></Z.Accordion>
    <Z.SegmentedControl aria-label="Alignment" size="sm" defaultValue="left">
      <Z.SegmentedControlItem value="left">Left</Z.SegmentedControlItem>
      <Z.SegmentedControlItem value="right">Right</Z.SegmentedControlItem>
    </Z.SegmentedControl>
    <Z.Toolbar aria-label="Formatting"><Z.ToolbarGroup>
      <Z.Toggle size="sm">Bold</Z.Toggle><Z.Toggle size="sm">Italic</Z.Toggle>
    </Z.ToolbarGroup></Z.Toolbar>
    <Z.Checkbox indeterminate aria-label="Mixed"/>
    <Z.Slider defaultValue={[2,7]} max={10} />
    <Z.Autocomplete items={['Alpha','Beta']} placeholder="Suggest" showClear/>
    <Z.Menu>
      <Z.MenuTrigger style={{width: 220}}>Actions</Z.MenuTrigger>
      <Z.MenuContextTrigger tabIndex={0}>Context</Z.MenuContextTrigger>
      <Z.MenuContent><Z.MenuCheckboxItem>Active</Z.MenuCheckboxItem></Z.MenuContent>
    </Z.Menu>
    <Z.Tooltip><Z.TooltipTrigger render={<Z.Button/>}>Hint</Z.TooltipTrigger><Z.TooltipContent>Helpful</Z.TooltipContent></Z.Tooltip>
    <Z.Drawer side="right" showCloseButton swipeable={false}><Z.DrawerTrigger>Slide</Z.DrawerTrigger><Z.DrawerContent><Z.DrawerTitle>Sliding</Z.DrawerTitle></Z.DrawerContent></Z.Drawer>`);
  await click('More');
  await page.getByText('Details').waitFor();
  await click('More');
  await page.getByText('Details').waitFor({ state: 'hidden' });
  const alignment = page.getByRole('radiogroup', { name: 'Alignment' });
  const indicator = alignment.locator('[data-slot=segmented-control-indicator]');
  assert.equal(await alignment.evaluate(el => el.offsetHeight), 32);
  assert.equal(await indicator.count(), 1);
  await alignment.getByRole('radio', { name: 'Right' }).click();
  assert.equal(await alignment.getByRole('radio', { checked: true }).innerText(), 'Right');
  await page.waitForFunction(() => {
    const group = document.querySelector('[aria-label="Alignment"]');
    const selected = group.querySelector('[data-checked]').getBoundingClientRect();
    const highlight = group
      .querySelector('[data-slot=segmented-control-indicator]')
      .getBoundingClientRect();
    return (
      Math.abs(selected.left - highlight.left) < 1 && Math.abs(selected.width - highlight.width) < 1
    );
  });
  await click('Bold');
  await click('Italic');
  assert.equal(await page.getByRole('button', { pressed: true }).count(), 2);
  assert.equal(await page.getByRole('checkbox').getAttribute('aria-checked'), 'mixed');
  const low = page.getByRole('slider').first();
  await low.press('ArrowRight');
  assert.equal(await low.inputValue(), '3');
  const suggest = page.getByPlaceholder('Suggest');
  await suggest.fill('Al');
  await page.getByText('1 suggestion available', { exact: true }).waitFor({ state: 'attached' });
  await page.getByRole('option', { name: 'Alpha' }).click();
  assert.equal(await suggest.inputValue(), 'Alpha');
  await suggest.fill('Free text');
  await page.getByText('No suggestions found.').waitFor();
  await click('Clear');
  assert.equal(await suggest.inputValue(), '');
  await key('Escape');
  await page.getByText('Context', { exact: true }).click({ button: 'right' });
  const menu = page.getByRole('menu');
  await menu.waitFor();
  assert.equal(await menu.getAttribute('data-side'), 'right');
  assert.equal(await menu.evaluate(el => el.offsetWidth), 144);
  await page.getByRole('menuitemcheckbox').click();
  await key('Escape');
  await menu.waitFor({ state: 'hidden' });
  await click('Actions');
  await menu.waitFor();
  assert.equal(await menu.getAttribute('data-side'), 'bottom');
  assert.equal(await menu.evaluate(el => el.offsetWidth), 220);
  await key('Escape');
  await page.getByRole('button', { name: 'Hint' }).hover();
  await page.getByRole('tooltip').waitFor();
  await click('Slide');
  const sliding = page.getByRole('dialog', { name: 'Sliding' });
  await sliding.waitFor();
  assert.equal(await sliding.getAttribute('data-side'), 'right');
  await sliding.getByRole('button', { name: 'Close' }).click();
  await sliding.waitFor({ state: 'hidden' });
  await page.waitForSelector('button:focus');
  assert.equal(await page.locator('button:focus').innerText(), 'Slide');

  // Existing apps can still opt into theme and toast setup together.
  await fixture(
    `<Z.ZenProvider theme="dark" basePalette="slate" accentPalette="emerald" toast={{position:'top-left'}}>
      <ToastExample/>
    </Z.ZenProvider>`,
    `import { ToastExample } from '../../apps/docs/app/examples/ToastExample.tsx';`,
  );
  await page
    .locator('html.dark[data-base-palette="slate"][data-accent-palette="emerald"]')
    .waitFor();
  await click('Show toast');
  await page
    .locator('[data-slot=toaster][data-position=top-left]')
    .getByText('Your message has been sent.')
    .waitFor();

  const example = async (name, file = name) =>
    fixture(
      '<Demo/>',
      `import { ${name}Example as Demo } from '../../apps/docs/app/examples/${file}Example.tsx';`,
    );
  await example('FormInputs');
  await page.getByText('Select an option').click();
  await page.locator('[data-slot=select-item]').getByText('Two').click();
  await page.getByRole('checkbox', { name: 'Checkbox' }).click();
  await page.getByRole('switch').click();
  await click('Reset');
  await page.getByText('Select an option').waitFor();
  assert.equal(await page.getByRole('switch').isChecked(), false);
  await example('FormFieldArray');
  const initial = await page.getByRole('textbox').count();
  await click('Add');
  assert.equal(await page.getByRole('textbox').count(), initial + 1);
  await page.getByRole('button', { name: 'Remove' }).first().click();
  await example('CommandDialog', 'Command');
  await click('Open command palette');
  await page.getByPlaceholder('Type a command or search...').fill('calendar');
  await key('Enter');
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await example('ComboboxMultiple', 'Combobox');
  await page.getByPlaceholder('Add framework').fill('Rem');
  await page.getByRole('option', { name: 'Remix' }).click();
  await page.locator('[data-slot=combobox-chip]').filter({ hasText: 'Remix' }).waitFor();
  await example('Sidebar');
  await key('Control+b');
  await page.waitForFunction(() => document.cookie.includes('sidebar_state=false'));
  await page.locator('[data-state=collapsed]').first().waitFor();
  await page.setViewportSize({ width: 390, height: 820 });
  await page.locator('[data-state=collapsed]').first().waitFor({ state: 'detached' });
  await click('Toggle Sidebar');
  const sidebar = page.getByRole('dialog', { name: 'Sidebar' });
  await sidebar.waitFor();
  assert.equal(await sidebar.getAttribute('data-side'), 'left');
  assert.equal(await sidebar.getAttribute('data-drawer-no-drag'), '');
  assert.equal(await sidebar.evaluate(el => el.offsetWidth), 288);
  await key('Escape');
  await sidebar.waitFor({ state: 'hidden' });
  await page.setViewportSize({ width: 1200, height: 850 });
  for (const [name, file] of [
    ['SearchSelect'],
    ['ConfirmationDialog'],
    ['DataTableSorting', 'DataTable'],
    ['OTPInput'],
    ['CarouselApi', 'Carousel'],
    ['Calendar'],
    ['DatePicker'],
    ['Playground'],
  ]) {
    await example(name, file);
  }
  await fixture(`
   <Z.Tabs orientation="vertical" defaultValue="1" activation="manual"><Z.TabsList variant="line">
    <Z.TabsTab value="1">January</Z.TabsTab><Z.TabsTab value="2">February</Z.TabsTab></Z.TabsList>
    <Z.TabsPanel value="1">Winter</Z.TabsPanel><Z.TabsPanel value="2">Next</Z.TabsPanel>
   </Z.Tabs>
   <Z.Collapsible><Z.CollapsibleTrigger>Expand</Z.CollapsibleTrigger><Z.CollapsiblePanel>Expanded</Z.CollapsiblePanel></Z.Collapsible>
   <Z.Avatar><Z.AvatarFallback>AB</Z.AvatarFallback></Z.Avatar>
   <Z.Separator orientation="vertical"/>
   <Z.Progress value={24}/><Z.ProgressCircle value={null}/><Z.Meter value={3} max={10}/>
   <Z.ScrollArea style={{height:80}}><div style={{height:500}}>Scroll</div></Z.ScrollArea>
   <Z.HoverCard delay={0}><Z.HoverCardTrigger render={<a href="#test"/>}>Hover</Z.HoverCardTrigger><Z.HoverCardContent>Profile</Z.HoverCardContent></Z.HoverCard>
   <Z.DatePicker/>
   <Z.Menubar><Z.MenubarMenu><Z.MenubarTrigger>File</Z.MenubarTrigger>
   <Z.MenubarContent><Z.MenubarItem>Export</Z.MenubarItem></Z.MenubarContent></Z.MenubarMenu></Z.Menubar>
   <Z.Navbar><Z.NavbarItem label="Pages"><Z.NavbarLink href="#docs">Docs</Z.NavbarLink></Z.NavbarItem></Z.Navbar>
   <Z.Toolbar><Z.ToolbarButton>Back</Z.ToolbarButton><Z.ToolbarButton>Forward</Z.ToolbarButton></Z.Toolbar>
   <Z.ResizablePanelGroup style={{height:100}}><Z.ResizablePanel>Start</Z.ResizablePanel><Z.ResizableHandle/><Z.ResizablePanel>End</Z.ResizablePanel></Z.ResizablePanelGroup>
   <Z.Form defaultValues={{city:null}} onSubmit={v=>window.saved=v}><Z.FormField name="city" label="City" rules={{required:"Required"}}>
   <Z.Select><Z.SelectTrigger><Z.SelectValue placeholder="Choose city"/></Z.SelectTrigger><Z.SelectContent><Z.SelectItem value="fr">France</Z.SelectItem></Z.SelectContent></Z.Select>
   </Z.FormField><Z.FormSubmitButton>Apply</Z.FormSubmitButton></Z.Form>
  `);
  await page.getByRole('tab', { name: 'January' }).press('ArrowDown');
  assert.equal(await page.locator('[role=tab]:focus').innerText(), 'February');
  assert.equal(await page.getByText('Winter').isVisible(), true);
  await key('Enter');
  await page.getByText('Next', { exact: true }).waitFor();
  await click('Expand');
  await page.getByText('Expanded', { exact: true }).waitFor();
  await page.getByText('AB', { exact: true }).waitFor();
  assert.equal(await page.getByRole('progressbar').first().getAttribute('aria-valuenow'), '24');
  assert.equal(await page.getByRole('progressbar').last().getAttribute('aria-valuenow'), null);
  assert.equal(await page.getByRole('meter').getAttribute('aria-valuenow'), '3');
  assert(
    await page
      .locator('[data-slot=scroll-area-viewport]')
      .evaluate(el => el.scrollHeight > el.clientHeight),
  );
  await page.getByText('Hover', { exact: true }).hover();
  await page.getByText('Profile').waitFor();
  await page.mouse.move(0, 0);
  await key('Escape');
  await page.getByText('Select date').click();
  await page
    .locator('[role=gridcell]:not([aria-disabled=true]):not([data-outside])')
    .first()
    .click();
  await page.getByText('Select date').waitFor({ state: 'hidden' });
  await page.getByText('File', { exact: true }).click();
  await page.getByRole('menuitem', { name: 'Export' }).click();
  await page.getByText('Pages', { exact: true }).click();
  await page.getByRole('link', { name: 'Docs' }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).press('ArrowRight');
  assert.equal(await page.locator('button:focus').innerText(), 'Forward');
  const panel = page.getByText('Start', { exact: true });
  const width = (await panel.boundingBox()).width;
  await page.locator('[data-slot=resizable-handle]').press('ArrowRight');
  await page.waitForFunction(
    w => document.querySelector('[data-slot=resizable-panel]').getBoundingClientRect().width !== w,
    width,
  );
  await click('Apply');
  await page.getByText('Required', { exact: true }).waitFor();
  await page.locator('[data-slot=select-trigger]:focus').waitFor();
  await page.getByText('Choose city').click();
  await page.getByRole('option', { name: 'France' }).click();
  await click('Apply');
  await page.waitForFunction(() => window.saved?.city === 'fr');
  await example('OTPInput');
  await page.locator('input').fill('123456');
  await page.getByText('You entered: 123456').waitFor();
  await example('CarouselApi', 'Carousel');
  await click('Next slide');
  await page.getByText('Slide 2 of 5').waitFor();
  await fixture(
    `<form onSubmit={e=>{window.submits=1;e.preventDefault()}}>
    <Z.Button render={<RouterLink to="#home"/>} onClick={()=>window.clicks=(window.clicks||0)+1}>Home</Z.Button>
    <Z.Button disabled>Off</Z.Button>
    <Z.SearchSelect placeholder="Find" items={[{id:'1',name:'First',disabled:true},{id:'2',name:'Second'}]} onSearch={q=>(window.queries??=[]).push(q)}/>
    <Z.SearchSelect isLoading placeholder="Busy" items={[]}/>
    <Z.Dialog><Z.DialogTrigger render={<Z.Button/>}>Modal</Z.DialogTrigger><Z.DialogContent><Z.DialogTitle>Modal</Z.DialogTitle>
    <Z.Button>Inside</Z.Button><Z.DialogClose>Exit</Z.DialogClose>
    </Z.DialogContent></Z.Dialog>
    </form><div style={{height:2000}}/>`,
    `function RouterLink({to,...props}){return <a href={to} {...props}/>}`,
  );
  await page.getByRole('link', { name: 'Home' }).click();
  assert.deepEqual(
    await page.evaluate(() => [
      location.hash,
      window.clicks,
      document.querySelectorAll('button a,a button').length,
    ]),
    ['#home', 1, 0],
  );
  assert(await page.getByRole('button', { name: 'Off' }).isDisabled());
  await page.getByText('Find', { exact: true }).click();
  await page.getByRole('option', { name: 'First' }).waitFor();
  assert(await page.getByRole('option', { name: 'First' }).isDisabled());
  await page.getByPlaceholder('Search').filter({ visible: true }).fill('absent');
  await page.getByText('No results found.').waitFor();
  await click('Clear search');
  await page.getByRole('option', { name: 'Second' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.queries), ['absent', '']);
  await key('Escape');
  await page.getByText('Busy', { exact: true }).click();
  await page.getByRole('status', { name: 'Loading' }).waitFor();
  await key('Escape');
  await click('Modal');
  await page.getByRole('dialog').waitFor();
  for (let i = 0; i < 4; i++) {
    await key('Tab');
    assert(await page.evaluate(() => !!document.activeElement.closest('[role=dialog]')));
  }
  await page.waitForFunction(() =>
    [document.documentElement, document.body].some(el =>
      ['hidden', 'clip'].includes(getComputedStyle(el).overflowY),
    ),
  );
  await page.mouse.click(10, 10);
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => window.submits), undefined);
  await page.waitForFunction(() =>
    [document.documentElement, document.body].every(
      el => !['hidden', 'clip'].includes(getComputedStyle(el).overflowY),
    ),
  );
  await fixture(`<Z.Menu><Z.MenuTrigger style={{position:"fixed",bottom:4,right:4}}>Choices</Z.MenuTrigger>
    <Z.MenuContent><Z.MenuItem>About</Z.MenuItem>
    <Z.MenuSub><Z.MenuSubTrigger>Tools</Z.MenuSubTrigger>
    <Z.MenuSubContent><Z.MenuItem>Inspect</Z.MenuItem></Z.MenuSubContent></Z.MenuSub>
    <Z.MenuRadioGroup defaultValue="a"><Z.MenuRadioItem value="a">Always</Z.MenuRadioItem><Z.MenuRadioItem value="b" closeOnSelect={false}>Sometimes</Z.MenuRadioItem></Z.MenuRadioGroup>
    </Z.MenuContent></Z.Menu>`);
  await page.getByRole('button', { name: 'Choices' }).press('ArrowDown');
  await page.getByRole('menuitem', { name: 'About' }).waitFor();
  await key('t');
  await page.locator('[role=menuitem]:focus').filter({ hasText: 'Tools' }).waitFor();
  await key('ArrowRight');
  await page.getByRole('menuitem', { name: 'Inspect' }).waitFor();
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('[role=menu]')).every(el => {
      const { left, top, bottom, right } = el.getBoundingClientRect();
      return left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;
    }),
  );
  await key('ArrowLeft');
  await page.locator('[role=menuitem]:focus').filter({ hasText: 'Tools' }).waitFor();
  const sometimes = page.getByRole('menuitemradio', { name: 'Sometimes' });
  await sometimes.click();
  assert(await sometimes.isChecked());
  await key('Escape');
  await fixture(`<form>
  <Z.CheckboxGroup name="group" defaultValue={['x']}><Z.Checkbox value="x" aria-label="X"/><Z.Checkbox value="y" aria-label="Y"/></Z.CheckboxGroup>
  <Z.RadioGroup name="radio" defaultValue="one"><Z.Radio value="one" aria-label="One"/><Z.Radio value="two" aria-label="Two"/></Z.RadioGroup>
  <Z.Switch readOnly name="locked" defaultChecked aria-label="Locked"/>
  <Z.NumberInput min={0} max={10} name="num" label="Number" defaultValue={1}/>
  <Z.Select multiple name="flavor" defaultValue={['a']} items={[{value:'a',label:'Apple'},{value:'b',label:'Berry'},{value:'c',label:'Citrus',disabled:true}]}>
  <Z.SelectTrigger><Z.SelectValue/></Z.SelectTrigger>
  <Z.SelectContent><Z.SelectGroup><Z.SelectGroupLabel>Flavors</Z.SelectGroupLabel><Z.SelectItem value="a">Apple</Z.SelectItem><Z.SelectItem value="b">Berry</Z.SelectItem><Z.SelectItem disabled value="c">Citrus</Z.SelectItem></Z.SelectGroup></Z.SelectContent>
  </Z.Select>
  </form>
  <Z.Drawer showHandle><Z.DrawerTrigger>Drag</Z.DrawerTrigger><Z.DrawerContent style={{height:240}}><Z.DrawerTitle>Drag down</Z.DrawerTitle></Z.DrawerContent></Z.Drawer>`);
  await page.getByRole('checkbox', { name: 'Y' }).press('Space');
  await page.getByRole('radio', { name: 'One' }).press('ArrowRight');
  await page.getByRole('switch').press('Space');
  assert(await page.getByRole('switch').isChecked());
  const number = page.locator('[data-slot=number-input-control]');
  await number.fill('');
  await number.press('Tab');
  assert.equal(await number.inputValue(), '');
  await number.fill('14');
  await number.press('Tab');
  await page.getByText('Apple', { exact: true }).first().click();
  assert.notEqual(
    await page
      .locator('[data-slot=select-content][data-open]')
      .evaluate(el => getComputedStyle(el).animationName),
    'none',
  );
  assert(await page.getByRole('option', { name: 'Citrus' }).isDisabled());
  await page.getByRole('option', { name: 'Berry' }).click();
  await key('Escape');
  assert.deepEqual(
    await page.locator('form').evaluate(form => {
      const data = new FormData(form);
      return ['group', 'radio', 'num', 'flavor'].map(name => data.getAll(name));
    }),
    [['x', 'y'], ['two'], ['10'], ['a', 'b']],
  );
  await click('Drag');
  const handle = page.locator('[data-slot=drawer-handle]');
  await handle.hover();
  const box = await handle.boundingBox();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 204, { steps: 10 });
  await page.mouse.up();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });

  await fixture(`<Z.Drawer swipeable={false} showHandle driver="scroll-snap">
    <Z.DrawerTrigger>Fixed panel</Z.DrawerTrigger>
    <Z.DrawerContent style={{height:240}}><Z.DrawerTitle>Fixed</Z.DrawerTitle>
      <Z.DrawerClose>Done</Z.DrawerClose>
    </Z.DrawerContent>
  </Z.Drawer>
  <Z.Drawer side="left" swipeable={false} showCloseButton>
    <Z.DrawerTrigger>Open filters</Z.DrawerTrigger>
    <Z.DrawerContent><Z.DrawerTitle>Filters</Z.DrawerTitle></Z.DrawerContent>
  </Z.Drawer>`);
  await click('Fixed panel');
  const fixed = page.getByRole('dialog', { name: 'Fixed' });
  await fixed.hover();
  assert.equal(await fixed.getAttribute('data-driver'), 'pointer');
  assert.equal(await handle.count(), 0);
  const start = await fixed.boundingBox();
  await page.mouse.move(start.x + 60, start.y + 20);
  await page.mouse.down();
  await page.mouse.move(start.x + 60, start.y + 220, { steps: 10 });
  assert.equal(await fixed.getAttribute('data-dragging'), null);
  assert.equal((await fixed.boundingBox()).y, start.y);
  await page.mouse.up();
  await click('Done');
  await fixed.waitFor({ state: 'hidden' });
  await click('Open filters');
  const filterDrawer = page.getByRole('dialog', { name: 'Filters' });
  await filterDrawer.waitFor();
  assert.equal(await filterDrawer.getAttribute('data-side'), 'left');
  assert.equal(await filterDrawer.getAttribute('data-drawer-no-drag'), '');
  await filterDrawer.getByRole('button', { name: 'Close' }).click();
  await filterDrawer.waitFor({ state: 'hidden' });

  // Field layout must preserve both anchor-sized and content-sized popups.
  await fixture(`<div style={{width:300, margin:'24px auto'}}>
    <Z.Autocomplete label="Language" placeholder="Type a language" items={['JavaScript','TypeScript']}/>
    <Z.SearchSelect label="Country" placeholder="Choose country" items={[{id:'fr',name:'France'}]}/>
    <Z.Field>
      <Z.Select>
        <Z.SelectTrigger><Z.SelectValue placeholder="Choose city"/></Z.SelectTrigger>
        <Z.SelectContent alignItemWithTrigger={false}><Z.SelectItem value="paris">Paris</Z.SelectItem></Z.SelectContent>
      </Z.Select>
    </Z.Field>
    <Z.DatePicker label="Date"/>
  </div>
  <Z.FieldGroup style={{maxWidth:640}}>
    <Z.Field orientation="responsive">
      <Z.Popover><Z.PopoverTrigger>Details</Z.PopoverTrigger><Z.PopoverContent>More information</Z.PopoverContent></Z.Popover>
    </Z.Field>
  </Z.FieldGroup>`);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 850 });
    const language = page.getByPlaceholder('Type a language');
    await language.fill('Script');
    const suggestions = page.locator('[data-slot=autocomplete-content]');
    await suggestions.waitFor();
    const input = await language.boundingBox();
    assert(Math.abs(input.width - 300) <= 2);
    // Layout dimensions ignore the opening scale animation.
    const list = await suggestions.evaluate(el => ({ width: el.offsetWidth, x: el.offsetLeft }));
    assert(Math.abs(list.width - input.width) <= 1);
    assert(Math.abs(list.x - input.x) <= 1);
    await language.clear();
    await key('Escape');
    await suggestions.waitFor({ state: 'hidden' });

    for (const [name, slot, expected] of [
      ['Choose country', 'select-content', 300],
      ['Choose city', 'select-content', 300],
      ['Select date', 'popover-content', 'calendar'],
      ['Details', 'popover-content', 288],
    ]) {
      await page.getByText(name, { exact: true }).click();
      const popup = page.locator(`[data-slot="${slot}"][data-open]`);
      await popup.waitFor();
      if (slot === 'select-content') {
        assert.notEqual(
          await popup.evaluate(el => getComputedStyle(el).animationName),
          'none',
          name,
        );
      }
      const actual = await popup.evaluate(el => el.offsetWidth);
      if (expected === 'calendar') {
        assert.equal(
          actual,
          await popup.locator('[data-slot=calendar]').evaluate(el => el.offsetWidth),
        );
      } else {
        assert.equal(actual, expected, name);
      }
      await key('Escape');
      await popup.waitFor({ state: 'hidden' });
    }
  }

  await fixture(`<Z.ItemGroup aria-label="Details">
      <Z.Item role="listitem">Read only</Z.Item>
      <Z.ItemSeparator/>
      <Z.Item role="listitem">More details</Z.Item>
    </Z.ItemGroup>
    <Z.Listbox aria-label="Pick one" onValueChange={v=>window.selection=v}>
      <Z.ListboxItem value="a"><span>Alpha</span></Z.ListboxItem>
      <Z.ListboxItem value="b" disabled>Beta</Z.ListboxItem>
      <Z.ListboxItem value="c">Gamma</Z.ListboxItem>
    </Z.Listbox>
    <Z.Listbox aria-label="Optional" deselectable defaultValue="x" onValueChange={v=>window.optional=v}>
      <Z.ListboxItem value="x">Clear me<Z.ListboxItemIndicator>★</Z.ListboxItemIndicator></Z.ListboxItem>
    </Z.Listbox>
    <Z.Listbox aria-label="Pick several" multiple defaultValue={['a']} onValueChange={v=>window.several=v}>
      <Z.ListboxItem value="a">One</Z.ListboxItem><Z.ListboxItem value="b">Two</Z.ListboxItem>
    </Z.Listbox>`);
  const detailsList = page.getByRole('list', { name: 'Details' });
  assert.deepEqual(await detailsList.getByRole('listitem').allTextContents(), [
    'Read only',
    'More details',
  ]);
  assert.equal(await detailsList.locator('[tabindex], [aria-selected], [role=option]').count(), 0);
  const alpha = page.getByRole('option', { name: 'Alpha' });
  const hasCheckmark = option =>
    option.evaluate(el => getComputedStyle(el, '::after').maskImage !== 'none');
  const alphaLabel = alpha.getByText('Alpha');
  const initialBounds = await alphaLabel.boundingBox();
  assert.equal(await hasCheckmark(alpha), false);
  await alpha.click();
  assert.equal(await page.evaluate(() => window.selection), 'a');
  assert(await hasCheckmark(alpha));
  assert.deepEqual(await alphaLabel.boundingBox(), initialBounds);
  await key('ArrowDown');
  assert.equal(await hasCheckmark(alpha), false);
  assert.equal(await page.locator('[role=option]:focus').innerText(), 'Gamma');
  assert.equal(await page.evaluate(() => window.selection), 'c');
  await key('Enter');
  assert.equal(
    await page.getByRole('option', { name: 'Gamma' }).getAttribute('aria-selected'),
    'true',
  );
  const clearOption = page.getByRole('option', { name: 'Clear me' });
  assert(await clearOption.getByText('★').isVisible());
  assert.equal(await hasCheckmark(clearOption), false);
  await clearOption.click();
  assert.equal(await page.evaluate(() => window.optional), null);
  await page.getByRole('option', { name: 'Two' }).click();
  assert.deepEqual(await page.evaluate(() => window.several), ['a', 'b']);

  await fixture(`<Z.Form defaultValues={{date:'2026-03-24',time:'09:30',view:'list',score:3,topic:null,topics:[]}}
    onSubmit={values=>window.submitted=values}>
    <Z.FormField name="date" label="Date"><Z.DateInput locale="en-US"/></Z.FormField>
    <Z.FormField name="time" label="Time"><Z.TimeInput hourCycle={24}/></Z.FormField>
    <Z.FormField name="view" label="View"><Z.SegmentedControl>
      <Z.SegmentedControlIndicator/><Z.SegmentedControlItem value="list">List</Z.SegmentedControlItem>
      <Z.SegmentedControlItem value="grid">Grid</Z.SegmentedControlItem>
    </Z.SegmentedControl></Z.FormField>
    <Z.FormField name="score" label="Review"><Z.Rating step={0.5}/></Z.FormField>
    <Z.FormField name="topic" label="Topic"><Z.Listbox items={[{value:'b',label:'Books'}]}/></Z.FormField>
    <Z.FormField name="topics" label="Topics"><Z.Listbox multiple items={[{value:'a',label:'Art'}]}/></Z.FormField>
    <button>Save</button>
  </Z.Form>`);
  await page.locator('[data-type=day]').first().press('ArrowUp');
  await page.locator('[data-type=minute]').first().press('ArrowUp');
  const viewControl = page.getByRole('radiogroup', { name: 'View' });
  assert.equal(await viewControl.locator('[data-slot=segmented-control-indicator]').count(), 1);
  await page.getByRole('radio', { name: 'List' }).press('ArrowRight');
  await page.getByRole('radio', { name: '4.5 stars' }).click();
  await page
    .getByRole('listbox', { name: 'Topic', exact: true })
    .getByRole('option', { name: 'Books' })
    .click();
  const art = page.getByRole('option', { name: 'Art' });
  await art.click();
  assert(await hasCheckmark(art));
  await click('Save');
  await page.waitForFunction(() => window.submitted);
  assert.deepEqual(await page.evaluate(() => window.submitted), {
    date: '2026-03-25',
    time: '09:31',
    view: 'grid',
    score: 4.5,
    topic: 'b',
    topics: ['a'],
  });

  await fixture(`<Z.ColorPicker aria-label="Accent" defaultValue="#2563eb"/>
    <Z.FileInput multiple aria-label="Attachments"/>
    <Z.TokenInput defaultValue={['Review ',{type:'file',value:'app',label:'app.tsx'}]}>
      <Z.TokenInputEditor aria-label="Task"/>
    </Z.TokenInput>
    <Z.TriggerMenu triggers={[{char:'@', type:'mention', items:[{value:'ana',label:'Ana Garcia'}]}]}>
      <Z.TriggerMenuInput aria-label="Message"/><Z.TriggerMenuStatus/>
      <Z.TriggerMenuContent><Z.TriggerMenuList/></Z.TriggerMenuContent>
    </Z.TriggerMenu>`);
  await page.getByRole('slider', { name: 'Hue' }).press('ArrowRight');
  assert.notEqual(await page.getByLabel('Color value').inputValue(), '#2563eb');
  const attachments = page.getByRole('group', { name: 'Attachments' });
  await attachments.locator('input[type=file]').setInputFiles({
    name: 'report.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Hello'),
  });
  await click('Remove report.txt');
  await attachments.getByText('report.txt').waitFor({ state: 'detached' });
  await page.getByRole('textbox', { name: 'Task' }).getByText('app.tsx').waitFor();
  const message = page.getByRole('textbox', { name: 'Message' });
  await message.pressSequentially('@a');
  await page.getByRole('option', { name: 'Ana Garcia' }).waitFor();
  await key('Enter');
  assert.match(await message.inputValue(), /Ana Garcia/);

  await fixture(`<Z.Tree aria-label="Files" items={[{value:'src',label:'Source',children:[{value:'app',label:'App'}]}]}/>
    <Z.Stepper aria-label="Setup">
      <Z.StepperList>
        <Z.StepperItem value="one"><Z.StepperTrigger>First</Z.StepperTrigger></Z.StepperItem>
        <Z.StepperItem value="two"><Z.StepperTrigger>Second</Z.StepperTrigger></Z.StepperItem>
      </Z.StepperList>
      <Z.StepperPanel value="two">Ready</Z.StepperPanel><Z.StepperNext>Next</Z.StepperNext>
    </Z.Stepper>
    <Z.Timeline aria-label="History">
      <Z.TimelineItem><Z.TimelineMarker/><Z.TimelineTitle>Published</Z.TimelineTitle></Z.TimelineItem>
    </Z.Timeline>
    <Z.Waterfall aria-label="Requests" items={[{value:'app',label:'App',start:0,duration:110}]}/>`);
  const branch = page.getByRole('treeitem', { name: 'Source' });
  await branch.press('ArrowRight');
  await page.getByRole('treeitem', { name: 'App' }).waitFor();
  assert.equal(
    await branch
      .locator('[data-slot=tree-label]')
      .first()
      .evaluate(el => getComputedStyle(el, '::before').rotate),
    '45deg',
  );
  await click('Next');
  await page.getByText('Ready').waitFor();
  await page.getByRole('list', { name: 'History' }).getByText('Published').waitFor();
  assert.ok(
    await page
      .locator('[data-slot=waterfall-bar]')
      .evaluate(el => parseFloat(getComputedStyle(el, '::before').width) > 0),
  );

  await page.route('https://zen.test/photo.svg', route =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600"/></svg>',
    }),
  );
  await fixture(`<Z.ImageCropper aria-label="Photo" src="/photo.svg" onCropChange={v=>window.crop=v}>
    <Z.ImageCropperViewport><Z.ImageCropperImage alt="Cover"/><Z.ImageCropperSelection/>
    <Z.ImageCropperHandle position="se"/></Z.ImageCropperViewport>
  </Z.ImageCropper>`);
  await page.waitForFunction(() => window.crop);
  const crop = await page.evaluate(() => window.crop);
  await page.getByRole('slider', { name: 'Crop', exact: true }).press('ArrowRight');
  assert.notDeepEqual(await page.evaluate(() => window.crop), crop);

  await fixture(`<Z.Navbar delay={0} style={{ margin: 100 }}>
    <Z.NavbarItem label="Product"><Z.NavbarLink href="#features">Features</Z.NavbarLink></Z.NavbarItem>
    <Z.NavbarItem label="Resources"><Z.NavbarLink href="#docs">Documentation</Z.NavbarLink>
      <Z.NavbarLink href="#support">Support</Z.NavbarLink></Z.NavbarItem>
  </Z.Navbar>`);
  const product = page.getByRole('button', { name: 'Product' });
  const resources = page.getByRole('button', { name: 'Resources' });
  const viewport = page.locator('[data-slot=navigation-menu-viewport]');
  await product.hover();
  await viewport.getByText('Features').waitFor();
  await viewport.locator('[data-starting-style]').waitFor({ state: 'detached' });
  // Measure during the swap. After the exiting panel unmounts, even stacked panels look correct.
  await viewport.evaluate(async el => {
    await Promise.all(el.getAnimations({ subtree: true }).map(animation => animation.finished));
    const observer = new MutationObserver(() => {
      const panels = el.querySelectorAll('[data-zen=navbar-content]');
      if (panels.length !== 2) return;
      window.panelTops = Array.from(panels, panel => panel.offsetTop);
      observer.disconnect();
    });
    observer.observe(el, { childList: true });
  });
  await resources.hover();
  await viewport.getByText('Documentation').waitFor();
  assert.deepEqual(await page.evaluate(() => window.panelTops), [0, 0]);
  await viewport.getByText('Features').waitFor({ state: 'detached' });
  await resources.focus();
  await key('ArrowLeft');
  await key('ArrowDown');
  assert.equal(await viewport.locator('a:focus').innerText(), 'Features');
  await key('Escape');
  assert(await product.evaluate(el => document.activeElement === el));

  // UI SDK widget interactions against the public Zen API.
  const day = iso => page.locator(`[data-slot=calendar-day][data-value="${iso}"]`);
  await fixture(`<Z.Calendar mode="single" locale="fr-FR" defaultMonth={new Date(2024,1,1)}
    captionLayout="dropdown" showWeekNumber disabled={[{dayOfWeek:[0,6]}, new Date(2024,1,26)]}
    onSelect={(date,trigger,modifiers,event)=>(window.dates??=[]).push([date?.getDate()??null,trigger.getDate(),modifiers.selected,event.type])}/>`);
  await page.getByRole('grid', { name: /février 2024/i }).waitFor();
  assert.equal(await page.getByRole('columnheader').count(), 8);
  assert.equal(await day('2024-02-25').getAttribute('aria-disabled'), 'true');
  await day('2024-02-26').click({ force: true });
  await day('2024-02-28').press('ArrowRight');
  await key('Enter');
  await day('2024-02-29').click();
  assert.deepEqual(await page.evaluate(() => window.dates), [
    [29, 29, false, 'keydown'],
    [null, 29, true, 'click'],
  ]);
  await page.getByRole('combobox', { name: 'Month' }).selectOption('3');
  await page.getByRole('grid', { name: /mars 2024/i }).waitFor();

  await fixture(`<Z.Calendar mode="range" numberOfMonths={2} defaultMonth={new Date(2024,1)}
    onSelect={range=>window.range=[range.from.getDate(),range.to.getDate()]}/>`);
  assert.equal(await page.getByRole('grid').count(), 2);
  await day('2024-02-28').click();
  await day('2024-03-01').click();
  assert.deepEqual(await page.evaluate(() => window.range), [28, 1]);
  await page.locator('[data-range-middle][data-value="2024-02-29"]').waitFor();

  await fixture(`<Z.Calendar mode="multiple" min={2} max={2} defaultMonth={new Date(2024,1)} />
    <Z.DatePicker defaultValue={new Date(2024,1,20)} min={new Date(2024,1,19)} max={new Date(2024,1,22)}
      calendarProps={{disabled: d=>d.getDate()===21}}/>`);
  await day('2024-02-01').click();
  await day('2024-02-01').click();
  await day('2024-02-02').click();
  await day('2024-02-01').click();
  await day('2024-02-03').click();
  assert.deepEqual(
    await page
      .locator('[data-slot=calendar-day][data-selected]')
      .evaluateAll(cells => cells.map(cell => cell.dataset.value)),
    ['2024-02-01', '2024-02-02'],
  );
  await page.locator('[data-zen=date-picker-trigger]').click();
  const picker = page.locator('[data-zen=date-picker-content]');
  for (const d of [18, 21, 23]) {
    assert.equal(await picker.locator(day(`2024-02-${d}`)).getAttribute('aria-disabled'), 'true');
  }
  await picker.locator(day('2024-02-20')).click();
  await page.getByText('Select date').waitFor();

  await fixture(`<Z.Calendar mode="single" selected={undefined} defaultMonth={new Date(2024,1)}
    onSelect={d=>(window.picks??=[]).push(d.getDate())} />`);
  await day('2024-02-29').click();
  await day('2024-02-29').click();
  assert.deepEqual(await page.evaluate(() => window.picks), [29, 29]);
  assert.equal(await day('2024-02-29').getAttribute('aria-selected'), 'false');

  await fixture(`<Z.Command loop filter={(value,query,keywords)=>keywords?.includes(query)||value.includes(query)?1:0}>
    <Z.CommandInput aria-label="Find action"/>
    <Z.CommandEmpty>Nothing found</Z.CommandEmpty>
    <Z.CommandList><Z.CommandGroup heading="Tools">
      <Z.CommandItem disabled>Disabled</Z.CommandItem>
      <Z.CommandItem keywords={['event']} onSelect={value=>window.action=value}><span>Calendar</span><Z.CommandShortcut>C</Z.CommandShortcut></Z.CommandItem>
      <Z.CommandItem value="clock" shortcut="alt+k" onSelect={value=>window.action=value}>Clock<Z.CommandShortcut/></Z.CommandItem>
    </Z.CommandGroup></Z.CommandList></Z.Command>`);
  const commandSearch = page.getByRole('combobox', { name: 'Find action' });
  await commandSearch.fill('missing');
  await page.getByText('Nothing found').waitFor();
  await commandSearch.fill('event');
  await key('Enter');
  assert.equal(await page.evaluate(() => window.action), 'Calendar');
  await commandSearch.fill('');
  await key('Alt+k');
  assert.equal(await page.evaluate(() => window.action), 'clock');

  await fixture(`<form><Z.OTPInput name="otp" ref={el=>{window.codeInput=el}} aria-label="Verification" pattern="digits"
    maxLength={4} onComplete={code=>(window.completed??=[]).push(code)}>
    <Z.OTPInputGroup>{[0,1,2,3].map(index=><Z.OTPInputSlot key={index} index={index}/>)}</Z.OTPInputGroup>
  </Z.OTPInput></form>`);
  const otp = page.getByRole('textbox', { name: 'Verification' });
  assert.equal(await otp.getAttribute('autocomplete'), 'one-time-code');
  await otp.focus();
  await otp.evaluate(input => {
    const data = new DataTransfer();
    data.setData('text/plain', '12-34');
    const paste = new ClipboardEvent('paste', {
      clipboardData: data,
      bubbles: true,
      cancelable: true,
    });
    // Firefox creates its own empty clipboard for synthetic paste events.
    if (!paste.clipboardData?.getData('text/plain'))
      Object.defineProperty(paste, 'clipboardData', { value: data });
    input.dispatchEvent(paste);
  });
  assert.deepEqual(await page.evaluate(() => window.completed), ['1234']);
  assert.equal(await page.evaluate(() => new FormData(window.codeInput.form).get('otp')), '1234');

  await fixture(`<Z.Carousel style={{width:240,margin:60}} loop setApi={api=>{window.carousel=api}}>
    <Z.CarouselContent>{['First','Second','Third'].map(s=><Z.CarouselItem key={s}>{s}</Z.CarouselItem>)}</Z.CarouselContent>
    <Z.CarouselPrevious/><Z.CarouselNext/></Z.Carousel>`);
  await page.waitForFunction(() => window.carousel?.getPageCount() === 3);
  await click('Previous slide');
  await page.waitForFunction(() => window.carousel.getPage() === 3);
  await page.locator('[data-slot=carousel-viewport]').press('ArrowRight');
  await page.waitForFunction(() => window.carousel.getPage() === 1);

  const panels = `<Z.ResizablePanelGroup autoSaveId="editor" style={{width:501,height:100}}
    onLayoutChanged={(layout,meta)=>{window.layout=layout;window.userResize=meta.isUserInteraction}}>
    <Z.ResizablePanel id="left" defaultSize={150} minSize="20%">Left</Z.ResizablePanel>
    <Z.ResizableHandle withHandle/><Z.ResizablePanel id="right">Right</Z.ResizablePanel>
  </Z.ResizablePanelGroup>`;
  await fixture(panels);
  await page.waitForFunction(
    () => Math.abs(document.getElementById('left').offsetWidth - 150) <= 1,
  );
  await page.getByRole('separator').press('Shift+ArrowRight');
  await page.waitForFunction(() => window.userResize && Math.round(window.layout[0]) === 40);
  await fixture(panels);
  await page.waitForFunction(
    () => Math.abs(document.getElementById('left').offsetWidth - 200) <= 1,
  );

  assert.deepEqual(errors, []);
  console.log(engine, 'passed');
} catch (error) {
  console.error(await page.locator('body').ariaSnapshot());
  console.error(
    'focus',
    await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 150)),
  );
  throw error;
} finally {
  if (errors.length) console.error(errors.slice(0, 5));
  await browser.close();
}
