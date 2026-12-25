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

const triggerClassName = 'zen-navbar-trigger';

const linkClassName = 'zen-navbar-link';

const contentLinkClassName = 'zen-navbar-content-link';

// The SDK keeps both panels mounted during a switch. They share the viewport origin.
const contentClassName = 'zen-navbar-content';

const popupClassName = 'zen-navbar-popup';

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
        className={cn('zen-navbar-navigation-menu', className)}
        {...props}
      >
        <SDK.NavigationMenuList data-zen="navbar-list" className="zen-navbar-navigation-menu-list">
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
            <span className="zen-navbar-item">
              <ChevronDown className="zen-navbar-item-chevron-down" />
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
      className={cn('zen-navbar-item-navigation-menu-item', className)}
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
