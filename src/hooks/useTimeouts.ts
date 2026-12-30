import { useCallback, useEffect, useRef } from 'react';

/** Timeouts that are all cancelled together, either on demand or when the component unmounts. */
export function useTimeouts() {
  const ids = useRef(new Set<ReturnType<typeof setTimeout>>());

  const clear = useCallback(() => {
    ids.current.forEach(clearTimeout);
    ids.current.clear();
  }, []);

  const later = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      ids.current.delete(id);
      fn();
    }, ms);
    ids.current.add(id);
  }, []);

  useEffect(() => clear, [clear]);

  return { later, clear };
}
