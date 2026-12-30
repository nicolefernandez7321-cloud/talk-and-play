import { useCallback, useEffect, useRef, useState } from 'react';
import { getTiles } from '@/db/repository';
import { Tile } from '@/db/types';
import { useAppStore } from '@/store/useAppStore';

export type PoolState = { pool: Tile[]; loading: boolean; failed: boolean; reload: () => void };

/**
 * Words used by the learning games: everything visible on the Talk board, including words and photos the parent
 * added. The built-in function words ("more", "stop", "please"...) are left out since they are hard to show as a picture.
 * `loading` is true until the first read finishes, so games can show a placeholder instead of "no words".
 * The pool is read again whenever a parent changes the words.
 */
export function useLearnPool(): PoolState {
  const dataVersion = useAppStore((s) => s.dataVersion);
  const [pool, setPool] = useState<Tile[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const loaded = useRef(false);

  useEffect(() => {
    let current = true;
    getTiles()
      .then((all) => {
        if (!current) return;
        loaded.current = true;
        setPool(all.filter((t) => !(t.builtIn && t.categoryId === 'core')));
        setFailed(false);
      })
      // A failed refresh keeps the words already on screen.
      .catch(() => current && !loaded.current && setFailed(true))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [attempt, dataVersion]);

  const reload = useCallback(() => {
    setLoading(true);
    setFailed(false);
    setAttempt((n) => n + 1);
  }, []);

  return { pool, loading, failed, reload };
}
