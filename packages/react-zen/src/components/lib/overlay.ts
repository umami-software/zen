import type { SelectContentProps } from '@ui-sdk/react/select';
import type { RefObject } from 'react';

export type PopupAnchor = SelectContentProps['anchor'] | RefObject<HTMLElement | null>;

export function resolveAnchor(anchor: PopupAnchor) {
  if (anchor && typeof anchor === 'object' && 'current' in anchor) {
    return {
      getBoundingClientRect: () => anchor.current?.getBoundingClientRect() ?? new DOMRect(),
    };
  }
  return anchor;
}

const zoom =
  'data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-ending-style:animate-out data-ending-style:fade-out-0 data-ending-style:zoom-out-95';

export const popupMotion = [
  zoom,
  'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2',
  'data-[side=inline-end]:slide-in-from-left-2 data-[side=right]:slide-in-from-left-2',
  'data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2',
].join(' ');

export const popupSurface =
  'z-50 origin-(--transform-origin) bg-elevated p-4 text-sm text-default shadow-md ring-1 ring-foreground/10 outline-hidden duration-100';

export const dialogBackdrop =
  'fixed inset-0 isolate z-50 bg-scrim/50 duration-100 data-open:animate-in data-open:fade-in-0 data-ending-style:animate-out data-ending-style:fade-out-0';
export const dialogSurface = [
  zoom,
  'fixed top-1/2 left-1/2 z-50 grid w-full -translate-x-1/2 -translate-y-1/2 gap-6 rounded-xl bg-elevated p-6 text-default ring-1 ring-foreground/10 duration-100 outline-none',
].join(' ');
