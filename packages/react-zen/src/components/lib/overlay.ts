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

const zoom = 'zen-overlay-zoom';

export const popupMotion = [zoom, 'zen-overlay-popup-motion'].join(' ');

export const popupSurface = 'zen-overlay-popup-surface';

export const dialogBackdrop = 'zen-overlay-dialog-backdrop';
export const dialogSurface = [zoom, 'zen-overlay-dialog-surface'].join(' ');
