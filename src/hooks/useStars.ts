import { useCallback, useEffect, useState } from 'react';
import { addStars, getStars } from '@/db/repository';

/** The star count for one game. Stars are a nicety, so database errors are ignored and the game carries on. */
export function useStars(activity: string): [stars: number, awardStar: () => void] {
  const [stars, setStars] = useState(0);

  useEffect(() => {
    getStars(activity).then(setStars).catch(() => {});
  }, [activity]);

  const awardStar = useCallback(() => {
    addStars(activity).then(setStars).catch(() => {});
  }, [activity]);

  return [stars, awardStar];
}
