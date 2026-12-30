import { useLocalSearchParams, router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { CardGrid } from '@/components/CardGrid';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ChoiceGame, GameItem } from '@/components/ChoiceGame';
import { BASICS_TITLES, BasicsKind, buildBasics } from '@/learn/basics';
import { speakText } from '@/services/speech';
import { colors, radius, space, type } from '@/theme';

const KINDS: BasicsKind[] = ['letters', 'numbers', 'shapes', 'colors'];

/**
 * Letters, numbers, shapes or colors: tap to hear, or switch to a "find it" game.
 * The game is its own stack entry (`mode=play`), so going back returns to the grid.
 */
export default function BasicsScreen() {
  const { kind: rawKind, mode } = useLocalSearchParams<{ kind?: string; mode?: string }>();
  const kind: BasicsKind = KINDS.includes(rawKind as BasicsKind) ? (rawKind as BasicsKind) : 'letters';
  const basics = useMemo(() => buildBasics(kind), [kind]);

  const gameItems = useMemo<GameItem[]>(
    () => basics.map((b) => ({ id: b.id, prompt: b.prompt, name: b.name, content: b.render(160) })),
    [basics],
  );

  if (mode === 'play') {
    return (
      <ChoiceGame
        title={`Find the ${BASICS_TITLES[kind].toLowerCase().replace(/s$/, '')}`}
        activity={`basics-${kind}`}
        items={gameItems}
        emptyMessage="Nothing to play yet."
      />
    );
  }

  return (
    <Screen edges={['top']}>
      <ScreenHeader
        title={BASICS_TITLES[kind]}
        right={
          <BigButton
            emoji="🎯"
            label="Play"
            color={colors.action}
            onPress={() => router.push({ pathname: '/learn/basics', params: { kind, mode: 'play' } })}
            accessibilityHint="Starts a find-it game"
          />
        }
      />
      <CardGrid
        data={basics}
        keyExtractor={(b) => b.id}
        renderItem={(b) => (
          <BigButton onPress={() => speakText(b.say)} style={styles.card} accessibilityLabel={b.name}>
            {b.render(96)}
            {b.emoji ? <Text style={styles.emoji} allowFontScaling={false}>{b.emoji}</Text> : null}
            {kind !== 'letters' ? <Text style={styles.caption}>{b.caption}</Text> : null}
          </BigButton>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', minHeight: 190, borderRadius: radius.lg, borderWidth: 3, borderColor: colors.line },
  emoji: { fontSize: 44 },
  caption: { ...type.heading, color: colors.ink, marginTop: space.xs, textTransform: 'capitalize' },
});
