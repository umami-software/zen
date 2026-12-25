import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

export type LoadingButtonProps = ComponentProps<typeof Button>;

/** @deprecated Use Button with the loading prop. */
export const LoadingButton = Button;
