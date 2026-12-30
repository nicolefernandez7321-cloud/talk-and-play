import { router, useIsFocused } from 'expo-router';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useStars } from '@/hooks/useStars';
import { useTapAnimation } from '@/hooks/useTapAnimation';
import { useTimeouts } from '@/hooks/useTimeouts';
import { pickRound } from '@/learn/quiz';
import { playSound } from '@/services/sound';
import { speakText, stopSpeaking } from '@/services/speech';
import { colors, radius, space } from '@/theme';
import { BigButton } from './BigButton';
import { Celebration } from './Celebration';
import { Screen } from './Screen';
import { ScreenHeader } from './ScreenHeader';
import { LoadingSkeleton, Skeleton } from './Skeleton';
import { StarCount } from './StarCount';
import { LoadError, StatusView } from './StatusView';

export type GameItem = {
  id: string;
  /** What the child sees on the card. */
  content: ReactNode;
  /** Spoken when the item is the question: "Find the ___". */
  prompt: string;
  /** Spoken as a gentle hint when the child taps a wrong card. */
  name: string;
};

type Props = {
  title: string;
  activity: string;
  items: GameItem[];
  optionCount?: number;
  emptyMessage: string;
  /** True while the items are still being read; shows placeholders instead of the empty message. */
  loading?: boolean;
  /** True when the items could not be read; shows a retry button if `onRetry` is given. */
  failed?: boolean;
  onRetry?: () => void;
};

const PRAISE = ['Great job!', 'You did it!', 'Yay!', 'Wow!', 'Super!'];

const randomPraise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

/**
 * "Find the ___" game used by the picture quiz and the letters/numbers/shapes/colors games.
 * Wrong taps are gently ignored: the card wobbles and the question is repeated. Right taps get a chime and confetti.
 */
export function ChoiceGame({ title, activity, items, optionCount = 3, emptyMessage, loading, failed, onRetry }: Props) {
  const [game, setGame] = useState(() => ({ items, round: pickRound(items, optionCount) }));
  // New words mean a new question. Adjusting during render avoids showing one frame of the old one.
  if (game.items !== items) {
    setGame({ items, round: pickRound(items, optionCount, game.round?.target.id) });
  }
  const { round } = game;

  const [stars, awardStar] = useStars(activity);
  const [burst, setBurst] = useState(0);
  const focused = useIsFocused();
  const locked = useRef(false);
  const { later, clear } = useTimeouts();

  const nextRound = useCallback(() => {
    setGame((g) => ({ items: g.items, round: pickRound(g.items, optionCount, g.round?.target.id) }));
  }, [optionCount]);

  // Ask each new question, and repeat it on return. Switching tab or leaving goes quiet.
  useEffect(() => {
    if (!focused || !round) return;
    locked.current = false;
    speakText(round.target.prompt);
    return () => {
      stopSpeaking();
      clear();
    };
  }, [round, focused, clear]);

  const onPick = (item: GameItem) => {
    if (!round || locked.current) return;
    clear();
    if (item.id === round.target.id) {
      locked.current = true;
      playSound('chime');
      setBurst((b) => b + 1);
      awardStar();
      speakText(randomPraise());
      later(nextRound, 2200);
    } else {
      speakText(item.name);
      later(() => speakText(round.target.prompt), 1400);
    }
  };

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        title={title}
        right={<BigButton emoji="🔊" onPress={() => round && speakText(round.target.prompt)} accessibilityLabel="Say it again" />}
      />
      <StarCount stars={stars} style={styles.stars} />
      {loading ? (
        <LoadingSkeleton style={styles.options}>
          {Array.from({ length: optionCount }, (_, i) => (
            <Skeleton key={i} style={styles.card} />
          ))}
        </LoadingSkeleton>
      ) : failed ? (
        <LoadError onRetry={onRetry} />
      ) : round ? (
        <View style={styles.options}>
          {round.options.map((o) => (
            <WobbleCard key={`${round.target.id}-${o.id}`} onPress={() => onPick(o)}>
              {o.content}
            </WobbleCard>
          ))}
        </View>
      ) : (
        <StatusView emoji="🧩" title={emptyMessage} actionLabel="Go back" onAction={() => router.back()} />
      )}
      <Celebration trigger={burst} />
    </Screen>
  );
}

/** A big answer card. Taps are accepted even while it is wobbling. */
function WobbleCard({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  const [wobble, play] = useTapAnimation('wobble');
  const press = () => {
    play();
    onPress();
  };
  return (
    <Animated.View style={[styles.card, wobble]}>
      <BigButton onPress={press} style={styles.cardButton} color={colors.card}>
        {children}
      </BigButton>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stars: { textAlign: 'center', marginBottom: space.sm },
  options: { flex: 1, gap: space.md, paddingBottom: space.md },
  card: { flex: 1 },
  cardButton: { flex: 1, borderRadius: radius.xl, borderWidth: 4, borderColor: colors.line },
});
