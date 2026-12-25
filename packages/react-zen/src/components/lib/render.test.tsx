import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRef, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Box } from '../Box';
import { Text } from '../Text';
import { Badge } from '../ui/badge';
import { BreadcrumbLink } from '../ui/breadcrumb';
import { ButtonGroupText } from '../ui/button-group';
import { Drawer, DrawerContent, DrawerHandle } from '../ui/drawer';
import { Item } from '../ui/item';
import { Menu, MenuContent, MenuContextTrigger, MenuTrigger } from '../ui/menu';
import { Tabs, TabsList, TabsPanel, TabsTab } from '../ui/tabs';
import { mergeProps, resolveRender } from './render';

describe('Zen render composition', () => {
  it('composes styles, refs, event order and children without mutating inputs', () => {
    const calls: string[] = [];
    const a = createRef<HTMLButtonElement>();
    const b = createRef<HTMLButtonElement>();
    const el = resolveRender(
      <button
        type="button"
        className="own"
        ref={a}
        style={{ color: 'red' }}
        onClick={() => calls.push('own')}
      >
        inner
      </button>,
      {
        className: 'base',
        children: 'outer',
        ref: b,
        style: { color: 'blue', width: 5 },
        onClick: () => calls.push('base'),
      },
      <div />,
    ) as ReactElement<React.ComponentProps<'button'>>;
    assert.equal(el.props.className, 'base own');
    assert.deepEqual(el.props.style, { color: 'red', width: 5 });
    assert.equal(el.props.children, 'inner');
    el.props.onClick?.({} as React.MouseEvent<HTMLButtonElement>);
    assert.deepEqual(calls, ['own', 'base']);
    const element = {} as HTMLButtonElement;
    assert.equal(typeof el.props.ref, 'function');
    if (typeof el.props.ref === 'function') {
      const cleanup = el.props.ref(element);
      assert.equal(a.current, element);
      assert.equal(b.current, element);
      cleanup?.();
      assert.equal(a.current, null);
      assert.equal(b.current, null);
    }
  });
  it('honors preventDefault and passes state to function renders', () => {
    const props = mergeProps<'button'>(
      { onClick: () => assert.fail('cancelled') },
      { onClick: (event: Event) => event.preventDefault() },
    );
    props.onClick?.(
      new Event('click', { cancelable: true }) as unknown as React.MouseEvent<HTMLButtonElement>,
    );
    assert.equal(
      renderToStaticMarkup(
        resolveRender(
          (p, s) => (
            <b>
              {p.children}
              {s.count}
            </b>
          ),
          { children: 'x' },
          <div />,
          { count: 2 },
        ),
      ),
      '<b>x2</b>',
    );
  });
  it('renders Zen parts on the requested elements', () => {
    const html = renderToStaticMarkup(
      <>
        <Box render={<section />}>A</Box>
        <Text render={<em />}>B</Text>
        <Badge render={<a href="#test" />}>C</Badge>
        <BreadcrumbLink render={<span />}>D</BreadcrumbLink>
        <ButtonGroupText render={<label />}>E</ButtonGroupText>
        <Item render={<article />}>F</Item>
      </>,
    );
    for (const tag of ['section', 'em', 'a', 'span', 'label', 'article'])
      assert.match(html, new RegExp(`<${tag}[ >]`));
  });
  it('sizes initially open menus before the first trigger event', () => {
    const menu = (trigger: ReactElement) =>
      renderToStaticMarkup(
        <Menu defaultOpen>
          {trigger}
          <MenuContent>Actions</MenuContent>
        </Menu>,
      );
    assert.match(menu(<MenuTrigger />), /zen-menu-content--anchored/);
    assert.match(menu(<MenuContextTrigger />), /zen-menu-content--context/);
  });
  it('renders the default bottom drawer and optional top handle', () => {
    const drawer = (props: React.ComponentProps<typeof Drawer>) =>
      renderToStaticMarkup(
        <Drawer defaultOpen {...props}>
          <DrawerContent />
        </Drawer>,
      );
    const bottom = drawer({});
    assert.match(bottom, /data-side="bottom"/);
    assert.doesNotMatch(bottom, /data-slot="drawer-handle"|data-drawer-no-drag|>Close</);
    const top = drawer({ side: 'top', showHandle: true });
    assert.match(top, /data-side="top"/);
    assert.match(top, /data-slot="drawer-handle"/);
  });
  it('renders a fixed side drawer with a close button and no drag handle', () => {
    const panel = renderToStaticMarkup(
      <Drawer defaultOpen side="right" swipeable={false} showCloseButton>
        <DrawerContent>
          <DrawerHandle />
        </DrawerContent>
      </Drawer>,
    );
    assert.match(panel, /data-side="right"/);
    assert.match(panel, /data-slot="drawer-content"/);
    assert.match(panel, /data-drawer-no-drag/);
    assert.doesNotMatch(panel, /data-slot="drawer-handle"/);
    assert.match(panel, />Close</);
  });
  it('renders explicit initial tab selection and controlled null on the server', () => {
    const tabs = (props: React.ComponentProps<typeof Tabs>) =>
      renderToStaticMarkup(
        <Tabs {...props}>
          <TabsList>
            <TabsTab value="a">A</TabsTab>
            <TabsTab value="b">B</TabsTab>
          </TabsList>
          <TabsPanel value="a">First</TabsPanel>
          <TabsPanel value="b">Second</TabsPanel>
        </Tabs>,
      );
    assert.match(tabs({ defaultValue: 'b' }), /<button[^>]*data-selected=""[^>]*>B/);
    assert.doesNotMatch(tabs({ value: null }), /data-selected=""/);
  });
});
