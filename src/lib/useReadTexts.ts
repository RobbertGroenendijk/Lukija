import { useCallback, useMemo } from 'react';
import { useStoredState } from './useStoredState';

/** Which texts are marked as read, remembered on this device. */
export function useReadTexts() {
  /** Text ids, the most recently read one last. */
  const [ids, setIds] = useStoredState<string[]>('lukija.readTexts', []);
  const set = useMemo(() => new Set(ids), [ids]);

  const mark = useCallback(
    (id: string, read: boolean) => {
      const others = ids.filter((x) => x !== id);
      setIds(read ? [...others, id] : others);
    },
    [ids, setIds],
  );

  return { ids, has: (id: string) => set.has(id), mark };
}
