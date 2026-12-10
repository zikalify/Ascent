
import React, { useState, useEffect } from 'react';
export function FileRouter({ children }: { children: React.ReactNode }) { return React.createElement(React.Fragment, null, children); }
export function useLocalState<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const [val, setVal] = useState<T>(() => {
    try { const s = localStorage.getItem(key); if (s != null) return JSON.parse(s); } catch { /* ignore */ }
    return initial;
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ } }, [key, val]);
  return [val, setVal, { ready: true }];
}
