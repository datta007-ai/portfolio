import { useEffect, useState } from 'react';

type LockListener = (activeCount: number) => void;

const activeLocks = new Set<string>();
const listeners = new Set<LockListener>();

function notifyListeners() {
  const count = activeLocks.size;
  listeners.forEach((fn) => fn(count));
}

export function acquireScrollLock(id: string): void {
  if (!id || activeLocks.has(id)) return;
  activeLocks.add(id);
  notifyListeners();
}

export function releaseScrollLock(id: string): void {
  if (!id || !activeLocks.has(id)) return;
  activeLocks.delete(id);
  notifyListeners();
}

export function subscribeScrollLocks(listener: LockListener): () => void {
  listeners.add(listener);
  listener(activeLocks.size);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Registers a balanced scroll lock token while `active` is true so multiple
 * stacked modals or transition states never fight over `body` overflow.
 */
export function useScrollLock(id: string, active: boolean): void {
  useEffect(() => {
    if (!active) return;
    acquireScrollLock(id);
    return () => releaseScrollLock(id);
  }, [id, active]);
}

export function useAnyExternalScrollLock(): boolean {
  const [locked, setLocked] = useState<boolean>(() => activeLocks.size > 0);

  useEffect(() => {
    return subscribeScrollLocks((count) => setLocked(count > 0));
  }, []);

  return locked;
}
