import { useCallback, useEffect, useState } from 'react';
// Standalone replacement for the hosted useLocalState: plain localStorage.
export function useLocalState<T>(key: string, initial: T): [T, (v: T) => void, { ready: boolean; message?: string }] {
  const [val, setVal] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(key); if (raw) setVal(JSON.parse(raw)); } catch {}
    setReady(true);
  }, [key]);
  const set = useCallback((v: T) => { setVal(v); try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key]);
  return [val, set, { ready }];
}
