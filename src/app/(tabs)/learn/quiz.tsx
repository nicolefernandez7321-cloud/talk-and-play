import { useMemo } from 'react';
import { ChoiceGame, GameItem } from '@/components/ChoiceGame';
import { TilePicture } from '@/components/TilePicture';
import { useLearnPool } from '@/learn/usePool';

/** "Find the ___": hears a word, taps its picture. Uses the same words (and photos) as the Talk board. */
export default function QuizScreen() {
  const { pool, loading, failed, reload } = useLearnPool();
  const items = useMemo<GameItem[]>(
    () =>
      pool.map((t) => ({
        id: t.id,
        prompt: `Find ${t.label}`,
        name: t.label,
        content: <TilePicture tile={t} size={150} />,
      })),
    [pool],
  );
  return (
    <ChoiceGame
      title="Find the picture"
      activity="quiz"
      items={items}
      emptyMessage="Add a few more words on the Talk board to play this game."
      loading={loading}
      failed={failed}
      onRetry={reload}
    />
  );
}
