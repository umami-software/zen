import { useCallback, useEffect, useState } from 'react';
import { BREAKPOINT_MIN_WIDTHS, type Breakpoint } from '@/lib/breakpoints';
import { debounce } from '@/lib/utils';

export type BreakpointKey = Breakpoint;

const DEBOUNCE_DELAY_MS = 150;

export function useBreakpoint() {
  const [breakpoint, setBreakpoint] = useState<BreakpointKey | null>(null);

  const calculateBreakpoint = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const width = window.innerWidth;

    // Find the largest breakpoint that the current width satisfies (mobile-first)
    let currentBreakpoint: BreakpointKey = 'base';
    for (const [key, minWidth] of Object.entries(BREAKPOINT_MIN_WIDTHS)) {
      if (width >= minWidth) {
        currentBreakpoint = key as BreakpointKey;
      }
    }

    setBreakpoint(currentBreakpoint);
  }, []);

  useEffect(() => {
    calculateBreakpoint();

    const debouncedResize = debounce(calculateBreakpoint, DEBOUNCE_DELAY_MS);

    window.addEventListener('resize', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
    };
  }, [calculateBreakpoint]);

  return breakpoint;
}
