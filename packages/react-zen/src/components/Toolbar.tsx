import * as SDK from '@ui-sdk/react/toolbar';
import type { VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import type { PartProps } from '@/components/lib/parts';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface ToolbarProps extends PartProps<typeof SDK.Toolbar> {
  children?: ReactNode;
}

export function Toolbar({ className, children, ...props }: ToolbarProps) {
  return (
    <SDK.Toolbar {...props} data-slot="toolbar" className={cn('zen-toolbar', className)}>
      {children}
    </SDK.Toolbar>
  );
}

export interface ToolbarGroupProps extends PartProps<typeof SDK.ToolbarGroup> {
  children?: ReactNode;
}

export function ToolbarGroup({ className, children, ...props }: ToolbarGroupProps) {
  return (
    <SDK.ToolbarGroup
      {...props}
      data-slot="toolbar-group"
      className={cn('zen-toolbar-group', className)}
    >
      {children}
    </SDK.ToolbarGroup>
  );
}

export interface ToolbarButtonProps
  extends Omit<PartProps<typeof SDK.ToolbarButton>, 'className'>,
    VariantProps<typeof buttonVariants> {
  className?: string;
  children?: ReactNode;
}

/**
 * A toolbar item styled like a `Button`. The button styles are applied directly
 * to the UI SDK toolbar button so no nested interactive element is rendered.
 */
export function ToolbarButton({
  variant = 'ghost',
  size = 'sm',
  className,
  children,
  ...props
}: ToolbarButtonProps) {
  return (
    <SDK.ToolbarButton
      {...props}
      data-slot="toolbar-button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {children}
    </SDK.ToolbarButton>
  );
}

export interface ToolbarLinkProps extends PartProps<typeof SDK.ToolbarLink> {
  children?: ReactNode;
}

export function ToolbarLink({ className, children, ...props }: ToolbarLinkProps) {
  return (
    <SDK.ToolbarLink {...props} data-slot="toolbar-link" className={className}>
      {children}
    </SDK.ToolbarLink>
  );
}

export function ToolbarInput({ render = <Input />, ...props }: PartProps<typeof SDK.ToolbarInput>) {
  return <SDK.ToolbarInput render={render} {...props} />;
}

export interface ToolbarSeparatorProps extends PartProps<typeof SDK.ToolbarSeparator> {}

/**
 * Separator for a `Toolbar`. The orientation is derived from the toolbar via the
 * `data-orientation` attribute set by UI SDK, so it flips automatically inside a
 * vertical toolbar.
 */
export function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  return (
    <SDK.ToolbarSeparator
      {...props}
      data-slot="toolbar-separator"
      className={cn(
        'zen-toolbar-separator',
        // UI SDK sets `data-orientation` to the separator's own orientation,
        // which is the inverse of the toolbar's.
        'zen-toolbar-separator',
        className,
      )}
    />
  );
}
