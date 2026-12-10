import { useCallback, useEffect, useState } from 'react';
// Standalone replacement for the hosted useLocalState: plain localStorage.
//
// STORAGE CONTRACT — do not change. Progress lives under the bare key the app
// passes ('mq.model.v1'). Generation 18 briefly wrote to 'ascent:mq.model.v1'
// and wiped visible progress; on load we adopt a save left under that legacy
// prefixed key and re-home it to the bare key. Never rename or re-prefix keys:
// an update must always find the existing save. Release gate: before shipping
// an update, verify an existing save survives it.
const legacyKeys = (key: string): string[] => [`ascent:${key}`];

function readSaved(key: string): string | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) return raw;
    for (const lk of legacyKeys(key)) {
      const legacy = localStorage.getItem(lk);
      if (legacy != null) {
        try { localStorage.setItem(key, legacy); } catch { /* keep reading */ }
        return legacy;
      }
    }
  } catch { /* storage unavailable */ }
  return null;
}

export function useLocalState<T>(key: string, initial: T): [T, (v: T) => void, { ready: boolean; message?: string }] {
  const [val, setVal] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = readSaved(key); if (raw) setVal(JSON.parse(raw)); } catch { /* corrupted save: start fresh, do not delete */ }
    setReady(true);
  }, [key]);
  const set = useCallback((v: T) => { setVal(v); try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }, [key]);
  return [val, set, { ready }];
}
