import type { HTMLAttributes } from 'react';
import type { BorderRadius, BoxShadow, ObjectFit, Responsive } from '@/lib/types';
import { cn, resolveStyleProps } from '../lib/styleProps';

export interface ImageProps extends HTMLAttributes<HTMLImageElement> {
  src: string;
  alt?: string;
  objectFit?: ObjectFit;
  centered?: boolean;
  borderRadius?: Responsive<BorderRadius>;
  shadow?: Responsive<BoxShadow>;
}

const objectFitMap: Record<ObjectFit, string> = {
  fill: 'zen-image--fill',
  contain: 'zen-image--contain',
  cover: 'zen-image--cover',
  none: 'zen-image--none',
  'scale-down': 'zen-image--scale-down',
};

export function Image({
  src,
  alt,
  objectFit,
  centered,
  borderRadius,
  shadow,
  className,
  ...props
}: ImageProps) {
  const resolved = resolveStyleProps({ borderRadius, shadow }, { style: props.style });
  const classes = cn(
    'zen-image',
    resolved.className,
    objectFit && objectFitMap[objectFit],
    objectFit && 'zen-image--fit',
    centered && 'zen-image--centered',
    className,
  );

  return <img {...props} className={classes} style={resolved.style} src={src} alt={alt} />;
}
