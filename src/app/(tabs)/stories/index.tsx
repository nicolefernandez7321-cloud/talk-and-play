import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { Screen } from '@/components/Screen';
import { STORIES } from '@/data/stories';
import Animated from 'react-native-reanimated';
import { enterUp } from '@/motion';
import { colors, radius, space, type } from '@/theme';

export default function StoriesList() {
  return (
    <Screen edges={['top']} padded={false}>
      <Text style={styles.title} accessibilityRole="header">Stories</Text>
      <ScrollView contentContainerStyle={styles.list}>
        {STORIES.map((s, i) => (
          <Animated.View key={s.id} entering={enterUp(i)}>
            <BigButton
              color={s.color}
              style={styles.card}
              onPress={() => router.push(`/stories/${s.id}`)}
              accessibilityLabel={s.title}
            >
              <Text style={styles.emoji} allowFontScaling={false}>{s.emoji}</Text>
              <Text style={styles.name} numberOfLines={2} maxFontSizeMultiplier={1.3}>{s.title}</Text>
            </BigButton>
          </Animated.View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...type.display, color: colors.ink, textAlign: 'center', marginTop: space.md, marginBottom: space.lg },
  list: { paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.xl },
  card: { flexDirection: 'row', justifyContent: 'flex-start', gap: space.lg, minHeight: 120, borderRadius: radius.xl, paddingHorizontal: space.xl },
  emoji: { fontSize: 64, lineHeight: 80 },
  name: { flex: 1, ...type.header, color: colors.ink },
});
