import { useRef } from 'react';
import { ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Tile } from '@/db/types';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { enterPop, exitFade } from '@/motion';
import { colors, radius, space, type } from '@/theme';
import { BigButton } from './BigButton';
import { TilePicture } from './TilePicture';

type Props = {
  tiles: Tile[];
  onPlay: () => void;
  onDeleteLast: () => void;
  onClear: () => void;
};

/** The words tapped so far, with play, delete-last and clear. Sits at the bottom, within thumb reach. */
export function SentenceStrip({ tiles, onPlay, onDeleteLast, onClear }: Props) {
  const scroller = useRef<ScrollViewInstance>(null);
  // On narrow phones the three buttons would squeeze the words to almost nothing, so the words get their own row.
  const narrow = useWindowDimensions().width < 420;
  const spoken = tiles.map((t) => t.label).join(' ');
  return (
    <View style={[styles.wrap, narrow && styles.wrapNarrow]}>
      <ScrollView
        ref={scroller}
        horizontal
        style={[styles.words, narrow && styles.wordsNarrow]}
        accessibilityLabel={tiles.length ? `Sentence: ${spoken}` : 'Sentence is empty'}
        accessibilityLiveRegion="polite"
        contentContainerStyle={styles.wordsContent}
        showsHorizontalScrollIndicator={false}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
      >
        {tiles.length === 0 ? (
          <Text style={styles.hint}>Tap pictures to make a sentence</Text>
        ) : (
          tiles.map((t, i) => (
            <Animated.View key={`${t.id}-${i}`} entering={enterPop} exiting={exitFade} layout={LinearTransition} style={styles.chip}>
              <TilePicture tile={t} size={46} />
              <Text style={styles.chipLabel} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {t.label}
              </Text>
            </Animated.View>
          ))
        )}
      </ScrollView>
      <View style={[styles.buttons, narrow && styles.buttonsNarrow]}>
        <BigButton emoji="⌫" onPress={onDeleteLast} disabled={tiles.length === 0} accessibilityLabel="Delete last word" color="#FFE0B2" style={narrow && styles.grow} />
        <BigButton emoji="✖️" onPress={onClear} disabled={tiles.length === 0} accessibilityLabel="Clear sentence" color={colors.danger} style={narrow && styles.grow} />
        <BigButton emoji="▶️" onPress={onPlay} disabled={tiles.length === 0} accessibilityLabel="Say sentence" color={colors.action} style={[styles.play, narrow && styles.grow]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    backgroundColor: colors.card,
    borderTopWidth: 2,
    borderTopColor: colors.line,
  },
  wrapNarrow: { flexDirection: 'column', alignItems: 'stretch' },
  buttons: { flexDirection: 'row', gap: 8 },
  buttonsNarrow: { justifyContent: 'space-between' },
  grow: { flex: 1 },
  words: { flex: 1, minHeight: 84, backgroundColor: '#FFFDF5', borderRadius: radius.md },
  wordsNarrow: { flex: 0, flexGrow: 0 },
  wordsContent: { alignItems: 'center', paddingHorizontal: 6, gap: 6 },
  hint: { ...type.body, color: colors.inkSoft, paddingHorizontal: space.sm },
  chip: { alignItems: 'center', width: 64 },
  chipLabel: { ...type.caption, fontWeight: '700', color: colors.ink },
  play: { minWidth: 76, minHeight: 76 },
});
