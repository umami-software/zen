import * as SDK from '@ui-sdk/react/navigation-menu';
import { createContext, type HTMLAttributes, type ReactNode, useContext } from 'react';
import { ChevronDown } from '@/components/icons';
import type { PartProps } from '@/components/lib/parts';
import { cn } from '@/lib/utils';

interface NavbarContextValue {
  showArrow: boolean;
}

const NavbarContext = createContext<NavbarContextValue>({ showArrow: true });

/** True inside a `NavbarItem` dropdown, so `NavbarLink` renders as a menu row. */
const NavbarContentContext = createContext(false);

const triggerClassName = cn(
  'inline-flex h-9 w-max items-center justify-center gap-1 rounded-md bg-background px-2.5 py-1.5 text-sm font-medium transition-all outline-none select-none',
  'hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
  'disabled:pointer-events-none disabled:opacity-50 data-open:bg-muted/50 data-open:hover:bg-muted',
);

const linkClassName = cn(
  'inline-flex h-9 items-center gap-1 rounded-md px-2.5 py-1.5 text-sm font-medium no-underline transition-all outline-none select-none',
  'hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
  'data-active:bg-muted/50',
);

const contentLinkClassName = cn(
  'flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm no-underline transition-all outline-none select-none',
  'hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
  'data-active:bg-muted/50 [&_svg:not([class*=size-])]:size-(--icon-size)',
);

// The SDK keeps both panels mounted during a switch. They share the viewport origin.
const contentClassName = cn(
  'absolute start-0 top-0 flex w-max min-w-40 flex-col gap-0.5 p-1',
  'transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none',
  'data-starting-style:opacity-0 data-ending-style:opacity-0',
  'data-starting-style:data-[motion=from-start]:-translate-x-1/2 rtl:data-starting-style:data-[motion=from-start]:translate-x-1/2',
  'data-starting-style:data-[motion=from-end]:translate-x-1/2 rtl:data-starting-style:data-[motion=from-end]:-translate-x-1/2',
  'data-ending-style:data-[motion=to-start]:-translate-x-1/2 rtl:data-ending-style:data-[motion=to-start]:translate-x-1/2',
  'data-ending-style:data-[motion=to-end]:translate-x-1/2 rtl:data-ending-style:data-[motion=to-end]:-translate-x-1/2',
);

const popupClassName = cn(
  'z-50 h-(--viewport-height) w-(--viewport-width) origin-(--transform-origin) overflow-hidden',
  'rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none',
  'transition-[opacity,width,height,scale,left,top] duration-150 ease-out motion-reduce:transition-none',
  'data-starting-style:scale-95 data-starting-style:opacity-0',
  'data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-ending-style:ease-[ease]',
);

export interface NavbarProps extends PartProps<typeof SDK.NavigationMenu> {
  /** Shows the dropdown arrow on items that have a label. Defaults to `true`. */
  showArrow?: boolean;
}

export function Navbar({
  showArrow = true,
  className,
  children,
  color: _color,
  ...props
}: NavbarProps) {
  return (
    <NavbarContext.Provider value={{ showArrow }}>
      <SDK.NavigationMenu
        data-zen="navbar"
        className={cn('relative isolate', className)}
        {...props}
      >
        <SDK.NavigationMenuList data-zen="navbar-list" className="flex items-center gap-1">
          {children}
        </SDK.NavigationMenuList>
        <SDK.NavigationMenuViewport
          sideOffset={8}
          collisionPadding={16}
          className={popupClassName}
        />
      </SDK.NavigationMenu>
    </NavbarContext.Provider>
  );
}

export interface NavbarItemProps extends HTMLAttributes<HTMLElement> {
  /**
   * Item label. When provided, the item becomes a trigger with a dropdown built from
   * `children` (typically `NavbarLink`s).
   */
  label?: ReactNode;
  children?: ReactNode;
}

export function NavbarItem({
  label,
  children,
  className,
  color: _color,
  ...props
}: NavbarItemProps) {
  const { showArrow } = useContext(NavbarContext);

  if (label) {
    return (
      <SDK.NavigationMenuItem data-zen="navbar-item" {...props}>
        <SDK.NavigationMenuTrigger
          data-zen="navbar-trigger"
          className={cn(triggerClassName, className)}
        >
          {label}
          {showArrow && (
            <span className="flex text-muted-foreground transition-transform duration-200 ease-in-out data-open:rotate-180">
              <ChevronDown className="size-3.5" />
            </span>
          )}
        </SDK.NavigationMenuTrigger>
        <SDK.NavigationMenuContent data-zen="navbar-content" className={contentClassName}>
          <NavbarContentContext.Provider value={true}>{children}</NavbarContentContext.Provider>
        </SDK.NavigationMenuContent>
      </SDK.NavigationMenuItem>
    );
  }

  return (
    <SDK.NavigationMenuItem
      data-zen="navbar-item"
      {...props}
      className={cn('flex items-center', className)}
    >
      {children}
    </SDK.NavigationMenuItem>
  );
}

export type NavbarLinkProps = React.ComponentProps<typeof SDK.NavigationMenuLink>;

/**
 * A semantic navigation link. Renders an `<a>` element and integrates with keyboard
 * navigation. Inside a `NavbarItem` dropdown it renders as a menu row.
 */
export function NavbarLink({ className, ...props }: NavbarLinkProps) {
  const inContent = useContext(NavbarContentContext);

  return (
    <SDK.NavigationMenuLink
      data-zen="navbar-link"
      className={state =>
        cn(
          inContent ? contentLinkClassName : linkClassName,
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...props}
    />
  );
}
