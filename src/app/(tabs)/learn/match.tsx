import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Celebration } from '@/components/Celebration';
import { LoadingSkeleton, Skeleton } from '@/components/Skeleton';
import { StarCount } from '@/components/StarCount';
import { LoadError, StatusView } from '@/components/StatusView';
import { TilePicture } from '@/components/TilePicture';
import { Tile } from '@/db/types';
import { useStars } from '@/hooks/useStars';
import { useTimeouts } from '@/hooks/useTimeouts';
import { pickPairs, shuffle } from '@/learn/quiz';
import { useLearnPool } from '@/learn/usePool';
import { playSound } from '@/services/sound';
import { speakText, stopSpeaking } from '@/services/speech';
import { colors, radius } from '@/theme';

type Card = { key: string; tile: Tile };
const PAIRS = 3;

function deal(pool: Tile[]) {
  const chosen = pool.length < PAIRS ? [] : pickPairs(pool, PAIRS);
  const cards: Card[] = shuffle(chosen.flatMap((t) => [{ key: `${t.id}-a`, tile: t }, { key: `${t.id}-b`, tile: t }]));
  return { pool, cards, open: [] as string[], matched: [] as string[] };
}

/** Memory match: flip two cards, keep the pair if the pictures are the same. Mismatches simply flip back. */
export default function MatchScreen() {
  const { pool, loading, failed, reload } = useLearnPool();
  const [cell, setCell] = useState({ w: 0, h: 0 });
  const [game, setGame] = useState(() => deal(pool));
  // New words mean a new deal.
  if (game.pool !== pool) setGame(deal(pool));
  const { cards, open, matched } = game;
  const [stars, awardStar] = useStars('match');
  const [burst, setBurst] = useState(0);
  const { later, clear } = useTimeouts();
  const busy = useRef(false);

  // Anything still pending belongs to the previous deal.
  useEffect(() => {
    busy.current = false;
    return () => {
      clear();
      stopSpeaking();
    };
  }, [cards, clear]);

  const flip = (card: Card) => {
    if (busy.current || open.includes(card.key) || matched.includes(card.tile.id)) return;
    speakText(card.tile.label);
    const nextOpen = [...open, card.key];
    setGame({ ...game, open: nextOpen });
    if (nextOpen.length < 2) return;

    busy.current = true;
    const [a, b] = nextOpen.map((k) => cards.find((c) => c.key === k)!);
    if (a.tile.id === b.tile.id) {
      later(() => {
        playSound('chime');
        const all = [...matched, a.tile.id];
        setGame({ ...game, open: [], matched: all });
        busy.current = false;
        if (all.length === PAIRS) {
          setBurst((n) => n + 1);
          awardStar();
          later(() => setGame(deal(pool)), 3000);
        }
      }, 900);
    } else {
      later(() => {
        setGame({ ...game, open: [] });
        busy.current = false;
      }, 1300);
    }
  };

  // Pictures follow the space each card really gets, so they never spill out on short or narrow screens.
  const onGridLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setCell({ w: width / 2, h: height / PAIRS });
  };
  const picSize = Math.max(48, Math.min(130, cell.w - 40, cell.h - 40));

  return (
    <Screen edges={['top']}>
      <ScreenHeader title="Memory match" right={<StarCount stars={stars} />} />
      {loading ? (
        <LoadingSkeleton style={styles.grid}>
          {Array.from({ length: PAIRS * 2 }, (_, i) => (
            <View key={i} style={styles.cell}>
              <Skeleton style={styles.card} />
            </View>
          ))}
        </LoadingSkeleton>
      ) : failed ? (
        <LoadError onRetry={reload} />
      ) : cards.length === 0 ? (
        <StatusView
          emoji="🧩"
          title="Add a few more words on the Talk board to play this game."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      ) : (
        <View style={styles.grid} onLayout={onGridLayout}>
          {cards.map((c, i) => {
            const faceUp = open.includes(c.key) || matched.includes(c.tile.id);
            return (
              <View key={c.key} style={styles.cell}>
                <BigButton
                  onPress={() => flip(c)}
                  style={[styles.card, faceUp && styles.cardUp]}
                  color={faceUp ? colors.card : '#90CAF9'}
                  accessibilityLabel={faceUp ? c.tile.label : `Card ${i + 1}, face down`}
                >
                  {faceUp ? <TilePicture tile={c.tile} size={picSize} /> : <Text style={styles.back}>❓</Text>}
                </BigButton>
              </View>
            );
          })}
        </View>
      )}
      <Celebration trigger={burst} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 10 },
  cell: { width: '50%', height: '33.33%', padding: 6 },
  card: { flex: 1, width: '100%', borderRadius: radius.lg, borderWidth: 4, borderColor: colors.line },
  cardUp: { borderColor: colors.good },
  back: { fontSize: 64 },
});
