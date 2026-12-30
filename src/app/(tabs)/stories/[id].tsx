import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { Celebration } from '@/components/Celebration';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatusView } from '@/components/StatusView';
import { STORIES } from '@/data/stories';
import { speakText, stopSpeaking } from '@/services/speech';
import Animated from 'react-native-reanimated';
import { enterFade, enterUp } from '@/motion';
import { colors, radius, space, type } from '@/theme';

/** One page at a time: a big picture and a sentence that is read aloud automatically. */
export default function StoryReader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const story = STORIES.find((s) => s.id === id);
  const focused = useIsFocused();
  const [page, setPage] = useState(0);

  const total = story?.pages.length ?? 0;
  const atEnd = page >= total; // one extra "The End" page after the last one
  const current = story?.pages[page];

  useEffect(() => {
    if (!story || !focused) return;
    speakText(atEnd ? 'The end!' : story.pages[page].text, { rate: 0.8 });
    return () => stopSpeaking();
  }, [story, page, atEnd, focused]);

  if (!story) {
    return (
      <Screen edges={['top']}>
        <ScreenHeader />
        <StatusView
          emoji="🔎"
          title="That story is not here"
          actionLabel="See all stories"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen edges={['top']} style={{ backgroundColor: story.color }}>
      <ScreenHeader
        title={atEnd ? '' : `${page + 1} / ${total}`}
        titleAccessibilityLabel={`Page ${page + 1} of ${total}`}
        backEmoji="📚"
        backLabel="All stories"
        right={
          <BigButton
            emoji="🔊"
            onPress={() => speakText(atEnd ? 'The end!' : current!.text, { rate: 0.8 })}
            accessibilityLabel="Read again"
          />
        }
      />

      <ScrollView style={styles.pageScroll} contentContainerStyle={styles.page}>
        {/* Keyed by page so each page settles in; only an entrance, so the old page never lingers in the layout. */}
        <Animated.View key={atEnd ? 'end' : page} entering={enterUp()} style={styles.pageBody}>
          <Text style={styles.scene} allowFontScaling={false} adjustsFontSizeToFit numberOfLines={1} accessibilityElementsHidden importantForAccessibility="no">
            {atEnd ? '🎉' : current!.scene}
          </Text>
          <Animated.Text style={styles.text} entering={enterFade.delay(120)} maxFontSizeMultiplier={1.4}>
            {atEnd ? 'The End' : current!.text}
          </Animated.Text>
        </Animated.View>
      </ScrollView>

      <View style={styles.nav}>
        {atEnd ? (
          <>
            <BigButton emoji="🔁" label="Again" onPress={() => setPage(0)} style={styles.navBtn} color="#FFFFFF" />
            <BigButton emoji="📚" label="Stories" onPress={() => router.back()} style={styles.navBtn} color="#FFFFFF" />
          </>
        ) : (
          <>
            <BigButton
              emoji="◀️"
              onPress={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              style={styles.navBtn}
              color="#FFFFFF"
              accessibilityLabel="Previous page"
            />
            <BigButton
              emoji="▶️"
              onPress={() => setPage((p) => p + 1)}
              style={styles.navBtn}
              color={colors.action}
              accessibilityLabel="Next page"
            />
          </>
        )}
      </View>
      <Celebration trigger={atEnd ? page + 1 : 0} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pageScroll: { flex: 1 },
  page: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: space.sm },
  pageBody: { alignItems: 'center', gap: space.xl },
  scene: { fontSize: 110, lineHeight: 140, textAlign: 'center' },
  text: { ...type.display, fontWeight: '800', color: colors.ink, textAlign: 'center', paddingHorizontal: space.sm },
  nav: { flexDirection: 'row', gap: space.md, paddingBottom: space.lg },
  navBtn: { flex: 1, height: 96, borderRadius: radius.xl },
});
