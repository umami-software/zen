import { useEffect, useRef, useState } from 'react';

export function useClipboard(timeout = 2000) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const request = useRef(0);

  useEffect(
    () => () => {
      request.current++;
      clearTimeout(timer.current);
    },
    [],
  );

  const copy = async (text: string) => {
    const id = ++request.current;
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (id === request.current) setCopied(false);
      return;
    }
    if (id !== request.current) return;
    setCopied(true);
    timer.current = setTimeout(() => setCopied(false), timeout);
  };

  return { copied, copy };
}
