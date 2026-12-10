import React, { useState, useEffect } from 'react';
export function FileRouter({ children }: { children: React.ReactNode }) { return <>{children}</>; }
export function useLocalState<T>(key: string, initial: T): [T, React.Dispatch<React.SetStateAction<T>>, boolean] {
  const [v, setV] = useState<T>(() => {
    try { const s = localStorage.getItem('ascent:' + key); if (s != null) return JSON.parse(s) as T; } catch {}
    return initial;
  });
  useEffect(() => { try { localStorage.setItem('ascent:' + key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV, { ready: true }];
}
